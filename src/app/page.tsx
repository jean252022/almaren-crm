import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  Plus,
  UserPlus,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requerirUsuario } from "@/lib/auth";
import { isSupabaseConfigurado } from "@/lib/supabase/server";
import { formatearFecha, formatearFechaHora, obtenerVarianteEstado } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface ClienteRecienteRow {
  id_cliente: number;
  nombres: string;
  apellidos: string;
  telefono: string;
  estado: string;
  fecha_registro: string;
  asesor: { nombres: string } | { nombres: string }[] | null;
}

interface ActividadPendienteRow {
  id_actividad: number;
  tipo: string;
  fecha_hora: string;
  nota: string | null;
  cliente:
    | { id_cliente: number; nombres: string; apellidos: string }
    | { id_cliente: number; nombres: string; apellidos: string }[]
    | null;
}

function obtenerNombreRelacion(
  rel: { nombres: string } | { nombres: string }[] | null
): string {
  if (!rel) return "-";
  return Array.isArray(rel) ? (rel[0]?.nombres ?? "-") : rel.nombres;
}

function obtenerClienteActividad(rel: ActividadPendienteRow["cliente"]) {
  if (!rel) return null;
  return Array.isArray(rel) ? (rel[0] ?? null) : rel;
}

export default async function HomePage() {
  if (!isSupabaseConfigurado()) {
    return (
      <AppShell titulo="Panel principal" nombreUsuario="Configuración inicial">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg">Bienvenido a Almaren CRM Inmobiliario</CardTitle>
                <CardDescription className="mt-1">
                  Conecta tu proyecto de Supabase para habilitar el inicio de sesión y los
                  indicadores reales.
                </CardDescription>
              </div>
              <Badge variant="warning">Pendiente configurar .env.local</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">Pasos para conectar Supabase:</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5">
                <li>
                  Copia <code>.env.example</code> a <code>.env.local</code> y coloca tu{" "}
                  <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
                  <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> y{" "}
                  <code>SUPABASE_SERVICE_ROLE_KEY</code>.
                </li>
                <li>
                  Ejecuta <code>supabase/schema.sql</code> en el SQL Editor de Supabase.
                </li>
                <li>
                  Ejecuta <code>npm run db:seed</code> para crear los usuarios y datos de prueba.
                </li>
              </ol>
            </div>
            <Button asChild variant="secondary">
              <Link href="/login">Ir a la pantalla de inicio de sesión</Link>
            </Button>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const { supabase, perfil } = await requerirUsuario();
  const esAdmin = perfil.rol === "administrador";
  const ahora = new Date();
  const ahoraISO = ahora.toISOString();
  const ahoraMs = ahora.getTime();

  // Construcción de consultas filtradas según el rol del usuario
  let qTotalClientes = supabase.from("cliente").select("*", { count: "exact", head: true });
  let qClientesNuevos = supabase
    .from("cliente")
    .select("*", { count: "exact", head: true })
    .eq("estado", "Nuevo");
  let qActPendientes = supabase
    .from("actividad")
    .select("*", { count: "exact", head: true })
    .eq("estado", "pendiente")
    .gte("fecha_hora", ahoraISO);
  let qActVencidas = supabase
    .from("actividad")
    .select("*", { count: "exact", head: true })
    .eq("estado", "pendiente")
    .lt("fecha_hora", ahoraISO);
  let qClientesRecientes = supabase
    .from("cliente")
    .select(
      "id_cliente, nombres, apellidos, telefono, estado, fecha_registro, asesor:usuario!cliente_id_asesor_fkey(nombres)"
    )
    .order("fecha_registro", { ascending: false })
    .limit(5);
  let qProximasAct = supabase
    .from("actividad")
    .select(
      "id_actividad, tipo, fecha_hora, nota, cliente:cliente!actividad_id_cliente_fkey(id_cliente, nombres, apellidos)"
    )
    .eq("estado", "pendiente")
    .order("fecha_hora", { ascending: true })
    .limit(5);

  if (!esAdmin) {
    qTotalClientes = qTotalClientes.eq("id_asesor", perfil.id_usuario);
    qClientesNuevos = qClientesNuevos.eq("id_asesor", perfil.id_usuario);
    qActPendientes = qActPendientes.eq("id_usuario", perfil.id_usuario);
    qActVencidas = qActVencidas.eq("id_usuario", perfil.id_usuario);
    qClientesRecientes = qClientesRecientes.eq("id_asesor", perfil.id_usuario);
    qProximasAct = qProximasAct.eq("id_usuario", perfil.id_usuario);
  }

  const [
    resTotalClientes,
    resClientesNuevos,
    resActPendientes,
    resActVencidas,
    resClientesRecientes,
    resProximasAct,
  ] = await Promise.all([
    qTotalClientes,
    qClientesNuevos,
    qActPendientes,
    qActVencidas,
    qClientesRecientes,
    qProximasAct,
  ]);

  const totalClientes = resTotalClientes.count ?? 0;
  const clientesNuevos = resClientesNuevos.count ?? 0;
  const actividadesPendientes = resActPendientes.count ?? 0;
  const actividadesVencidas = resActVencidas.count ?? 0;
  const clientesRecientes = (resClientesRecientes.data ?? []) as ClienteRecienteRow[];
  const proximasActividades = (resProximasAct.data ?? []) as ActividadPendienteRow[];

  return (
    <AppShell
      titulo="Panel principal"
      nombreUsuario={perfil.nombres}
      rol={perfil.rol}
      autenticado
    >
      <div className="space-y-6">
        {/* Cabecera de bienvenida y accesos rápidos */}
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Hola, {perfil.nombres}</h2>
              <p className="mt-1 text-sm text-slate-600">
                {esAdmin
                  ? "Vista general de todos los clientes, seguimiento comercial y actividades de Almaren."
                  : "Resumen de tus clientes asignados, nuevos leads y agenda pendiente."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button asChild>
                <Link href="/clientes/nuevo">
                  <Plus className="h-4 w-4" />
                  <span>Registrar cliente</span>
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/agenda">
                  <CalendarClock className="h-4 w-4" />
                  <span>Ver agenda</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Indicadores reales desde PostgreSQL */}
        <section
          aria-label="Indicadores principales"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <Card className="border-l-4 border-l-[#2563EB]">
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between font-semibold text-slate-600">
                <span>{esAdmin ? "Total de clientes" : "Clientes asignados"}</span>
                <Users className="h-4 w-4 text-[#2563EB]" />
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-extrabold text-slate-900">{totalClientes}</p>
              <p className="mt-1 text-xs text-slate-500">Registros en cartera comercial</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-[#16A34A]">
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between font-semibold text-slate-600">
                <span>Clientes nuevos</span>
                <UserPlus className="h-4 w-4 text-[#16A34A]" />
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-extrabold text-slate-900">{clientesNuevos}</p>
              <p className="mt-1 text-xs text-slate-500">Pendientes de primer contacto</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-[#D97706]">
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between font-semibold text-slate-600">
                <span>Actividades pendientes</span>
                <CalendarClock className="h-4 w-4 text-[#D97706]" />
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-extrabold text-slate-900">{actividadesPendientes}</p>
              <p className="mt-1 text-xs text-slate-500">Llamadas, reuniones y visitas futuras</p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-[#DC2626]">
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between font-semibold text-slate-600">
                <span>Actividades vencidas</span>
                <AlertTriangle className="h-4 w-4 text-[#DC2626]" />
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-extrabold text-slate-900">{actividadesVencidas}</p>
              <p className="mt-1 text-xs text-slate-500">Requieren atención inmediata</p>
            </CardContent>
          </Card>
        </section>

        {/* Listados recientes */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Clientes registrados recientemente</CardTitle>
              <Button asChild variant="secondary" size="sm">
                <Link href="/clientes">Ver todos</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {clientesRecientes.length === 0 ? (
                <p className="py-4 text-sm text-slate-500">
                  Aún no hay clientes registrados para mostrar.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
                        <th className="px-3 py-2.5">Cliente</th>
                        <th className="px-3 py-2.5">Teléfono</th>
                        <th className="px-3 py-2.5">Estado</th>
                        {esAdmin && <th className="px-3 py-2.5">Asesor</th>}
                        <th className="px-3 py-2.5">Ingreso</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clientesRecientes.map((cli) => (
                        <tr key={cli.id_cliente} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="px-3 py-2.5 font-semibold text-slate-800">
                            <Link
                              href={`/clientes/${cli.id_cliente}`}
                              className="text-[#2563EB] hover:underline"
                            >
                              {cli.nombres} {cli.apellidos}
                            </Link>
                          </td>
                          <td className="px-3 py-2.5 text-slate-600">{cli.telefono}</td>
                          <td className="px-3 py-2.5">
                            <Badge variant={obtenerVarianteEstado(cli.estado)}>
                              {cli.estado}
                            </Badge>
                          </td>
                          {esAdmin && (
                            <td className="px-3 py-2.5 text-slate-600">
                              {obtenerNombreRelacion(cli.asesor)}
                            </td>
                          )}
                          <td className="px-3 py-2.5 text-slate-600">
                            {formatearFecha(cli.fecha_registro)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Agenda pendiente</CardTitle>
              <Button asChild variant="secondary" size="sm">
                <Link href="/agenda">Ir a agenda</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {proximasActividades.length === 0 ? (
                <p className="py-4 text-sm text-slate-500">
                  No tienes actividades pendientes programadas.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
                        <th className="px-3 py-2.5">Tipo</th>
                        <th className="px-3 py-2.5">Cliente</th>
                        <th className="px-3 py-2.5">Fecha</th>
                        <th className="px-3 py-2.5">Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      {proximasActividades.map((act) => {
                        const vencida = new Date(act.fecha_hora).getTime() < ahoraMs;
                        const cli = obtenerClienteActividad(act.cliente);
                        return (
                          <tr
                            key={act.id_actividad}
                            className="border-b border-slate-100 hover:bg-slate-50"
                          >
                            <td className="px-3 py-2.5 font-semibold text-slate-800">{act.tipo}</td>
                            <td className="px-3 py-2.5">
                              {cli ? (
                                <Link
                                  href={`/clientes/${cli.id_cliente}`}
                                  className="text-[#2563EB] hover:underline"
                                >
                                  {cli.nombres} {cli.apellidos}
                                </Link>
                              ) : (
                                "-"
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-slate-600">
                              {formatearFechaHora(act.fecha_hora)}
                            </td>
                            <td className="px-3 py-2.5">
                              <Badge variant={vencida ? "danger" : "warning"}>
                                {vencida ? "Vencida" : "Pendiente"}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
