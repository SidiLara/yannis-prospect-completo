import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ProvedorTema } from "@/components/Layout/ProvedorTema";
import { NotificacoesHandler } from "@/components/Layout/NotificacoesHandler";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ZapManager Premium",
  description: "Gerenciamento Avançado de WhatsApp",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={cn(inter.className, "bg-background min-h-screen")}>
        <ProvedorTema
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="h-screen w-full overflow-hidden">
            <NotificacoesHandler />
            <main className="h-full w-full">
              {children}
            </main>
          </div>

        </ProvedorTema>
      </body>
    </html>
  );
}
