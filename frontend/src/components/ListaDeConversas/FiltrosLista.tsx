import { cn } from "@/lib/utils";
import { FilterMode } from "./types";

interface FiltrosListaProps {
    currentMode: FilterMode;
    onModeChange: (mode: FilterMode) => void;
}

export function FiltrosLista({ currentMode, onModeChange }: FiltrosListaProps) {
    return (
        <div className="flex justify-around bg-slate-200 dark:bg-slate-800 rounded-lg p-1">
            <button
                className={cn(
                    "flex-1 text-center py-1.5 text-xs font-medium rounded-md transition-all",
                    currentMode === 'ALL'
                        ? "bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                )}
                onClick={() => onModeChange('ALL')}
            >
                Tudo
            </button>
            <button
                className={cn(
                    "flex-1 text-center py-1.5 text-xs font-medium rounded-md transition-all",
                    currentMode === 'UNREAD'
                        ? "bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm text-green-600 dark:text-green-400"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                )}
                onClick={() => onModeChange('UNREAD')}
            >
                Não Lidas
            </button>
            <button
                className={cn(
                    "flex-1 text-center py-1.5 text-xs font-medium rounded-md transition-all",
                    currentMode === 'GROUPS'
                        ? "bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                )}
                onClick={() => onModeChange('GROUPS')}
            >
                Grupos
            </button>
        </div>
    );
}
