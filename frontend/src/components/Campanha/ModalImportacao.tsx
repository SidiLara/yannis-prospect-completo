import { LogOut } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ModalImportacaoProps {
    aberto: boolean;
    aoFechar: () => void;
    chats: any[];
    excluirAdmins: boolean;
    setExcluirAdmins: (v: boolean) => void;
    aoImportar: (idGrupo: string) => void;
}

export function ModalImportacao({ aberto, aoFechar, chats, excluirAdmins, setExcluirAdmins, aoImportar }: ModalImportacaoProps) {
    return (
        <AnimatePresence>
            {aberto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={aoFechar}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-800"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="p-4 border-b border-border bg-slate-50 dark:bg-slate-950 flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-slate-800 dark:text-slate-100">Importar do Grupo</h3>
                                <button onClick={aoFechar} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                                    <LogOut className="w-5 h-5 rotate-180" />
                                </button>
                            </div>
                            <div className="flex items-center gap-2 px-1">
                                <input
                                    type="checkbox"
                                    id="exclude-admins"
                                    checked={excluirAdmins}
                                    onChange={(e) => setExcluirAdmins(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-green-600 focus:ring-green-500"
                                />
                                <label htmlFor="exclude-admins" className="text-sm text-slate-600 dark:text-slate-300 select-none cursor-pointer">
                                    Excluir administradores da importação
                                </label>
                            </div>
                        </div>
                        <div className="p-2 h-96 overflow-y-auto">
                            {chats.filter(c => c.isGroup).length === 0 ? (
                                <div className="text-center p-8 text-slate-500">Nenhum grupo encontrado.</div>
                            ) : (
                                chats.filter(c => c.isGroup).map(chat => (
                                    <button
                                        key={chat.id}
                                        onClick={() => aoImportar(chat.id)}
                                        className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors text-left group"
                                    >
                                        <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-500 font-bold shrink-0">
                                            {chat.name.substring(0, 1)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between">
                                                <div className="font-semibold text-slate-900 dark:text-slate-100 truncate pr-2">{chat.name}</div>
                                                {chat.participantsCount > 0 && (
                                                    <span className="shrink-0 px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                                                        {chat.participantsCount}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-xs text-slate-500 group-hover:text-green-600 transition-colors">Clique para importar</div>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
