import React from 'react';

export const LEGAL_POLICY_VERSION = 'v1.1';
export const LEGAL_LAST_UPDATED = '15/12/2026';
export const DPO_EMAIL = 'privacidade@printweb.me';

export const PrivacyPolicyContent: React.FC = () => {
  return (
    <div className="space-y-6 text-sm leading-relaxed text-[var(--pw-ink-muted)]">
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--pw-ink-subtle)] pb-4 border-b border-[var(--pw-border)]">
        <span className="px-2.5 py-0.5 rounded-full bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)] font-semibold">
          Versão {LEGAL_POLICY_VERSION}
        </span>
        <span>Última atualização: {LEGAL_LAST_UPDATED}</span>
      </div>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">
          1. Introdução e Enquadramento Legal
        </h3>
        <p>
          O <strong className="text-[var(--pw-ink)]">PrintWeb</strong> compromete-se com a proteção, transparência e
          autodeterminação informativa dos seus dados pessoais. Esta Política de Privacidade descreve como coletamos,
          utilizamos, armazenamos, compartilhamos e eliminamos informações em conformidade com a{' '}
          <strong className="text-[var(--pw-ink)]">Lei Geral de Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018)</strong>{' '}
          e com o <strong className="text-[var(--pw-ink)]">Marco Civil da Internet (Lei nº 12.965/2014)</strong>.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">
          2. Dados Pessoais Coletados, Finalidades e Bases Legais
        </h3>
        <ul className="list-disc pl-5 space-y-2.5">
          <li>
            <strong className="text-[var(--pw-ink)]">Dados de Cadastro e Autenticação:</strong> nome de usuário,
            e-mail, status de verificação e senha criptografada (hash bcrypt).{' '}
            <em>Finalidade:</em> criação e gestão da conta, autenticação via tokens JWT e envio de códigos de
            verificação ou recuperação de acesso. <em>Base legal:</em> execução de contrato (Art. 7º, V da LGPD).
          </li>
          <li>
            <strong className="text-[var(--pw-ink)]">Conteúdos de Estudo e Compartilhamento:</strong> fichas em HTML,
            mapas mentais, pastas, etiquetas e flashcards de revisão espaçada (SRS) salvos por você. Quando você ativa
            explicitamente o compartilhamento público (<code className="text-xs">/shared/:token</code>), o documento
            torna-se acessível a quem possuir o link até que você o torne privado ou exclua sua conta.{' '}
            <em>Base legal:</em> execução de contrato (Art. 7º, V).
          </li>
          <li>
            <strong className="text-[var(--pw-ink)]">Processamento por Inteligência Artificial (Google Gemini API):</strong>{' '}
            os textos, anotações e comandos enviados nos recursos de IA (geração, formatação, humanização e tutor) são
            processados pela API do Google Gemini para produzir seu material de estudo. Recomendamos que você{' '}
            <strong className="text-[var(--pw-ink)]">não insira dados pessoais sensíveis</strong> seus ou de terceiros
            nos prompts enviados à IA. <em>Base legal:</em> execução de contrato (Art. 7º, V).
          </li>
          <li>
            <strong className="text-[var(--pw-ink)]">Pagamentos e Assinaturas (Mercado Pago):</strong> identificador de
            pagamento, plano contratado e vigência da assinatura Premium. Os dados financeiros e de cartão são tratados
            diretamente pelo Mercado Pago; o PrintWeb não armazena números de cartão de crédito.{' '}
            <em>Base legal:</em> execução de contrato e obrigação legal/fiscal (Art. 7º, II e V).
          </li>
          <li>
            <strong className="text-[var(--pw-ink)]">Registros de Acesso e Consentimento (Logs):</strong> endereço IP,
            User-Agent, data/hora de acesso e registro de preferências/termos aceitos.{' '}
            <em>Finalidade:</em> segurança da informação, prevenção a abusos e cumprimento do dever legal de guarda de
            registros de aplicação por 6 meses (Art. 15 do Marco Civil da Internet).{' '}
            <em>Base legal:</em> cumprimento de obrigação legal (Art. 7º, II da LGPD).
          </li>
          <li>
            <strong className="text-[var(--pw-ink)]">Cookies e Armazenamento Local (localStorage):</strong> mantemos
            armazenamento estritamente necessário no navegador para sua sessão autenticada, tema visual (claro/escuro),
            rascunho automático offline e escolha de cookies. Cookies opcionais de análise e marketing (Google Consent
            Mode v2) permanecem bloqueados por padrão e só são ativados mediante seu consentimento expresso.{' '}
            <em>Base legal:</em> legítimo interesse/execução de serviço para essenciais e consentimento (Art. 7º, I)
            para opcionais.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">
          3. Compartilhamento e Transferência Internacional de Dados
        </h3>
        <p>
          O PrintWeb <strong className="text-[var(--pw-ink)]">não vende</strong> seus dados pessoais. O compartilhamento
          ocorre apenas na medida estritamente necessária com operadores e provedores essenciais ao funcionamento do
          serviço: hospedagem e banco de dados em nuvem, serviço de e-mail transacional (envio de códigos OTP), Google
          Gemini API (quando você aciona funcionalidades de IA), Mercado Pago (quando você realiza uma assinatura) e
          Google Analytics (exclusivamente se você consentir com cookies de análise/marketing). Parte desses provedores
          pode operar servidores fora do Brasil (como Estados Unidos e União Europeia), observando cláusulas e garantias
          de proteção compatíveis com o Art. 33 da LGPD.
        </p>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">
          4. Armazenamento, Retenção e Segurança
        </h3>
        <p>
          Adotamos medidas técnicas e administrativas de proteção, incluindo criptografia de senhas com{' '}
          <strong className="text-[var(--pw-ink)]">bcrypt</strong>, tráfego protegido por{' '}
          <strong className="text-[var(--pw-ink)]">HTTPS/TLS</strong>, autenticação via JWT com expiração curta,
          limitação de taxa (rate limiting) e sanitização de HTML.
        </p>
        <p>
          Os registros de acesso são expurgados automaticamente após <strong className="text-[var(--pw-ink)]">6 meses</strong>.
          Ao solicitar a exclusão da conta, eventuais links públicos compartilhados são revogados imediatamente, sua conta
          entra em desativação lógica (quarentena de segurança de até <strong className="text-[var(--pw-ink)]">7 dias</strong>)
          e, após esse prazo, uma rotina automática realiza a anonimização irreversível dos seus identificadores.
        </p>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">
          5. Seus Direitos como Titular (Art. 18 da LGPD)
        </h3>
        <p>Você pode exercer os seguintes direitos a qualquer momento:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-[var(--pw-ink)]">Confirmação, Acesso e Portabilidade:</strong> baixe uma cópia
            estruturada em JSON de todos os seus dados (perfil, fichas, pastas, etiquetas, flashcards, assinaturas e
            histórico de consentimentos) diretamente no seu <strong className="text-[var(--pw-ink)]">Perfil</strong>.
          </li>
          <li>
            <strong className="text-[var(--pw-ink)]">Correção (Retificação):</strong> atualize seu nome de usuário no
            painel de Perfil ou solicite correções pelo canal do Encarregado.
          </li>
          <li>
            <strong className="text-[var(--pw-ink)]">Revogação do Consentimento:</strong> altere ou rejeite cookies
            opcionais a qualquer momento clicando em <strong className="text-[var(--pw-ink)]">Preferências de Cookies</strong>.
          </li>
          <li>
            <strong className="text-[var(--pw-ink)]">Eliminação dos Dados:</strong> exclua sua conta diretamente no
            painel de Perfil em <strong className="text-[var(--pw-ink)]">Excluir Conta</strong>.
          </li>
          <li>
            <strong className="text-[var(--pw-ink)]">Petição à ANPD:</strong> caso entenda que o tratamento viola a
            legislação aplicável, você também pode peticionar à Autoridade Nacional de Proteção de Dados (ANPD).
          </li>
        </ul>
      </section>

      <section className="space-y-2 p-4 rounded-xl bg-[var(--pw-surface)] border border-[var(--pw-border)]">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">
          6. Controlador e Contato do Encarregado (DPO)
        </h3>
        <p>
          <strong className="text-[var(--pw-ink)]">Controlador:</strong> PrintWeb
          <br />
          <strong className="text-[var(--pw-ink)]">Encarregado pelo Tratamento de Dados Pessoais (DPO):</strong>{' '}
          <a
            href={`mailto:${DPO_EMAIL}`}
            className="font-semibold text-[var(--pw-accent)] hover:underline"
          >
            {DPO_EMAIL}
          </a>
        </p>
      </section>
    </div>
  );
};

