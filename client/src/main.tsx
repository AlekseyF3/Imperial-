import React from 'react';
import ReactDOM from 'react-dom/client';
import { AppConfig } from './AppConfig';
import '@vkontakte/vkui/dist/vkui.css';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
    <React.StrictMode>
        <AppConfig />
    </React.StrictMode>
);