import { Agendamento } from "@/hooks/useAgendamento";

interface StatusAgendamentoProps {
    status: NonNullable<Agendamento['status']>;
    setStatus: (status: NonNullable<Agendamento['status']>) => void;
    eventoExistente?: Agendamento;
}

export function StatusAgendamento({ status, setStatus, eventoExistente }: StatusAgendamentoProps) {
    return (
        <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Status
            </label>
            <select
                value={status}
                onChange={e => setStatus(e.target.value as NonNullable<Agendamento['status']>)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
            >
                <option value="PENDENTE">🟡 Pendente</option>
                <option value="EFETIVADO">🟢 Efetivado</option>
                <option value="NAO_EFETIVADO">🔴 Não Efetivado</option>
                <option value="REAGENDADO">🔄 Reagendado (Cria Histórico)</option>
                <option value="FOLLOWUP">🔵 Follow-up</option>
                <option value="FECHADO">⚫ Fechado</option>
                <option value="PERDIDO">❌ Perdido</option>
            </select>
            {status === 'REAGENDADO' && eventoExistente && (
                <p className="text-xs text-blue-600 mt-1.5 bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg">
                    ℹ️ Ao salvar, este agendamento será mantido na data original e um <strong>novo agendamento</strong> será criado na nova data selecionada abaixo.
                </p>
            )}
        </div>
    );
}
