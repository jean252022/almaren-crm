"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { actualizarClienteAction, crearClienteAction } from "@/app/clientes/actions";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clienteSchema, type ClienteInput } from "@/lib/validations/schemas";
import { MEDIOS_CONTACTO, type Cliente } from "@/types/database";

interface AsesorOpcion {
  id_usuario: string;
  nombres: string;
  rol: string;
}

interface ClienteFormProps {
  modo: "crear" | "editar";
  esAdmin: boolean;
  nombreUsuarioActual: string;
  idUsuarioActual: string;
  asesores: AsesorOpcion[];
  clienteInicial?: Cliente;
  nombreAsesorActual?: string;
}

export function ClienteForm({
  modo,
  esAdmin,
  nombreUsuarioActual,
  idUsuarioActual,
  asesores,
  clienteInicial,
  nombreAsesorActual,
}: ClienteFormProps) {
  const router = useRouter();
  const [errorServidor, setErrorServidor] = useState<string | null>(null);

  const medioInicial = MEDIOS_CONTACTO.includes(
    (clienteInicial?.medio_contacto ?? "WhatsApp") as (typeof MEDIOS_CONTACTO)[number]
  )
    ? ((clienteInicial?.medio_contacto ?? "WhatsApp") as (typeof MEDIOS_CONTACTO)[number])
    : "Otro";

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ClienteInput>({
    resolver: zodResolver(clienteSchema),
    defaultValues: {
      nombres: clienteInicial?.nombres ?? "",
      apellidos: clienteInicial?.apellidos ?? "",
      telefono: clienteInicial?.telefono ?? "",
      correo: clienteInicial?.correo ?? "",
      medio_contacto: medioInicial,
      consentimiento: (clienteInicial?.consentimiento ? true : false) as unknown as true,
      id_asesor: clienteInicial?.id_asesor ?? idUsuarioActual,
    },
  });

  async function onSubmit(valores: ClienteInput) {
    setErrorServidor(null);

    const payload: ClienteInput = {
      ...valores,
      id_asesor: esAdmin ? valores.id_asesor || undefined : undefined,
    };

    const resultado =
      modo === "crear"
        ? await crearClienteAction(payload)
        : await actualizarClienteAction(clienteInicial!.id_cliente, payload);

    if (!resultado.ok) {
      setErrorServidor(resultado.error);
      toast.error(resultado.error);
      return;
    }

    toast.success(
      modo === "crear"
        ? "Cliente registrado correctamente."
        : "Datos del cliente actualizados."
    );
    router.push("/clientes");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {errorServidor && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorServidor}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="nombres">Nombres *</Label>
          <Input
            id="nombres"
            placeholder="Ej. Valeria"
            {...register("nombres")}
          />
          {errors.nombres && (
            <p className="text-xs font-medium text-red-600">{errors.nombres.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="apellidos">Apellidos *</Label>
          <Input
            id="apellidos"
            placeholder="Ej. Cárdenas López"
            {...register("apellidos")}
          />
          {errors.apellidos && (
            <p className="text-xs font-medium text-red-600">{errors.apellidos.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="telefono">Teléfono / Celular *</Label>
          <Input
            id="telefono"
            type="tel"
            placeholder="Ej. 959100001"
            {...register("telefono")}
          />
          <p className="text-xs text-slate-500">
            Se valida que no exista otro cliente con el mismo número.
          </p>
          {errors.telefono && (
            <p className="text-xs font-medium text-red-600">{errors.telefono.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="correo">Correo electrónico (opcional)</Label>
          <Input
            id="correo"
            type="email"
            placeholder="cliente@correo.com"
            {...register("correo")}
          />
          {errors.correo && (
            <p className="text-xs font-medium text-red-600">{errors.correo.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="medio_contacto">Medio de contacto *</Label>
          <select
            id="medio_contacto"
            {...register("medio_contacto")}
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            {MEDIOS_CONTACTO.map((medio) => (
              <option key={medio} value={medio}>
                {medio}
              </option>
            ))}
          </select>
          {errors.medio_contacto && (
            <p className="text-xs font-medium text-red-600">{errors.medio_contacto.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="id_asesor">Asesor responsable</Label>
          {esAdmin ? (
            <>
              <select
                id="id_asesor"
                {...register("id_asesor")}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                {asesores.map((a) => (
                  <option key={a.id_usuario} value={a.id_usuario}>
                    {a.nombres} ({a.rol === "administrador" ? "Admin" : "Asesor"})
                  </option>
                ))}
              </select>
              {errors.id_asesor && (
                <p className="text-xs font-medium text-red-600">{errors.id_asesor.message}</p>
              )}
            </>
          ) : (
            <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-900">
              {modo === "crear"
                ? `Se asignará automáticamente a tu cuenta (${nombreUsuarioActual}).`
                : `Asignado a: ${nombreAsesorActual ?? nombreUsuarioActual}`}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
        <div className="flex items-start gap-3">
          <Controller
            name="consentimiento"
            control={control}
            render={({ field }) => (
              <Checkbox
                id="consentimiento"
                checked={Boolean(field.value)}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                className="mt-0.5"
              />
            )}
          />
          <div className="space-y-1">
            <Label htmlFor="consentimiento" className="cursor-pointer leading-snug">
              El cliente otorga su consentimiento para el tratamiento de sus datos personales con
              fines comerciales de Almaren. *
            </Label>
            {errors.consentimiento && (
              <p className="text-xs font-medium text-red-600">{errors.consentimiento.message}</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
        <Button asChild type="button" variant="secondary">
          <Link href="/clientes">
            <ArrowLeft className="h-4 w-4" />
            <span>Volver a clientes</span>
          </Link>
        </Button>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Guardando...</span>
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              <span>{modo === "crear" ? "Registrar cliente" : "Guardar cambios"}</span>
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
