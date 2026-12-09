"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import qs from "query-string";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ESTADOS_COMERCIALES } from "@/types/database";

interface AsesorOpcion {
  id_usuario: string;
  nombres: string;
}

interface FiltrosClientesProps {
  qInicial: string;
  estadoInicial: string;
  asesorInicial: string;
  esAdmin: boolean;
  asesores: AsesorOpcion[];
}

export function FiltrosClientes({
  qInicial,
  estadoInicial,
  asesorInicial,
  esAdmin,
  asesores,
}: FiltrosClientesProps) {
  const router = useRouter();
  const [q, setQ] = useState(qInicial);
  const [estado, setEstado] = useState(estadoInicial);
  const [asesor, setAsesor] = useState(asesorInicial);

  const hayFiltros = Boolean(qInicial || estadoInicial || asesorInicial);

  function aplicarFiltros(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const url = qs.stringifyUrl(
      {
        url: "/clientes",
        query: {
          q: q.trim() || undefined,
          estado: estado || undefined,
          asesor: esAdmin && asesor ? asesor : undefined,
        },
      },
      { skipNull: true, skipEmptyString: true }
    );

    router.push(url);
  }

  function limpiarFiltros() {
    setQ("");
    setEstado("");
    setAsesor("");
    router.push("/clientes");
  }

  return (
    <form
      onSubmit={aplicarFiltros}
      className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs md:grid-cols-12"
    >
      <div className={esAdmin ? "md:col-span-5" : "md:col-span-7"}>
        <div className="relative">
          <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre, apellido o teléfono..."
            className="pl-9"
            aria-label="Buscar clientes"
          />
        </div>
      </div>

      <div className={esAdmin ? "md:col-span-3" : "md:col-span-3"}>
        <select
          value={estado}
          onChange={(e) => setEstado(e.target.value)}
          aria-label="Filtrar por estado comercial"
          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
        >
          <option value="">Todos los estados</option>
          {ESTADOS_COMERCIALES.map((est) => (
            <option key={est} value={est}>
              {est}
            </option>
          ))}
        </select>
      </div>

      {esAdmin && (
        <div className="md:col-span-2">
          <select
            value={asesor}
            onChange={(e) => setAsesor(e.target.value)}
            aria-label="Filtrar por asesor"
            className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
          >
            <option value="">Todos los asesores</option>
            {asesores.map((a) => (
              <option key={a.id_usuario} value={a.id_usuario}>
                {a.nombres}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex gap-2 md:col-span-2">
        <Button type="submit" className="flex-1">
          Filtrar
        </Button>
        {hayFiltros && (
          <Button
            type="button"
            variant="secondary"
            size="icon"
            onClick={limpiarFiltros}
            title="Limpiar filtros"
            aria-label="Limpiar filtros"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        )}
      </div>
    </form>
  );
}
