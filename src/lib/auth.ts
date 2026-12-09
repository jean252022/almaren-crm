import { redirect } from "next/navigation";
import { createClient, isSupabaseConfigurado } from "@/lib/supabase/server";
import type { Cliente, Usuario } from "@/types/database";

/**
 * Obtiene el perfil del usuario autenticado desde `public.usuario`.
 * Devuelve `null` si no existe sesión o si Supabase aún no está configurado.
 */
export async function obtenerPerfilActual(): Promise<Usuario | null> {
  if (!isSupabaseConfigurado()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: perfil, error: perfilError } = await supabase
    .from("usuario")
    .select("id_usuario, nombres, correo, rol, activo, fecha_creacion")
    .eq("id_usuario", user.id)
    .maybeSingle();

  if (perfilError || !perfil) {
    return null;
  }

  return perfil as Usuario;
}

/**
 * Exige una sesión activa y una cuenta habilitada (`activo === true`).
 * Si el usuario fue desactivado por el administrador, cierra su sesión al instante.
 */
export async function requerirUsuario() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: perfil, error: perfilError } = await supabase
    .from("usuario")
    .select("id_usuario, nombres, correo, rol, activo, fecha_creacion")
    .eq("id_usuario", user.id)
    .maybeSingle();

  if (perfilError || !perfil || !perfil.activo) {
    await supabase.auth.signOut();
    redirect("/login?error=cuenta_inactiva");
  }

  return {
    supabase,
    perfil: perfil as Usuario,
  };
}

/**
 * Restringe el acceso únicamente a usuarios con rol `administrador`.
 */
export async function requerirAdministrador() {
  const contexto = await requerirUsuario();
  if (contexto.perfil.rol !== "administrador") {
    redirect("/acceso-denegado");
  }
  return contexto;
}

export interface ClienteConAsesor extends Cliente {
  asesor: { id_usuario: string; nombres: string } | null;
}

/**
 * Control anti-IDOR en servidor: valida que el cliente exista y que un asesor
 * solo pueda consultar o editar clientes asignados a su propia cuenta.
 */
export async function verificarAccesoCliente(idCliente: number) {
  const { supabase, perfil } = await requerirUsuario();

  if (!Number.isInteger(idCliente) || idCliente <= 0) {
    redirect("/acceso-denegado");
  }

  const { data: cliente, error } = await supabase
    .from("cliente")
    .select(
      "id_cliente, nombres, apellidos, telefono, correo, medio_contacto, estado, consentimiento, fecha_registro, id_asesor, asesor:usuario!cliente_id_asesor_fkey(id_usuario, nombres)"
    )
    .eq("id_cliente", idCliente)
    .maybeSingle();

  if (error || !cliente) {
    redirect("/acceso-denegado");
  }

  const registro = cliente as unknown as ClienteConAsesor;

  if (perfil.rol === "asesor" && registro.id_asesor !== perfil.id_usuario) {
    redirect("/acceso-denegado");
  }

  return {
    supabase,
    perfil,
    cliente: registro,
  };
}
