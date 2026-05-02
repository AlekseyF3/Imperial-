/* eslint-env node */
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Pool } from 'pg';
import { VK } from 'vk-io';
import axios from 'axios';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

const vk = new VK({ token: process.env.VK_BOT_TOKEN });

// Middleware
async function authMiddleware(req, res, next) {
    const vkUserId = req.headers['vk_user_id'];
    if (!vkUserId) return res.status(401).json({ error: 'Unauthorized' });
    req.vkUserId = parseInt(vkUserId);
    next();
}

async function adminMiddleware(req, res, next) {
    const result = await pool.query('SELECT * FROM admins WHERE vk_id = $1', [req.vkUserId]);
    if (result.rows.length === 0) return res.status(403).json({ error: 'Not admin' });
    req.adminRole = result.rows[0].role;
    next();
}

// Auth
app.post('/api/auth', async (req, res) => {
    const { vk_user_id } = req.body;
    
    let user = await pool.query('SELECT * FROM users WHERE vk_id = $1', [vk_user_id]);
    
    if (user.rows.length === 0) {
        const vkResponse = await axios.get('https://api.vk.com/method/users.get', {
            params: {
                user_ids: vk_user_id,
                fields: 'photo_200',
                access_token: process.env.VK_SERVICE_TOKEN,
                v: '5.199'
            }
        });
        
        const vkData = vkResponse.data.response[0];
        
        const newUser = await pool.query(
            `INSERT INTO users (vk_id, first_name, last_name, avatar_url, impics)
             VALUES ($1, $2, $3, $4, 100) RETURNING *`,
            [vk_user_id, vkData.first_name, vkData.last_name, vkData.photo_200]
        );
        
        await pool.query(
            `INSERT INTO user_achievements (user_id, achievement_id, is_unlocked)
             SELECT $1, id, FALSE FROM achievements`,
            [newUser.rows[0].id]
        );
        
        user = newUser;
    }
    
    const achievements = await pool.query(
        `SELECT a.*, ua.is_unlocked, ua.unlocked_at
         FROM achievements a
         JOIN user_achievements ua ON a.id = ua.achievement_id
         WHERE ua.user_id = $1
         ORDER BY a.id`,
        [user.rows[0].id]
    );
    
    res.json({ user: user.rows[0], achievements: achievements.rows });
});

// Achievements
app.get('/api/achievements', authMiddleware, async (req, res) => {
    const user = await pool.query('SELECT id FROM users WHERE vk_id = $1', [req.vkUserId]);
    const achievements = await pool.query(
        `SELECT a.*, ua.is_unlocked, ua.unlocked_at
         FROM achievements a
         JOIN user_achievements ua ON a.id = ua.achievement_id
         WHERE ua.user_id = $1`,
        [user.rows[0].id]
    );
    res.json(achievements.rows);
});

// Shop
app.get('/api/shop/privileges', async (req, res) => {
    const result = await pool.query('SELECT * FROM privileges WHERE is_active = TRUE');
    res.json(result.rows);
});

app.post('/api/shop/buy', authMiddleware, async (req, res) => {
    const { privilege_id } = req.body;
    const client = await pool.connect();
    
    try {
        await client.query('BEGIN');
        
        const user = await client.query('SELECT * FROM users WHERE vk_id = $1', [req.vkUserId]);
        const privilege = await client.query('SELECT * FROM privileges WHERE id = $1', [privilege_id]);
        
        if (user.rows[0].impics < privilege.rows[0].price) {
            throw new Error('Insufficient funds');
        }
        
        await client.query('UPDATE users SET impics = impics - $1 WHERE id = $2',
            [privilege.rows[0].price, user.rows[0].id]);
        
        await client.query('INSERT INTO purchases (user_id, privilege_id, price_paid) VALUES ($1, $2, $3)',
            [user.rows[0].id, privilege_id, privilege.rows[0].price]);
        
        await client.query(
            `INSERT INTO transactions (from_user_id, to_user_id, amount, type, description)
             VALUES ($1, NULL, $2, 'purchase', $3)`,
            [user.rows[0].id, privilege.rows[0].price, `Покупка: ${privilege.rows[0].name}`]
        );
        
        await client.query('COMMIT');
        
        await vk.api.messages.send({
            peer_id: process.env.ADMIN_CHAT_ID,
            message: `💎 Покупка!\n${user.rows[0].first_name} ${user.rows[0].last_name} купил(а) "${privilege.rows[0].name}" за ${privilege.rows[0].price} импиков.`,
            random_id: Date.now()
        });
        
        res.json({ success: true, newBalance: user.rows[0].impics - privilege.rows[0].price });
        
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(400).json({ error: err.message });
    } finally {
        client.release();
    }
});

