import { redirect } from "next/navigation";
import { getSession } from "@/app/lib/session";
import { queryOneAsUser, queryAsUser, query } from "@/app/lib/db";
import ProfileDashboard from "@/app/components/dashboard/ProfileDashboard";

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const pessoa = await queryOneAsUser<{
    pessoa_id: string;
    nome_completo: string;
    foto_url: string | null;
    telefone: string | null;
    linkedin: string | null;
    github: string | null;
    portfolio: string | null;
    cidade: string | null;
    estado: string | null;
    pais: string;
    data_nascimento: string | null;
    logradouro: string | null;
    numero: string | null;
    complemento: string | null;
    bairro: string | null;
    cep: string | null;
    instagram: string | null;
    whatsapp: string | null;
  }>(
    session.perfilId,
    "SELECT * FROM pessoa WHERE perfil_id = $1 AND deletado_em IS NULL",
    [session.perfilId]
  );

  if (!pessoa) redirect("/login");

  const [
    experiencias,
    formacoes,
    voluntarios,
    idiomas,
    habilidades,
    cursos,
    referencias,
    curriculos,
    categoriasRows,
  ] = await Promise.all([
    queryAsUser<{
      experiencia_id: string;
      empresa: string;
      cargo: string;
      descricao: string | null;
      inicio: string;
      fim: string | null;
      atual: boolean;
      telefone_empresa: string | null;
    }>(
      session.perfilId,
      "SELECT * FROM experiencia WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC",
      [pessoa.pessoa_id]
    ),
    queryAsUser<{
      formacao_id: string;
      instituicao: string;
      curso: string;
      nivel: string | null;
      inicio: string | null;
      fim: string | null;
      atual: boolean;
    }>(
      session.perfilId,
      "SELECT * FROM formacao WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC NULLS LAST",
      [pessoa.pessoa_id]
    ),
    queryAsUser<{
      voluntario_id: string;
      organizacao: string;
      funcao: string;
      descricao: string | null;
      inicio: string;
      fim: string | null;
      atual: boolean;
    }>(
      session.perfilId,
      "SELECT * FROM trabalho_voluntario WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY atual DESC, inicio DESC",
      [pessoa.pessoa_id]
    ),
    queryAsUser<{ idioma_id: string; nome: string; nivel: string }>(
      session.perfilId,
      "SELECT * FROM idioma WHERE pessoa_id = $1 ORDER BY nome",
      [pessoa.pessoa_id]
    ),
    queryAsUser<{ habilidade_id: string; nome: string; categoria: string | null }>(
      session.perfilId,
      "SELECT * FROM habilidade WHERE pessoa_id = $1 ORDER BY categoria NULLS LAST, nome",
      [pessoa.pessoa_id]
    ),
    queryAsUser<{
      curso_id: string;
      nome: string;
      instituicao: string | null;
      carga_horaria: number | null;
      data_conclusao: string | null;
    }>(
      session.perfilId,
      "SELECT * FROM curso_certificacao WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY data_conclusao DESC NULLS LAST",
      [pessoa.pessoa_id]
    ),
    queryAsUser<{
      referencia_id: string;
      nome: string;
      cargo: string | null;
      empresa: string | null;
      telefone: string | null;
      email: string | null;
    }>(
      session.perfilId,
      "SELECT * FROM referencia_profissional WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY nome",
      [pessoa.pessoa_id]
    ),
    queryAsUser<{
      curriculo_id: string;
      titulo_interno: string;
      cargo_objetivo: string | null;
      resumo_profissional: string | null;
      pretensao_min: number | null;
      regime: string | null;
      modalidade: string | null;
      empresa_nome: string | null;
      email_envio: string | null;
    }>(
      session.perfilId,
      "SELECT * FROM curriculo WHERE pessoa_id = $1 AND deletado_em IS NULL ORDER BY criado_em DESC",
      [pessoa.pessoa_id]
    ),
    query<{ nome: string }>("SELECT nome FROM categoria_habilidade ORDER BY ordem"),
  ]);

  const categorias = categoriasRows.map((r) => r.nome);

  return (
    <ProfileDashboard
      pessoa={pessoa}
      experiencias={experiencias}
      formacoes={formacoes}
      voluntarios={voluntarios}
      idiomas={idiomas}
      habilidades={habilidades}
      cursos={cursos}
      referencias={referencias}
      curriculos={curriculos}
      categorias={categorias}
    />
  );
}
