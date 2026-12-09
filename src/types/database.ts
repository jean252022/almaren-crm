/**
 * Tipos TypeScript y catálogos del CRM Inmobiliario Almaren.
 * Reflejan exactamente las tablas y tipos ENUM definidos en supabase/schema.sql.
 */

export type RolUsuario = "administrador" | "asesor";

export const ESTADOS_COMERCIALES = [
  "Nuevo",
  "Contactado",
  "Interesado",
  "Visita programada",
  "Separó",
  "Compró",
  "Descartado",
] as const;

export type EstadoComercial = (typeof ESTADOS_COMERCIALES)[number];

export const TIPOS_UNIDAD = ["terreno", "departamento"] as const;
export type TipoUnidad = (typeof TIPOS_UNIDAD)[number];

export const MEDIOS_CONTACTO = [
  "WhatsApp",
  "Llamada",
  "Facebook Ads",
  "Página web",
  "Referido",
  "Feria",
  "Otro",
] as const;

export const MEDIOS_INTERACCION = [
  "Llamada",
  "Mensaje",
  "Reunión",
  "Visita",
  "Otra observación",
] as const;

export type MedioInteraccion = (typeof MEDIOS_INTERACCION)[number];

export const TIPOS_ACTIVIDAD = ["Llamada", "Reunión", "Visita"] as const;
export type TipoActividad = (typeof TIPOS_ACTIVIDAD)[number];

export const ESTADOS_ACTIVIDAD = ["pendiente", "completada", "cancelada"] as const;
export type EstadoActividad = (typeof ESTADOS_ACTIVIDAD)[number];

export interface Usuario {
  id_usuario: string;
  nombres: string;
  correo: string;
  rol: RolUsuario;
  activo: boolean;
  fecha_creacion: string;
}

export interface Proyecto {
  id_proyecto: number;
  nombre: string;
  ubicacion: string;
  activo: boolean;
}

export interface Cliente {
  id_cliente: number;
  nombres: string;
  apellidos: string;
  telefono: string;
  correo: string | null;
  medio_contacto: string;
  estado: EstadoComercial;
  consentimiento: boolean;
  fecha_registro: string;
  id_asesor: string;
}

export interface Interes {
  id_interes: number;
  id_cliente: number;
  id_proyecto: number;
  tipo_unidad: TipoUnidad;
  consulta: string;
  fecha: string;
}

export interface Interaccion {
  id_interaccion: number;
  id_cliente: number;
  id_usuario: string;
  fecha_hora: string;
  medio: MedioInteraccion;
  detalle: string;
}

export interface HistorialEstado {
  id_historial: number;
  id_cliente: number;
  id_usuario: string;
  estado_anterior: EstadoComercial | null;
  estado_nuevo: EstadoComercial;
  fecha_hora: string;
}

export interface Actividad {
  id_actividad: number;
  id_cliente: number;
  id_usuario: string;
  tipo: TipoActividad;
  fecha_hora: string;
  estado: EstadoActividad;
  nota: string | null;
  aviso_enviado: boolean;
}
