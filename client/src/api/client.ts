const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

async function apiRequest(endpoint: string, options: RequestInit = {}) {
    const vkLaunchParams = new URLSearchParams(window.location.search);
    const vkUserId = vkLaunchParams.get('vk_user_id') || '123456';
    
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'vk_user_id': vkUserId,
            ...options.headers,
        },
    });
    
    if (!response.ok) {
        throw new Error(await response.text());
    }
    
    return response.json();
}

export const api = {
    getProfile: () => apiRequest('/auth', { method: 'POST', body: JSON.stringify({ vk_user_id: '123456' }) }),
    getAchievements: () => apiRequest('/achievements'),
    getPrivileges: () => apiRequest('/shop/privileges'),
    buyPrivilege: (privilegeId: number) => apiRequest('/shop/buy', {
        method: 'POST',
        body: JSON.stringify({ privilege_id: privilegeId }),
    }),
    getBankData: () => apiRequest('/bank'),
    transfer: (toVkId: number, amount: number) => apiRequest('/bank/transfer', {
        method: 'POST',
        body: JSON.stringify({ to_vk_id: toVkId, amount }),
    }),
    getTops: () => apiRequest('/tops'),
    checkAdmin: () => apiRequest('/admin/check'),
    giveImpics: (vkId: number, amount: number, reason: string) => apiRequest('/admin/give-impics', {
        method: 'POST',
        body: JSON.stringify({ vk_id: vkId, amount, reason }),
    }),
    giveAchievement: (vkId: number, slug: string) => apiRequest('/admin/give-achievement', {
        method: 'POST',
        body: JSON.stringify({ vk_id: vkId, achievement_slug: slug }),
    }),
};