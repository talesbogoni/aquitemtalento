-- ============================================================
-- aquitemtalento_schema.sql
-- Schema completo da plataforma Aqui Tem Talento
-- PostgreSQL 15+
-- ============================================================

BEGIN;

-- ─── Extensões ────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ─── Tipos ────────────────────────────────────────────────────────────────────
CREATE TYPE perfil_role AS ENUM ('admin', 'candidato');

-- ─── Função de trigger (declarada antes dos triggers) ────────────────────────
CREATE OR REPLACE FUNCTION set_atualizado_em()
RETURNS TRIGGER AS $$
BEGIN
  NEW.atualizado_em = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ─── 1. perfil (autenticação) ─────────────────────────────────────────────────
CREATE TABLE perfil (
  perfil_id     UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT         NOT NULL UNIQUE,
  senha_hash    TEXT         NOT NULL,
  role          perfil_role  NOT NULL DEFAULT 'candidato',
  ativo         BOOLEAN      NOT NULL DEFAULT TRUE,
  criado_em     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  deletado_em   TIMESTAMPTZ
);
CREATE INDEX idx_perfil_email ON perfil(email) WHERE deletado_em IS NULL;

-- ─── 2. sessao ────────────────────────────────────────────────────────────────
CREATE TABLE sessao (
  sessao_id UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  perfil_id UUID        NOT NULL REFERENCES perfil(perfil_id) ON DELETE CASCADE,
  token     TEXT        NOT NULL UNIQUE,
  expira_em TIMESTAMPTZ NOT NULL,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revogada  BOOLEAN     NOT NULL DEFAULT FALSE
);
CREATE INDEX idx_sessao_token  ON sessao(token) WHERE NOT revogada;
CREATE INDEX idx_sessao_perfil ON sessao(perfil_id);

-- ─── 3. pessoa (1:1 com perfil) ──────────────────────────────────────────────
CREATE TABLE pessoa (
  pessoa_id       UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  perfil_id       UUID        NOT NULL UNIQUE REFERENCES perfil(perfil_id) ON DELETE CASCADE,
  nome_completo   TEXT        NOT NULL,
  cpf             TEXT,
  data_nascimento DATE,
  telefone        TEXT,
  linkedin        TEXT,
  github          TEXT,
  portfolio       TEXT,
  foto_url        TEXT,
  cidade          TEXT,
  estado          CHAR(2),
  pais            TEXT        NOT NULL DEFAULT 'Brasil',
  criado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deletado_em     TIMESTAMPTZ
);
CREATE INDEX idx_pessoa_perfil ON pessoa(perfil_id);

