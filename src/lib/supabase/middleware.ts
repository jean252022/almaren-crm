import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const RUTAS_PUBLICAS = ["/login", "/acceso-denegado"];

function esRutaPublica(pathname: string): boolean {
  return RUTAS_PUBLICAS.some(
    (ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`)
  );
}

export async function updateSession(request: NextRequest) {
  const supabaseResponse = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Si aún no se configuró .env.local, permitimos ver la guía inicial sin bloquear
  if (!url || !anonKey || url.includes("TU-PROYECTO")) {
    return supabaseResponse;
  }

  let response = supabaseResponse;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  if (!user && !esRutaPublica(pathname)) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    return NextResponse.redirect(loginUrl);
  }

  if (user && pathname === "/login") {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return NextResponse.redirect(homeUrl);
  }

  // Protección anticipada de rutas administrativas (/admin/*)
  if (user && pathname.startsWith("/admin")) {
    const { data: perfil } = await supabase
      .from("usuario")
      .select("rol, activo")
      .eq("id_usuario", user.id)
      .maybeSingle();

    if (!perfil || !perfil.activo || perfil.rol !== "administrador") {
      const denegadoUrl = request.nextUrl.clone();
      denegadoUrl.pathname = "/acceso-denegado";
      denegadoUrl.search = "";
      return NextResponse.redirect(denegadoUrl);
    }
  }

  return response;
}
