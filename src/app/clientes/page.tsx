import Link from "next/link";
import { Eye, Pencil, Plus, Users } from "lucide-react";
import { FiltrosClientes } from "@/components/clientes/filtros-clientes";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requerirUsuario } from "@/lib/auth";
import { isSupabaseConfigurado } from "@/lib/supabase/server";
import { formatearFecha, obtenerVarianteEstado } from "@/lib/utils";
import { ESTADOS_COMERCIALES } from "@/types/database";

export const dynamic = "force-dynamic";

interface ClientesPageProps {
  searchParams: Promise<{ q?: string; estado?: string; asesor?: string }>;
}

interface ClienteListaRow {
  id_cliente: number;
  nombres: string;
  apellidos: string;
  telefono: string;
  correo: string | null;
  medio_contacto: string;
  estado: string;
  fecha_registro: string;
  id_asesor: string;
  asesor: { id_usuario: string; nombres: string } | { id_usuario: string; nombres: string }[] | null;
}

function obtenerNombreAsesor(rel: ClienteListaRow["asesor"]): string {
  if (!rel) return "-";
  return Array.isArray(rel) ? (rel[0]?.nombres ?? "-") : rel.nombres;
}

export default async function ClientesPage({ searchParams }: ClientesPageProps) {
  if (!isSupabaseConfigurado()) {
    return (
      <AppShell titulo="Clientes" nombreUsuario="Configuración inicial">
        <Card>
          <CardHeader>
            <CardTitle>Gestión de clientes</CardTitle>
            <CardDescription>
              Configura tu proyecto de Supabase en <code>.env.local</code> para consultar y
              registrar clientes.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="secondary">
              <Link href="/">Volver al inicio</Link>
            </Button>
          </CardContent>
        </Card>
      </AppShell>
    );
  }

  const { supabase, perfil } = await requerirUsuario();
  const esAdmin = perfil.rol === "administrador";
  const params = await searchParams;

  const q = (params.q ?? "").trim();
  const estado = (params.estado ?? "").trim();
  const asesorFiltro = esAdmin ? (params.asesor ?? "").trim() : "";

  let asesores: { id_usuario: string; nombres: string }[] = [];
  if (esAdmin) {
    const { data: listaAsesores } = await supabase
      .from("usuario")
      .select("id_usuario, nombres")
      .eq("activo", true)
      .order("nombres", { ascending: true });
    asesores = listaAsesores ?? [];
  }

  let consulta = supabase
    .from("cliente")
    .select(
      "id_cliente, nombres, apellidos, telefono, correo, medio_contacto, estado, fecha_registro, id_asesor, asesor:usuario!cliente_id_asesor_fkey(id_usuario, nombres)"
    )
    .order("fecha_registro", { ascending: false });

  // Regla de seguridad: el asesor solo puede ver sus clientes asignados
  if (!esAdmin) {
    consulta = consulta.eq("id_asesor", perfil.id_usuario);
  } else if (asesorFiltro) {
    consulta = consulta.eq("id_asesor", asesorFiltro);
  }

  if (
    estado &&
    ESTADOS_COMERCIALES.includes(estado as (typeof ESTADOS_COMERCIALES)[number])
  ) {
    consulta = consulta.eq("estado", estado);
  }

  if (q) {
    const qSeguro = q.replace(/[,()]/g, " ").trim();
    if (qSeguro) {
      consulta = consulta.or(
        `nombres.ilike.%${qSeguro}%,apellidos.ilike.%${qSeguro}%,telefono.ilike.%${qSeguro}%`
      );
    }
  }

  const { data: clientesData, error } = await consulta;
  const clientes = (clientesData ?? []) as ClienteListaRow[];

  return (
    <AppShell
      titulo="Clientes"
      nombreUsuario={perfil.nombres}
      rol={perfil.rol}
      autenticado
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Users className="h-5 w-5 text-[#2563EB]" />
              <span>{esAdmin ? "Cartera general de clientes" : "Mis clientes asignados"}</span>
            </h2>
            <p className="text-sm text-slate-600">
              {clientes.length}{" "}
              {clientes.length === 1 ? "cliente encontrado" : "clientes encontrados"}
            </p>
          </div>

          <Button asChild>
            <Link href="/clientes/nuevo">
              <Plus className="h-4 w-4" />
              <span>Registrar cliente</span>
            </Link>
          </Button>
        </div>

        <FiltrosClientes
          qInicial={q}
          estadoInicial={estado}
          asesorInicial={asesorFiltro}
          esAdmin={esAdmin}
          asesores={asesores}
        />

        <Card>
          <CardContent className="p-0 sm:p-5">
            {error ? (
              <div className="p-4 text-sm text-red-700">
                No se pudo cargar la lista de clientes: {error.message}
              </div>
            ) : clientes.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm text-slate-500">
                  No se encontraron clientes con los criterios seleccionados.
                </p>
                <div className="mt-4">
                  <Button asChild variant="secondary" size="sm">
                    <Link href="/clientes/nuevo">Registrar nuevo cliente</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3">Teléfono</th>
                      <th className="px-4 py-3">Medio</th>
                      <th className="px-4 py-3">Estado</th>
                      {esAdmin && <th className="px-4 py-3">Asesor</th>}
                      <th className="px-4 py-3">Fecha registro</th>
                      <th className="px-4 py-3 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clientes.map((cli) => (
                      <tr
                        key={cli.id_cliente}
                        className="border-b border-slate-100 hover:bg-slate-50"
                      >
                        <td className="px-4 py-3">
                          <Link
                            href={`/clientes/${cli.id_cliente}`}
                            className="font-semibold text-[#2563EB] hover:underline"
                          >
                            {cli.nombres} {cli.apellidos}
                          </Link>
                          {cli.correo && (
                            <span className="block text-xs text-slate-500">{cli.correo}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-700">{cli.telefono}</td>
                        <td className="px-4 py-3 text-slate-600">{cli.medio_contacto}</td>
                        <td className="px-4 py-3">
                          <Badge variant={obtenerVarianteEstado(cli.estado)}>{cli.estado}</Badge>
                        </td>
                        {esAdmin && (
                          <td className="px-4 py-3 text-slate-600">
                            {obtenerNombreAsesor(cli.asesor)}
                          </td>
                        )}
                        <td className="px-4 py-3 text-slate-600">
                          {formatearFecha(cli.fecha_registro)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <Button asChild variant="secondary" size="sm">
                              <Link href={`/clientes/${cli.id_cliente}`}>
                                <Eye className="h-3.5 w-3.5" />
                                <span>Ficha</span>
                              </Link>
                            </Button>
                            <Button asChild variant="secondary" size="sm">
                              <Link href={`/clientes/${cli.id_cliente}/editar`}>
                                <Pencil className="h-3.5 w-3.5" />
                                <span>Editar</span>
                              </Link>
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
