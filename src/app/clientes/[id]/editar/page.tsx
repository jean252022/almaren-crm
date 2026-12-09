import Link from "next/link";
import { notFound } from "next/navigation";
import { ClienteForm } from "@/components/clientes/cliente-form";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { verificarAccesoCliente } from "@/lib/auth";
import { isSupabaseConfigurado } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface EditarClientePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditarClientePage({ params }: EditarClientePageProps) {
  if (!isSupabaseConfigurado()) {
    return (
      <AppShell titulo="Editar cliente" nombreUsuario="Configuración inicial">
        <Card>
          <CardHeader>
            <CardTitle>Editar cliente</CardTitle>
            <CardDescription>
              Configura tu proyecto de Supabase en <code>.env.local</code> para editar clientes.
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

  const { id } = await params;
  const idCliente = Number(id);
  if (!Number.isInteger(idCliente) || idCliente <= 0) {
    notFound();
  }

  const { supabase, perfil, cliente } = await verificarAccesoCliente(idCliente);
  const esAdmin = perfil.rol === "administrador";

  let asesores: { id_usuario: string; nombres: string; rol: string }[] = [];
  if (esAdmin) {
    const { data } = await supabase
      .from("usuario")
      .select("id_usuario, nombres, rol")
      .eq("activo", true)
      .order("nombres", { ascending: true });
    asesores = data ?? [];
  }

  const nombreAsesorActual = Array.isArray(cliente.asesor)
    ? cliente.asesor[0]?.nombres
    : cliente.asesor?.nombres;

  return (
    <AppShell
      titulo="Editar cliente"
      nombreUsuario={perfil.nombres}
      rol={perfil.rol}
      autenticado
    >
      <Card className="mx-auto max-w-3xl">
        <CardHeader>
          <CardTitle>
            Editar a {cliente.nombres} {cliente.apellidos}
          </CardTitle>
          <CardDescription>
            Actualiza los datos de contacto{esAdmin ? " o reasigna al asesor responsable" : ""}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ClienteForm
            modo="editar"
            esAdmin={esAdmin}
            nombreUsuarioActual={perfil.nombres}
            idUsuarioActual={perfil.id_usuario}
            asesores={asesores}
            clienteInicial={cliente}
            nombreAsesorActual={nombreAsesorActual}
          />
        </CardContent>
      </Card>
    </AppShell>
  );
}
