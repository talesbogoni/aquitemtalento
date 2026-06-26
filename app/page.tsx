import { getSession } from "@/app/lib/session";
import { redirect } from "next/navigation";
import LandingContent from "@/app/components/LandingContent";

export default async function Page() {
  const session = await getSession();
  if (session?.role === "admin") redirect("/admin");
  if (session?.role === "candidato") redirect("/dashboard");

  return (
    <LandingContent
      ctaHref="/cadastro"
      ctaLabel="Criar meu currículo"
      panelHref="/login"
      panelLabel="Entrar"
    />
  );
}
