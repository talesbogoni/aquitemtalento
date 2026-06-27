"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { query, queryOne, queryAsUser } from "@/app/lib/db";
import { createSession, deleteSession, getSession } from "@/app/lib/session";
import { SignupSchema, LoginSchema, AuthState } from "@/app/lib/definitions";
import { notificarNovoCadastro } from "@/app/lib/email";

export async function signup(state: AuthState, formData: FormData): Promise<AuthState> {
  const validated = SignupSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  if (formData.get("acceptTerms") !== "on") {
    return { errors: { acceptTerms: ["Você deve aceitar os Termos de Uso e a Política de Dados."] } };
  }

  const { name, email, password } = validated.data;

  const exists = await queryOne(
    "SELECT perfil_id FROM perfil WHERE email = $1 AND deletado_em IS NULL",
    [email]
  );
  if (exists) {
    return { errors: { email: ["Este email já está cadastrado."] } };
  }

  let perfilId: string;
  try {
    const senhaHash = await bcrypt.hash(password, 10);
    const perfil = await queryOne<{ perfil_id: string }>(
      "INSERT INTO perfil (email, senha_hash, role) VALUES ($1, $2, 'candidato') RETURNING perfil_id",
      [email, senhaHash]
    );
    perfilId = perfil!.perfil_id;
    await queryAsUser(
      perfilId,
      "INSERT INTO pessoa (perfil_id, nome_completo) VALUES ($1, $2)",
      [perfilId, name]
    );
  } catch {
    return { message: "Erro ao criar conta. Tente novamente." };
  }

  notificarNovoCadastro(name, email).catch(() => {});

  await createSession(perfilId, "candidato");
  redirect("/dashboard");
}

export async function login(state: AuthState, formData: FormData): Promise<AuthState> {
  const validated = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { email, password } = validated.data;

  const perfil = await queryOne<{ perfil_id: string; senha_hash: string; role: string }>(
    "SELECT perfil_id, senha_hash, role FROM perfil WHERE email = $1 AND deletado_em IS NULL AND ativo = TRUE",
    [email]
  );

  if (!perfil) {
    return { errors: { general: ["Email ou senha incorretos."] } };
  }

  const match = await bcrypt.compare(password, perfil.senha_hash);
  if (!match) {
    return { errors: { general: ["Email ou senha incorretos."] } };
  }

  await createSession(perfil.perfil_id, perfil.role);
  redirect(perfil.role === "admin" ? "/admin" : "/dashboard");
}

export async function logout() {
  await deleteSession();
}

export async function encerrarConta(): Promise<{ message?: string }> {
  const session = await getSession();
  if (!session) return { message: "Sessão inválida." };

  try {
    await query("UPDATE perfil SET ativo = FALSE WHERE perfil_id = $1", [session.perfilId]);
  } catch {
    return { message: "Erro ao encerrar conta. Tente novamente." };
  }

  await deleteSession();
  redirect("/");
}
