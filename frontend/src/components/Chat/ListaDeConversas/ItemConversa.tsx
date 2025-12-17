import { cn } from "@/lib/utils";
import { Chat } from "./types";

interface ItemConversaProps {
    chat: Chat;
    isActive: boolean;
    isSelectionMode: boolean;
    isSelected: boolean;
    onSelect: () => void;
    onToggleSelection: () => void;
}

function getTimeSince(timestamp: number) {
    const now = Math.floor(Date.now() / 1000);
    const diff = now - timestamp;

    if (diff < 60) return "agora";
    if (diff < 3600) return `${Math.floor(diff / 60)}m`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
    return `${Math.floor(diff / 86400)}d`;
}

export function ItemConversa({
    chat,
    isActive,
    isSelectionMode,
    isSelected,
    onSelect,
    onToggleSelection
}: ItemConversaProps) {
    return (
        <div
            className={cn(
                "w-full flex items-center gap-3 p-3 transition-all text-left border-b border-border/40 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer relative",
                isActive && !isSelectionMode
                    ? "bg-slate-100 dark:bg-slate-800"
                    : "",
                isSelectionMode && isSelected && "bg-green-50 dark:bg-green-900/10"
            )}
            onClick={() => {
                if (isSelectionMode) {
                    onToggleSelection();
                } else {
                    onSelect();
                }
            }}
        >
            {/* Interactive selection indicator */}
            {isSelectionMode && (
                <div className={cn(
                    "w-5 h-5 rounded border flex items-center justify-center transition-all shrink-0",
                    isSelected
                        ? "bg-green-600 border-green-600"
                        : "border-slate-300 dark:border-slate-600"
                )}>
                    {isSelected && <div className="w-2 h-2 bg-white rounded-full" />}
                </div>
            )}

            {/* Active Indicator Bar */}
            {!isSelectionMode && isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500" />
            )}

            <div className={cn(
                "h-12 w-12 rounded-full flex items-center justify-center shrink-0 border border-border relative overflow-hidden",
                isActive ? "bg-white dark:bg-slate-700" : "bg-slate-100 dark:bg-slate-800"
            )}>
                {/* Simple Avatar Placeholder */}
                <span className="font-bold text-lg text-slate-400 select-none">
                    {chat.name.substring(0, 1).toUpperCase()}
                </span>
            </div>

            <div className="flex-1 min-w-0 select-none pl-1">
                <div className="flex justify-between items-center mb-1">
                    <span className={cn(
                        "font-semibold truncate text-[15px]",
                        (isActive || isSelected) ? "text-slate-900 dark:text-white" : "text-slate-700 dark:text-slate-200"
                    )}>{chat.name}</span>
                    {chat.lastMessage && !isSelectionMode && (
                        <div className="flex items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                                {getTimeSince(chat.lastMessage.timestamp)}
                            </span>
                            <span className={cn(
                                "text-[11px]",
                                chat.unreadCount > 0 ? "text-green-600 font-bold" : "text-slate-400"
                            )}>
                                {new Date(chat.lastMessage.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    )}
                </div>

                <div className="flex justify-between items-start">
                    <div className="flex flex-col max-w-[85%]">
                        <p className="text-[13px] text-slate-500 dark:text-slate-400 truncate leading-snug">
                            {chat.lastMessage?.body || "Inicie uma conversa"}
                        </p>

                        {/* Labels Row */}
                        {chat.labels && chat.labels.length > 0 && (
                            <div className="flex gap-1 mt-1.5 flex-wrap">
                                {chat.labels.slice(0, 3).map((label, idx) => (
                                    <span
                                        key={idx}
                                        className="px-1.5 py-0.5 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 text-[10px] rounded-[4px] font-medium truncate max-w-[80px]"
                                        title={label.name}
                                    >
                                        {label.name}
                                    </span>
                                ))}
                                {chat.labels.length > 3 && (
                                    <span className="text-[10px] text-slate-400">+{chat.labels.length - 3}</span>
                                )}
                            </div>
                        )}
                    </div>

                    {chat.unreadCount > 0 && !isSelectionMode && (
                        <span className="bg-green-500 text-white text-[10px] font-bold h-5 w-5 flex items-center justify-center rounded-full shrink-0 shadow-sm mt-0.5">
                            {chat.unreadCount}
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
}
