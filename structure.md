# Project Structure Documentation

This document outlines the architecture and file structure of the **Yannis Prospect Completo** project, a WhatsApp marketing and management tool.

## Overview

The project is a monorepo-style setup containing two main distinct parts:
1.  **Backend**: A Node.js/Express server with Socket.IO for real-time communication and `whatsapp-web.js` for WhatsApp integration.
2.  **Frontend**: A Next.js (React) application using Tailwind CSS and Radix UI (via shadcn/ui patterns) for the user interface.

## Directory Structure

### Convenções de Código
-   **Idioma**: Nomes de arquivos, pastas, variáveis e comentários devem ser em **Português (PT-BR)**.
-   **Estrutura**: Componentes pequenos e focados.

### `backend/`
A aplicação do servidor.

-   **`server.js`**: The entry point. Initializes Express, Socket.IO, and the WhatsApp client. Handles socket events (`connection`, `send_message`, `send_mass`, `request_chats`, etc.).
-   **`services/`**:
    -   **`whatsapp.js`**: Wraps `whatsapp-web.js`. Handles client initialization, QR code generation, authentication, message sending, and fetching chats/contacts.
    -   **`queue.js`**: Manages the message sending queue. Handles delays, batch processing, and prevents ban risks by throttling sends. Supports media and message variations.
-   **`package.json`**: Dependencies include `whatsapp-web.js`, `socket.io`, `express`, `qrcode-terminal`.

### `frontend/`
The client-side application built with Next.js 13+ (App Router).

-   **`src/app/`**:
    -   **`page.tsx`**: The main dashboard page. It manages the global state (socket connection, current view) and orchestrates the sub-components.
    -   **`layout.tsx`**: Root layout definition.
    -   **`globals.css`**: Global styles and Tailwind directives.

-   **`src/components/`**: Reusable UI components.
    -   **`Sidebar.tsx`**: The main navigation sidebar (Dashboard / Chats / Restart).
    -   **`CampaignForm.tsx`**: The form for configuring mass messaging campaigns (numbers, message variations, media, delays).
    -   **`CampaignProgress.tsx`**: Displays the progress bar, percentage, and countdown timer during an active campaign.
    -   **`ActivityLogs.tsx`**: A side panel showing real-time logs of actions (sent, failed, pending).
    -   **`ImportModal.tsx`**: A modal dialog to select WhatsApp groups and import their participants as contacts. Supports admin exclusion.
    -   **`ChatWindow.tsx`**: The chat interface for direct 1:1 communication.
    -   **`ListaDeConversas/`**: Components for the chat list sidebar (search, list items).

-   **`src/lib/`**:
    -   **`utils.ts`**: Utility functions (e.g., `cn` for class merging).

## Key Features

-   **Mass Messaging**: Send messages to a list of numbers with support for:
    -   **Message Variations**: Randomly selects from up to 3 defined messages to avoid spam detection.
    -   **Media Attachments**: Supports sending images (up to 100MB).
    -   **Randomized Delays**: Configurable min/max delay between messages.
    -   **Group Import**: Import contacts directly from WhatsApp groups, with option to exclude admins.
-   **Real-time Dashboard**:
    -   **Live Logs**: View status of every message sent.
    -   **Visual Progress**: Linear progress bar and countdown timer for the next message.
-   **Chat Management**:
    -   **Chat List**: View active conversations.
    -   **Chat Window**: Send and receive messages directly from the dashboard.

## Technology Stack

-   **Runtime**: Node.js
-   **Frontend**: Next.js, React, Tailwind CSS, Framer Motion, Lucide React, Socket.IO Client.
-   **Backend**: Express, Socket.IO, whatsapp-web.js.
