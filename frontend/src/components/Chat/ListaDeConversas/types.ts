export interface Chat {
    id: string;
    name: string;
    unreadCount: number;
    lastMessage?: {
        body: string;
        timestamp: number;
    } | null;
    isGroup: boolean;
    labels?: { name: string, color?: any }[];
}

export type FilterMode = 'ALL' | 'UNREAD' | 'GROUPS' | string;

export interface ChatListProps {
    chats: Chat[];
    activeChatId?: string;
    onSelectChat: (chatId: string) => void;
    onRefresh: () => void;
    onAddToCampaign?: (selectedIds: string[]) => void;
}
