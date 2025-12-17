import { useEffect, useState } from "react";
import { FileText, ImageIcon, UserSquare2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Socket } from "socket.io-client";

interface Mensagem {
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

// Sub-componente para Mídia
function MensagemMidia({ msg, socket }: { msg: Mensagem, socket: Socket }) {
    const [mediaSrc, setMediaSrc] = useState<string | null>(null);
    const [carregando, setCarregando] = useState(false);

    useEffect(() => {
        if (!msg.hasMedia) return;

        const onMediaResponse = (response: { msgId: string, media: { mimetype: string, data: string, filename?: string } | null }) => {
            if (response.msgId === msg.id && response.media) {
                setMediaSrc(`data:${response.media.mimetype};base64,${response.media.data}`);
                setCarregando(false);
            }
        };

        socket.on('media_response', onMediaResponse);
        return () => { socket.off('media_response', onMediaResponse); };
    }, [msg.id, msg.hasMedia, socket]);

    const carregarMidia = () => {
        setCarregando(true);
        socket.emit('request_media', { msgId: msg.id });
    };

    useEffect(() => {
        carregarMidia();
    }, []);

    if (!mediaSrc) {
        return (
            <div className="w-64 h-64 bg-slate-200/20 dark:bg-slate-800/20 rounded-lg flex items-center justify-center animate-pulse">
                {carregando ? <ImageIcon className="w-8 h-8 text-slate-400 animate-bounce" /> : <ImageIcon className="w-8 h-8 text-slate-400" />}
            </div>
        );
    }

    if (msg.type === 'image') return <img src={mediaSrc} alt="Imagem" className="rounded-lg max-w-[300px] max-h-[300px] object-cover" />;
    if (msg.type === 'video') return <video src={mediaSrc} controls className="rounded-lg max-w-[300px] max-h-[300px]" />;
    if (msg.type === 'ptt' || msg.type === 'audio') return <audio src={mediaSrc} controls className="w-[250px]" />;
    return (
        <div className="flex items-center gap-2 p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <FileText className="w-6 h-6" />
            <span className="text-sm underline cursor-pointer">Documento (Download não impl.)</span>
        </div>
    );
}

// Sub-componente para VCard
function MensagemContato({ body }: { body: string }) {
    const nameMatch = body.match(/FN:(.*)/);
    const nome = nameMatch ? nameMatch[1] : "Contato";
    const telMatch = body.match(/waid=(\d*)/) || body.match(/TEL.*:(.*)/);
    const tel = telMatch ? telMatch[1] : "";

    return (
        <div className="bg-slate-100/50 dark:bg-slate-800/50 p-3 rounded-lg flex items-center gap-3 w-64 border-l-4 border-l-green-500">
            <div className="w-10 h-10 rounded-full bg-slate-300 flex items-center justify-center text-slate-500">
                <UserSquare2 className="w-6 h-6" />
            </div>
            <div className="overflow-hidden">
                <div className="font-semibold text-sm truncate">{nome}</div>
                <div className="text-xs text-slate-500 truncate">{tel}</div>
            </div>
        </div>
    )
}

export function BolhaMensagem({ msg, socket }: { msg: Mensagem, socket: Socket }) {
    return (
        <div
            className={cn(
                "flex w-full",
                msg.fromMe ? "justify-end" : "justify-start"
            )}
        >
            <div
                className={cn(
                    "max-w-[85%] md:max-w-[70%] p-2 rounded-lg relative shadow-sm text-sm break-words",
                    msg.fromMe
                        ? "bg-[#d9fdd3] dark:bg-[#005c4b] rounded-tr-none mr-2"
                        : "bg-white dark:bg-[#202c33] rounded-tl-none ml-2",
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
                    <MensagemMidia msg={msg} socket={socket} />
                ) : msg.type === 'vcard' || msg.type === 'multi_vcard' ? (
                    <MensagemContato body={msg.body} />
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
    );
}

export type { Mensagem };