// Bank
app.get('/api/bank', authMiddleware, async (req, res) => {
    const user = await pool.query('SELECT * FROM users WHERE vk_id = $1', [req.vkUserId]);
    
    const transactions = await pool.query(
        `SELECT t.*, 
                u1.first_name as from_name, u1.last_name as from_last,
                u2.first_name as to_name, u2.last_name as to_last
         FROM transactions t
         LEFT JOIN users u1 ON t.from_user_id = u1.id
         LEFT JOIN users u2 ON t.to_user_id = u2.id
         WHERE t.from_user_id = $1 OR t.to_user_id = $1
         ORDER BY t.created_at DESC`,
        [user.rows[0].id]
    );
    
    res.json({ balance: user.rows[0].impics, transactions: transactions.rows });
});

app.post('/api/bank/transfer', authMiddleware, async (req, res) => {
    const { to_vk_id, amount } = req.body;
    const client = await pool.connect();
    
    try {
        await client.query('BEGIN');
        
        const fromUser = await client.query('SELECT * FROM users WHERE vk_id = $1', [req.vkUserId]);
        const toUser = await client.query('SELECT * FROM users WHERE vk_id = $1', [to_vk_id]);
        
        if (fromUser.rows[0].impics < amount) throw new Error('Insufficient funds');
        
        await client.query('UPDATE users SET impics = impics - $1 WHERE id = $2', [amount, fromUser.rows[0].id]);
        await client.query('UPDATE users SET impics = impics + $1 WHERE id = $2', [amount, toUser.rows[0].id]);
        
        await client.query(
            `INSERT INTO transactions (from_user_id, to_user_id, amount, type, description)
             VALUES ($1, $2, $3, 'transfer', 'Перевод между пользователями')`,
            [fromUser.rows[0].id, toUser.rows[0].id, amount]
        );
        
        await client.query('COMMIT');
        res.json({ success: true });
        
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(400).json({ error: err.message });
    } finally {
        client.release();
    }
});

// Tops
app.get('/api/tops', async (req, res) => {
    const result = await pool.query(
        `SELECT u.*, COUNT(ua.id) as achievements_count
         FROM users u
         LEFT JOIN user_achievements ua ON u.id = ua.user_id AND ua.is_unlocked = TRUE
         GROUP BY u.id
         ORDER BY achievements_count DESC, u.impics DESC
         LIMIT 100`
    );
    res.json(result.rows);
});

// Admin
app.get('/api/admin/check', authMiddleware, async (req, res) => {
    const result = await pool.query('SELECT * FROM admins WHERE vk_id = $1', [req.vkUserId]);
    res.json({ isAdmin: result.rows.length > 0, role: result.rows[0]?.role });
});

app.post('/api/admin/give-impics', authMiddleware, adminMiddleware, async (req, res) => {
    const { vk_id, amount, reason } = req.body;
    
    await pool.query('UPDATE users SET impics = impics + $1 WHERE vk_id = $2', [amount, vk_id]);
    
    const user = await pool.query('SELECT id FROM users WHERE vk_id = $1', [vk_id]);
    await pool.query(
        `INSERT INTO transactions (from_user_id, to_user_id, amount, type, description)
         VALUES (NULL, $1, $2, 'admin_add', $3)`,
        [user.rows[0].id, amount, reason || 'Начисление администратором']
    );
    
    res.json({ success: true });
});

app.post('/api/admin/give-achievement', authMiddleware, adminMiddleware, async (req, res) => {
    const { vk_id, achievement_slug } = req.body;
    
    const user = await pool.query('SELECT id FROM users WHERE vk_id = $1', [vk_id]);
    const achievement = await pool.query('SELECT id FROM achievements WHERE slug = $1', [achievement_slug]);
    
    await pool.query(
        `UPDATE user_achievements SET is_unlocked = TRUE, unlocked_at = NOW()
         WHERE user_id = $1 AND achievement_id = $2`,
        [user.rows[0].id, achievement.rows[0].id]
    );
    
    res.json({ success: true });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`API running on port ${PORT}`);
});