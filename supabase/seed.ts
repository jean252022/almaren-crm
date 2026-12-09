/**
 * Script de carga inicial (seed) con datos ficticios de demostración para Supabase.
 * Ejecutar con: npm run db:seed
 * Requiere configurar .env.local con NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.
 */

import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });
config({ path: ".env" });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Faltan variables de entorno: define NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en .env.local."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

interface UsuarioSeed {
  correo: string;
  clave: string;
  nombres: string;
  rol: "administrador" | "asesor";
  activo: boolean;
}

const USUARIOS_SEED: UsuarioSeed[] = [
  {
    correo: "admin@almaren.pe",
    clave: "Admin123!",
    nombres: "Ana Torres Mendoza",
    rol: "administrador",
    activo: true,
  },
  {
    correo: "carlos.quispe@almaren.pe",
    clave: "Asesor123!",
    nombres: "Carlos Quispe Huamán",
    rol: "asesor",
    activo: true,
  },
  {
    correo: "lucia.paredes@almaren.pe",
    clave: "Asesor123!",
    nombres: "Lucía Paredes Chávez",
    rol: "asesor",
    activo: true,
  },
  {
    correo: "diego.salas@almaren.pe",
    clave: "Asesor123!",
    nombres: "Diego Salas Rivera",
    rol: "asesor",
    activo: false,
  },
];

function horasDesdeAhora(horas: number): string {
  return new Date(Date.now() + horas * 60 * 60 * 1000).toISOString();
}

function diasAtras(dias: number): string {
  return new Date(Date.now() - dias * 24 * 60 * 60 * 1000).toISOString();
}

async function asegurarUsuarioAuth(item: UsuarioSeed): Promise<string> {
  const { data: lista, error: errorLista } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });
  if (errorLista) throw errorLista;

  const existente = lista.users.find((u) => u.email?.toLowerCase() === item.correo.toLowerCase());
  if (existente) {
    return existente.id;
  }

  const { data: creado, error: errorCrear } = await supabase.auth.admin.createUser({
    email: item.correo,
    password: item.clave,
    email_confirm: true,
    user_metadata: { nombres: item.nombres, rol: item.rol },
  });

  if (errorCrear || !creado.user) {
    throw errorCrear ?? new Error(`No se pudo crear el usuario ${item.correo}`);
  }

  return creado.user.id;
}

