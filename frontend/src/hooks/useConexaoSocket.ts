import { useEffect, useState } from "react";
import { socket } from "@/services/socket";

export function useConexaoSocket() {
    const [status, setStatus] = useState("DESCONECTADO");
    const [qrCode, setQrCode] = useState<string | null>(null);

    useEffect(() => {
        const aoConectar = () => {
            console.log("Conectado ao backend");
            socket.emit("request_status");
            socket.emit("request_chats");
        };

        const aoReceberStatus = (s: string) => {
            console.log("Status recebido:", s);
            setStatus(s === 'READY' ? 'PRONTO' : (s === 'DISCONNECTED' ? 'DESCONECTADO' : s));
        };

        const aoReceberQr = (qr: string | null) => setQrCode(qr);

        socket.on("connect", aoConectar);
        socket.on("status", aoReceberStatus);
        socket.on("qr", aoReceberQr);

        if (socket.connected) {
            aoConectar();
        } else {
            socket.connect();
        }

        return () => {
            socket.off("connect", aoConectar);
            socket.off("status", aoReceberStatus);
            socket.off("qr", aoReceberQr);
        };
    }, []);

    const reiniciarConexao = () => {
        if (confirm("Tem certeza? Isso irá desconectar a sessão atual.")) {
            socket.emit('restart_client');
        }
    };

    return { status, qrCode, reiniciarConexao };
}
/* 
    Nota: Para usar o ModalConfirmacao, movemos a logica de confirmacao para o componente pai.
    O hook apenas expoem a função de emitir o evento.
*/
export function useConexaoSocketComUI() {
    const [status, setStatus] = useState("DESCONECTADO");
    const [qrCode, setQrCode] = useState<string | null>(null);
    const [modalReiniciarAberto, setModalReiniciarAberto] = useState(false);

    useEffect(() => {
        const aoConectar = () => {
            console.log("Conectado ao backend");
            socket.emit("request_status");
            socket.emit("request_chats");
        };

        const aoReceberStatus = (s: string) => {
            console.log("Status recebido:", s);
            setStatus(s === 'READY' ? 'PRONTO' : (s === 'DISCONNECTED' ? 'DESCONECTADO' : s));
        };

        const aoReceberQr = (qr: string | null) => setQrCode(qr);

        socket.on("connect", aoConectar);
        socket.on("status", aoReceberStatus);
        socket.on("qr", aoReceberQr);

        if (socket.connected) {
            aoConectar();
        } else {
            socket.connect();
        }

        return () => {
            socket.off("connect", aoConectar);
            socket.off("status", aoReceberStatus);
            socket.off("qr", aoReceberQr);
        };
    }, []);

    const solicitarReinicio = () => {
        setModalReiniciarAberto(true);
    };

    const confirmarReinicio = () => {
        socket.emit('restart_client');
        setModalReiniciarAberto(false);
    };

    return {
        status,
        qrCode,
        modalReiniciarAberto,
        setModalReiniciarAberto,
        solicitarReinicio,
        confirmarReinicio
    };
}
