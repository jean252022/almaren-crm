import Link from "next/link";
import { ClienteForm } from "@/components/clientes/cliente-form";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requerirUsuario } from "@/lib/auth";
import { isSupabaseConfigurado } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function NuevoClientePage() {
  if (!isSupabaseConfigurado()) {
    return (
      <AppShell titulo="Registrar cliente" nombreUsuario="Configuración inicial">
        <Card>
          <CardHeader>
            <CardTitle>Registrar cliente</CardTitle>
            <CardDescription>
              Configura tu proyecto de Supabase en <code>.env.local</code> para registrar clientes.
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

  let asesores: { id_usuario: string; nombres: string; rol: string }[] = [];
  if (esAdmin) {
    const { data } = await supabase
      .from("usuario")
      .select("id_usuario, nombres, rol")
      .eq("activo", true)
      .order("nombres", { ascending: true });
    asesores = data ?? [];
  }

  return (
    <AppShell
      titulo="Registrar cliente"
      nombreUsuario={perfil.nombres}
      rol={perfil.rol}
      autenticado
    >
      <Card className="mx-auto max-w-3xl">
        <CardHeader>
          <CardTitle>Nuevo cliente potencial</CardTitle>
          <CardDescription>
            Completa los datos de contacto y registra el consentimiento del cliente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ClienteForm
            modo="crear"
            esAdmin={esAdmin}
            nombreUsuarioActual={perfil.nombres}
            idUsuarioActual={perfil.id_usuario}
            asesores={asesores}
          />
        </CardContent>
      </Card>
    </AppShell>
  );
}
