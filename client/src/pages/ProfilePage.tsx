import { useState, useEffect } from 'react';
import {
    Group,
    Header,
    Avatar,
    Div,
    Spinner,
} from '@vkontakte/vkui';
import { api } from '../api/client';
import { Achievement, UserData } from '../types';
import './ProfilePage.css';

interface ProfilePageProps {
    onAchievementClick: (ach: Achievement) => void;
}

export const ProfilePage = ({ onAchievementClick }: ProfilePageProps) => {
    const [user, setUser] = useState<UserData | null>(null);
    const [achievements, setAchievements] = useState<Achievement[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const data = await api.getProfile();
            setUser(data.user);
            setAchievements(data.achievements);
        } catch (err) {
            console.error('Failed to load profile:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Spinner size="l" />;
    if (!user) return <Div>Ошибка загрузки профиля</Div>;

    const facultyNames: Record<string, string> = {
        gryffindor: 'Гриффиндор',
        slytherin: 'Слизерин',
        ravenclaw: 'Когтевран',
        hufflepuff: 'Пуффендуй'
    };

    const facultyColors: Record<string, string> = {
        gryffindor: '#740001',
        slytherin: '#1a472a',
        ravenclaw: '#0e1a40',
        hufflepuff: '#ecb939'
    };

    return (
        <>
            <Group>
                <Div className="profile-header" style={{ background: facultyColors[user.faculty] }}>
                    <Avatar size={96} src={user.avatar_url} className="profile-avatar" />
                    <div className="profile-info">
                        <h2 className="profile-name">
                            {user.first_name}<br />{user.last_name}
                        </h2>
                        <p className="profile-faculty">
                            {facultyNames[user.faculty]}, {user.course} курс
                        </p>
            
                        <div className="profile-balance">
                            <span className="balance-icon">💎</span>
                            <span className="balance-amount">{user.impics.toLocaleString()}</span>
                            <span className="balance-label">импиков</span>
                        </div>

                        <div className="profile-stars">
                            {[...Array(7)].map((_, i) => (
                                <div 
                                    key={i} 
                                    className={`star ${i < user.stars ? 'star-active' : 'star-inactive'}`}
                                />
                            ))}
                        </div>
                    </div>
                </Div>
            </Group>

            <Group header={<Header>Достижения</Header>}>
                <Div className="achievements-grid">
                    {achievements.map(ach => (
                        <div 
                            key={ach.id} 
                            className={`achievement-card ${!ach.is_unlocked ? 'achievement-locked' : ''}`}
                            onClick={() => onAchievementClick(ach)}
                        >
                            <div className="achievement-icon-wrapper">
                                {ach.icon_url ? (
                                    <img src={ach.icon_url} alt={ach.title} className="achievement-icon" />
                                ) : (
                                    <div className="achievement-icon-placeholder">🏆</div>
                                )}
                            </div>
                            <span className="achievement-title">{ach.title}</span>
                            {!ach.is_unlocked && <span className="achievement-lock">🔒</span>}
                        </div>
                    ))}
                </Div>
            </Group>
        </>
    );
};