"use server";

import { revalidatePath } from "next/cache";
import { requerirUsuario, verificarAccesoCliente } from "@/lib/auth";
import { normalizarTelefono } from "@/lib/utils";
import { clienteSchema, type ClienteInput } from "@/lib/validations/schemas";

export type ResultadoCliente =
  | { ok: true; id_cliente: number }
  | { ok: false; error: string };

/**
 * Registra un nuevo cliente potencial, evitando teléfonos duplicados
 * y asignando automáticamente al asesor cuando corresponde.
 */
export async function crearClienteAction(datos: ClienteInput): Promise<ResultadoCliente> {
  const { supabase, perfil } = await requerirUsuario();

  const validacion = clienteSchema.safeParse(datos);
  if (!validacion.success) {
    const mensaje =
      validacion.error.issues[0]?.message ?? "Revisa los datos ingresados en el formulario.";
    return { ok: false, error: mensaje };
  }

  const { nombres, apellidos, telefono, correo, medio_contacto, id_asesor } = validacion.data;
  const telefonoNormalizado = normalizarTelefono(telefono);

  if (telefonoNormalizado.length < 7) {
    return { ok: false, error: "El número de teléfono debe tener al menos 7 dígitos válidos." };
  }

  // Verificar teléfono duplicado antes de insertar
  const { data: existente } = await supabase
    .from("cliente")
    .select("id_cliente")
    .eq("telefono", telefonoNormalizado)
    .maybeSingle();

  if (existente) {
    return {
      ok: false,
      error: "Ya existe un cliente registrado con ese número de teléfono.",
    };
  }

  // Regla de negocio: si es asesor, se asigna SIEMPRE a su propia cuenta
  let asesorAsignado = perfil.id_usuario;

  if (perfil.rol === "administrador" && id_asesor) {
    const { data: usuarioAsesor } = await supabase
      .from("usuario")
      .select("id_usuario, activo")
      .eq("id_usuario", id_asesor)
      .eq("activo", true)
      .maybeSingle();

    if (!usuarioAsesor) {
      return { ok: false, error: "El asesor seleccionado no existe o está desactivado." };
    }
    asesorAsignado = usuarioAsesor.id_usuario;
  }

  const { data: nuevoCliente, error: errorInsert } = await supabase
    .from("cliente")
    .insert({
      nombres,
      apellidos,
      telefono: telefonoNormalizado,
      correo: correo && correo !== "" ? correo : null,
      medio_contacto,
      estado: "Nuevo",
      consentimiento: true,
      id_asesor: asesorAsignado,
    })
    .select("id_cliente")
    .single();

  if (errorInsert || !nuevoCliente) {
    if (errorInsert?.code === "23505") {
      return {
        ok: false,
        error: "Ya existe un cliente registrado con ese número de teléfono.",
      };
    }
    return {
      ok: false,
      error: "No se pudo registrar el cliente. Inténtalo nuevamente.",
    };
  }

  // Registrar el estado inicial en historial_estado para trazabilidad completa
  await supabase.from("historial_estado").insert({
    id_cliente: nuevoCliente.id_cliente,
    id_usuario: perfil.id_usuario,
    estado_anterior: null,
    estado_nuevo: "Nuevo",
  });

  revalidatePath("/clientes");
  revalidatePath("/");

  return { ok: true, id_cliente: nuevoCliente.id_cliente };
}

/**
 * Actualiza los datos de un cliente existente.
 * Protegido con verificarAccesoCliente() contra manipulación de IDs (anti-IDOR).
 */
export async function actualizarClienteAction(
  idCliente: number,
  datos: ClienteInput
): Promise<ResultadoCliente> {
  const { supabase, perfil, cliente } = await verificarAccesoCliente(idCliente);

  const validacion = clienteSchema.safeParse(datos);
  if (!validacion.success) {
    const mensaje =
      validacion.error.issues[0]?.message ?? "Revisa los datos ingresados en el formulario.";
    return { ok: false, error: mensaje };
  }

  const { nombres, apellidos, telefono, correo, medio_contacto, id_asesor } = validacion.data;
  const telefonoNormalizado = normalizarTelefono(telefono);

  if (telefonoNormalizado.length < 7) {
    return { ok: false, error: "El número de teléfono debe tener al menos 7 dígitos válidos." };
  }

  // Verificar que ningún otro cliente tenga el mismo teléfono
  const { data: duplicado } = await supabase
    .from("cliente")
    .select("id_cliente")
    .eq("telefono", telefonoNormalizado)
    .neq("id_cliente", idCliente)
    .maybeSingle();

  if (duplicado) {
    return {
      ok: false,
      error: "Ya existe otro cliente registrado con ese número de teléfono.",
    };
  }

  // Solo el administrador puede reasignar el asesor responsable
  let asesorFinal = cliente.id_asesor;
  if (perfil.rol === "administrador" && id_asesor) {
    const { data: usuarioAsesor } = await supabase
      .from("usuario")
      .select("id_usuario, activo")
      .eq("id_usuario", id_asesor)
      .eq("activo", true)
      .maybeSingle();

    if (!usuarioAsesor) {
      return { ok: false, error: "El asesor seleccionado no existe o está desactivado." };
    }
    asesorFinal = usuarioAsesor.id_usuario;
  }

  const { error: errorUpdate } = await supabase
    .from("cliente")
    .update({
      nombres,
      apellidos,
      telefono: telefonoNormalizado,
      correo: correo && correo !== "" ? correo : null,
      medio_contacto,
      consentimiento: true,
      id_asesor: asesorFinal,
    })
    .eq("id_cliente", idCliente);

  if (errorUpdate) {
    if (errorUpdate.code === "23505") {
      return {
        ok: false,
        error: "Ya existe otro cliente registrado con ese número de teléfono.",
      };
    }
    return {
      ok: false,
      error: "No se pudieron guardar los cambios del cliente.",
    };
  }

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${idCliente}`);
  revalidatePath("/");

  return { ok: true, id_cliente: idCliente };
}
