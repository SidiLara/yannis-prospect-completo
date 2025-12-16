# Estrutura do Projeto ZapManager

Este documento descreve a organização das pastas e arquivos do projeto, facilitando a navegação e o entendimento para novos desenvolvedores.

## Visão Geral

O projeto é dividido em `backend` (Node.js/Express) e `frontend` (Next.js 14).

## 📂 Backend (`/backend`)

Responsável pela comunicação com o WhatsApp (via `whatsapp-web.js`), WebSocket e filas de mensagens.

- **`server.js`**: Ponto de entrada. Configura o servidor Express, Socket.io e listeners globais.
- **`/services`**:
  - **`whatsapp.js`**: Classe `WhatsAppClient`. Gerencia a sessão do WhatsApp, métodos de envio (texto, mídia, áudio) e listeners de eventos (QR, mensagens).
  - **`queue.js`**: `MessageQueue`. Gerencia a fila de envio de mensagens com delay (anti-ban) para campanhas em massa.

## 📂 Frontend (`/frontend`)

Interface do usuário construída com Next.js, TailwindCSS e Lucide Icons.

- **`/src/app`**:
  - **`page.tsx`**: Página principal. Gerencia o estado global (Socket, Chats, Logs), roteamento visual (Dashboard vs Chat) e lógica da campanha.
  - **`layout.tsx`**: Layout base da aplicação (fontes, temas).
  - **`globals.css`**: Estilos globais e variáveis CSS (Tailwind).

- **`/src/components`**:
  - **`/ListaDeConversas`**: (Novo) Módulo refatorado para listagem de chats. Código limpo e modular.
    - **`index.tsx`**: Componente principal (`ListaDeConversas`). Gerencia estado de busca e seleção.
    - **`CabecalhoLista.tsx`**: Exibe título e botões de ação (Refresh, Selecionar).
    - **`BarraPesquisa.tsx`**: Input de busca de conversas.
    - **`FiltrosLista.tsx`**: Abas de filtro (Tudo/Não Lidas/Grupos).
    - **`ItemConversa.tsx`**: Renderiza cada item da lista (Avatar, Nome, Preview, Labels).
    - **`types.ts`**: Definições de tipos (Interfaces TypeScript).
  
  - **`ChatWindow.tsx`**: Janela de chat ativa. Exibe mensagens, input de envio, envio de áudio (PTT) e anexos.
  - **`ChatList.tsx`**: (Obsoleto/Removido) Substituído por `ListaDeConversas`.
  - **`ui/`**: Componentes de UI genéricos (shadcn/ui placeholders ou customizados).

## 📂 Raiz
- **`.gemini/`**: Artefatos e memória do assistente IA.
- **`structure.md`**: Este arquivo de documentação.

---

### Padrões de Código
- **Nomes em Português/Inglês**: O projeto está migrando para nomes de componentes funcionais em Português para facilitar manutenção local, mantendo variáveis e métodos técnicos em Inglês ou consistentes.
- **Componentização**: Arquivos devem ter responsabilidade única. Se um componente crescer demais, divida-o em sub-componentes (ex: `ListaDeConversas`).
