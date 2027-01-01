import { PublicShell } from '../components/Shells.jsx'
import { Link } from '../components/ui.jsx'

/* PR · Páginas públicas de Política de Privacidade e Termos (sem login).
   Conteúdo honesto e curto, baseado no que o app faz de fato:
   - app/docs/fase-b/arquitetura.md (SQLite + uploads no volume Fly, cookie mestral_sid,
     Argon2id, retenção: sessões 7 dias, sussurros 30 dias);
   - app/server/migrations/*.sql (users, sessions, campaigns, memberships, invites,
     characters, uploads, events, rolls, statblocks, notes, campaign_sessions, combat_*);
   - app/server/src/housekeeping.js;
   - README.md (hoje não há e-mail nem login Google; o reset é pela própria conta).
   Contato: NÃO existe e-mail do responsável no repo — a página registra que o canal
   está pendente de definição, sem publicar endereço falso. */

export const VIGENCIA = '30 de dezembro de 2026'
export const CONTATO_PENDENTE = 'pendente de definição pelo responsável do Mestral — nenhum e-mail oficial foi publicado ainda'

function PaginaLegal({ kicker, titulo, children }) {
  return (
    <PublicShell>
      <p className="ap-kicker">{kicker}</p>
      <h1 className="ap-h1" tabIndex={-1}>{titulo}</h1>
      <p className="ap-meta">Mestral · <b>Vigente em {VIGENCIA}</b></p>
      <div className="licenca-texto">{children}</div>
      <div className="entrar-links">
        <Link to="/privacidade">Política de Privacidade</Link>
        <Link to="/termos">Termos de Serviço</Link>
        <Link to="/licenca">Licença e créditos</Link>
        <Link to="/documentos">Documentos</Link>
      </div>
      <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/entrar">Voltar para Entrar</Link>
    </PublicShell>
  )
}

export function Documentos() {
  return (
    <PublicShell>
      <p className="ap-kicker">Público · sem login</p>
      <h1 className="ap-h1" tabIndex={-1}>Documentos</h1>
      <p className="ap-meta">Os documentos de transparência do Mestral: privacidade, termos de uso e licenças.</p>
      <div className="licenca-texto">
        <section className="ms-cartao">
          <h2 className="ms-cartao__titulo">Política de Privacidade</h2>
          <p className="ap-p">Quais dados o Mestral guarda, para quê, quem vê, onde ficam e como exercer seus direitos (LGPD).</p>
          <Link className="ms-btn ms-btn--secundario ms-btn--48" to="/privacidade">Abrir Política de Privacidade</Link>
        </section>
        <section className="ms-cartao">
          <h2 className="ms-cartao__titulo">Termos de Serviço</h2>
          <p className="ap-p">Uso aceitável, conteúdo do usuário, licença do SRD 5.2.1 e disponibilidade «como está».</p>
          <Link className="ms-btn ms-btn--secundario ms-btn--48" to="/termos">Abrir Termos de Serviço</Link>
        </section>
        <section className="ms-cartao">
          <h2 className="ms-cartao__titulo">Licença e créditos</h2>
          <p className="ap-p">SRD 5.2.1 (CC BY 4.0), marcas e afiliação, o que é do Mestral.</p>
          <Link className="ms-btn ms-btn--secundario ms-btn--48" to="/licenca">Abrir Licença e créditos</Link>
        </section>
      </div>
      <Link className="ms-btn ms-btn--secundario ms-btn--48 ms-btn--bloco" to="/entrar">Voltar para Entrar</Link>
    </PublicShell>
  )
}

