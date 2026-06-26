import { z } from "zod";

export const SignupSchema = z.object({
  name: z.string().min(2, { message: "Nome deve ter ao menos 2 caracteres." }).trim(),
  email: z.string().email({ message: "Email inválido." }).trim().toLowerCase(),
  password: z.string().min(6, { message: "Senha deve ter ao menos 6 caracteres." }),
});

export const LoginSchema = z.object({
  email: z.string().email({ message: "Email inválido." }).trim().toLowerCase(),
  password: z.string().min(1, { message: "Informe a senha." }),
});

export type AuthState =
  | {
      errors?: {
        name?: string[];
        email?: string[];
        password?: string[];
        acceptTerms?: string[];
        general?: string[];
      };
      message?: string;
    }
  | null
  | undefined;