export const TermsOfServiceContent: React.FC = () => {
  return (
    <div className="space-y-6 text-sm leading-relaxed text-[var(--pw-ink-muted)]">
      <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--pw-ink-subtle)] pb-4 border-b border-[var(--pw-border)]">
        <span className="px-2.5 py-0.5 rounded-full bg-[var(--pw-accent-soft)] text-[var(--pw-accent-strong)] font-semibold">
          Versão {LEGAL_POLICY_VERSION}
        </span>
        <span>Última atualização: {LEGAL_LAST_UPDATED}</span>
      </div>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">1. Aceitação dos Termos</h3>
        <p>
          Ao criar uma conta ou utilizar o <strong className="text-[var(--pw-ink)]">PrintWeb</strong>, você concorda
          com estes Termos de Uso e declara ciência da nossa{' '}
          <strong className="text-[var(--pw-ink)]">Política de Privacidade</strong>, em conformidade com a Lei Geral de
          Proteção de Dados Pessoais (LGPD — Lei nº 13.709/2018).
        </p>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">2. Conta, Elegibilidade e Responsabilidade</h3>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Você é responsável por manter a confidencialidade de suas credenciais de acesso e pela veracidade do
            e-mail informado no cadastro.
          </li>
          <li>
            Você mantém a titularidade do conteúdo educacional que cria ou edita no PrintWeb, sendo responsável pelos
            materiais que optar por tornar públicos por meio de links compartilháveis (<code className="text-xs">/shared/:token</code>).
          </li>
          <li>
            Não utilize a plataforma para armazenar, gerar ou distribuir conteúdo ilícito, malicioso ou que viole
            direitos autorais ou a privacidade de terceiros.
          </li>
        </ul>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">3. Uso dos Recursos de Inteligência Artificial</h3>
        <p>
          As funcionalidades de geração, formatação, humanização e tutoria usam modelos de IA para auxiliar seus
          estudos. O conteúdo gerado pode conter imprecisões e deve ser revisado pelo usuário antes de uso acadêmico ou
          profissional. Evite inserir informações confidenciais ou dados pessoais sensíveis nos prompts enviados à IA.
        </p>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">4. Planos e Pagamentos</h3>
        <p>
          O PrintWeb oferece acesso gratuito com limites diários de geração e pacotes Premium opcionais com pagamento
          processado exclusivamente pelo <strong className="text-[var(--pw-ink)]">Mercado Pago</strong>. O status
          Premium permanece ativo durante o período contratado e não possui renovação automática oculta nos pacotes
          avulsos.
        </p>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">5. Privacidade, Cookies e Consentimento</h3>
        <p>
          O tratamento de dados pessoais, inclusive o uso de armazenamento local essencial e cookies opcionais de análise
          e marketing via Google Consent Mode v2, é regido integralmente pela nossa{' '}
          <strong className="text-[var(--pw-ink)]">Política de Privacidade</strong>. Cookies opcionais só são ativados
          com o seu consentimento explícito e podem ser revogados a qualquer momento em{' '}
          <strong className="text-[var(--pw-ink)]">Preferências de Cookies</strong>.
        </p>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">6. Portabilidade, Retificação e Exclusão de Conta</h3>
        <p>
          A qualquer momento você pode baixar seus dados em formato JSON, corrigir seu nome de usuário ou solicitar a
          exclusão da conta no painel de <strong className="text-[var(--pw-ink)]">Perfil</strong>. Ao confirmar a
          exclusão, seus links compartilhados são despublicados imediatamente, a conta é desativada e a anonimização
          irreversível ocorre em até <strong className="text-[var(--pw-ink)]">7 dias</strong>.
        </p>
      </section>

      <section className="space-y-2 p-4 rounded-xl bg-[var(--pw-surface)] border border-[var(--pw-border)]">
        <h3 className="text-base font-bold text-[var(--pw-ink)]">7. Contato, DPO e Alterações</h3>
        <p>
          Dúvidas sobre estes Termos ou requisições LGPD devem ser encaminhadas ao Encarregado (DPO) em{' '}
          <a
            href={`mailto:${DPO_EMAIL}`}
            className="font-semibold text-[var(--pw-accent)] hover:underline"
          >
            {DPO_EMAIL}
          </a>
          . Podemos atualizar estes Termos periodicamente, atualizando a versão e a data de vigência acima.
        </p>
      </section>
    </div>
  );
};