export function Privacidade() {
  return (
    <PaginaLegal kicker="Público · sem login" titulo="Política de Privacidade">
      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">Em uma frase</h2>
        <p className="ap-p">O Mestral guarda só o necessário para a sua mesa funcionar: a sua conta, o conteúdo das suas campanhas e as preferências do seu aparelho. Não há publicidade, rastreamento nem venda de dados.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">1. Quais dados guardamos</h2>
        <h3 className="ms-cartao__meta">Conta</h3>
        <p className="ap-p">Nome e e-mail; a senha é guardada <b>somente em hash</b> (Argon2id) — nunca em texto puro. Se um dia você entrar com o Google, receberemos do Google o seu e-mail e nome básicos quando você usar esse login.</p>
        <h3 className="ms-cartao__meta">Conteúdo das campanhas</h3>
        <p className="ap-p">Mensagens e sussurros do feed, fichas de personagem, rolagens, notas (públicas ou do mestre), sessões registradas, encontros de combate, handouts, retratos enviados (arquivo de até 2 MiB), biblioteca de NPCs e blocos de estatística da mesa, além de campanhas, membros e convites.</p>
        <h3 className="ms-cartao__meta">Preferências locais</h3>
        <p className="ap-p">No seu próprio aparelho ficam o tema (escuro ou claro), o controle de abertura (splash) e a cópia local do app para uso offline (service worker). Eles não são enviados ao servidor.</p>
        <h3 className="ms-cartao__meta">Segurança e operação</h3>
        <p className="ap-p">Registros técnicos estritamente necessários para operar e proteger o serviço (identificador de requisição, limites de tentativa de login, data da última sessão).</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">2. Para que usamos</h2>
        <p className="ap-p">Para autenticar a sua conta e manter a sessão; entregar o feed ao vivo, as fichas, rolagens, notas, sessões, combate e biblioteca apenas aos membros da campanha; enviar convites; manter cópias de segurança; e impedir abuso (limites de acesso e proteção contra envio malicioso).</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">3. Quem vê</h2>
        <p className="ap-p">O conteúdo de uma campanha é visto apenas pelos <b>membros daquela campanha</b>. O servidor aplica os papéis: o <b>mestre</b> vê as notas do mestre, os sussurros de que participa e os handouts completos; o <b>jogador</b> vê o que é público e os próprios dados. A prévia pública de um convite mostra apenas o nome da campanha, o papel e a validade. Não compartilhamos dados com terceiros para publicidade nem os vendemos.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">4. Onde ficam</h2>
        <p className="ap-p">No servidor do próprio Mestral, hospedado no <b>Fly.io</b> (região de Virgínia, Estados Unidos) — banco SQLite, retratos e cópias de segurança no volume privado do app. Subprocessadores que podem tratar dados por nós:</p>
        <ul className="ap-p">
          <li><b>Fly.io</b> — hospedagem do app, banco e arquivos.</li>
          <li><b>Google</b> — apenas no login com Google, quando ele existir e você optar por usá-lo.</li>
          <li><b>Resend</b> — apenas para e-mail de recuperação de senha, quando esse envio estiver ativo.</li>
        </ul>
        <p className="ap-p">As cópias de segurança diárias ficam em artefato privado do repositório no GitHub por até 90 dias; a replicação do banco (Litestream) usa um armazenamento em nuvem compatível com S3 privado, quando ligada.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">5. Cookies</h2>
        <p className="ap-p">Usamos somente o cookie <b>estritamente necessário</b> da sessão (<code>mestral_sid</code>, HttpOnly, SameSite=Lax, Secure em produção, validade de 30 dias). Não há cookies de publicidade, de análise ou de terceiros.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">6. Retenção e encerramento</h2>
        <p className="ap-p">Os dados da conta e das campanhas ficam guardados enquanto a sua conta existir. Sessões expiradas ou revogadas são apagadas em cerca de 7 dias; sussurros são apagados do servidor após 30 dias. Apagar uma campanha apaga o conteúdo dela em cascata.</p>
        <p className="ap-p"><b>Excluir a sua conta:</b> você pode excluir a conta pelo próprio app, em <b>Sua conta → Excluir minha conta</b> (a «Sua conta» fica em Minhas campanhas e na Ajuda). A exclusão é <b>imediata</b> e não tem volta: apagamos a sua conta (nome, e-mail, senha e acesso pelo Google), os seus personagens e fichas, a sua biblioteca de NPCs, os convites que você criou, as suas mensagens, sussurros e rolagens nas mesas em que você é jogador, e você sai de todos os aparelhos. Nas mesas em que você é <b>mestre</b>, a mesa continua para os outros participantes com o novo mestre que você escolher, e o seu nome nesses lugares vira «Conta excluída»; se você era o único membro, a mesa inteira é apagada. O que não é apagado: os dados das outras pessoas nas mesas que continuam e as cópias de segurança do servidor, que expiram sozinhas em até 90 dias e não servem para trazer a sua conta de volta. Depois de excluir, não guardamos o seu nome nem o seu e-mail: sobram só registros técnicos de funcionamento e segurança, sem os seus dados. Você pode criar uma conta nova com o mesmo e-mail quando quiser — ela começa vazia.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">7. Seus direitos (LGPD)</h2>
        <p className="ap-p">A Lei nº 13.709/2018 (LGPD) garante a você: confirmação da existência de tratamento; acesso; correção de dados incompletos ou desatualizados; anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade; portabilidade; eliminação dos dados tratados com consentimento; informação sobre compartilhamento; e revogação do consentimento quando aplicável. Você pode corrigir nome e e-mail e trocar a senha dentro do app, <b>excluir a sua conta pelo próprio app</b> (Sua conta → Excluir minha conta), e exportar o conteúdo das campanhas das quais é mestre pelo próprio app.</p>
        <p className="ap-p"><b>Contato do responsável:</b> {CONTATO_PENDENTE}. Enquanto o canal oficial não for publicado, não há endereço de contato — nenhum e-mail foi inventado nesta página; ele será publicado aqui assim que o responsável o definir.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">8. Alterações</h2>
        <p className="ap-p">Se esta política mudar, a nova versão é publicada nesta página com nova data de vigência. Mudanças relevantes serão avisadas no app. Vigência desta versão: {VIGENCIA}.</p>
      </section>
    </PaginaLegal>
  )
}

