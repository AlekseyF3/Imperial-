export interface Achievement {
    id: number;
    slug: string;
    title: string;
    description: string;
    how_to_get: string;
    icon_url: string;
    is_unlocked: boolean;
    unlocked_at: string | null;
}

export interface UserData {
    id: number;
    first_name: string;
    last_name: string;
    avatar_url: string;
    faculty: string;
    course: number;
    impics: number;
    stars: number;
}

export interface PrivilegeItem {
    id: number;
    name: string;
    price: number;
    image: string;
    description: string;
    duration: string;
    category: string;
}

export interface BankOperation {
    id: number;
    date: string;
    title: string;
    amount: number;
    type: 'income' | 'expense';
}

export interface TopUserData {
    vk_id: number;
    first_name: string;
    last_name: string;
    faculty: string;
    avatar_url: string;
    achievements_count: string;
}