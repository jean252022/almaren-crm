import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Almaren CRM · Gestión Comercial Inmobiliaria",
  description:
    "Sistema web CRM para el registro de clientes potenciales, intereses y seguimiento comercial de Almaren en Arequipa, Perú.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
