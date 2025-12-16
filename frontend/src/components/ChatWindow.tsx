import { useRef, useEffect, useState } from "react";
import { Send, Paperclip, MoreVertical, Search, Phone, Video, Mic, Image as ImageIcon, FileText, UserSquare2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Socket } from "socket.io-client";

interface Message {
    id: string;
    from: string;
    to: string;
    body: string;
    timestamp: number;
    fromMe: boolean;
    authorName?: string;
    authorColor?: string;
    type?: string;
    hasMedia?: boolean;
    vCards?: string[];
}

interface ChatWindowProps {
    chatId: string;
    chatName: string;
    messages: Message[];
    onRefresh: () => void;
    onSendMessage: (text: string) => void;
    socket: Socket;
}

// Sub-component for Media
function MediaMessage({ msg, socket }: { msg: Message, socket: Socket }) {
    const [mediaSrc, setMediaSrc] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!msg.hasMedia) return;

        const onMediaResponse = (response: { msgId: string, media: { mimetype: string, data: string, filename?: string } | null }) => {
            if (response.msgId === msg.id && response.media) {
                setMediaSrc(`data:${response.media.mimetype};base64,${response.media.data}`);
                setLoading(false);
            }
        };

        socket.on('media_response', onMediaResponse);
        return () => { socket.off('media_response', onMediaResponse); };
    }, [msg.id, msg.hasMedia, socket]);

    const handleLoad = () => {
        setLoading(true);
        socket.emit('request_media', { msgId: msg.id });
    };

    useEffect(() => {
        handleLoad();
    }, []);

    if (!mediaSrc) {
        return (
            <div className="w-64 h-64 bg-slate-200/20 dark:bg-slate-800/20 rounded-lg flex items-center justify-center animate-pulse">
                {loading ? <ImageIcon className="w-8 h-8 text-slate-400 animate-bounce" /> : <ImageIcon className="w-8 h-8 text-slate-400" />}
            </div>
        );
    }

    if (msg.type === 'image') return <img src={mediaSrc} alt="Image" className="rounded-lg max-w-[300px] max-h-[300px] object-cover" />;
    if (msg.type === 'video') return <video src={mediaSrc} controls className="rounded-lg max-w-[300px] max-h-[300px]" />;
    if (msg.type === 'ptt' || msg.type === 'audio') return <audio src={mediaSrc} controls className="w-[250px]" />;
    return (
        <div className="flex items-center gap-2 p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <FileText className="w-6 h-6" />
            <span className="text-sm underline cursor-pointer">Documento (Download não impl.)</span>
        </div>
    );
}

// Sub-component for VCard
function VCardMessage({ body, vCards }: { body: string, vCards?: string[] }) {
    const nameMatch = body.match(/FN:(.*)/);
    const name = nameMatch ? nameMatch[1] : "Contato";
    const telMatch = body.match(/waid=(\d*)/) || body.match(/TEL.*:(.*)/);
    const tel = telMatch ? telMatch[1] : "";

    return (
        <div className="bg-slate-100/50 dark:bg-slate-800/50 p-3 rounded-lg flex items-center gap-3 w-64 border-l-4 border-l-green-500">
            <div className="w-10 h-10 rounded-full bg-slate-300 flex items-center justify-center text-slate-500">
                <UserSquare2 className="w-6 h-6" />
            </div>
            <div className="overflow-hidden">
                <div className="font-semibold text-sm truncate">{name}</div>
                <div className="text-xs text-slate-500 truncate">{tel}</div>
            </div>
        </div>
    )
}

