import { z } from "zod";
import {
  ESTADOS_ACTIVIDAD,
  ESTADOS_COMERCIALES,
  MEDIOS_CONTACTO,
  MEDIOS_INTERACCION,
  TIPOS_ACTIVIDAD,
  TIPOS_UNIDAD,
} from "@/types/database";

export const loginSchema = z.object({
  correo: z
    .string()
    .trim()
    .min(1, "Ingresa tu correo electrónico.")
    .email("El formato del correo electrónico no es válido."),
  clave: z.string().min(1, "Ingresa tu contraseña."),
});

export const clienteSchema = z.object({
  nombres: z.string().trim().min(2, "Ingresa los nombres del cliente.").max(100),
  apellidos: z.string().trim().min(2, "Ingresa los apellidos del cliente.").max(100),
  telefono: z
    .string()
    .trim()
    .min(7, "El teléfono debe tener al menos 7 dígitos.")
    .max(20, "El teléfono es demasiado largo."),
  correo: z
    .string()
    .trim()
    .email("El correo electrónico no es válido.")
    .optional()
    .or(z.literal("")),
  medio_contacto: z.enum(MEDIOS_CONTACTO, {
    error: "Selecciona un medio de contacto válido.",
  }),
  consentimiento: z.literal(true, {
    error: "El cliente debe otorgar consentimiento para el tratamiento de sus datos personales.",
  }),
  id_asesor: z.string().uuid("Selecciona un asesor responsable válido.").optional(),
});

export const interesSchema = z.object({
  id_proyecto: z.coerce.number().int().positive("Selecciona un proyecto inmobiliario."),
  tipo_unidad: z.enum(TIPOS_UNIDAD, {
    error: "Selecciona terreno o departamento.",
  }),
  consulta: z.string().trim().min(5, "Describe la consulta o requerimiento del cliente."),
});

export const interaccionSchema = z.object({
  medio: z.enum(MEDIOS_INTERACCION, {
    error: "Selecciona el medio utilizado.",
  }),
  detalle: z.string().trim().min(3, "Ingresa el detalle de la interacción."),
});

export const cambioEstadoSchema = z.object({
  estado_nuevo: z.enum(ESTADOS_COMERCIALES, {
    error: "Selecciona un estado comercial válido.",
  }),
});

export const actividadSchema = z.object({
  id_cliente: z.coerce.number().int().positive("Selecciona un cliente."),
  tipo: z.enum(TIPOS_ACTIVIDAD, {
    error: "Selecciona el tipo de actividad.",
  }),
  fecha_hora: z.string().min(1, "Indica la fecha y hora de la actividad."),
  nota: z.string().trim().max(1000).optional().or(z.literal("")),
  estado: z.enum(ESTADOS_ACTIVIDAD).optional(),
});

export const usuarioSchema = z.object({
  nombres: z.string().trim().min(3, "Ingresa el nombre completo.").max(120),
  correo: z.string().trim().email("Ingresa un correo válido.").max(150),
  rol: z.enum(["administrador", "asesor"]),
  activo: z.boolean().default(true),
  clave: z.string().min(6, "La contraseña debe tener al menos 6 caracteres.").optional().or(z.literal("")),
});

export const proyectoSchema = z.object({
  nombre: z.string().trim().min(3, "Ingresa el nombre del proyecto.").max(120),
  ubicacion: z.string().trim().min(3, "Ingresa la ubicación del proyecto.").max(180),
  activo: z.boolean().default(true),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ClienteInput = z.infer<typeof clienteSchema>;
export type InteresInput = z.infer<typeof interesSchema>;
export type InteraccionInput = z.infer<typeof interaccionSchema>;
export type CambioEstadoInput = z.infer<typeof cambioEstadoSchema>;
export type ActividadInput = z.infer<typeof actividadSchema>;
export type UsuarioInput = z.infer<typeof usuarioSchema>;
export type ProyectoInput = z.infer<typeof proyectoSchema>;