-- ─── 4. patrocinador (antes de envio_curriculo) ──────────────────────────────
CREATE TABLE patrocinador (
  patrocinador_id UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  nome            TEXT        NOT NULL,
  logo_url        TEXT,
  site_url        TEXT,
  texto_rodape    TEXT,
  ativo           BOOLEAN     NOT NULL DEFAULT TRUE,
  criado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── 5. landing_config ───────────────────────────────────────────────────────
CREATE TABLE landing_config (
  config_id     UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  chave         TEXT        NOT NULL UNIQUE,
  valor         TEXT        NOT NULL,
  descricao     TEXT,
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── 6. curriculo ────────────────────────────────────────────────────────────
CREATE TABLE curriculo (
  curriculo_id        UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id           UUID        NOT NULL REFERENCES pessoa(pessoa_id) ON DELETE CASCADE,
  titulo_interno      TEXT        NOT NULL DEFAULT 'Meu Currículo',
  cargo_objetivo      TEXT,
  resumo_profissional TEXT,
  pretensao_min       NUMERIC(10,2),
  pretensao_max       NUMERIC(10,2),
  moeda               CHAR(3)     NOT NULL DEFAULT 'BRL',
  regime              TEXT,
  modalidade          TEXT,
  criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deletado_em         TIMESTAMPTZ
);
CREATE INDEX idx_curriculo_pessoa ON curriculo(pessoa_id) WHERE deletado_em IS NULL;

-- ─── 7. vaga ─────────────────────────────────────────────────────────────────
CREATE TABLE vaga (
  vaga_id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id        UUID        NOT NULL REFERENCES pessoa(pessoa_id) ON DELETE CASCADE,
  curriculo_id     UUID        NOT NULL REFERENCES curriculo(curriculo_id),
  titulo_vaga      TEXT        NOT NULL,
  empresa_nome     TEXT,
  url_vaga         TEXT,
  status           TEXT        NOT NULL DEFAULT 'rascunho',
  data_candidatura DATE,
  prazo_vaga       DATE,
  observacoes      TEXT,
  criado_em        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deletado_em      TIMESTAMPTZ
);
CREATE INDEX idx_vaga_pessoa    ON vaga(pessoa_id) WHERE deletado_em IS NULL;
CREATE INDEX idx_vaga_curriculo ON vaga(curriculo_id);

-- ─── 8. envio_curriculo ──────────────────────────────────────────────────────
CREATE TABLE envio_curriculo (
  envio_id        UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  vaga_id         UUID        NOT NULL REFERENCES vaga(vaga_id),
  pessoa_id       UUID        NOT NULL REFERENCES pessoa(pessoa_id),
  pdf_url         TEXT,
  canal           TEXT,
  destinatario    TEXT,
  patrocinador_id UUID        REFERENCES patrocinador(patrocinador_id),
  criado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_envio_vaga   ON envio_curriculo(vaga_id);
CREATE INDEX idx_envio_pessoa ON envio_curriculo(pessoa_id);

-- ─── 9. experiencia ──────────────────────────────────────────────────────────
CREATE TABLE experiencia (
  experiencia_id UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id      UUID        NOT NULL REFERENCES pessoa(pessoa_id) ON DELETE CASCADE,
  empresa        TEXT        NOT NULL,
  cargo          TEXT        NOT NULL,
  descricao      TEXT,
  inicio         DATE        NOT NULL,
  fim            DATE,
  atual          BOOLEAN     NOT NULL DEFAULT FALSE,
  criado_em      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deletado_em    TIMESTAMPTZ
);
CREATE INDEX idx_experiencia_pessoa ON experiencia(pessoa_id) WHERE deletado_em IS NULL;

-- ─── 10. formacao ────────────────────────────────────────────────────────────
CREATE TABLE formacao (
  formacao_id   UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id     UUID        NOT NULL REFERENCES pessoa(pessoa_id) ON DELETE CASCADE,
  instituicao   TEXT        NOT NULL,
  curso         TEXT        NOT NULL,
  nivel         TEXT,
  inicio        DATE,
  fim           DATE,
  atual         BOOLEAN     NOT NULL DEFAULT FALSE,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deletado_em   TIMESTAMPTZ
);
CREATE INDEX idx_formacao_pessoa ON formacao(pessoa_id) WHERE deletado_em IS NULL;

-- ─── 11. idioma ──────────────────────────────────────────────────────────────
CREATE TABLE idioma (
  idioma_id     UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id     UUID        NOT NULL REFERENCES pessoa(pessoa_id) ON DELETE CASCADE,
  nome          TEXT        NOT NULL,
  nivel         TEXT        NOT NULL DEFAULT 'basico',
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_idioma_pessoa ON idioma(pessoa_id);

-- ─── 12. habilidade ──────────────────────────────────────────────────────────
CREATE TABLE habilidade (
  habilidade_id UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id     UUID        NOT NULL REFERENCES pessoa(pessoa_id) ON DELETE CASCADE,
  nome          TEXT        NOT NULL,
  categoria     TEXT,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_habilidade_pessoa ON habilidade(pessoa_id);

-- ─── 13. curso_certificacao ──────────────────────────────────────────────────
CREATE TABLE curso_certificacao (
  curso_id        UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id       UUID        NOT NULL REFERENCES pessoa(pessoa_id) ON DELETE CASCADE,
  nome            TEXT        NOT NULL,
  instituicao     TEXT,
  carga_horaria   INT,
  data_conclusao  DATE,
  certificado_url TEXT,
  criado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deletado_em     TIMESTAMPTZ
);
CREATE INDEX idx_curso_pessoa ON curso_certificacao(pessoa_id) WHERE deletado_em IS NULL;

-- ─── 14. referencia_profissional ─────────────────────────────────────────────
CREATE TABLE referencia_profissional (
  referencia_id UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id     UUID        NOT NULL REFERENCES pessoa(pessoa_id) ON DELETE CASCADE,
  nome          TEXT        NOT NULL,
  cargo         TEXT,
  empresa       TEXT,
  telefone      TEXT,
  email         TEXT,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deletado_em   TIMESTAMPTZ
);
CREATE INDEX idx_referencia_pessoa ON referencia_profissional(pessoa_id) WHERE deletado_em IS NULL;

-- ─── 15. informacao_complementar ─────────────────────────────────────────────
CREATE TABLE informacao_complementar (
  info_id       UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id     UUID        NOT NULL REFERENCES pessoa(pessoa_id) ON DELETE CASCADE,
  tipo          TEXT        NOT NULL,
  titulo        TEXT        NOT NULL,
  descricao     TEXT,
  data          DATE,
  url           TEXT,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deletado_em   TIMESTAMPTZ
);
CREATE INDEX idx_info_pessoa ON informacao_complementar(pessoa_id) WHERE deletado_em IS NULL;

-- ─── 16. auditoria ───────────────────────────────────────────────────────────
CREATE TABLE auditoria (
  auditoria_id UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  perfil_id    UUID        REFERENCES perfil(perfil_id),
  acao         TEXT        NOT NULL,
  tabela       TEXT,
  registro_id  UUID,
  dados_antes  JSONB,
  dados_depois JSONB,
  ip           TEXT,
  criado_em    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_auditoria_perfil ON auditoria(perfil_id);
CREATE INDEX idx_auditoria_acao   ON auditoria(acao);

-- ─── Funções de autenticação via RLS ─────────────────────────────────────────

CREATE OR REPLACE FUNCTION auth_pessoa_id()
RETURNS UUID AS $$
  SELECT pessoa_id
  FROM pessoa
  WHERE perfil_id = NULLIF(current_setting('app.current_perfil_id', TRUE), '')::UUID
    AND deletado_em IS NULL
  LIMIT 1;
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION auth_is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM perfil
    WHERE perfil_id = NULLIF(current_setting('app.current_perfil_id', TRUE), '')::UUID
      AND role = 'admin'
      AND deletado_em IS NULL
  );
$$ LANGUAGE SQL STABLE SECURITY DEFINER;

-- ─── Triggers atualizado_em ──────────────────────────────────────────────────
CREATE TRIGGER trg_perfil_atualizado_em
  BEFORE UPDATE ON perfil FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();
CREATE TRIGGER trg_pessoa_atualizado_em
  BEFORE UPDATE ON pessoa FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();
CREATE TRIGGER trg_curriculo_atualizado_em
  BEFORE UPDATE ON curriculo FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();
CREATE TRIGGER trg_vaga_atualizado_em
  BEFORE UPDATE ON vaga FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();
CREATE TRIGGER trg_experiencia_atualizado_em
  BEFORE UPDATE ON experiencia FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();
CREATE TRIGGER trg_formacao_atualizado_em
  BEFORE UPDATE ON formacao FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();
CREATE TRIGGER trg_idioma_atualizado_em
  BEFORE UPDATE ON idioma FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();
CREATE TRIGGER trg_habilidade_atualizado_em
  BEFORE UPDATE ON habilidade FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();
CREATE TRIGGER trg_patrocinador_atualizado_em
  BEFORE UPDATE ON patrocinador FOR EACH ROW EXECUTE FUNCTION set_atualizado_em();

-- ─── Row Level Security ───────────────────────────────────────────────────────
ALTER TABLE pessoa                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculo               ENABLE ROW LEVEL SECURITY;
ALTER TABLE vaga                    ENABLE ROW LEVEL SECURITY;
ALTER TABLE envio_curriculo         ENABLE ROW LEVEL SECURITY;
ALTER TABLE experiencia             ENABLE ROW LEVEL SECURITY;
ALTER TABLE formacao                ENABLE ROW LEVEL SECURITY;
ALTER TABLE idioma                  ENABLE ROW LEVEL SECURITY;
ALTER TABLE habilidade              ENABLE ROW LEVEL SECURITY;
ALTER TABLE curso_certificacao      ENABLE ROW LEVEL SECURITY;
ALTER TABLE referencia_profissional ENABLE ROW LEVEL SECURITY;
ALTER TABLE informacao_complementar ENABLE ROW LEVEL SECURITY;

-- FORCE: aplica RLS mesmo para o dono da tabela (atuser)
ALTER TABLE pessoa                  FORCE ROW LEVEL SECURITY;
ALTER TABLE curriculo               FORCE ROW LEVEL SECURITY;
ALTER TABLE vaga                    FORCE ROW LEVEL SECURITY;
ALTER TABLE envio_curriculo         FORCE ROW LEVEL SECURITY;
ALTER TABLE experiencia             FORCE ROW LEVEL SECURITY;
ALTER TABLE formacao                FORCE ROW LEVEL SECURITY;
ALTER TABLE idioma                  FORCE ROW LEVEL SECURITY;
ALTER TABLE habilidade              FORCE ROW LEVEL SECURITY;
ALTER TABLE curso_certificacao      FORCE ROW LEVEL SECURITY;
ALTER TABLE referencia_profissional FORCE ROW LEVEL SECURITY;
ALTER TABLE informacao_complementar FORCE ROW LEVEL SECURITY;

-- Policies: pessoa
CREATE POLICY pol_pessoa_sel ON pessoa FOR SELECT
  USING (auth_is_admin() OR perfil_id = NULLIF(current_setting('app.current_perfil_id', TRUE), '')::UUID);
CREATE POLICY pol_pessoa_ins ON pessoa FOR INSERT
  WITH CHECK (auth_is_admin() OR perfil_id = NULLIF(current_setting('app.current_perfil_id', TRUE), '')::UUID);
CREATE POLICY pol_pessoa_upd ON pessoa FOR UPDATE
  USING (auth_is_admin() OR perfil_id = NULLIF(current_setting('app.current_perfil_id', TRUE), '')::UUID);

-- Policies: curriculo
CREATE POLICY pol_curriculo_sel ON curriculo FOR SELECT USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_curriculo_ins ON curriculo FOR INSERT WITH CHECK (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_curriculo_upd ON curriculo FOR UPDATE USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());

-- Policies: vaga
CREATE POLICY pol_vaga_sel ON vaga FOR SELECT USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_vaga_ins ON vaga FOR INSERT WITH CHECK (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_vaga_upd ON vaga FOR UPDATE USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());

-- Policies: envio_curriculo
CREATE POLICY pol_envio_sel ON envio_curriculo FOR SELECT USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_envio_ins ON envio_curriculo FOR INSERT WITH CHECK (auth_is_admin() OR pessoa_id = auth_pessoa_id());

-- Policies: experiencia
CREATE POLICY pol_exp_sel ON experiencia FOR SELECT USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_exp_ins ON experiencia FOR INSERT WITH CHECK (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_exp_upd ON experiencia FOR UPDATE USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());

-- Policies: formacao
CREATE POLICY pol_form_sel ON formacao FOR SELECT USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_form_ins ON formacao FOR INSERT WITH CHECK (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_form_upd ON formacao FOR UPDATE USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());

-- Policies: idioma
CREATE POLICY pol_idioma_sel ON idioma FOR SELECT USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_idioma_ins ON idioma FOR INSERT WITH CHECK (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_idioma_upd ON idioma FOR UPDATE USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());

-- Policies: habilidade
CREATE POLICY pol_hab_sel ON habilidade FOR SELECT USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_hab_ins ON habilidade FOR INSERT WITH CHECK (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_hab_upd ON habilidade FOR UPDATE USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());

-- Policies: curso_certificacao
CREATE POLICY pol_curso_sel ON curso_certificacao FOR SELECT USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_curso_ins ON curso_certificacao FOR INSERT WITH CHECK (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_curso_upd ON curso_certificacao FOR UPDATE USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());

-- Policies: referencia_profissional
CREATE POLICY pol_ref_sel ON referencia_profissional FOR SELECT USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_ref_ins ON referencia_profissional FOR INSERT WITH CHECK (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_ref_upd ON referencia_profissional FOR UPDATE USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());

-- Policies: informacao_complementar
CREATE POLICY pol_info_sel ON informacao_complementar FOR SELECT USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_info_ins ON informacao_complementar FOR INSERT WITH CHECK (auth_is_admin() OR pessoa_id = auth_pessoa_id());
CREATE POLICY pol_info_upd ON informacao_complementar FOR UPDATE USING (auth_is_admin() OR pessoa_id = auth_pessoa_id());

-- ─── Views ────────────────────────────────────────────────────────────────────
CREATE VIEW v_candidatos AS
SELECT
  p.perfil_id,
  pes.pessoa_id,
  pes.nome_completo,
  p.email,
  pes.telefone,
  pes.cidade,
  pes.estado,
  p.criado_em                          AS cadastrado_em,
  COUNT(DISTINCT c.curriculo_id)       AS total_curriculos,
  COUNT(DISTINCT v.vaga_id)            AS total_vagas,
  COUNT(DISTINCT e.envio_id)           AS total_envios
FROM perfil p
JOIN pessoa pes ON pes.perfil_id = p.perfil_id AND pes.deletado_em IS NULL
LEFT JOIN curriculo c ON c.pessoa_id = pes.pessoa_id AND c.deletado_em IS NULL
LEFT JOIN vaga v      ON v.pessoa_id = pes.pessoa_id AND v.deletado_em IS NULL
LEFT JOIN envio_curriculo e ON e.pessoa_id = pes.pessoa_id
WHERE p.role = 'candidato' AND p.deletado_em IS NULL
GROUP BY p.perfil_id, pes.pessoa_id;

CREATE VIEW v_pipeline_vagas AS
SELECT
  v.vaga_id,
  v.pessoa_id,
  pes.nome_completo,
  v.curriculo_id,
  c.titulo_interno  AS curriculo_usado,
  c.cargo_objetivo,
  v.titulo_vaga,
  v.empresa_nome,
  v.url_vaga,
  v.status,
  v.data_candidatura,
  v.prazo_vaga,
  v.observacoes,
  v.criado_em,
  COUNT(e.envio_id) AS total_envios
FROM vaga v
JOIN pessoa pes      ON pes.pessoa_id = v.pessoa_id
JOIN curriculo c     ON c.curriculo_id = v.curriculo_id
LEFT JOIN envio_curriculo e ON e.vaga_id = v.vaga_id
WHERE v.deletado_em IS NULL
GROUP BY v.vaga_id, pes.nome_completo, c.titulo_interno, c.cargo_objetivo;

-- ─── Seed landing_config ──────────────────────────────────────────────────────
INSERT INTO landing_config (chave, valor, descricao) VALUES
  ('hero_titulo',    'Crie seu currículo profissional em minutos',          'Título principal da hero section'),
  ('hero_subtitulo', 'PDF gerado automaticamente, pronto para enviar.',     'Subtítulo da hero section'),
  ('hero_cta',       'Criar meu currículo grátis',                          'Texto do botão CTA principal'),
  ('rodape_texto',   'Gerado por Aqui Tem Talento',                         'Texto padrão do rodapé do PDF'),
  ('email_contato',  'contato@aquitemtalento.com.br',                       'Email exibido no rodapé do site'),
  ('site_nome',      'Aqui Tem Talento',                                    'Nome do site')
ON CONFLICT (chave) DO NOTHING;

COMMIT;
