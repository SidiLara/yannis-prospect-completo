import { useRef, useState } from "react";
import { Send, Paperclip, Mic, Calendar as CalendarIcon } from "lucide-react";
import { ModalAgendamento } from "../Agenda/ModalAgendamento";
import { cn } from "@/lib/utils";
import { Socket } from "socket.io-client";

interface InputChatProps {
    aoEnviar: (texto: string) => void;
    chatId: string;
    socket: Socket;
}

export function InputChat({ aoEnviar, chatId, socket }: InputChatProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [texto, setTexto] = useState("");
    const [gravando, setGravando] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const [modalAgendamentoAberto, setModalAgendamentoAberto] = useState(false);

    const lidarSelecaoArquivo = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                const base64Data = reader.result.split(',')[1];
                socket.emit('send_media', {
                    chatId,
                    file: {
                        name: file.name,
                        type: file.type,
                        data: base64Data
                    },
                    caption: texto
                });
                setTexto("");
            }
        };
        e.target.value = '';
    };

    const iniciarGravacao = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const reader = new FileReader();
                reader.readAsDataURL(audioBlob);
                reader.onloadend = () => {
                    if (typeof reader.result === 'string') {
                        const base64Audio = reader.result.split(',')[1];
                        socket.emit('send_voice', { chatId, audio: base64Audio });
                    }
                };
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start(200);
            setGravando(true);
        } catch (err) {
            console.error("Erro ao acessar microfone:", err);
            alert("Erro ao acessar microfone.");
        }
    };

    const pararGravacao = () => {
        if (mediaRecorderRef.current && gravando) {
            mediaRecorderRef.current.stop();
            setGravando(false);
        }
    };

    const alternarGravacao = () => {
        if (gravando) {
            pararGravacao();
        } else {
            iniciarGravacao();
        }
    };

    const lidarEnvio = () => {
        if (!texto.trim()) return;
        aoEnviar(texto);
        setTexto("");
    };

    const lidarTecla = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            lidarEnvio();
        }
    };

    return (
        <div className="p-2 bg-[hsl(var(--header-bg))] flex items-center gap-2 border-t border-border z-10">
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={lidarSelecaoArquivo}
                accept="image/*,video/*,application/*,text/*"
            />

            <div
                className="p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer transition-colors"
                onClick={() => fileInputRef.current?.click()}
                title="Anexar arquivo"
            >
                <Paperclip className="w-6 h-6" />
            </div>

            <div
                className="p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer transition-colors"
                onClick={() => setModalAgendamentoAberto(true)}
                title="Novo Agendamento"
            >
                <CalendarIcon className="w-6 h-6" />
            </div>

            <div className="flex-1 bg-[#f0f2f5] dark:bg-slate-900 rounded-xl flex items-center px-4 py-1.5 shadow-sm border border-transparent focus-within:border-green-500 transition-all">
                {gravando ? (
                    <div className="flex flex-1 items-center gap-3 text-red-500 font-semibold animate-pulse">
                        <span className="w-3 h-3 bg-red-500 rounded-full animate-ping" />
                        <span>Gravando áudio... (Clique para enviar)</span>
                    </div>
                ) : (
                    <input
                        type="text"
                        value={texto}
                        onChange={(e) => setTexto(e.target.value)}
                        onKeyDown={lidarTecla}
                        className="w-full bg-transparent text-slate-900 dark:text-slate-100 px-2 py-2 focus:outline-none placeholder:text-slate-400 text-sm"
                        placeholder="Digite uma mensagem"
                    />
                )}
            </div>

            <div className="p-2">
                {texto.trim() ? (
                    <button
                        onClick={lidarEnvio}
                        className="bg-green-600 hover:bg-green-700 text-white p-2.5 rounded-full shadow-lg transition-transform active:scale-95 flex items-center justify-center"
                    >
                        <Send className="w-5 h-5 ml-0.5" />
                    </button>
                ) : (
                    <button
                        onClick={alternarGravacao}
                        className={cn(
                            "p-2.5 rounded-full transition-all flex items-center justify-center",
                            gravando ? "bg-red-500 text-white scale-110 shadow-lg animate-pulse" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                        )}
                        title={gravando ? "Enviar Áudio" : "Gravar Áudio"}
                    >
                        {gravando ? <Send className="w-5 h-5 ml-0.5" /> : <Mic className="w-6 h-6" />}
                    </button>
                )}
            </div>
            <ModalAgendamento
                aberto={modalAgendamentoAberto}
                aoFechar={() => setModalAgendamentoAberto(false)}
                contatoId={chatId}
            />
        </div>
    );
}
