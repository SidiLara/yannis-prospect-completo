import { RefreshCw } from "lucide-react";

interface CabecalhoListaProps {
    isSelectionMode: boolean;
    selectedCount: number;
    appName?: string;
    onToggleSelectionMode: () => void;
    onConfirmSelection: () => void;
    onCancelSelection: () => void;
    onRefresh: () => void;
}

export function CabecalhoLista({
    isSelectionMode,
    selectedCount,
    appName = "Conversas",
    onToggleSelectionMode,
    onConfirmSelection,
    onCancelSelection,
    onRefresh
}: CabecalhoListaProps) {
    return (
        <div className="p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
                <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100">
                    {isSelectionMode ? `${selectedCount} selecionados` : appName}
                </h2>
            </div>

            <div className="flex items-center gap-1">
                {isSelectionMode ? (
                    <>
                        <button
                            onClick={onConfirmSelection}
                            className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-full hover:bg-green-700 transition w-full whitespace-nowrap"
                        >
                            Adicionar
                        </button>
                        <button
                            onClick={onCancelSelection}
                            className="p-2 text-slate-500 hover:text-red-500 transition"
                        >
                            <span className="text-xs font-bold">✕</span>
                        </button>
                    </>
                ) : (
                    <button
                        onClick={onToggleSelectionMode}
                        className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors text-xs font-medium text-slate-500"
                        title="Selecionar Vários"
                    >
                        Selecionar
                    </button>
                )}

                {!isSelectionMode && (
                    <button onClick={onRefresh} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors" title="Atualizar">
                        <RefreshCw className="w-4 h-4 text-slate-500" />
                    </button>
                )}
            </div>
        </div>
    );
}