async function main() {
  console.log("Iniciando carga de datos ficticios en Almaren CRM...");

  const mapaUsuarios = new Map<string, string>();
  for (const u of USUARIOS_SEED) {
    const id = await asegurarUsuarioAuth(u);
    mapaUsuarios.set(u.correo, id);

    const { error } = await supabase.from("usuario").upsert(
      {
        id_usuario: id,
        nombres: u.nombres,
        correo: u.correo,
        rol: u.rol,
        activo: u.activo,
      },
      { onConflict: "id_usuario" }
    );
    if (error) throw error;
  }
  console.log("✓ Usuarios de prueba listos:", mapaUsuarios.size);

  const idCarlos = mapaUsuarios.get("carlos.quispe@almaren.pe")!;
  const idLucia = mapaUsuarios.get("lucia.paredes@almaren.pe")!;

  // Proyectos inmobiliarios ficticios en Arequipa
  const proyectosData = [
    { nombre: "Residencial Mirador del Misti", ubicacion: "Av. Ejército 420, Cayma, Arequipa", activo: true },
    { nombre: "Lotes Sol de Characato", ubicacion: "Sector Cerrillo s/n, Characato, Arequipa", activo: true },
    { nombre: "Condominio Valle de Yanahuara", ubicacion: "Calle Misti 185, Yanahuara, Arequipa", activo: true },
    { nombre: "Terrenos Pampa Verde", ubicacion: "Km 9 Carretera Yura, Cerro Colorado, Arequipa", activo: false },
  ];

  const { error: errorProy } = await supabase
    .from("proyecto")
    .upsert(proyectosData, { onConflict: "nombre" });
  if (errorProy) throw errorProy;

  const { data: proyectos } = await supabase.from("proyecto").select("id_proyecto, nombre");
  const mapaProyectos = new Map((proyectos ?? []).map((p) => [p.nombre, p.id_proyecto]));
  console.log("✓ Proyectos listos:", mapaProyectos.size);

  // Si ya hay clientes cargados, evitamos duplicar interacciones/historial
  const { count: clientesExistentes } = await supabase
    .from("cliente")
    .select("*", { count: "exact", head: true });

  if ((clientesExistentes ?? 0) > 0) {
    console.log("Ya existen clientes en la base de datos. Seed finalizado sin duplicar registros.");
    return;
  }

  const clientesInsert = [
    {
      nombres: "Valeria",
      apellidos: "Cárdenas López",
      telefono: "959100001",
      correo: "valeria.cardenas@ejemplo.pe",
      medio_contacto: "WhatsApp",
      estado: "Visita programada",
      consentimiento: true,
      fecha_registro: diasAtras(10),
      id_asesor: idCarlos,
    },
    {
      nombres: "Jorge",
      apellidos: "Mamani Condori",
      telefono: "959100002",
      correo: "jorge.mamani@ejemplo.pe",
      medio_contacto: "Facebook Ads",
      estado: "Interesado",
      consentimiento: true,
      fecha_registro: diasAtras(7),
      id_asesor: idCarlos,
    },
    {
      nombres: "Fiorella",
      apellidos: "Vargas Delgado",
      telefono: "959100003",
      correo: "fiorella.vargas@ejemplo.pe",
      medio_contacto: "Página web",
      estado: "Nuevo",
      consentimiento: true,
      fecha_registro: diasAtras(1),
      id_asesor: idCarlos,
    },
    {
      nombres: "Ricardo",
      apellidos: "Flores Medina",
      telefono: "959100004",
      correo: "ricardo.flores@ejemplo.pe",
      medio_contacto: "Referido",
      estado: "Separó",
      consentimiento: true,
      fecha_registro: diasAtras(14),
      id_asesor: idLucia,
    },
    {
      nombres: "Paola",
      apellidos: "Chávez Gutiérrez",
      telefono: "959100005",
      correo: "paola.chavez@ejemplo.pe",
      medio_contacto: "Llamada",
      estado: "Contactado",
      consentimiento: true,
      fecha_registro: diasAtras(4),
      id_asesor: idLucia,
    },
    {
      nombres: "Martín",
      apellidos: "Zeballos Soto",
      telefono: "959100006",
      correo: null,
      medio_contacto: "Feria",
      estado: "Descartado",
      consentimiento: true,
      fecha_registro: diasAtras(18),
      id_asesor: idLucia,
    },
  ];

  const { data: clientesCreados, error: errorClientes } = await supabase
    .from("cliente")
    .insert(clientesInsert)
    .select("id_cliente, telefono");
  if (errorClientes || !clientesCreados) throw errorClientes;

  const idCli = new Map(clientesCreados.map((c) => [c.telefono, c.id_cliente]));
  const pMisti = mapaProyectos.get("Residencial Mirador del Misti")!;
  const pCharacato = mapaProyectos.get("Lotes Sol de Characato")!;
  const pYanahuara = mapaProyectos.get("Condominio Valle de Yanahuara")!;
  const pPampa = mapaProyectos.get("Terrenos Pampa Verde")!;

  const { error: errorIntereses } = await supabase.from("interes").insert([
    { id_cliente: idCli.get("959100001"), id_proyecto: pMisti, tipo_unidad: "departamento", consulta: "Consulta por departamento de 3 dormitorios con cochera en piso medio.", fecha: diasAtras(10) },
    { id_cliente: idCli.get("959100001"), id_proyecto: pYanahuara, tipo_unidad: "departamento", consulta: "También desea comparar precio y metraje en Yanahuara.", fecha: diasAtras(8) },
    { id_cliente: idCli.get("959100002"), id_proyecto: pCharacato, tipo_unidad: "terreno", consulta: "Busca terreno de 160 m2 en esquina o cerca de parque.", fecha: diasAtras(7) },
    { id_cliente: idCli.get("959100003"), id_proyecto: pMisti, tipo_unidad: "departamento", consulta: "Solicita plano referencial y formas de financiamiento.", fecha: diasAtras(1) },
    { id_cliente: idCli.get("959100004"), id_proyecto: pCharacato, tipo_unidad: "terreno", consulta: "Interesado en lote de 200 m2 con vista despejada.", fecha: diasAtras(14) },
    { id_cliente: idCli.get("959100005"), id_proyecto: pYanahuara, tipo_unidad: "departamento", consulta: "Consulta por departamento de 2 dormitorios para pareja joven.", fecha: diasAtras(4) },
    { id_cliente: idCli.get("959100006"), id_proyecto: pPampa, tipo_unidad: "terreno", consulta: "Preguntó por lote económico de 120 m2 en proyecto anterior.", fecha: diasAtras(18) },
  ]);
  if (errorIntereses) throw errorIntereses;

  const { error: errorInteracciones } = await supabase.from("interaccion").insert([
    { id_cliente: idCli.get("959100001"), id_usuario: idCarlos, fecha_hora: diasAtras(9), medio: "Mensaje", detalle: "Se envió catálogo digital de Residencial Mirador del Misti por WhatsApp." },
    { id_cliente: idCli.get("959100001"), id_usuario: idCarlos, fecha_hora: diasAtras(6), medio: "Llamada", detalle: "Llamada de 12 minutos; confirmó presupuesto familiar y pidió comparar con Yanahuara." },
    { id_cliente: idCli.get("959100002"), id_usuario: idCarlos, fecha_hora: diasAtras(5), medio: "Llamada", detalle: "Se explicaron áreas disponibles en Lotes Sol de Characato y servicios básicos." },
    { id_cliente: idCli.get("959100004"), id_usuario: idLucia, fecha_hora: diasAtras(12), medio: "Visita", detalle: "Visita guiada al proyecto en Characato; le agradó la ubicación de la manzana B." },
    { id_cliente: idCli.get("959100004"), id_usuario: idLucia, fecha_hora: diasAtras(6), medio: "Reunión", detalle: "Reunión en oficina para revisar requisitos de separación del lote." },
    { id_cliente: idCli.get("959100005"), id_usuario: idLucia, fecha_hora: diasAtras(3), medio: "Otra observación", detalle: "Solicitó que se le vuelva a contactar después de quincena por viaje laboral." },
  ]);
  if (errorInteracciones) throw errorInteracciones;

  const { error: errorHistorial } = await supabase.from("historial_estado").insert([
    { id_cliente: idCli.get("959100001"), id_usuario: idCarlos, estado_anterior: null, estado_nuevo: "Nuevo", fecha_hora: diasAtras(10) },
    { id_cliente: idCli.get("959100001"), id_usuario: idCarlos, estado_anterior: "Nuevo", estado_nuevo: "Contactado", fecha_hora: diasAtras(9) },
    { id_cliente: idCli.get("959100001"), id_usuario: idCarlos, estado_anterior: "Contactado", estado_nuevo: "Interesado", fecha_hora: diasAtras(6) },
    { id_cliente: idCli.get("959100001"), id_usuario: idCarlos, estado_anterior: "Interesado", estado_nuevo: "Visita programada", fecha_hora: diasAtras(2) },
    { id_cliente: idCli.get("959100002"), id_usuario: idCarlos, estado_anterior: null, estado_nuevo: "Nuevo", fecha_hora: diasAtras(7) },
    { id_cliente: idCli.get("959100002"), id_usuario: idCarlos, estado_anterior: "Nuevo", estado_nuevo: "Contactado", fecha_hora: diasAtras(5) },
    { id_cliente: idCli.get("959100002"), id_usuario: idCarlos, estado_anterior: "Contactado", estado_nuevo: "Interesado", fecha_hora: diasAtras(4) },
    { id_cliente: idCli.get("959100003"), id_usuario: idCarlos, estado_anterior: null, estado_nuevo: "Nuevo", fecha_hora: diasAtras(1) },
    { id_cliente: idCli.get("959100004"), id_usuario: idLucia, estado_anterior: null, estado_nuevo: "Nuevo", fecha_hora: diasAtras(14) },
    { id_cliente: idCli.get("959100004"), id_usuario: idLucia, estado_anterior: "Nuevo", estado_nuevo: "Contactado", fecha_hora: diasAtras(13) },
    { id_cliente: idCli.get("959100004"), id_usuario: idLucia, estado_anterior: "Contactado", estado_nuevo: "Interesado", fecha_hora: diasAtras(12) },
    { id_cliente: idCli.get("959100004"), id_usuario: idLucia, estado_anterior: "Interesado", estado_nuevo: "Visita programada", fecha_hora: diasAtras(10) },
    { id_cliente: idCli.get("959100004"), id_usuario: idLucia, estado_anterior: "Visita programada", estado_nuevo: "Separó", fecha_hora: diasAtras(5) },
    { id_cliente: idCli.get("959100005"), id_usuario: idLucia, estado_anterior: null, estado_nuevo: "Nuevo", fecha_hora: diasAtras(4) },
    { id_cliente: idCli.get("959100005"), id_usuario: idLucia, estado_anterior: "Nuevo", estado_nuevo: "Contactado", fecha_hora: diasAtras(3) },
    { id_cliente: idCli.get("959100006"), id_usuario: idLucia, estado_anterior: null, estado_nuevo: "Nuevo", fecha_hora: diasAtras(18) },
    { id_cliente: idCli.get("959100006"), id_usuario: idLucia, estado_anterior: "Nuevo", estado_nuevo: "Contactado", fecha_hora: diasAtras(16) },
    { id_cliente: idCli.get("959100006"), id_usuario: idLucia, estado_anterior: "Contactado", estado_nuevo: "Descartado", fecha_hora: diasAtras(11) },
  ]);
  if (errorHistorial) throw errorHistorial;

  const { error: errorActividades } = await supabase.from("actividad").insert([
    { id_cliente: idCli.get("959100002"), id_usuario: idCarlos, tipo: "Llamada", fecha_hora: horasDesdeAhora(-3), estado: "pendiente", nota: "Llamada de seguimiento vencida: confirmar disponibilidad para visita.", aviso_enviado: false },
    { id_cliente: idCli.get("959100001"), id_usuario: idCarlos, tipo: "Visita", fecha_hora: horasDesdeAhora(0.58), estado: "pendiente", nota: "Visita al departamento piloto en Cayma (próxima en ~35 min).", aviso_enviado: false },
    { id_cliente: idCli.get("959100003"), id_usuario: idCarlos, tipo: "Llamada", fecha_hora: horasDesdeAhora(24), estado: "pendiente", nota: "Primer contacto telefónico para enviar proforma de departamento.", aviso_enviado: false },
    { id_cliente: idCli.get("959100005"), id_usuario: idLucia, tipo: "Reunión", fecha_hora: horasDesdeAhora(48), estado: "pendiente", nota: "Reunión informativa en oficina Almaren Yanahuara.", aviso_enviado: false },
    { id_cliente: idCli.get("959100004"), id_usuario: idLucia, tipo: "Visita", fecha_hora: diasAtras(12), estado: "completada", nota: "Recorrido realizado en Lotes Sol de Characato.", aviso_enviado: true },
    { id_cliente: idCli.get("959100006"), id_usuario: idLucia, tipo: "Llamada", fecha_hora: diasAtras(10), estado: "cancelada", nota: "Cliente indicó que postergaría compra hasta el próximo año.", aviso_enviado: true },
  ]);
  if (errorActividades) throw errorActividades;

  console.log("✓ Clientes, intereses, interacciones, historial y actividades cargados correctamente.");
}

main().catch((err) => {
  console.error("Error ejecutando seed:", err);
  process.exit(1);
});
