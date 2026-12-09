import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Combina clases de Tailwind CSS evitando conflictos de especificidad.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Normaliza un número telefónico eliminando espacios, guiones y paréntesis.
 */
export function normalizarTelefono(telefono: string): string {
  return telefono.replace(/[\s\-()]+/g, "").trim();
}

/**
 * Formatea una fecha ISO a dd/mm/aaaa en zona horaria de Perú.
 */
export function formatearFecha(fecha: string | null | undefined): string {
  if (!fecha) return "-";
  const date = new Date(fecha);
  if (Number.isNaN(date.getTime())) return fecha;
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Lima",
  }).format(date);
}

/**
 * Formatea una fecha y hora ISO a dd/mm/aaaa HH:mm en zona horaria de Perú.
 */
export function formatearFechaHora(fecha: string | null | undefined): string {
  if (!fecha) return "-";
  const date = new Date(fecha);
  if (Number.isNaN(date.getTime())) return fecha;
  return new Intl.DateTimeFormat("es-PE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Lima",
  }).format(date);
}

/**
 * Devuelve la variante visual del Badge según el estado comercial o de actividad.
 */
export function obtenerVarianteEstado(
  estado: string
): "info" | "warning" | "success" | "danger" | "neutral" {
  switch (estado) {
    case "Nuevo":
    case "Contactado":
    case "Interesado":
      return "info";
    case "Visita programada":
    case "pendiente":
      return "warning";
    case "Separó":
    case "Compró":
    case "completada":
      return "success";
    case "vencida":
      return "danger";
    default:
      return "neutral";
  }
}
