"use client";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { motion, AnimatePresence } from "framer-motion";
import { QrCode, Smartphone, Zap, MessageSquare, RefreshCw, LayoutDashboard, MessageCircle, LogOut, Loader2, CheckCircle2, Terminal, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ListaDeConversas } from "@/components/ListaDeConversas";
import { ChatWindow } from "@/components/ChatWindow";

// Initialize socket outside component
const socket = io("http://localhost:3001");

type ViewMode = 'DASHBOARD' | 'CHATS';

export default function Home() {
  const [activeView, setActiveView] = useState<ViewMode>('DASHBOARD');

  // Socket State
  const [status, setStatus] = useState("DESCONECTADO");
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [logs, setLogs] = useState<any[]>([]);

  // Chat State
  const [chats, setChats] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeMessages, setActiveMessages] = useState<any[]>([]);

  // Form State
  const [numbers, setNumbers] = useState("");
  const [message, setMessage] = useState("");
  const [minDelay, setMinDelay] = useState(10);
  const [maxDelay, setMaxDelay] = useState(30);

  // Progress State
  const [isSending, setIsSending] = useState(false);
  const [progress, setProgress] = useState({ total: 0, sent: 0, failed: 0 });

  // 1. Global Socket Connection & Status - Runs ONCE on mount
  useEffect(() => {
    const onConnect = () => {
      console.log("Conectado ao backend");
      socket.emit("request_status");
      socket.emit("request_chats"); // Also fetch chats on connect
    };

    const onStatus = (s: string) => {
      console.log("Status recebido:", s);
      setStatus(s === 'READY' ? 'PRONTO' : (s === 'DISCONNECTED' ? 'DESCONECTADO' : s));
    };

    const onQr = (qr: string | null) => setQrCode(qr);
    const onChatsList = (list: any[]) => setChats(list);

    socket.on("connect", onConnect);
    socket.on("status", onStatus);
    socket.on("qr", onQr);
    socket.on("chats_list", onChatsList);

    // Initial check
    if (socket.connected) {
      onConnect();
    } else {
      // Force connection logic if needed, though 'connect' should fire
      socket.connect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("status", onStatus);
      socket.off("qr", onQr);
      socket.off("chats_list", onChatsList);
    };
  }, []);

  // 2. Active Chat Messages Listener
  useEffect(() => {
    if (!activeChatId) return;

    const onMessagesList = ({ chatId, messages }: { chatId: string, messages: any[] }) => {
      if (chatId === activeChatId) {
        setActiveMessages(messages);
      }
    };

    socket.on("messages_list", onMessagesList);
    socket.emit('request_messages', { chatId: activeChatId }); // Fetch on switch

    return () => {
      socket.off("messages_list", onMessagesList);
    };
  }, [activeChatId]);

  // 3. Logs & Process Listener
  useEffect(() => {
    const onLogUpdate = (log: any) => {
      setLogs(prev => [log, ...prev].slice(0, 50));

      // Only update progress if we are actually sending
      // Note: We use a functional update for setProgress to avoid adding it to dependencies if possible, 
      // but since isSending is external, we should be careful. 
      // Actually, we can just update logs freely. Progress logic can be derived or handled here.
      if (isSending) {
        setProgress(prev => {
          const newSent = log.status === 'SUCCESS' ? prev.sent + 1 : prev.sent;
          const newFailed = log.status === 'FAILED' ? prev.failed + 1 : prev.failed;
          return { ...prev, sent: newSent, failed: newFailed };
        });
      }
    };

    socket.on("log_update", onLogUpdate);
    return () => {
      socket.off("log_update", onLogUpdate);
    };
  }, [isSending]);

  const handleSend = () => {
    if (!numbers || !message) return;
    const nums = numbers.split('\n').filter(n => n.trim().length > 0);

    if (nums.length === 0) return;

    setIsSending(true);
    setProgress({ total: nums.length, sent: 0, failed: 0 });

    socket.emit("send_mass", {
      numbers: nums,
      message,
      minDelay: parseInt(minDelay.toString()),
      maxDelay: parseInt(maxDelay.toString())
    });
  };

  const handleRestart = () => {
    if (confirm("Tem certeza? Isso irá desconectar a sessão atual.")) {
      socket.emit('restart_client');
    }
  };

  const resetProgress = () => {
    setIsSending(false);
    setProgress({ total: 0, sent: 0, failed: 0 });
    setNumbers("");
    setMessage("");
  }

  const percentage = progress.total > 0 ? Math.round(((progress.sent + progress.failed) / progress.total) * 100) : 0;
  const isComplete = progress.sent + progress.failed >= progress.total && progress.total > 0;

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden font-sans">
      {/* Universal Navigation Sidebar - High Contrast */}
      <div className="w-20 bg-slate-900 text-white flex flex-col items-center py-6 gap-6 shrink-0 z-30 shadow-xl">
        {/* Logo or Brand Icon placeholder */}
        <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-green-900/20">
          <Zap className="w-6 h-6 text-white" fill="white" />
        </div>

        <button
          onClick={() => setActiveView('DASHBOARD')}
          className={cn(
            "p-3 rounded-xl transition-all duration-200 group relative",
            activeView === 'DASHBOARD' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
          )}
          title="Painel de Controle"
        >
          <LayoutDashboard className="w-6 h-6" />
          {activeView === 'DASHBOARD' && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-green-500 rounded-r-full" />}
        </button>
        <button
          onClick={() => setActiveView('CHATS')}
          className={cn(
            "p-3 rounded-xl transition-all duration-200 group relative",
            activeView === 'CHATS' ? "bg-white/10 text-white shadow-inner" : "text-slate-400 hover:text-white hover:bg-white/5"
          )}
          title="Conversas"
        >
          <MessageCircle className="w-6 h-6" />
          {activeView === 'CHATS' && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-green-500 rounded-r-full" />}
        </button>

        <div className="mt-auto">
          <button
            onClick={handleRestart}
            className="p-3 rounded-xl hover:bg-red-500/10 text-slate-400 hover:text-red-400 transition-all font-medium"
            title="Reiniciar Conexão"
          >
            <LogOut className="w-6 h-6" />
          </button>
        </div>
      </div>

      {activeView === 'DASHBOARD' ? (
        <div className="flex-1 flex overflow-hidden bg-slate-50 dark:bg-slate-950">
          {/* Left Panel: Campaign & Controls */}
          <div className="flex-1 flex flex-col min-w-[320px] max-w-5xl mx-auto w-full">
            {/* Header */}
            <div className="h-20 px-8 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Campanha</h1>
                <p className="text-sm text-muted-foreground">Gerenciamento de disparos</p>
              </div>

              <div className="flex items-center gap-4">
                <div className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ring-1 ring-inset uppercase tracking-wide",
                  (status === 'PRONTO' || status === 'READY')
                    ? "bg-green-50 text-green-700 ring-green-600/20"
                    : "bg-red-50 text-red-700 ring-red-600/10"
                )}>
                  <div className={cn("w-2 h-2 rounded-full", (status === 'PRONTO' || status === 'READY') ? "bg-green-600" : "bg-red-600")} />
                  {status}
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-8 pb-8 scrollbar-hide">
              <div className="flex flex-col gap-6">
                {/* Status / QR Card */}
                {(status !== 'READY' && status !== 'PRONTO') && (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-6 animate-in fade-in slide-in-from-top-4">
                    <div className="h-28 w-28 shrink-0 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center p-2">
                      {qrCode ? (
                        <img src={qrCode} className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
                      ) : (
                        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
                      )}
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Conexão Pendente</h3>
                      <p className="text-slate-500 text-sm max-w-md">
                        Escaneie o QR Code com seu WhatsApp para ativar o sistema.
                        Vá em <span className="font-medium text-slate-700 dark:text-slate-300">Configurações {'>'} Aparelhos Conectados</span>.
                      </p>
                    </div>
                  </div>
                )}

                {/* Main Campaign Card */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col md:flex-row h-auto min-h-[500px]">
                  {/* Form Section */}
                  {!isSending ? (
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
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Lista de Contatos</label>
                        <textarea
                          value={numbers}
                          onChange={e => setNumbers(e.target.value)}
                          className="w-full h-40 bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 text-slate-800 dark:text-slate-200 font-mono text-sm focus:ring-2 focus:ring-primary/50 transition-all resize-none placeholder:text-slate-400"
                          placeholder="5511999999999&#10;5511888888888"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Mensagem</label>
                        <textarea
                          value={message}
                          onChange={e => setMessage(e.target.value)}
                          className="w-full h-32 bg-slate-50 dark:bg-slate-800 border-none rounded-xl p-4 text-slate-800 dark:text-slate-200 text-sm focus:ring-2 focus:ring-primary/50 transition-all resize-none placeholder:text-slate-400"
                          placeholder="Olá, gostaria de apresentar..."
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          onClick={handleSend}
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
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-8 animate-in fade-in">
                      {isComplete ? (
                        <div className="h-24 w-24 bg-green-500 rounded-full flex items-center justify-center shadow-xl shadow-green-500/20 animate-bounce">
                          <CheckCircle2 className="w-12 h-12 text-white" />
                        </div>
                      ) : (
                        <div className="relative">
                          <div className="h-40 w-40 rounded-full border-[6px] border-slate-100 dark:border-slate-800 border-t-green-500 animate-spin" />
                          <div className="absolute inset-0 flex items-center justify-center flex-col">
                            <span className="text-3xl font-bold text-slate-800 dark:text-white">{percentage}%</span>
                          </div>
                        </div>
                      )}

                      <div className="max-w-xs mx-auto space-y-2">
                        <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                          {isComplete ? "Sucesso!" : "Trabalhando..."}
                        </h3>
                        <p className="text-slate-500">
                          Processamos <b>{progress.sent + progress.failed}</b> de <b>{progress.total}</b> contatos até agora.
                        </p>
                      </div>

                      {isComplete && (
                        <button
                          onClick={resetProgress}
                          className="px-8 py-3 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-xl font-semibold transition-colors"
                        >
                          Novo Envio
                        </button>
                      )}
                    </div>
                  )}

                  {/* Info Side Panel (Optional Decoration) */}
                  <div className="w-full md:w-72 bg-slate-50 dark:bg-slate-950/50 border-l border-slate-100 dark:border-slate-800 p-8 hidden md:block">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" /> Dicas de Uso
                    </h4>
                    <ul className="space-y-4 text-sm text-slate-500 leading-relaxed">
                      <li className="flex gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />
                        Mantenha o delay acima de 10s para evitar bloqueios.
                      </li>
                      <li className="flex gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />
                        O WhatsApp Web deve permanecer conectado no celular.
                      </li>
                      <li className="flex gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 shrink-0" />
                        Você pode acompanhar o log detalhado no painel à direita.
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Logs & Monitor */}
          <div className="w-[380px] flex flex-col bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 hidden xl:flex shadow-2xl z-20">
            <div className="h-20 px-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Terminal className="w-5 h-5 text-slate-400" />
                Registro de Atividades
              </h2>
              <span className="text-xs font-mono text-slate-400 px-2 py-1 bg-slate-50 dark:bg-slate-800 rounded">LIVE</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-black/20">
              {logs.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                    <Terminal className="w-8 h-8 opacity-20" />
                  </div>
                  <p className="text-sm">Aguardando início...</p>
                </div>
              )}
              {logs.map((log, i) => (
                <div key={i} className="group relative bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700/50 hover:shadow-md transition-all">
                  <div className="absolute left-0 top-4 w-1 h-8 rounded-r-lg bg-slate-200 dark:bg-slate-700 group-hover:bg-primary transition-colors" />
                  <div className="flex justify-between items-start mb-2 pl-3">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider",
                      log.status === 'SUCCESS' && "bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-300",
                      log.status === 'FAILED' && "bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300",
                      log.status === 'PENDING' && "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300"
                    )}>{log.status}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div className="pl-3 font-mono text-sm text-slate-700 dark:text-slate-300">{log.number}</div>
                  {log.error && <div className="pl-3 mt-2 text-xs text-red-500 bg-red-50 dark:bg-red-900/20 p-2 rounded-lg">{log.error}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden">
          {/* Chat Sidebar */}
          <div className="w-80 border-r border-border bg-background flex flex-col">
            <div className="w-80 border-r border-border bg-background flex flex-col">
              <ListaDeConversas
                chats={chats}
                activeChatId={activeChatId}
                onSelectChat={setActiveChatId}
                onRefresh={() => socket.emit('request_chats')}
                onAddToCampaign={(selectedIds) => {
                  const newNumbers = selectedIds.map(id => id.split('@')[0]).join('\n');
                  setNumbers(prev => prev ? `${prev}\n${newNumbers}` : newNumbers);
                  setActiveView('DASHBOARD');
                }}
              />
            </div>
          </div>

          {/* Chat Window */}
          <div className="flex-1 flex flex-col bg-background relative">
            {activeChatId ? (
              <ChatWindow
                chatId={activeChatId}
                chatName={chats.find(c => c.id === activeChatId)?.name || activeChatId.split('@')[0]}
                messages={activeMessages}
                onRefresh={() => socket.emit('request_messages', { chatId: activeChatId })}
                onSendMessage={(text) => {
                  const tempId = `temp-${Date.now()}`;
                  const optimisticMessage = {
                    id: tempId,
                    from: 'ME',
                    to: activeChatId!,
                    body: text,
                    timestamp: Math.floor(Date.now() / 1000),
                    fromMe: true
                  };
                  setActiveMessages(prev => [...prev, optimisticMessage]);
                  socket.emit('send_message', { chatId: activeChatId, message: text });
                }}
                socket={socket}
              />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-4 bg-muted/10">
                <div className="p-6 rounded-full bg-muted/20">
                  <Smartphone className="w-12 h-12 opacity-30" />
                </div>
                <p>Selecione uma conversa para começar.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
