import { useEffect, useRef } from "react";
import { Socket } from "socket.io-client";
import { BolhaMensagem, Mensagem } from "./BolhaMensagem";

interface ListaMensagensProps {
    mensagens: Mensagem[];
    socket: Socket;
}

export function ListaMensagens({ mensagens, socket }: ListaMensagensProps) {
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [mensagens]);

    return (
        <div
            className="flex-1 min-h-0 overflow-y-auto p-4 space-y-2 relative z-10 scrollbar-thin"
            ref={scrollRef}
        >
            {mensagens.map((msg) => (
                <BolhaMensagem key={msg.id} msg={msg} socket={socket} />
            ))}
        </div>
    );
}
