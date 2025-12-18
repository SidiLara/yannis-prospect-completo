import { useState, useMemo } from "react";
import { ChatListProps, FilterMode } from "./types";
import { CabecalhoLista } from "./CabecalhoLista";
import { BarraPesquisa } from "./BarraPesquisa";
import { FiltrosLista } from "./FiltrosLista";
import { ItemConversa } from "./ItemConversa";

export function ListaDeConversas({ chats, activeChatId, onSelectChat, onRefresh, onAddToCampaign }: ChatListProps) {
    const [searchTerm, setSearchTerm] = useState("");
    const [filterMode, setFilterMode] = useState<FilterMode>('ALL');
    const [selectionMode, setSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

    const toggleSelection = (chatId: string) => {
        const newSet = new Set(selectedIds);
        if (newSet.has(chatId)) {
            newSet.delete(chatId);
        } else {
            newSet.add(chatId);
        }
        setSelectedIds(newSet);
    };

    const handleConfirmSelection = () => {
        if (onAddToCampaign) {
            onAddToCampaign(Array.from(selectedIds));
        }
        setSelectionMode(false);
        setSelectedIds(new Set());
    };

    // Extrair etiquetas únicas
    const uniqueLabels = useMemo(() => {
        const labelsMap = new Map<string, { name: string, color?: string }>();
        chats.forEach(chat => {
            if (chat.labels) {
                chat.labels.forEach(label => {
                    if (!labelsMap.has(label.name)) {
                        labelsMap.set(label.name, label);
                    }
                });
            }
        });
        return Array.from(labelsMap.values());
    }, [chats]);

    const filteredChats = chats.filter(chat => {
        // 1. Text Search
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = chat.name.toLowerCase().includes(searchLower) ||
            chat.id.replace(/\D/g, '').includes(searchLower);

        // 2. Tab Filter / Label Filter
        let matchesFilter = true;

        if (filterMode === 'ALL') {
            matchesFilter = true;
        } else if (filterMode === 'UNREAD') {
            matchesFilter = chat.unreadCount > 0;
        } else if (filterMode === 'GROUPS') {
            matchesFilter = chat.isGroup;
        } else {
            // Assume que é o nome de uma Label
            matchesFilter = chat.labels?.some(l => l.name === filterMode) || false;
        }

        return matchesSearch && matchesFilter;
    });

    return (
        <div className="flex flex-col h-full overflow-hidden bg-white dark:bg-slate-950 border-r border-border">
            {/* Header Area */}
            <div className="flex flex-col border-b border-border bg-slate-50 dark:bg-slate-900 sticky top-0 z-10">

                <CabecalhoLista
                    isSelectionMode={selectionMode}
                    selectedCount={selectedIds.size}
                    appName="Conversas"
                    onToggleSelectionMode={() => setSelectionMode(true)}
                    onConfirmSelection={handleConfirmSelection}
                    onCancelSelection={() => { setSelectionMode(false); setSelectedIds(new Set()); }}
                    onRefresh={onRefresh}
                />

                <div className="px-4 pb-3 space-y-3">
                    <BarraPesquisa
                        value={searchTerm}
                        onChange={setSearchTerm}
                    />

                    <FiltrosLista
                        currentMode={filterMode}
                        onModeChange={setFilterMode}
                        labels={uniqueLabels}
                    />
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto mt-0 space-y-0 scrollbar-thin">
                {filteredChats.length === 0 && (
                    <div className="p-8 text-center text-slate-500 text-sm">
                        Nenhuma conversa encontrada.
                    </div>
                )}
                {filteredChats.map(chat => (
                    <ItemConversa
                        key={chat.id}
                        chat={chat}
                        isActive={activeChatId === chat.id}
                        isSelectionMode={selectionMode}
                        isSelected={selectedIds.has(chat.id)}
                        onSelect={() => onSelectChat(chat.id)}
                        onToggleSelection={() => toggleSelection(chat.id)}
                    />
                ))}
            </div>
        </div>
    )
}
