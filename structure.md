# Project Structure Documentation

This document outlines the architecture and file structure of the **Yannis Prospect Completo** project, a WhatsApp marketing and management tool.

## Overview

The project is a monorepo-style setup containing two main distinct parts:
1.  **Backend**: A Node.js/Express server with Socket.IO for real-time communication, `whatsapp-web.js` for WhatsApp integration, and SQLite for persistence.
2.  **Frontend**: A Next.js (React) application using Tailwind CSS and Radix UI (via shadcn/ui patterns) for the user interface.

## Directory Structure

### Convenções de Código
-   **Idioma**: Nomes de arquivos, pastas, variáveis e comentários devem ser em **Português (PT-BR)**.
-   **Estrutura**: Componentes pequenos e focados.

### `backend/`
A aplicação do servidor.

-   **`server.js`**: The entry point. Initializes Express, Socket.IO, and the WhatsApp client. Handles socket events for messaging and scheduling (`request_schedules`, `schedule_create`, etc.).
-   **`services/`**:
    -   **`whatsapp/`**: (Modularized)
        -   **`Cliente.js`**: Manages `whatsapp-web.js` client initialization and events.
        -   **`Envio.js`**: Handles text and media message sending logic.
        -   **`Busca.js`**: Fetches chats, contacts, and messages.
        -   **`index.js`**: Facade export.
    -   **`queue.js`**: Manages the message sending queue. Handles delays, batch processing, and throttle.
    -   **`database.js`**: Manages SQLite connection and schema migrations for persistent data (e.g., appointments).
    -   **`agendamento.js`**: Service for CRUD operations on appointments (`agendamentos` table).
-   **`package.json`**: Dependencies include `whatsapp-web.js`, `socket.io`, `express`, `qrcode-terminal`, `sqlite3`.

### `frontend/`
The client-side application built with Next.js 13+ (App Router).

-   **`src/app/`**:
    -   **`page.tsx`**: The main dashboard page. Manages global state (Dashboard/Chats/Agenda views) and orchestrates components. Handles responsive visibility logic for mobile.
    -   **`layout.tsx`**: Root layout definition.

-   **`src/components/`**: Reusable UI components.
    -   **`Layout/`**:
        -   **`BarraLateral.tsx`**: Main navigation. **Responsive**: Becomes a sidebar on Desktop and a fixed footer on Mobile.
        -   **`LogsAtividade.tsx`**: Side panel showing real-time action logs.
    -   **`Campanha/`**:
        -   **`Formulario.tsx`**: Configures mass messaging campaigns.
        -   **`Progresso.tsx`**: Visual progress bar and countdown.
        -   **`ModalImportacao.tsx`**: Import numbers from WhatsApp groups.
    -   **`Chat/`**:
        -   **`Janela.tsx`**: 1:1 chat interface container. On mobile, occupies full screen.
        -   **`CabecalhoChat.tsx`**: Chat header with context-aware navigation (Back button on Mobile).
        -   **`ListaMensagens.tsx`**: Scrollable message list with auto-scroll.
        -   **`BolhaMensagem.tsx`**: Individual message bubble component with media/vCard support and responsive margins.
        -   **`InputChat.tsx`**: Message input with media and **Calendar** integration.
        -   **`ListaDeConversas/`**: Sidebar chat list components.
    -   **`Agenda/`**:
        -   **`Calendario.tsx`**: Orchestrator component. Manages navigation state and responsive layout (Split View on Desktop, Stacked View on Mobile).
        -   **`HeaderCalendario.tsx`**: Month navigation controls.
        -   **`GridMensal.tsx`**: Interactive monthly calendar grid. Allows selecting days and creating events.
        -   **`ListaAgendaDia.tsx`**: Detailed daily timeline showing events for the selected day. Includes "Current Time" indicator.
        -   **`ModalAgendamento.tsx`**: Dialog for creating/editing appointments with client linking. Composed of:
            -   **`InfoCliente.tsx`**: Link/unlink contacts.
            -   **`StatusAgendamento.tsx`**: Status selection with auto-rescheduling logic.
            -   **`FormularioAgendamento.tsx`**: Date/time/description inputs.
            -   **`FooterModalAgendamento.tsx`**: Action buttons (Save, Cancel, Delete).

-   **`src/hooks/`**: Custom React Hooks.
    -   **`useConexaoSocket.ts`**: Manages Socket.IO connection and QR code.
    -   **`useGerenciadorCampanha.ts`**: Manages mass messaging campaign state.
    -   **`useGerenciadorChats.ts`**: Handles chat list and active conversation messages.
    -   **`useAgendamento.ts`**: Handles scheduler state and socket events (create, update, delete events).

## Key Features

-   **Mass Messaging**: Send messages with variations, media, and randomized delays.
-   **CRM & Chat**: Real-time chat management with group import capabilities.
-   **Mobile Responsiveness**:
    -   **Adaptive Navigation**: Sidebar transforms into a bottom footer on mobile devices.
    -   **WhatsApp-style Chat**: Mobile interface transitions from full-screen chat list to full-screen conversation.
    -   **Responsive Calendar**: Calendar switches from a side-by-side split view (Desktop) to a vertical stacked layout (Mobile) for better usability.
-   **Calendar & Scheduling**:
    -   **Full Calendar**: Month view combined with a detailed daily timeline.
    -   **Client Integration**: Link appointments directly to WhatsApp contacts.
    -   **Quick Actions**: Create appointments directly from the chat window.
    -   **Navigation**: Jump from an appointment directly to the linked chat.

## Technology Stack

-   **Runtime**: Node.js
-   **Database**: SQLite (local file persistence)
-   **Frontend**: Next.js, React, Tailwind CSS, Lucide React, Socket.IO Client, Date-fns.
-   **Backend**: Express, Socket.IO, whatsapp-web.js, SQLite3.
