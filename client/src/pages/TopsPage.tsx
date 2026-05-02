import { useState, useEffect } from 'react';
import {
    Group,
    Header,
    Avatar,
    Cell,
    Div,
} from '@vkontakte/vkui';
import { api } from '../api/client';
import { TopUserData } from '../types';
import './TopsPage.css';

const facultyColors: Record<string, string> = {
    'Гриффиндор': '#740001',
    'Слизерин': '#1a472a',
    'Когтевран': '#0e1a40',
    'Пуффендуй': '#ecb939',
};

export const TopsPage = () => {
    const [users, setUsers] = useState<Array<{
        position: number;
        userId: number;
        name: string;
        faculty: string;
        avatar: string;
        achievementsCount: number;
        medal?: 'gold' | 'silver' | 'bronze';
    }>>([]);

    useEffect(() => {
        loadTops();
    }, []);

    const loadTops = async () => {
        try {
            const data: TopUserData[] = await api.getTops();
            setUsers(data.map((u, index) => ({
                position: index + 1,
                userId: u.vk_id,
                name: `${u.first_name} ${u.last_name}`,
                faculty: u.faculty,
                avatar: u.avatar_url,
                achievementsCount: parseInt(u.achievements_count),
                medal: index < 3 ? (['gold', 'silver', 'bronze'][index] as 'gold' | 'silver' | 'bronze') : undefined,
            })));
        } catch (err) {
            console.error('Failed to load tops:', err);
        }
    };

    return (
        <Group header={<Header>Рейтинг по достижениям</Header>}>
      
            <Div className="tops-faculty-filter">
                <span className="filter-item active">Все</span>
                <span className="filter-item">Гриффиндор</span>
                <span className="filter-item">Слизерин</span>
                <span className="filter-item">Когтевран</span>
                <span className="filter-item">Пуффендуй</span>
            </Div>

            <div className="top-list">
                {users.map(user => (
                    <Cell
                        key={user.userId}
                        className="top-cell"
                        before={
                            <div className="top-position-wrapper">
                                {user.medal ? (
                                    <div className={`medal medal-${user.medal}`}>
                                        {user.position === 1 ? '🥇' : user.position === 2 ? '🥈' : '🥉'}
                                    </div>
                                ) : (
                                    <span className="position-number">{user.position}</span>
                                )}
                                <Avatar size={48} src={user.avatar} className="top-avatar" />
                            </div>
                        }
                        after={
                            <div className="top-score-wrapper">
                                <span className="top-score">{user.achievementsCount}</span>
                                <span className="top-score-label">достижений</span>
                            </div>
                        }
                        subtitle={
                            <span style={{ color: facultyColors[user.faculty] || '#999' }}>
                                {user.faculty}
                            </span>
                        }
                    >
                        <span className="top-name">{user.name}</span>
                    </Cell>
                ))}
            </div>
        </Group>
    );
};