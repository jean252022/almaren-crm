"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";
import { iniciarSesionAction } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginInput } from "@/lib/validations/schemas";

interface LoginFormProps {
  errorUrl?: string;
  supabaseConfigurado: boolean;
}

export function LoginForm({ errorUrl, supabaseConfigurado }: LoginFormProps) {
  const router = useRouter();
  const [errorServidor, setErrorServidor] = useState<string | null>(
    errorUrl === "cuenta_inactiva"
      ? "Tu cuenta se encuentra desactivada. Comunícate con el administrador."
      : null
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      correo: "",
      clave: "",
    },
  });

  async function onSubmit(valores: LoginInput) {
    setErrorServidor(null);
    const resultado = await iniciarSesionAction(valores);

    if (!resultado.ok) {
      setErrorServidor(resultado.error);
      toast.error(resultado.error);
      return;
    }

    toast.success(`Bienvenido(a), ${resultado.nombres}.`);
    router.push("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      {!supabaseConfigurado && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          Falta configurar <code>.env.local</code> con las credenciales de Supabase para iniciar
          sesión.
        </div>
      )}

      {errorServidor && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorServidor}</span>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="correo">Correo electrónico</Label>
        <Input
          id="correo"
          type="email"
          placeholder="ejemplo@almaren.pe"
          autoComplete="username"
          autoFocus
          {...register("correo")}
        />
        {errors.correo && (
          <p className="text-xs font-medium text-red-600">{errors.correo.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="clave">Contraseña</Label>
        <Input
          id="clave"
          type="password"
          placeholder="Ingresa tu contraseña"
          autoComplete="current-password"
          {...register("clave")}
        />
        {errors.clave && (
          <p className="text-xs font-medium text-red-600">{errors.clave.message}</p>
        )}
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting || !supabaseConfigurado}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Verificando...</span>
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" />
            <span>Ingresar al sistema</span>
          </>
        )}
      </Button>
    </form>
  );
}
