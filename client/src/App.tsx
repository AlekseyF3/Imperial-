import { useState, useEffect } from 'react';
import {
    AppRoot,
    SplitCol,
    SplitLayout,
    View,
    Panel,
    PanelHeader,
    ModalRoot,
    ModalPage,
    ModalPageHeader,
    Group,
    Cell,
    Avatar,
    Tabbar,
    TabbarItem,
    useAdaptivityConditionalRender,
    Header,
    Div,
} from '@vkontakte/vkui';
import {
    Icon28UserCircleOutline,
    Icon28ShoppingCartOutline,
    Icon28BankOutline,
    Icon28CupOutline,
    Icon28SettingsOutline,
} from '@vkontakte/icons';
import { ProfilePage } from './pages/ProfilePage';
import { ShopPage } from './pages/ShopPage';
import { BankPage } from './pages/BankPage';
import { TopsPage } from './pages/TopsPage';
import { AdminPage } from './pages/AdminPage';
import { api } from './api/client';
import { Achievement } from './types';
import '@vkontakte/vkui/dist/vkui.css';

export const App = () => {
    const [activePanel, setActivePanel] = useState('profile');
    const [activeModal, setActiveModal] = useState<string | null>(null);
    const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const { viewWidth } = useAdaptivityConditionalRender();

    useEffect(() => {
        api.checkAdmin().then(data => setIsAdmin(data.isAdmin)).catch(() => { });
    }, []);

    const openAchievement = (ach: Achievement) => {
        setSelectedAchievement(ach);
        setActiveModal('achievement');
    };

    const modal = (
        <ModalRoot activeModal={activeModal} onClose={() => setActiveModal(null)}>
            <ModalPage
                id="achievement"
                onClose={() => setActiveModal(null)}
                header={<ModalPageHeader>{selectedAchievement?.title || ''}</ModalPageHeader>}
            >
                <Group>
                    <Cell
                        before={
                            <Avatar size={72} src={selectedAchievement?.icon_url || undefined}>
                                {!selectedAchievement?.icon_url && '🏆'}
                            </Avatar>
                        }
                        subtitle={selectedAchievement?.is_unlocked ? '✅ Получено' : '🔒 Не получено'}
                    >
                        {selectedAchievement?.description || ''}
                    </Cell>
          
                    <Group header={<Header>Как получить</Header>}>
                        <Div>
                            <p style={{ color: '#ccc', lineHeight: 1.6 }}>
                                {selectedAchievement?.how_to_get || 'Описание процесса получения...'}
                            </p>
                        </Div>
                    </Group>
          
                    {selectedAchievement?.unlocked_at ? (
                        <Cell subtitle="Дата получения">
                            {new Date(selectedAchievement.unlocked_at).toLocaleDateString('ru-RU')}
                        </Cell>
                    ) : (
                        <></>
                    )}
                </Group>
            </ModalPage>
        </ModalRoot>
    );

    return (
        <AppRoot>
            <SplitLayout
                modal={modal}
                header={!viewWidth.tabletPlus ? <PanelHeader /> : <></>}
            >
                <SplitCol>
                    <View activePanel={activePanel}>
                        <Panel id="profile">
                            <PanelHeader>Хогвартс - Профиль</PanelHeader>
                            <ProfilePage onAchievementClick={openAchievement} />
                        </Panel>
                        <Panel id="shop">
                            <PanelHeader>Магазин</PanelHeader>
                            <ShopPage />
                        </Panel>
                        <Panel id="bank">
                            <PanelHeader>Банк</PanelHeader>
                            <BankPage />
                        </Panel>
                        <Panel id="tops">
                            <PanelHeader>Топы</PanelHeader>
                            <TopsPage />
                        </Panel>
                        {isAdmin ? (
                            <Panel id="admin">
                                <PanelHeader>Админ</PanelHeader>
                                <AdminPage />
                            </Panel>
                        ) : (
                            <></>
                        )}
                    </View>
                    <Tabbar>
                        <TabbarItem
                            selected={activePanel === 'profile'}
                            onClick={() => setActivePanel('profile')}
                        >
                            <Icon28UserCircleOutline />
                        </TabbarItem>
                        <TabbarItem
                            selected={activePanel === 'shop'}
                            onClick={() => setActivePanel('shop')}
                        >
                            <Icon28ShoppingCartOutline />
                        </TabbarItem>
                        <TabbarItem
                            selected={activePanel === 'bank'}
                            onClick={() => setActivePanel('bank')}
                        >
                            <Icon28BankOutline />
                        </TabbarItem>
                        <TabbarItem
                            selected={activePanel === 'tops'}
                            onClick={() => setActivePanel('tops')}
                        >
                            <Icon28CupOutline />
                        </TabbarItem>
                        {isAdmin ? (
                            <TabbarItem
                                selected={activePanel === 'admin'}
                                onClick={() => setActivePanel('admin')}
                            >
                                <Icon28SettingsOutline />
                            </TabbarItem>
                        ) : (
                            <></>
                        )}
                    </Tabbar>
                </SplitCol>
            </SplitLayout>
        </AppRoot>
    );
};