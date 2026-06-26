"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/app/lib/session";
import { queryOneAsUser, queryAsUser } from "@/app/lib/db";

type ActionState = { success?: boolean; message?: string; errors?: Record<string, string[]> } | null;

async function getPessoaId(perfilId: string): Promise<string> {
  const row = await queryOneAsUser<{ pessoa_id: string }>(
    perfilId,
    "SELECT pessoa_id FROM pessoa WHERE perfil_id = $1 AND deletado_em IS NULL",
    [perfilId]
  );
  if (!row) throw new Error("Perfil não encontrado");
  return row.pessoa_id;
}

function str(v: FormDataEntryValue | null): string | null {
  const s = (v as string) ?? "";
  return s.trim() === "" ? null : s.trim();
}

function dateVal(v: FormDataEntryValue | null): string | null {
  const s = (v as string) ?? "";
  return s.trim() === "" ? null : s.trim();
}

function monthDateVal(v: FormDataEntryValue | null): string | null {
  const s = ((v as string) ?? "").trim();
  if (!s) return null;
  if (/^\d{4}-\d{2}$/.test(s)) return `${s}-01`;
  return s;
}

function yearDateVal(v: FormDataEntryValue | null): string | null {
  const s = ((v as string) ?? "").trim();
  if (!s) return null;
  if (/^\d{4}$/.test(s)) return `${s}-01-01`;
  return s;
}

// ── Dados Pessoais ────────────────────────────────────────────────────────────

export async function saveDadosPessoais(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  const nome = str(formData.get("nome_completo"));
  if (!nome) return { errors: { nome_completo: ["Nome é obrigatório"] } };

  await queryAsUser(
    session.perfilId,
    `UPDATE pessoa SET
      nome_completo = $2,
      foto_url = $3,
      telefone = $4,
      linkedin = $5,
      github = $6,
      portfolio = $7,
      cidade = $8,
      estado = $9,
      data_nascimento = $10,
      logradouro = $11,
      numero = $12,
      complemento = $13,
      bairro = $14,
      cep = $15,
      instagram = $16,
      whatsapp = $17,
      atualizado_em = NOW()
    WHERE pessoa_id = $1 AND deletado_em IS NULL`,
    [
      pessoaId,
      nome,
      str(formData.get("foto_url")),
      str(formData.get("telefone")),
      str(formData.get("linkedin")),
      str(formData.get("github")),
      str(formData.get("portfolio")),
      str(formData.get("cidade")),
      str(formData.get("estado")),
      dateVal(formData.get("data_nascimento")),
      str(formData.get("logradouro")),
      str(formData.get("numero")),
      str(formData.get("complemento")),
      str(formData.get("bairro")),
      str(formData.get("cep")),
      str(formData.get("instagram")),
      str(formData.get("whatsapp")),
    ]
  );

  revalidatePath("/dashboard");
  return { success: true };
}

// ── Experiência ───────────────────────────────────────────────────────────────

