import { Socket } from "socket.io-client";
import { CabecalhoChat } from "./CabecalhoChat";
import { ListaMensagens } from "./ListaMensagens";
import { InputChat } from "./InputChat";
import { Mensagem } from "./BolhaMensagem";

interface JanelaChatProps {
    idChat: string;
    nomeChat: string;
    mensagens: Mensagem[];
    aoAtualizar: () => void;
    aoEnviar: (texto: string) => void;
    socket: Socket;
    aoVoltar?: () => void;
}

export function JanelaChat({ idChat, nomeChat, mensagens, aoAtualizar, aoEnviar, socket, aoVoltar }: JanelaChatProps) {
    return (
        <div className="flex flex-col h-[100dvh] md:h-full bg-[#efeae2] dark:bg-[#0b141a] transition-colors duration-300 relative overflow-hidden">
            <div
                className="absolute inset-0 z-0 pointer-events-none opacity-[0.06]"
                style={{
                    backgroundImage: "url('https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png')",
                    backgroundRepeat: 'repeat',
                    backgroundSize: '400px',
                }}
            />

            <CabecalhoChat nomeChat={nomeChat} aoVoltar={aoVoltar} />

            <ListaMensagens mensagens={mensagens} socket={socket} />

            <InputChat
                aoEnviar={aoEnviar}
                chatId={idChat}
                socket={socket}
            />
        </div>
    );
}
