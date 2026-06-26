import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.SESSION_SECRET ?? "dev_secret_change_in_prod"
);

const PROTECTED = ["/dashboard"];
const ADMIN_ONLY = ["/admin"];
const AUTH_ONLY = ["/login", "/cadastro"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("att_session")?.value;

  let authenticated = false;
  let role = "candidato";

  if (token) {
    try {
      const { payload } = await jwtVerify(token, SECRET, { algorithms: ["HS256"] });
      authenticated = true;
      role = (payload as { role?: string }).role ?? "candidato";
    } catch {}
  }

  if (ADMIN_ONLY.some((r) => pathname.startsWith(r))) {
    if (!authenticated) return NextResponse.redirect(new URL("/login", req.url));
    if (role !== "admin") return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  if (PROTECTED.some((r) => pathname.startsWith(r))) {
    if (!authenticated) return NextResponse.redirect(new URL("/login", req.url));
    if (role === "admin") return NextResponse.redirect(new URL("/admin", req.url));
  }

  if (pathname === "/cadastro" && authenticated) {
    return NextResponse.redirect(new URL(role === "admin" ? "/admin" : "/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/login", "/cadastro"],
};
