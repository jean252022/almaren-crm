import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { obtenerPerfilActual } from "@/lib/auth";
import { isSupabaseConfigurado } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{ error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const supabaseListo = isSupabaseConfigurado();
  if (supabaseListo) {
    const perfil = await obtenerPerfilActual();
    if (perfil && perfil.activo) {
      redirect("/");
    }
  }

  const params = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#1B2A4A] to-[#253B66] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-7 text-center">
          <span className="block text-3xl font-extrabold tracking-[0.14em] text-[#1B2A4A]">
            ALMAREN
          </span>
          <span className="mt-1 block text-sm text-slate-500">
            Sistema CRM Inmobiliario · Arequipa
          </span>
        </div>

        <LoginForm errorUrl={params.error} supabaseConfigurado={supabaseListo} />

        <div className="mt-6 border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
          Constructora e Inmobiliaria Almaren · Gestión comercial
        </div>
      </div>
    </div>
  );
}
