import { useState, useEffect } from 'react';
import {
    Group,
    Header,
    Tabs,
    TabsItem,
    Cell,
    Button,
    FormItem,
    Input,
    Div,
    Avatar,
} from '@vkontakte/vkui';
import { Icon24Send } from '@vkontakte/icons';
import { api } from '../api/client';
import './BankPage.css';

interface Transaction {
    id: number;
    date: string;
    title: string;
    amount: number;
    type: 'income' | 'expense';
}

export const BankPage = () => {
    const [activeTab, setActiveTab] = useState<'balance' | 'deposits' | 'locations'>('balance');
    const [transferTo, setTransferTo] = useState('');
    const [transferAmount, setTransferAmount] = useState('');
    const [balance, setBalance] = useState(0);
    const [transactions, setTransactions] = useState<Transaction[]>([]);

    useEffect(() => {
        loadBankData();
    }, []);

    const loadBankData = async () => {
        try {
            const data = await api.getBankData();
            setBalance(data.balance);
            setTransactions(data.transactions);
        } catch (err) {
            console.error('Failed to load bank data:', err);
        }
    };

    const handleTransfer = async () => {
        const amount = parseInt(transferAmount);
        if (!transferTo || !amount || amount <= 0) {
            alert('Введите корректные данные!');
            return;
        }
        if (amount > balance) {
            alert('Недостаточно импиков!');
            return;
        }
    
        try {
            await api.transfer(parseInt(transferTo), amount);
            setBalance(b => b - amount);
            alert(`Переведено ${amount} импиков пользователю ${transferTo}`);
            setTransferTo('');
            setTransferAmount('');
            loadBankData();
        } catch (err) {
            alert('Ошибка перевода: ' + (err as Error).message);
        }
    };

    return (
        <Group>
            <Tabs>
                <TabsItem selected={activeTab === 'balance'} onClick={() => setActiveTab('balance')}>
                    Баланс
                </TabsItem>
                <TabsItem selected={activeTab === 'deposits'} onClick={() => setActiveTab('deposits')}>
                    Депозиты
                </TabsItem>
                <TabsItem selected={activeTab === 'locations'} onClick={() => setActiveTab('locations')}>
                    Локации
                </TabsItem>
            </Tabs>

            {activeTab === 'balance' && (
                <>
                    <Div className="bank-balance-card">
                        <div className="balance-display">
                            <span className="balance-number">{balance.toLocaleString()}</span>
                            <span className="balance-currency">💎 импиков</span>
                        </div>
                        <p className="balance-hint">Внутренняя валюта группы Хогвартс</p>
                    </Div>

                    <Group header={<Header>Перевод импиков</Header>}>
                        <FormItem top="ID получателя (vk.com/id...)">
                            <Input 
                                value={transferTo} 
                                onChange={(e) => setTransferTo(e.target.value)} 
                                placeholder="id123456 или @username" 
                            />
                        </FormItem>
                        <FormItem top="Сумма">
                            <Input 
                                type="number" 
                                value={transferAmount} 
                                onChange={(e) => setTransferAmount(e.target.value)} 
                                placeholder="100" 
                            />
                        </FormItem>
                        <FormItem>
                            <Button 
                                size="l" 
                                stretched 
                                onClick={handleTransfer}
                            >
                                <Icon24Send /> Перевести
                            </Button>
                        </FormItem>
                    </Group>

                    <Group header={<Header>История операций</Header>}>
                        {transactions.map(op => (
                            <Cell
                                key={op.id}
                                className="bank-operation"
                                after={
                                    <span className={`operation-amount ${op.amount > 0 ? 'income' : 'expense'}`}>
                                        {op.amount > 0 ? '+' : ''}{op.amount}
                                    </span>
                                }
                                subtitle={op.date}
                            >
                                {op.title}
                            </Cell>
                        ))}
                    </Group>
                </>
            )}

            {activeTab === 'deposits' && (
                <Div style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <Avatar size={56}>🏦</Avatar>
                    <h3 style={{ color: 'white', marginTop: 16 }}>Депозиты</h3>
                    <p style={{ color: '#999' }}>Вклады под проценты скоро появятся.</p>
                </Div>
            )}

            {activeTab === 'locations' && (
                <Div style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <Avatar size={56}>📍</Avatar>
                    <h3 style={{ color: 'white', marginTop: 16 }}>Локации</h3>
                    <p style={{ color: '#999' }}>Баланс в разных локациях Хогвартса.</p>
                </Div>
            )}
        </Group>
    );
};