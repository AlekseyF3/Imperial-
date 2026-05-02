import vkBridge, { parseURLSearchParamsForGetLaunchParams } from '@vkontakte/vk-bridge';
import { useAppearance, useInsets } from '@vkontakte/vk-bridge-react';
import { ConfigProvider, AdaptivityProvider, AppRoot } from '@vkontakte/vkui';
import { App } from './App';
import '@vkontakte/vkui/dist/vkui.css';

export const AppConfig = () => {
    const vkBridgeAppearance = useAppearance() || undefined;
    const vkBridgeInsets = useInsets() || undefined;
    const { vk_platform } = parseURLSearchParamsForGetLaunchParams(window.location.search);

    return (
        <ConfigProvider
            colorScheme={vkBridgeAppearance}
            platform={vk_platform === 'desktop_web' ? 'vkcom' : undefined}
            isWebView={vkBridge.isWebView()}
            hasCustomPanelHeaderAfter={true}
        >
            <AdaptivityProvider>
                <AppRoot safeAreaInsets={vkBridgeInsets}>
                    <App />
                </AppRoot>
            </AdaptivityProvider>
        </ConfigProvider>
    );
};