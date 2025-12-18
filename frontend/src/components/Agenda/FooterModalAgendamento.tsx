import { Trash } from "lucide-react";
import { Agendamento } from "@/hooks/useAgendamento";

interface FooterModalAgendamentoProps {
    eventoExistente?: Agendamento;
    aoFechar: () => void;
    aoDeletar: (id: number) => void;
    formId: string;
}

export function FooterModalAgendamento({ eventoExistente, aoFechar, aoDeletar, formId }: FooterModalAgendamentoProps) {
    return (
        <div className="p-6 border-t border-border bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center translate-y-0">
            <div>
                {eventoExistente && (
                    <button
                        type="button"
                        onClick={() => {
                            if (confirm('Tem certeza que deseja excluir esse agendamento?')) {
                                aoDeletar(eventoExistente.id);
                                aoFechar();
                            }
                        }}
                        className="group p-2.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        title="Excluir Agendamento"
                    >
                        <Trash className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    </button>
                )}
            </div>

            <div className="flex gap-3">
                <button
                    type="button"
                    onClick={aoFechar}
                    className="px-5 py-2.5 text-slate-600 hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 rounded-xl font-medium transition-all"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    form={formId}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-md shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                    Salvar Agendamento
                </button>
            </div>
        </div>
    );
}
