import { Search, MoreVertical, ArrowLeft } from "lucide-react";

interface CabecalhoChatProps {
    nomeChat: string;
    aoVoltar?: () => void;
}

export function CabecalhoChat({ nomeChat, aoVoltar }: CabecalhoChatProps) {
    return (
        <div className="h-16 px-4 bg-[hsl(var(--header-bg))] flex items-center justify-between border-b border-border z-10 shrink-0">
            <div className="flex items-center gap-3">
                {aoVoltar && (
                    <button onClick={aoVoltar} className="md:hidden text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                )}
                <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-300 font-bold">
                    {nomeChat?.substring(0, 1) || "?"}
                </div>
                <div>
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100">{nomeChat}</h3>
                    <p className="text-xs text-slate-500">Online</p>
                </div>
            </div>
            <div className="flex items-center gap-4 text-slate-500">
                <Search className="w-5 h-5 cursor-pointer hover:text-slate-700 dark:hover:text-slate-300" />
                <MoreVertical className="w-5 h-5 cursor-pointer hover:text-slate-700 dark:hover:text-slate-300" />
            </div>
        </div>
    );
}
