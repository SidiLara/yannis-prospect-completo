import { cn } from "@/lib/utils";
import { FilterMode } from "./types";
import { Tag } from "lucide-react";

interface FiltrosListaProps {
    currentMode: FilterMode;
    onModeChange: (mode: FilterMode) => void;
    labels?: { name: string; color?: string }[];
}

export function FiltrosLista({ currentMode, onModeChange, labels = [] }: FiltrosListaProps) {
    const filters = [
        { id: 'ALL', label: 'Tudo' },
        { id: 'UNREAD', label: 'Não Lidas' },
        { id: 'GROUPS', label: 'Grupos' },
    ];

    return (
        <div className="flex gap-2 overflow-x-auto pb-2 px-1 scrollbar-hide mask-fade-right">
            {/* Filtros Padrão */}
            {filters.map((filter) => (
                <button
                    key={filter.id}
                    onClick={() => onModeChange(filter.id)}
                    className={cn(
                        "whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium border transition-all",
                        currentMode === filter.id
                            ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100"
                            : "bg-transparent border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    )}
                >
                    {filter.label}
                </button>
            ))}

            {/* Divisor se houver labels */}
            {labels.length > 0 && <div className="w-px h-6 bg-slate-300 dark:bg-slate-700 self-center shrink-0 mx-1" />}

            {/* Filtros de Etiquetas */}
            {labels.map((label) => (
                <button
                    key={label.name}
                    onClick={() => onModeChange(label.name)}
                    className={cn(
                        "whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium border transition-all flex items-center gap-1.5",
                        currentMode === label.name
                            ? "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-blue-500 dark:border-blue-400"
                            : "bg-transparent border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    )}
                >
                    <Tag className="w-3 h-3" />
                    {label.name}
                </button>
            ))}
        </div>
    );
}
