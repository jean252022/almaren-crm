# Almaren CRM Inmobiliario

Sistema web CRM desarrollado para la empresa constructora e inmobiliaria **Almaren** (Arequipa, Perú), orientado a centralizar clientes potenciales, registrar sus proyectos de interés, realizar seguimiento comercial y gestionar la agenda de los asesores.

## Stack Tecnológico

- **Framework:** Next.js 16.4.6 (App Router) + React 19.2 + TypeScript 5
- **Estilos y UI:** Tailwind CSS 4, Radix UI, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`, `sonner`
- **Formularios y validación:** React Hook Form + Zod 4 + `query-string`
- **Base de datos y Auth:** Supabase (`@supabase/supabase-js` + `@supabase/ssr`) con PostgreSQL y Row Level Security (RLS)
- **Despliegue:** Cloudflare Workers (`@opennextjs/cloudflare` + `wrangler`)
- **Herramientas:** ESLint 9, `tsx`, `dotenv`

## Configuración inicial

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Copia `.env.example` a `.env.local` y completa tus credenciales de Supabase:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_clave_anon
   SUPABASE_SERVICE_ROLE_KEY=tu_clave_service_role
   ```

3. **Crear tablas y políticas de seguridad en Supabase:**
   Abre el **SQL Editor** en tu panel de Supabase y ejecuta el archivo `supabase/schema.sql`.

4. **Cargar datos ficticios y usuarios de prueba:**
   ```bash
   npm run db:seed
   ```
   Usuarios de prueba generados:
   - Administrador: `admin@almaren.pe` / `Admin123!`
   - Asesor activo: `carlos.quispe@almaren.pe` / `Asesor123!`
   - Asesor activo: `lucia.paredes@almaren.pe` / `Asesor123!`
   - Asesor inactivo: `diego.salas@almaren.pe` / `Asesor123!`

5. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```

## Comandos útiles

- `npm run typecheck` — Verifica tipos con TypeScript (`tsc --noEmit`).
- `npm run lint` — Ejecuta ESLint 9.
- `npm run build` — Compila la aplicación Next.js.
- `npm run cf:build` — Empaqueta la aplicación para Cloudflare Workers con OpenNext.
- `npm run cf:deploy` — Despliega en Cloudflare Workers mediante Wrangler.
