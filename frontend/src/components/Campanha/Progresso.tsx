import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";

interface ProgressoCampanhaProps {
    progresso: { total: number; enviadas: number; falhas: number };
    porcentagem: number;
    contagemRegressiva: number | null;
    aoResetar: () => void;
    estaCompleto: boolean;
}

export function ProgressoCampanha({ progresso, porcentagem, contagemRegressiva, aoResetar, estaCompleto }: ProgressoCampanhaProps) {
    return (
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-8 animate-in fade-in">
            {estaCompleto ? (
                <div className="h-24 w-24 bg-green-500 rounded-full flex items-center justify-center shadow-xl shadow-green-500/20 animate-bounce">
                    <CheckCircle2 className="w-12 h-12 text-white" />
                </div>
            ) : (
                <div className="w-full max-w-sm mx-auto space-y-6 animate-in fade-in">
                    <div className="relative w-full h-4 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <motion.div
                            className="absolute left-0 top-0 bottom-0 bg-green-500 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${porcentagem}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>

                    <div className="text-center space-y-2">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                            {porcentagem}% <span className="text-lg font-normal text-slate-400">Concluído</span>
                        </h3>
                        <p className="text-sm text-slate-500">
                            Processamos <b>{progresso.enviadas + progresso.falhas}</b> de <b>{progresso.total}</b> contatos.
                        </p>

                        {contagemRegressiva !== null && contagemRegressiva > 0 && (
                            <div className="pt-4">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 rounded-full text-xs font-semibold animate-pulse">
                                    Próximo envio em {contagemRegressiva}s
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {estaCompleto && (
                <button
                    onClick={aoResetar}
                    className="px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-semibold transition-colors"
                >
                    Novo Envio
                </button>
            )}
        </div>
    );
}
