import { useState, useEffect } from 'react';
import {
    Group,
    Header,
    FormItem,
    Input,
    Button,
    Div,
    Snackbar,
    Avatar,
} from '@vkontakte/vkui';
import { api } from '../api/client';

export const AdminPage = () => {
    const [isAdmin, setIsAdmin] = useState(false);
    const [vkId, setVkId] = useState('');
    const [amount, setAmount] = useState('');
    const [reason, setReason] = useState('');
    const [achievementSlug, setAchievementSlug] = useState('');
    const [snackbar, setSnackbar] = useState<JSX.Element | null>(null);

    useEffect(() => {
        checkAdmin();
    }, []);

    const checkAdmin = async () => {
        try {
            const data = await api.checkAdmin();
            setIsAdmin(data.isAdmin);
        } catch {
            setIsAdmin(false);
        }
    };

    const handleGiveImpics = async () => {
        try {
            await api.giveImpics(parseInt(vkId), parseInt(amount), reason);
            showSuccess('Импики начислены!');
        } catch (err) {
            showError('Ошибка: ' + (err as Error).message);
        }
    };

    const handleGiveAchievement = async () => {
        try {
            await api.giveAchievement(parseInt(vkId), achievementSlug);
            showSuccess('Достижение выдано!');
        } catch (err) {
            showError('Ошибка: ' + (err as Error).message);
        }
    };

    const showSuccess = (text: string) => {
        setSnackbar(
            <Snackbar onClose={() => setSnackbar(null)} before={<Avatar size={24}>✅</Avatar>}>
                {text}
            </Snackbar>
        );
    };

    const showError = (text: string) => {
        setSnackbar(
            <Snackbar onClose={() => setSnackbar(null)} before={<Avatar size={24}>❌</Avatar>}>
                {text}
            </Snackbar>
        );
    };

    if (!isAdmin) {
        return (
            <Group>
                <Div style={{ textAlign: 'center', padding: '40px' }}>
                    <h2>⛔ Доступ запрещён</h2>
                    <p>Эта страница только для администраторов.</p>
                </Div>
            </Group>
        );
    }

    return (
        <Group header={<Header>Админ-панель</Header>}>
            <Group header={<Header>Начислить импики</Header>}>
                <FormItem top="VK ID пользователя">
                    <Input value={vkId} onChange={e => setVkId(e.target.value)} placeholder="123456789" />
                </FormItem>
                <FormItem top="Сумма">
                    <Input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="100" />
                </FormItem>
                <FormItem top="Причина">
                    <Input value={reason} onChange={e => setReason(e.target.value)} placeholder="За активность" />
                </FormItem>
                <FormItem>
                    <Button size="l" stretched onClick={handleGiveImpics}>
                        Начислить
                    </Button>
                </FormItem>
            </Group>

            <Group header={<Header>Выдать достижение</Header>}>
                <FormItem top="VK ID пользователя">
                    <Input value={vkId} onChange={e => setVkId(e.target.value)} placeholder="123456789" />
                </FormItem>
                <FormItem top="Slug достижения">
                    <Input value={achievementSlug} onChange={e => setAchievementSlug(e.target.value)} placeholder="master-duelist" />
                </FormItem>
                <FormItem>
                    <Button size="l" stretched onClick={handleGiveAchievement}>
                        Выдать достижение
                    </Button>
                </FormItem>
            </Group>

            {snackbar}
        </Group>
    );
};