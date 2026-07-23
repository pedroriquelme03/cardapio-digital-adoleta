import { cookies } from "next/headers";
import { createHash } from "crypto";

const COOKIE_NAME = "admin_session";

/** Token derivado da senha — evita guardar a senha em texto puro no cookie. */
function sessionToken(): string {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    throw new Error("Variável ADMIN_PASSWORD não configurada.");
  }
  return createHash("sha256")
    .update(`cardapio-admin:${password}`)
    .digest("hex");
}

/** Confere a senha informada no login. */
export function verifyPassword(password: string): boolean {
  return !!process.env.ADMIN_PASSWORD && password === process.env.ADMIN_PASSWORD;
}

/** Cria a sessão (cookie httpOnly) após login bem-sucedido. */
export async function createSession() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 dias
  });
}

/** Remove a sessão (logout). */
export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/** Retorna true se o usuário está autenticado no painel. */
export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return !!token && token === sessionToken();
}
