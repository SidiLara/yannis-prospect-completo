import { MessageCircle } from 'lucide-react';
import { Agendamento } from '@/hooks/useAgendamento';

interface InfoClienteProps {
    nomeContato?: string;
    eventoExistente?: Agendamento;
    aoIrParaConversa?: () => void;
}

export function InfoCliente({ nomeContato, eventoExistente, aoIrParaConversa }: InfoClienteProps) {
    if (!nomeContato && (!eventoExistente?.contato_id || !aoIrParaConversa)) {
        return null;
    }

    return (
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-800 flex items-center justify-between">
            <div>
                <span className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide">Cliente Vinculado</span>
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {nomeContato || (eventoExistente?.contato_id ? `ID: ${eventoExistente.contato_id.split('@')[0]}` : 'Desconhecido')}
                </p>
            </div>
            {aoIrParaConversa && (
                <button
                    type="button"
                    onClick={aoIrParaConversa}
                    className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 text-blue-600 dark:text-blue-400 text-sm font-medium rounded-lg border border-blue-200 dark:border-blue-700 shadow-sm transition-all"
                >
                    <MessageCircle className="w-4 h-4" />
                    Ir para Conversa
                </button>
            )}
        </div>
    );
}