export function Termos() {
  return (
    <PaginaLegal kicker="Público · sem login" titulo="Termos de Serviço">
      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">1. O que é o Mestral</h2>
        <p className="ap-p">O Mestral é uma mesa online de D&amp;D 5e 2024 em português do Brasil: feed ao vivo, fichas, rolagens, combate, caderno e biblioteca, com catálogo de regras baseado no SRD 5.2.1. Ao criar uma conta ou usar o app, você concorda com estes termos e com a <Link to="/privacidade">Política de Privacidade</Link>.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">2. Uso aceitável</h2>
        <p className="ap-p">Você se compromete a usar o Mestral para jogar e organizar suas mesas, respeitando os outros participantes. Não é permitido: tentar acessar contas, campanhas ou dados de outras pessoas; burlar limites, autenticação ou autorização; atacar, sobrecarregar ou automatizar o serviço de forma abusiva; publicar conteúdo ilegal, ofensivo ou que viole direitos de terceiros; ou copiar o catálogo em massa. O mestre da mesa pode convidar, remover membros e encerrar a campanha.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">3. Seu conteúdo é seu</h2>
        <p className="ap-p">Fichas, mensagens, notas, sessões, handouts, retratos, NPCs e demais textos ou arquivos que você cria são <b>seus</b>. Você concede ao Mestral apenas a permissão mínima para hospedar, exibir aos membros da sua campanha, fazer cópias de segurança e permitir que você exporte o conteúdo — nada além disso.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">4. SRD 5.2.1 e marcas</h2>
        <p className="ap-p">O catálogo usa o <b>System Reference Document 5.2.1</b>, © Wizards of the Coast LLC, licenciado sob <b>Creative Commons Attribution 4.0 International (CC BY 4.0)</b>. O Mestral <b>não é afiliado, patrocinado nem endossado pela Wizards of the Coast</b>. «Dungeons &amp; Dragons» e «D&amp;D» são marcas registradas da Wizards of the Coast LLC. Parte das descrições do SRD pode aparecer traduzida para PT-BR como apoio de leitura — os nomes canônicos e os campos mecânicos permanecem em inglês, e a indicação dessa alteração está em <Link to="/licenca">Licença e créditos</Link>.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">5. Disponibilidade «como está»</h2>
        <p className="ap-p">O Mestral está em versão beta e é oferecido <b>«como está»</b> e <b>«conforme disponível»</b> — sem garantia de funcionamento contínuo, livre de erros ou de preservação permanente dos dados além das cópias de segurança descritas na Política de Privacidade. Podemos fazer manutenção, mudar recursos ou interromper o serviço, avisando quando possível. Na medida permitida pela lei, não respondemos por danos indiretos decorrentes do uso do app.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">6. Encerramento</h2>
        <p className="ap-p">Você pode encerrar o uso a qualquer momento e <b>excluir a sua conta pelo próprio app</b>, em <b>Sua conta → Excluir minha conta</b> — o que é apagado, o que continua com os outros participantes e as cópias de segurança estão descritos na <Link to="/privacidade">Política de Privacidade</Link>. Podemos suspender ou encerrar contas que violem estes termos ou coloquem o serviço em risco, avisando quando possível.</p>
      </section>

      <section className="ms-cartao">
        <h2 className="ms-cartao__titulo">7. Alterações</h2>
        <p className="ap-p">Estes termos podem ser atualizados; a nova versão é publicada nesta página com nova data de vigência, e o uso continuado após a publicação vale como concordância. Vigência destes termos: {VIGENCIA}.</p>
      </section>
    </PaginaLegal>
  )
}
