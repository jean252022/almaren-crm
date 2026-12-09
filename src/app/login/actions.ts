"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigurado } from "@/lib/supabase/server";
import { loginSchema, type LoginInput } from "@/lib/validations/schemas";
import type { RolUsuario } from "@/types/database";

export type ResultadoLogin =
  | { ok: true; nombres: string; rol: RolUsuario }
  | { ok: false; error: string };

export async function iniciarSesionAction(datos: LoginInput): Promise<ResultadoLogin> {
  if (!isSupabaseConfigurado()) {
    return {
      ok: false,
      error: "Falta configurar .env.local con las credenciales de Supabase.",
    };
  }

  const validacion = loginSchema.safeParse(datos);
  if (!validacion.success) {
    const primerError =
      validacion.error.issues[0]?.message ?? "Revisa el correo y contraseña ingresados.";
    return { ok: false, error: primerError };
  }

  const { correo, clave } = validacion.data;
  const supabase = await createClient();

  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: correo,
    password: clave,
  });

  if (authError || !authData.user) {
    return { ok: false, error: "Correo electrónico o contraseña incorrectos." };
  }

  const { data: perfil, error: perfilError } = await supabase
    .from("usuario")
    .select("nombres, rol, activo")
    .eq("id_usuario", authData.user.id)
    .maybeSingle();

  if (perfilError || !perfil || !perfil.activo) {
    await supabase.auth.signOut();
    return {
      ok: false,
      error: "Esta cuenta se encuentra desactivada. Comunícate con el administrador.",
    };
  }

  revalidatePath("/", "layout");

  return {
    ok: true,
    nombres: perfil.nombres,
    rol: perfil.rol as RolUsuario,
  };
}

export async function cerrarSesionAction() {
  if (isSupabaseConfigurado()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  revalidatePath("/", "layout");
  redirect("/login");
}
