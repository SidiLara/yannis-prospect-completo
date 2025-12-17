import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, AlertCircle, HelpCircle, X } from "lucide-react";

export type TipoModal = 'sucesso' | 'erro' | 'info' | 'pergunta';

interface ModalConfirmacaoProps {
    aberto: boolean;
    titulo: string;
    mensagem: string;
    tipo?: TipoModal;
    textoBotaoConfirmar?: string;
    textoBotaoCancelar?: string;
    aoConfirmar?: () => void;
    aoFechar: () => void;
}

export function ModalConfirmacao({
    aberto,
    titulo,
    mensagem,
    tipo = 'info',
    textoBotaoConfirmar = 'OK',
    textoBotaoCancelar = 'Cancelar',
    aoConfirmar,
    aoFechar
}: ModalConfirmacaoProps) {

    const icones = {
        sucesso: <CheckCircle2 className="w-12 h-12 text-green-500" />,
        erro: <AlertCircle className="w-12 h-12 text-red-500" />,
        info: <AlertTriangle className="w-12 h-12 text-blue-500" />,
        pergunta: <HelpCircle className="w-12 h-12 text-amber-500" />
    };

    const coresBotao = {
        sucesso: "bg-green-600 hover:bg-green-700 focus:ring-green-500",
        erro: "bg-red-600 hover:bg-red-700 focus:ring-red-500",
        info: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500",
        pergunta: "bg-amber-600 hover:bg-amber-700 focus:ring-amber-500"
    };

    return (
        <AnimatePresence>
            {aberto && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]" onClick={aoFechar}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.90, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-slate-100 dark:border-slate-800"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="p-6 flex flex-col items-center text-center gap-4">
                            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-2xl shadow-sm">
                                {icones[tipo]}
                            </div>

                            <div className="space-y-2">
                                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 leading-tight">
                                    {titulo}
                                </h3>
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    {mensagem}
                                </p>
                            </div>

                            <div className="flex gap-3 w-full mt-4">
                                {(tipo === 'pergunta' || aoConfirmar) && (
                                    <button
                                        onClick={aoFechar}
                                        className="flex-1 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                                    >
                                        {textoBotaoCancelar}
                                    </button>
                                )}
                                <button
                                    onClick={() => {
                                        if (aoConfirmar) aoConfirmar();
                                        aoFechar();
                                    }}
                                    className={`flex-1 px-4 py-2.5 text-white font-bold rounded-xl shadow-lg shadow-black/5 transition-all active:scale-95 ${coresBotao[tipo]}`}
                                >
                                    {textoBotaoConfirmar}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
