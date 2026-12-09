"use client";

import { useState, useTransition } from "react";
import { Menu } from "lucide-react";
import { toast } from "sonner";
import { cerrarSesionAction } from "@/app/login/actions";
import { Sidebar } from "@/components/layout/sidebar";
import { Badge } from "@/components/ui/badge";
import type { RolUsuario } from "@/types/database";

interface AppShellProps {
  titulo: string;
  nombreUsuario?: string | null;
  rol?: RolUsuario | null;
  autenticado?: boolean;
  onCerrarSesion?: () => void;
  children: React.ReactNode;
}

export function AppShell({
  titulo,
  nombreUsuario,
  rol = null,
  autenticado = false,
  onCerrarSesion,
  children,
}: AppShellProps) {
  const [abiertoMovil, setAbiertoMovil] = useState(false);
  const [, startTransition] = useTransition();

  const manejarCierreSesion =
    onCerrarSesion ??
    (autenticado
      ? () => {
          toast.info("Cerrando sesión...");
          startTransition(async () => {
            await cerrarSesionAction();
          });
        }
      : undefined);

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900">
      <Sidebar
        rol={rol}
        abiertoMovil={abiertoMovil}
        onCerrarMovil={() => setAbiertoMovil(false)}
        onCerrarSesion={manejarCierreSesion}
      />

      <div className="flex min-h-screen flex-col md:pl-64">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setAbiertoMovil(true)}
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
              aria-label="Abrir menú"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-lg font-bold text-slate-900">{titulo}</h1>
          </div>

          {nombreUsuario && (
            <div className="flex items-center gap-2.5 text-right">
              <div>
                <p className="text-sm font-semibold text-slate-800">{nombreUsuario}</p>
                {rol && (
                  <Badge variant="info" className="text-[10px] uppercase tracking-wide">
                    {rol === "administrador" ? "Administrador" : "Asesor comercial"}
                  </Badge>
                )}
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
