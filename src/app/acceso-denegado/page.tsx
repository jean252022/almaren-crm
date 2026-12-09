import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AccesoDenegadoPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#1B2A4A] to-[#253B66] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-[#DC2626]">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <span className="block text-xs font-bold tracking-[0.16em] text-slate-400 uppercase">
          Almaren CRM
        </span>
        <h1 className="mt-1 text-xl font-bold text-slate-900">Acceso denegado</h1>
        <p className="mt-2 text-sm text-slate-600">
          No tienes permisos para ver este registro o módulo. Si eres asesor comercial, solo puedes
          consultar los clientes asignados a tu cuenta.
        </p>
        <div className="mt-6">
          <Button asChild className="w-full">
            <Link href="/">Volver al panel principal</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
