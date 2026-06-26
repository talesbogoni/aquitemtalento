import Link from "next/link";

export default function TermosPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0F172A]">
      <header className="bg-white dark:bg-[#1E293B] border-b border-gray-100 dark:border-gray-700">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-1">
            <span className="text-lg font-bold font-display text-[#2563EB]">Aqui Tem</span>
            <span className="text-lg font-bold font-display text-[#111827] dark:text-white"> Talento</span>
          </Link>
          <Link href="/cadastro" className="text-sm text-[#2563EB] hover:underline font-medium">
            Criar conta
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-bold font-display text-[#111827] dark:text-white mb-2">
          Termos de Uso e Política de Dados
        </h1>
        <p className="text-sm text-[#6B7280] dark:text-gray-400 mb-10">
          Última atualização: junho de 2026
        </p>

        <div className="prose prose-sm max-w-none text-[#374151] dark:text-gray-300 space-y-10">

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">1. Sobre a plataforma</h2>
            <p>
              A plataforma <strong>Aqui Tem Talento</strong> (<strong>aquitemtalento.com.br</strong>) é um serviço de criação e gestão de currículos profissionais em formato digital e PDF, operado por seus mantenedores ("nós" ou "a plataforma"). Ao se cadastrar e utilizar nossos serviços, você ("usuário") declara ter lido, compreendido e concordado integralmente com estes Termos de Uso e Política de Dados.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">2. Cadastro e conta</h2>
            <p>
              Para utilizar a plataforma é necessário criar uma conta com e-mail e senha. Você é responsável pela veracidade das informações fornecidas e pela segurança de suas credenciais de acesso. Cada pessoa pode ter apenas uma conta ativa. Contas com dados falsos ou fraudulentos poderão ser encerradas a qualquer momento.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">3. Uso do serviço</h2>
            <p>A plataforma permite ao usuário:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Cadastrar e atualizar seu perfil profissional (dados pessoais, experiências, formação, habilidades, idiomas, cursos e referências);</li>
              <li>Gerar currículos personalizados em PDF com objetivo de cargo e pretensão salarial;</li>
              <li>Gerenciar múltiplas versões de currículo para diferentes oportunidades.</li>
            </ul>
            <p className="mt-3">
              O usuário se compromete a utilizar a plataforma apenas para fins lícitos e a não inserir conteúdo falso, ofensivo ou que viole direitos de terceiros.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">4. Coleta de dados</h2>
            <p>Para a prestação do serviço, coletamos os seguintes dados:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li><strong>Dados de cadastro:</strong> nome completo, e-mail e senha (armazenada de forma criptografada);</li>
              <li><strong>Dados de perfil profissional:</strong> telefone, cidade, estado, data de nascimento, LinkedIn, GitHub, portfólio, experiências profissionais, formação acadêmica, habilidades, idiomas, cursos e referências;</li>
              <li><strong>Dados de uso:</strong> registros de acesso, datas de criação e atualização de currículos;</li>
              <li><strong>Dados técnicos:</strong> endereço IP, tipo de navegador e dispositivo, para fins de segurança e melhoria do serviço.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">5. Uso dos dados</h2>
            <p>Os dados coletados são utilizados para:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Gerar e disponibilizar seus currículos em formato digital e PDF;</li>
              <li>Melhorar continuamente a plataforma e a experiência do usuário;</li>
              <li>Enviar notificações relacionadas ao serviço (atualizações, novidades);</li>
              <li>Cumprir obrigações legais e regulatórias aplicáveis.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">6. Compartilhamento de dados com parceiros e publicidade</h2>
            <p>
              Ao utilizar a plataforma na modalidade gratuita, o usuário autoriza expressamente o compartilhamento de seus dados de perfil profissional com quaisquer parceiros da plataforma, incluindo mas não se limitando a: recrutadores, plataformas de emprego, anunciantes, prestadores de serviços educacionais e demais parceiros comerciais.
            </p>
            <ul className="list-disc pl-5 mt-2 space-y-2">
              <li>
                <strong>Compartilhamento amplo com parceiros:</strong> nome, área de atuação, localização, habilidades e nível de formação poderão ser compartilhados com qualquer parceiro da plataforma para fins de apresentação de oportunidades de trabalho, serviços e ofertas comerciais relacionadas à sua carreira.
              </li>
              <li>
                <strong>Envio de comunicações publicitárias:</strong> seu e-mail poderá ser utilizado para o envio de campanhas de parceiros comerciais, incluindo cursos, ferramentas e serviços voltados ao desenvolvimento profissional.
              </li>
              <li>
                <strong>Segmentação e personalização:</strong> seus dados de perfil poderão ser utilizados para personalização e segmentação de publicidade exibida dentro e fora da plataforma, por nós ou por parceiros autorizados.
              </li>
            </ul>
            <p className="mt-3 text-sm text-[#6B7280] dark:text-gray-400">
              Para cancelar comunicações publicitárias, entre em contato pelo e-mail informado na seção 10.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">7. Segurança dos dados</h2>
            <p>
              Adotamos medidas técnicas e organizacionais para proteger seus dados contra acesso não autorizado, perda, alteração ou divulgação indevida, incluindo criptografia de senhas, comunicação via HTTPS e controle de acesso por perfil de usuário. Nenhum sistema é 100% seguro, mas nos comprometemos a agir com diligência na proteção das suas informações.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">8. Retenção e exclusão de dados</h2>
            <p>
              Seus dados serão mantidos enquanto sua conta estiver ativa. Ao solicitar a exclusão da conta, os dados pessoais identificáveis serão removidos em até 30 dias, exceto aqueles que precisem ser retidos por obrigação legal ou legítimo interesse.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">9. Direitos do usuário (LGPD)</h2>
            <p>Nos termos da Lei Geral de Proteção de Dados (Lei nº 13.709/2018), você tem direito a:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>Confirmar a existência de tratamento dos seus dados;</li>
              <li>Acessar, corrigir ou atualizar seus dados a qualquer momento pelo painel da conta;</li>
              <li>Solicitar a anonimização, bloqueio ou eliminação de dados desnecessários;</li>
              <li>Revogar o consentimento para fins específicos (como publicidade), sem prejuízo do serviço básico;</li>
              <li>Solicitar a portabilidade dos dados para outro serviço;</li>
              <li>Obter informações sobre com quais parceiros seus dados foram compartilhados.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">10. Alterações nestes termos</h2>
            <p>
              Estes Termos poderão ser atualizados a qualquer momento. Em caso de alterações relevantes, notificaremos os usuários pelo e-mail cadastrado com antecedência mínima de 15 dias. O uso continuado da plataforma após a vigência das alterações implica na aceitação dos novos termos.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold font-display text-[#111827] dark:text-white mb-3">11. Contato</h2>
            <p>
              Para exercer seus direitos, esclarecer dúvidas ou solicitar informações sobre o tratamento dos seus dados, entre em contato pelo e-mail:{" "}
              <a href="mailto:aquarela.viagensinteligentes@gmail.com" className="text-[#2563EB] hover:underline">
                aquarela.viagensinteligentes@gmail.com
              </a>
            </p>
          </section>

        </div>

        <div className="mt-12 pt-8 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-3">
          <Link
            href="/cadastro"
            className="inline-flex items-center justify-center h-11 px-6 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-semibold rounded-xl transition-colors"
          >
            Criar conta grátis
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center h-11 px-6 border border-gray-300 dark:border-gray-600 text-[#374151] dark:text-gray-300 font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Voltar ao início
          </Link>
        </div>
      </main>
    </div>
  );
}
