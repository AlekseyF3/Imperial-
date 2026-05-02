import { useState, useEffect } from 'react';
import {
    Group,
    Search,
    Div,
    Button,
    Avatar,
    Snackbar,
} from '@vkontakte/vkui';
import { Icon16Done } from '@vkontakte/icons';
import { api } from '../api/client';
import './ShopPage.css';

interface Privilege {
    id: number;
    name: string;
    price: number;
    image: string;
    description: string;
    duration: string;
    category: string;
}

export const ShopPage = () => {
    const [search, setSearch] = useState('');
    const [balance, setBalance] = useState(2330);
    const [privileges, setPrivileges] = useState<Privilege[]>([]);
    const [snackbar, setSnackbar] = useState<JSX.Element | null>(null);

    useEffect(() => {
        loadPrivileges();
    }, []);

    const loadPrivileges = async () => {
        try {
            const data = await api.getPrivileges();
            setPrivileges(data);
        } catch (err) {
            console.error('Failed to load privileges:', err);
        }
    };

    const filtered = privileges.filter(p => 
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase())
    );

    const buyPrivilege = async (item: Privilege) => {
        if (balance < item.price) {
            setSnackbar(
                <Snackbar onClose={() => setSnackbar(null)} before={<Avatar size={24}>❌</Avatar>}>
                    Недостаточно импиков! Нужно: {item.price}, есть: {balance}
                </Snackbar>
            );
            return;
        }

        try {
            const result = await api.buyPrivilege(item.id);
            setBalance(result.newBalance);
            setSnackbar(
                <Snackbar onClose={() => setSnackbar(null)} before={<Avatar size={24}><Icon16Done fill="#4bb34b" /></Avatar>}>
                    Куплено: {item.name} за {item.price} импиков
                </Snackbar>
            );
        } catch (err) {
            setSnackbar(
                <Snackbar onClose={() => setSnackbar(null)} before={<Avatar size={24}>❌</Avatar>}>
                    Ошибка покупки: {(err as Error).message}
                </Snackbar>
            );
        }
    };

    const categories = [
        { id: 'all', label: 'Все' },
        { id: 'role', label: 'Ролевые' },
        { id: 'cosmetic', label: 'Косметика' },
        { id: 'gameplay', label: 'Игровые' },
    ];

    const [activeCategory, setActiveCategory] = useState('all');

    const displayItems = activeCategory === 'all' 
        ? filtered 
        : filtered.filter(p => p.category === activeCategory);

    return (
        <Group>
            <Search 
                value={search} 
                onChange={(e) => setSearch(e.target.value)} 
                placeholder="Поиск по названию" 
            />
      
            <Div className="shop-categories">
                {categories.map(cat => (
                    <button
                        key={cat.id}
                        className={`shop-category ${activeCategory === cat.id ? 'active' : ''}`}
                        onClick={() => setActiveCategory(cat.id)}
                    >
                        {cat.label}
                    </button>
                ))}
            </Div>

            <Div className="shop-balance-hint">
                Ваш баланс: <span className="shop-balance-amount">{balance} 💎</span>
            </Div>

            <div className="shop-grid">
                {displayItems.map(item => (
                    <div key={item.id} className="shop-card">
                        <div className="shop-image-wrapper">
                            {item.image ? (
                                <img src={item.image} alt={item.name} className="shop-image" />
                            ) : (
                                <div className="shop-image-placeholder">🎁</div>
                            )}
                            <div className="shop-price-badge">{item.price.toLocaleString()} 💎</div>
                            {item.duration && (
                                <div className="shop-duration-badge">{item.duration}</div>
                            )}
                        </div>
                        <h3 className="shop-name">{item.name}</h3>
                        <p className="shop-desc">{item.description}</p>
                        <Button
                            size="l"
                            stretched
                            onClick={() => buyPrivilege(item)}
                            disabled={balance < item.price}
                        >
                            {balance >= item.price ? 'Купить' : 'Недостаточно импиков'}
                        </Button>
                    </div>
                ))}
            </div>

            {snackbar}
        </Group>
    );
};