export function ChatWindow({ chatId, chatName, messages, onRefresh, onSendMessage, socket }: ChatWindowProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [inputText, setInputText] = useState("");
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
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
                    caption: inputText // Optional: use current input as caption
                });
                setInputText(""); // Clear caption if used
            }
        };
        // Reset input so same file can be selected again if failed
        e.target.value = '';
    };

    const startRecording = async () => {
        try {
            console.log("Requesting microphone access...");
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            console.log("Microphone access granted.");

            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                    console.log("Audio chunk collected:", event.data.size);
                }
            };

            mediaRecorder.onerror = (event) => {
                console.error("MediaRecorder error:", event);
            };

            mediaRecorder.onstop = async () => {
                console.log("Recorder stopped. Total chunks:", audioChunksRef.current.length);
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                console.log("Audio Blob created, size:", audioBlob.size);

                const reader = new FileReader();
                reader.readAsDataURL(audioBlob);
                reader.onloadend = () => {
                    if (typeof reader.result === 'string') {
                        const base64Audio = reader.result.split(',')[1];
                        console.log("Audio converted to Base64. Length:", base64Audio.length);
                        console.log("Emitting send_voice to chatId:", chatId);
                        socket.emit('send_voice', { chatId, audio: base64Audio });
                    }
                };
                stream.getTracks().forEach(track => track.stop()); // Stop mic
            };

            mediaRecorder.start(200); // Collect chunks every 200ms
            setIsRecording(true);
            console.log("MediaRecorder started.");
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Erro ao acessar microfone. Verifique o console para mais detalhes.");
        }
    };

    const stopRecording = () => {
        console.log("Stopping recording...");
        if (mediaRecorderRef.current && isRecording) {
            // Give a tiny delay to ensure capture of last frames if needed, or just stop
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        } else {
            console.warn("stopRecording called but no active recorder found.");
        }
    };

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    const handleSend = () => {
        if (!inputText.trim()) return;
        onSendMessage(inputText);
        setInputText("");
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="flex flex-col h-full bg-[#efeae2] dark:bg-[#0b141a] transition-colors duration-300 relative">
            {/* Background Pattern */}
            <div
                className="absolute inset-0 z-0 pointer-events-none opacity-[0.06]"
                style={{
                    backgroundImage: "url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')",
                    backgroundRepeat: 'repeat',
                    backgroundSize: '400px',
                }}
            />

            {/* Hidden File Input */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                onChange={handleFileSelect}
                accept="image/*,video/*,application/*,text/*"
            />

            {/* Header */}
            <div className="h-16 px-4 bg-[hsl(var(--header-bg))] flex items-center justify-between border-b border-border z-10 shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-300 font-bold">
                        {chatName?.substring(0, 1) || "?"}
                    </div>
                    <div>
                        <h3 className="font-semibold text-slate-800 dark:text-slate-100">{chatName}</h3>
                        <p className="text-xs text-slate-500">Online</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 text-slate-500">
                    <Search className="w-5 h-5 cursor-pointer hover:text-slate-700 dark:hover:text-slate-300" />
                    <MoreVertical className="w-5 h-5 cursor-pointer hover:text-slate-700 dark:hover:text-slate-300" />
                </div>
            </div>

            {/* Messages Area */}
            <div
                className="flex-1 overflow-y-auto p-4 space-y-2 relative z-10 scrollbar-thin"
                ref={scrollRef}
            >
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={cn(
                            "flex w-full",
                            msg.fromMe ? "justify-end" : "justify-start"
                        )}
                    >
                        <div
                            className={cn(
                                "max-w-[70%] p-2 rounded-lg relative shadow-sm text-sm break-words",
                                msg.fromMe
                                    ? "bg-[#d9fdd3] dark:bg-[#005c4b] rounded-tr-none"
                                    : "bg-white dark:bg-[#202c33] rounded-tl-none",
                            )}
                            style={{
                                boxShadow: '0 1px 0.5px rgba(0,0,0,0.13)'
                            }}
                        >
                            {!msg.fromMe && msg.authorName && (
                                <div className={cn("text-xs font-bold mb-1", msg.authorColor || "text-orange-500")}>
                                    {msg.authorName}
                                </div>
                            )}

                            {msg.hasMedia ? (
                                <MediaMessage msg={msg} socket={socket} />
                            ) : msg.type === 'vcard' || msg.type === 'multi_vcard' ? (
                                <VCardMessage body={msg.body} vCards={msg.vCards} />
                            ) : (
                                <div className="text-slate-900 dark:text-slate-100 whitespace-pre-wrap leading-relaxed">
                                    {msg.body}
                                </div>
                            )}

                            <div className={cn(
                                "text-[10px] text-right mt-1 opacity-70 flex justify-end items-center gap-1",
                                msg.fromMe ? "text-slate-600 dark:text-green-100/80" : "text-slate-500 dark:text-slate-400"
                            )}>
                                {new Date(msg.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer / Input */}
            <div className="p-2 bg-[hsl(var(--header-bg))] flex items-end gap-2 border-t border-border z-10">
                <div
                    className="p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                    title="Anexar arquivo"
                >
                    <Paperclip className="w-6 h-6" />
                </div>
                <div className="flex-1 bg-[#f0f2f5] dark:bg-slate-900 rounded-xl flex items-center px-4 py-1.5 shadow-sm border border-transparent focus-within:border-green-500 transition-all">
                    {isRecording ? (
                        <div className="flex flex-1 items-center gap-3 text-red-500 font-semibold animate-pulse">
                            <span className="w-3 h-3 bg-red-500 rounded-full animate-ping" />
                            <span>Gravando áudio... (Clique para enviar)</span>
                        </div>
                    ) : (
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="w-full bg-transparent text-slate-900 dark:text-slate-100 px-2 py-2 focus:outline-none placeholder:text-slate-400 text-sm"
                            placeholder="Digite uma mensagem"
                        />
                    )}
                </div>
                <div className="p-2">
                    {inputText.trim() ? (
                        <button
                            onClick={handleSend}
                            className="bg-green-600 hover:bg-green-700 text-white p-2.5 rounded-full shadow-lg transition-transform active:scale-95 flex items-center justify-center"
                        >
                            <Send className="w-5 h-5 ml-0.5" />
                        </button>
                    ) : (
                        <button
                            onClick={toggleRecording}
                            className={cn(
                                "p-2.5 rounded-full transition-all flex items-center justify-center",
                                isRecording ? "bg-red-500 text-white scale-110 shadow-lg animate-pulse" : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                            )}
                            title={isRecording ? "Enviar Áudio" : "Gravar Áudio"}
                        >
                            {isRecording ? <Send className="w-5 h-5 ml-0.5" /> : <Mic className="w-6 h-6" />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