export async function saveExperiencia(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  const empresa = str(formData.get("empresa"));
  const cargo = str(formData.get("cargo"));
  const inicio = monthDateVal(formData.get("inicio"));

  if (!empresa) return { errors: { empresa: ["Empresa é obrigatória"] } };
  if (!cargo) return { errors: { cargo: ["Cargo é obrigatório"] } };
  if (!inicio) return { errors: { inicio: ["Mês de início é obrigatório"] } };

  const atual = formData.get("atual") === "on";
  const fim = atual ? null : monthDateVal(formData.get("fim"));
  const descricao = str(formData.get("descricao"));
  const telefoneEmpresa = str(formData.get("telefone_empresa"));
  const experienciaId = str(formData.get("experiencia_id"));

  if (experienciaId) {
    await queryAsUser(
      session.perfilId,
      `UPDATE experiencia SET empresa=$2, cargo=$3, descricao=$4, inicio=$5, fim=$6, atual=$7, telefone_empresa=$9, atualizado_em=NOW()
       WHERE experiencia_id=$1 AND pessoa_id=$8 AND deletado_em IS NULL`,
      [experienciaId, empresa, cargo, descricao, inicio, fim, atual, pessoaId, telefoneEmpresa]
    );
  } else {
    await queryAsUser(
      session.perfilId,
      `INSERT INTO experiencia (pessoa_id, empresa, cargo, descricao, inicio, fim, atual, telefone_empresa)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [pessoaId, empresa, cargo, descricao, inicio, fim, atual, telefoneEmpresa]
    );
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteExperiencia(experienciaId: string): Promise<void> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  await queryAsUser(
    session.perfilId,
    "UPDATE experiencia SET deletado_em=NOW() WHERE experiencia_id=$1 AND pessoa_id=$2",
    [experienciaId, pessoaId]
  );
  revalidatePath("/dashboard");
}

// ── Formação ──────────────────────────────────────────────────────────────────

export async function saveFormacao(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  const instituicao = str(formData.get("instituicao"));
  const curso = str(formData.get("curso"));

  if (!instituicao) return { errors: { instituicao: ["Instituição é obrigatória"] } };
  if (!curso) return { errors: { curso: ["Curso é obrigatório"] } };

  const atual = formData.get("atual") === "on";
  const fim = atual ? null : yearDateVal(formData.get("fim"));
  const formacaoId = str(formData.get("formacao_id"));

  if (formacaoId) {
    await queryAsUser(
      session.perfilId,
      `UPDATE formacao SET instituicao=$2, curso=$3, nivel=$4, inicio=$5, fim=$6, atual=$7, atualizado_em=NOW()
       WHERE formacao_id=$1 AND pessoa_id=$8 AND deletado_em IS NULL`,
      [formacaoId, instituicao, curso, str(formData.get("nivel")), yearDateVal(formData.get("inicio")), fim, atual, pessoaId]
    );
  } else {
    await queryAsUser(
      session.perfilId,
      `INSERT INTO formacao (pessoa_id, instituicao, curso, nivel, inicio, fim, atual)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [pessoaId, instituicao, curso, str(formData.get("nivel")), yearDateVal(formData.get("inicio")), fim, atual]
    );
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteFormacao(formacaoId: string): Promise<void> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  await queryAsUser(
    session.perfilId,
    "UPDATE formacao SET deletado_em=NOW() WHERE formacao_id=$1 AND pessoa_id=$2",
    [formacaoId, pessoaId]
  );
  revalidatePath("/dashboard");
}

// ── Voluntário ────────────────────────────────────────────────────────────────

export async function saveVoluntario(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  const organizacao = str(formData.get("organizacao"));
  const funcao = str(formData.get("funcao"));
  const inicio = monthDateVal(formData.get("inicio"));

  if (!organizacao) return { errors: { organizacao: ["Organização é obrigatória"] } };
  if (!funcao) return { errors: { funcao: ["Função é obrigatória"] } };
  if (!inicio) return { errors: { inicio: ["Mês de início é obrigatório"] } };

  const atual = formData.get("atual") === "on";
  const fim = atual ? null : monthDateVal(formData.get("fim"));
  const descricao = str(formData.get("descricao"));
  const voluntarioId = str(formData.get("voluntario_id"));

  if (voluntarioId) {
    await queryAsUser(
      session.perfilId,
      `UPDATE trabalho_voluntario SET organizacao=$2, funcao=$3, descricao=$4, inicio=$5, fim=$6, atual=$7, atualizado_em=NOW()
       WHERE voluntario_id=$1 AND pessoa_id=$8 AND deletado_em IS NULL`,
      [voluntarioId, organizacao, funcao, descricao, inicio, fim, atual, pessoaId]
    );
  } else {
    await queryAsUser(
      session.perfilId,
      `INSERT INTO trabalho_voluntario (pessoa_id, organizacao, funcao, descricao, inicio, fim, atual)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [pessoaId, organizacao, funcao, descricao, inicio, fim, atual]
    );
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteVoluntario(voluntarioId: string): Promise<void> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  await queryAsUser(
    session.perfilId,
    "UPDATE trabalho_voluntario SET deletado_em=NOW() WHERE voluntario_id=$1 AND pessoa_id=$2",
    [voluntarioId, pessoaId]
  );
  revalidatePath("/dashboard");
}

// ── Idioma ────────────────────────────────────────────────────────────────────

export async function saveIdioma(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  const nome = str(formData.get("nome"));
  if (!nome) return { errors: { nome: ["Nome do idioma é obrigatório"] } };

  const nivel = str(formData.get("nivel")) ?? "basico";

  await queryAsUser(
    session.perfilId,
    "INSERT INTO idioma (pessoa_id, nome, nivel) VALUES ($1,$2,$3)",
    [pessoaId, nome, nivel]
  );

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteIdioma(idiomaId: string): Promise<void> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  await queryAsUser(
    session.perfilId,
    "DELETE FROM idioma WHERE idioma_id=$1 AND pessoa_id=$2",
    [idiomaId, pessoaId]
  );
  revalidatePath("/dashboard");
}

// ── Habilidade ────────────────────────────────────────────────────────────────

export async function saveHabilidade(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  const nome = str(formData.get("nome"));
  if (!nome) return { errors: { nome: ["Nome da habilidade é obrigatório"] } };

  await queryAsUser(
    session.perfilId,
    "INSERT INTO habilidade (pessoa_id, nome, categoria) VALUES ($1,$2,$3)",
    [pessoaId, nome, str(formData.get("categoria"))]
  );

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteHabilidade(habilidadeId: string): Promise<void> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  await queryAsUser(
    session.perfilId,
    "DELETE FROM habilidade WHERE habilidade_id=$1 AND pessoa_id=$2",
    [habilidadeId, pessoaId]
  );
  revalidatePath("/dashboard");
}

// ── Curso/Certificação ────────────────────────────────────────────────────────

export async function saveCurso(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  const nome = str(formData.get("nome"));
  if (!nome) return { errors: { nome: ["Nome do curso é obrigatório"] } };

  const cargaRaw = str(formData.get("carga_horaria"));
  const carga = cargaRaw ? parseInt(cargaRaw, 10) : null;
  const cursoId = str(formData.get("curso_id"));

  if (cursoId) {
    await queryAsUser(
      session.perfilId,
      `UPDATE curso_certificacao SET nome=$2, instituicao=$3, carga_horaria=$4, data_conclusao=$5, atualizado_em=NOW()
       WHERE curso_id=$1 AND pessoa_id=$6 AND deletado_em IS NULL`,
      [cursoId, nome, str(formData.get("instituicao")), carga, dateVal(formData.get("data_conclusao")), pessoaId]
    );
  } else {
    await queryAsUser(
      session.perfilId,
      `INSERT INTO curso_certificacao (pessoa_id, nome, instituicao, carga_horaria, data_conclusao)
       VALUES ($1,$2,$3,$4,$5)`,
      [pessoaId, nome, str(formData.get("instituicao")), carga, dateVal(formData.get("data_conclusao"))]
    );
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteCurso(cursoId: string): Promise<void> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  await queryAsUser(
    session.perfilId,
    "UPDATE curso_certificacao SET deletado_em=NOW() WHERE curso_id=$1 AND pessoa_id=$2",
    [cursoId, pessoaId]
  );
  revalidatePath("/dashboard");
}

// ── Referência ────────────────────────────────────────────────────────────────

export async function saveReferencia(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  const nome = str(formData.get("nome"));
  if (!nome) return { errors: { nome: ["Nome é obrigatório"] } };

  const referenciaId = str(formData.get("referencia_id"));

  if (referenciaId) {
    await queryAsUser(
      session.perfilId,
      `UPDATE referencia_profissional SET nome=$2, cargo=$3, empresa=$4, telefone=$5, email=$6, atualizado_em=NOW()
       WHERE referencia_id=$1 AND pessoa_id=$7 AND deletado_em IS NULL`,
      [referenciaId, nome, str(formData.get("cargo")), str(formData.get("empresa")), str(formData.get("telefone")), str(formData.get("email")), pessoaId]
    );
  } else {
    await queryAsUser(
      session.perfilId,
      `INSERT INTO referencia_profissional (pessoa_id, nome, cargo, empresa, telefone, email)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [pessoaId, nome, str(formData.get("cargo")), str(formData.get("empresa")), str(formData.get("telefone")), str(formData.get("email"))]
    );
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteReferencia(referenciaId: string): Promise<void> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  await queryAsUser(
    session.perfilId,
    "UPDATE referencia_profissional SET deletado_em=NOW() WHERE referencia_id=$1 AND pessoa_id=$2",
    [referenciaId, pessoaId]
  );
  revalidatePath("/dashboard");
}

// ── Vaga (Currículo) ──────────────────────────────────────────────────────────

export async function saveCurriculo(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  const titulo = str(formData.get("titulo_interno")) ?? "Minha Vaga";
  const pretensaoRaw = str(formData.get("pretensao_min"));
  const pretensao = pretensaoRaw ? parseFloat(pretensaoRaw) : null;
  const curriculoId = str(formData.get("curriculo_id"));

  if (curriculoId) {
    await queryAsUser(
      session.perfilId,
      `UPDATE curriculo SET
        titulo_interno=$2, cargo_objetivo=$3, resumo_profissional=$4,
        pretensao_min=$5, regime=$6, modalidade=$7,
        empresa_nome=$8, email_envio=$9,
        atualizado_em=NOW()
       WHERE curriculo_id=$1 AND pessoa_id=$10 AND deletado_em IS NULL`,
      [
        curriculoId, titulo,
        str(formData.get("cargo_objetivo")),
        str(formData.get("resumo_profissional")),
        pretensao,
        str(formData.get("regime")),
        str(formData.get("modalidade")),
        str(formData.get("empresa_nome")),
        str(formData.get("email_envio")),
        pessoaId,
      ]
    );
  } else {
    await queryAsUser(
      session.perfilId,
      `INSERT INTO curriculo (pessoa_id, titulo_interno, cargo_objetivo, resumo_profissional, pretensao_min, regime, modalidade, empresa_nome, email_envio)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        pessoaId, titulo,
        str(formData.get("cargo_objetivo")),
        str(formData.get("resumo_profissional")),
        pretensao,
        str(formData.get("regime")),
        str(formData.get("modalidade")),
        str(formData.get("empresa_nome")),
        str(formData.get("email_envio")),
      ]
    );
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteCurriculo(curriculoId: string): Promise<void> {
  const session = await getSession();
  if (!session) throw new Error("Não autenticado");
  const pessoaId = await getPessoaId(session.perfilId);

  await queryAsUser(
    session.perfilId,
    "UPDATE curriculo SET deletado_em=NOW() WHERE curriculo_id=$1 AND pessoa_id=$2",
    [curriculoId, pessoaId]
  );
  revalidatePath("/dashboard");
}
