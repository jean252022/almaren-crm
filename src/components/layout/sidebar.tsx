"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Users,
  UserCog,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { RolUsuario } from "@/types/database";

interface SidebarProps {
  rol: RolUsuario | null;
  abiertoMovil: boolean;
  onCerrarMovil: () => void;
  onCerrarSesion?: () => void;
}

export function Sidebar({
  rol,
  abiertoMovil,
  onCerrarMovil,
  onCerrarSesion,
}: SidebarProps) {
  const pathname = usePathname();

  const enlacesComerciales = [
    { href: "/", label: "Panel principal", icono: LayoutDashboard },
    { href: "/clientes", label: "Clientes", icono: Users },
    { href: "/agenda", label: "Agenda comercial", icono: CalendarDays },
  ];

  const enlacesAdmin = [
    { href: "/admin/usuarios", label: "Usuarios y asesores", icono: UserCog },
    { href: "/admin/proyectos", label: "Proyectos", icono: Building2 },
  ];

  return (
    <>
      {abiertoMovil && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 md:hidden"
          onClick={onCerrarMovil}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#1B2A4A] text-white transition-transform duration-200 md:translate-x-0",
          abiertoMovil ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <span className="block text-xl font-extrabold tracking-[0.14em] text-white">
              ALMAREN
            </span>
            <span className="block text-xs text-slate-300">
              CRM Inmobiliario · Arequipa
            </span>
          </div>
          <button
            type="button"
            onClick={onCerrarMovil}
            className="rounded-md p-1 text-slate-300 hover:bg-white/10 md:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Comercial
          </p>
          {enlacesComerciales.map((item) => {
            const Icono = item.icono;
            const activo =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onCerrarMovil}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  activo
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-200 hover:bg-[#253861] hover:text-white"
                )}
              >
                <Icono className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {rol === "administrador" && (
            <>
              <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Administración
              </p>
              {enlacesAdmin.map((item) => {
                const Icono = item.icono;
                const activo = pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onCerrarMovil}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      activo
                        ? "bg-[#2563EB] text-white"
                        : "text-slate-200 hover:bg-[#253861] hover:text-white"
                    )}
                  >
                    <Icono className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </>
          )}
        </nav>

        <div className="border-t border-white/10 p-3">
          {onCerrarSesion ? (
            <button
              type="button"
              onClick={onCerrarSesion}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Cerrar sesión</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2563EB]"
            >
              <span>Iniciar sesión</span>
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
