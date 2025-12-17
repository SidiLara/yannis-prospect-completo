import { Zap, Users, Smartphone, LogOut, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface FormularioCampanhaProps {
    numeros: string;
    setNumeros: (v: string) => void;
    mensagens: string[];
    setMensagens: (v: string[]) => void;
    indiceMensagemSelecionada: number;
    setIndiceMensagemSelecionada: (i: number) => void;
    midia: File | null;
    setMidia: (f: File | null) => void;
    minDelay: number;
    setMinDelay: (v: number) => void;
    maxDelay: number;
    setMaxDelay: (v: number) => void;
    aoEnviar: () => void;
    aoAbrirImportacao: () => void;
    status: string;
}

export function FormularioCampanha({
    numeros, setNumeros,
    mensagens, setMensagens,
    indiceMensagemSelecionada, setIndiceMensagemSelecionada,
    midia, setMidia,
    minDelay, setMinDelay,
    maxDelay, setMaxDelay,
    aoEnviar,
    aoAbrirImportacao,
    status
}: FormularioCampanhaProps) {
    return (
        <div className="flex-1 p-8 space-y-6">
            <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Delay Mínimo</label>
                    <div className="relative">
                        <input
                            type="number"
                            value={minDelay}
                            onChange={e => setMinDelay(Number(e.target.value))}
                            className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-slate-800 dark:text-slate-200 font-mono text-sm focus:ring-2 focus:ring-primary/50 transition-all"
                        />
                        <span className="absolute right-4 top-3 text-xs text-slate-400 pointer-events-none">seg</span>
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Delay Máximo</label>
                    <div className="relative">
                        <input
                            type="number"
                            value={maxDelay}
                            onChange={e => setMaxDelay(Number(e.target.value))}
                            className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-slate-800 dark:text-slate-200 font-mono text-sm focus:ring-2 focus:ring-primary/50 transition-all"
                        />
                        <span className="absolute right-4 top-3 text-xs text-slate-400 pointer-events-none">seg</span>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lista de Contatos</label>
                    <button
                        onClick={aoAbrirImportacao}
                        className="text-xs font-semibold text-green-600 hover:text-green-700 bg-green-50 hover:bg-green-100 px-2.5 py-1 rounded-md transition-colors flex items-center gap-1"
                    >
                        <Users className="w-3 h-3" />
                        Importar de Grupo
                    </button>
                </div>
                <textarea
                    value={numeros}
                    onChange={e => setNumeros(e.target.value)}
                    className="w-full h-40 bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 text-slate-800 dark:text-slate-200 font-mono text-sm focus:ring-2 focus:ring-primary/50 transition-all resize-none placeholder:text-slate-400"
                    placeholder="5511999999999&#10;5511888888888"
                />
            </div>

            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mensagem (Variações)</label>

                {/* Tabs */}
                <div className="flex gap-2 mb-2">
                    {[0, 1, 2].map((index) => (
                        <button
                            key={index}
                            onClick={() => setIndiceMensagemSelecionada(index)}
                            className={cn(
                                "flex-1 py-2 text-xs font-bold rounded-lg transition-colors border",
                                indiceMensagemSelecionada === index
                                    ? "bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-transparent"
                                    : "bg-transparent text-slate-500 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                            )}
                        >
                            Opção {index + 1}
                        </button>
                    ))}
                </div>

                <textarea
                    value={mensagens[indiceMensagemSelecionada]}
                    onChange={e => {
                        const novasMensagens = [...mensagens];
                        novasMensagens[indiceMensagemSelecionada] = e.target.value;
                        setMensagens(novasMensagens);
                    }}
                    className="w-full h-32 bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-primary/50 transition-all resize-none placeholder:text-slate-400"
                    placeholder={`Escreva a opção ${indiceMensagemSelecionada + 1} da mensagem...`}
                />
                <p className="text-[10px] text-slate-400">
                    Preencha múltiplas opções para o sistema alternar aleatoriamente e reduzir risco de bloqueio.
                </p>
            </div>

            <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Imagem (Opcional)</label>
                <div className="relative">
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setMidia(e.target.files ? e.target.files[0] : null)}
                        className="hidden"
                        id="media-upload"
                    />
                    <label
                        htmlFor="media-upload"
                        className={cn(
                            "w-full h-12 flex items-center justify-center gap-2 border-2 border-dashed rounded-xl cursor-pointer transition-colors",
                            midia
                                ? "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300"
                                : "border-slate-200 dark:border-slate-800 text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                        )}
                    >
                        {midia ? (
                            <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span className="text-sm font-medium truncate max-w-[200px]">{midia.name}</span>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setMidia(null);
                                    }}
                                    className="p-1 hover:bg-black/10 rounded-full"
                                >
                                    <LogOut className="w-4 h-4" />
                                </button>
                            </>
                        ) : (
                            <>
                                <Smartphone className="w-4 h-4" />
                                <span className="text-sm font-medium">Clique para selecionar imagem</span>
                            </>
                        )}
                    </label>
                </div>
            </div>

            <div className="pt-2">
                <button
                    onClick={aoEnviar}
                    disabled={status !== 'PRONTO' && status !== 'READY'}
                    className="w-full bg-slate-900 dark:bg-green-600 text-white font-bold h-14 rounded-xl hover:bg-slate-800 dark:hover:bg-green-500 transition-all shadow-lg shadow-slate-900/10 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-base"
                >
                    <div className="p-1 bg-white/20 rounded-full">
                        <Zap className="w-4 h-4" />
                    </div>
                    Iniciar Disparos
                </button>
            </div>
        </div>
    );
}
