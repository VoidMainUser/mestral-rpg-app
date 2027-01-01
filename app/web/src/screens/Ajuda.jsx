import { useEffect, useState } from 'react'
import { CampaignShell, VoltarLink, ABAS, usePWA, useTema } from '../components/Shells.jsx'
import { Icon, useToast } from '../components/ui.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useCampanha, lerProximoDispensado, religarProximo } from '../context/CampaignContext.jsx'
import { navegar } from '../router.js'
import { definirTema } from '../theme.js'
import { GLOSSARIO, apontamentoDispensado, religarApontamento } from '../help.js'
import { instalarApp, religarInstalacao, instrucoesInstalacao } from '../pwa.js'
import { Link } from '../components/ui.jsx'

export function Ajuda() {
  const camp = useCampanha()
  const auth = useAuth()
  const toast = useToast()
  const pwa = usePWA()
  /* TO-14: mesmo estado compartilhado do botão do topo (theme.js). */
  const tema = useTema()
  const origem = (() => {
    try { return sessionStorage.getItem('mestral.ajuda.origem') || 'mesa' } catch { return 'mesa' }
  })()
  /* TO-19/REV16-01: «campanha» (as configurações) normaliza a origem — texto
     «Mesa» E destino /c/:id/mesa (não /c/:id/campanha). */
  const daCampanha = origem === 'campanha'
  const nomeOrigem = daCampanha ? 'Mesa' : (ABAS.find((a) => a.id === origem) || { nome: 'Mesa' }).nome
  const destinoOrigem = '/c/' + camp.cid + (daCampanha ? '/mesa' : '/' + origem)
  const ariaOrigem = daCampanha ? 'Voltar para a Mesa' : 'Voltar para ' + nomeOrigem
  const [apontDisp, setApontDisp] = useState(() => apontamentoDispensado(camp.uid, origem))
  const [proximoDisp, setProximoDisp] = useState(() => lerProximoDispensado(camp.uid, camp.cid))
  useEffect(() => { setApontDisp(apontamentoDispensado(camp.uid, origem)) }, [camp.uid, origem])

  function trocar(novo) {
    definirTema(novo)
    toast(novo === 'claro' ? 'Claro selecionado — vale só neste aparelho.' : 'Escuro selecionado (padrão) — vale só neste aparelho.', { tipo: 'info' })
  }

  const [saindo, setSaindo] = useState(false)
  const [erroSair, setErroSair] = useState('')

  async function sair() {
    setErroSair(''); setSaindo(true)
    try {
      await auth.sair()
      navegar('/entrar?motivo=saiu')
    } catch (err) {
      if (err && err.code === 'too_many_requests') setErroSair('Muitas tentativas. Aguarde ' + (err.retryAfter || 60) + ' s e tente de novo.')
      else setErroSair('Não foi possível sair agora. Nada mudou. Tente de novo.')
    } finally { setSaindo(false) }
  }

  return (
    <CampaignShell aba={origem}>
      <VoltarLink to={destinoOrigem} ariaLabel={ariaOrigem}>{nomeOrigem}</VoltarLink>
      <p className="ap-kicker">Ajuda · {camp.gm ? 'mestre' : 'jogador'}</p>
      <h1 className="ap-h1" tabIndex={-1}>Ajuda</h1>
      <p className="ap-meta">Este dispositivo · Como usar · Rever apontamentos · Glossário de mesa · Licença e créditos</p>
      <div className="ajuda-grade">
        {/* AJ-1: duas colunas (DOM = ordem de leitura no celular); no desktop
            ficam lado a lado com alturas equilibradas, sem buracos. */}
        <div className="ajuda-coluna">
          <section className="ms-cartao ajuda-sec" id="este-dispositivo">
            <h2 className="ap-h3">Este dispositivo</h2>
            <p className="ap-p"><b>Aparência</b></p>
            <div className="ms-tema ap-seg" role="group" aria-label="Aparência: Escuro (padrão) ou Claro">
              <button type="button" className="ms-tema__opcao" data-tema-opcao="escuro" aria-pressed={tema === 'escuro' ? 'true' : 'false'} onClick={() => trocar('escuro')}><Icon n="lua" s={18} />Escuro</button>
              <button type="button" className="ms-tema__opcao" data-tema-opcao="claro" aria-pressed={tema === 'claro' ? 'true' : 'false'} onClick={() => trocar('claro')}><Icon n="sol" s={18} />Claro</button>
            </div>
            <p className="ap-note" id="tema-status" role="status">{tema === 'claro' ? 'Claro selecionado — vale só neste aparelho.' : 'Escuro selecionado (padrão) — vale só neste aparelho.'}</p>
            <p className="ap-note"><b>Escuro é o padrão</b> (noite de jogo); «Claro» é a opção para dia ou luz forte. A escolha fica guardada neste dispositivo (<code>localStorage · mestral.tema</code>), é aplicada antes do primeiro paint e não vai para o servidor. Vale para todos os papéis.</p>
            {/* A11Y-05: aria-labelledby exige role/section — paridade com Mesa.jsx:61. */}
            <section className="mesa-instalar ajuda-instalar" aria-labelledby="ajuda-inst-t">
              <p className="ap-p"><b id="ajuda-inst-t">Instalar o app</b></p>
              {pwa.instalado ? (
                <p className="ap-note" role="status">O Mestral já está aberto como app neste aparelho.</p>
              ) : (
                <>
                  <p className="ap-note" role="status">
                    {pwa.instalavel ? 'Este navegador permite instalar o Mestral como app com um toque.' : instrucoesInstalacao()}
                    {pwa.instalacaoDispensada ? ' (Convite dispensado neste aparelho — pode voltar a ele aqui.)' : ''}
                  </p>
                  <div className="ajuda-acoes">
                    {pwa.instalavel ? <button type="button" className="ms-btn ms-btn--secundario" onClick={() => instalarApp()}>Instalar app</button> : null}
                    {pwa.instalacaoDispensada ? (
                      <button type="button" className="ms-btn ms-btn--secundario" onClick={() => { religarInstalacao(); toast('Convite de instalação religado na Mesa.', { tipo: 'info' }) }}>
                        Mostrar de novo o convite na Mesa
                      </button>
                    ) : null}
                  </div>
                </>
              )}
              <p className="ap-note">Instalado, o Mestral abre numa janela própria e o que já foi carregado continua legível offline. Para remover: desinstale o app e use «Limpar dados do site» no navegador.</p>
            </section>
          </section>
          <section className="ms-cartao ajuda-sec">
            <h2 className="ap-h3">Rever apontamentos</h2>
            <p className="ap-p">Os apontamentos de primeiro uso aparecem uma vez por aba e somem em «Entendi». Aqui você religa.</p>
            <div className="ajuda-acoes">
              <button type="button" className="ms-btn ms-btn--secundario" onClick={() => { religarApontamento(camp.uid, origem); setApontDisp(false); toast('Apontamento da aba ' + nomeOrigem + ' religado.', { tipo: 'info' }) }}>
                Rever apontamento da aba {nomeOrigem}{apontDisp ? ' (dispensado)' : ''}
              </button>
              {camp.gm ? (
                <button type="button" className="ms-btn ms-btn--secundario" onClick={() => { religarProximo(camp.uid, camp.cid); setProximoDisp(false); toast('«Próximo passo» religado na Mesa.', { tipo: 'info' }) }}>
                  Primeiros passos da mesa{proximoDisp ? ' (dispensado)' : ''}
                </button>
              ) : null}
            </div>
            <p className="ap-note">O cartão «Próximo passo» volta na Mesa se ainda faltar passo (convite → ficha → rolagem).</p>
          </section>
          <section className="ms-cartao ajuda-sec">
            <h2 className="ap-h3">Como usar <small>um cartão por aba</small></h2>
            <ul className="ficha-lista-txt">
              <li><b>Mesa</b> — onde a noite acontece: feed e compositor. Rolar e conversar no mesmo lugar; Rolar é 1 toque.</li>
              <li><b>Ficha</b> — seu personagem e as fichas da mesa. Toque numa perícia ou ataque para rolar no feed da Mesa.</li>
              <li><b>Combate</b> — a ordem e de quem é a vez, igual para todos. O mestre avança o turno.</li>
              <li><b>Caderno</b> — notas e sessões. «Só mestre» fica em segredo; «Pública» aparece no feed só pelo título.</li>
              <li><b>Biblioteca</b> — catálogo (a regra, em inglês), NPCs da mesa e, para o mestre, a Minha biblioteca.</li>
            </ul>
          </section>
        </div>
        <div className="ajuda-coluna">
          <section className="ms-cartao ajuda-sec">
            <h2 className="ap-h3">Glossário de mesa</h2>
            <dl className="ap-gloss">
              {GLOSSARIO.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
            </dl>
          </section>
          <section className="ms-cartao ajuda-sec" id="conta">
            <h2 className="ap-h3">Conta</h2>
            <p className="ap-p"><b>{auth.user?.name || 'Sua conta'}</b>{auth.user?.email ? ' · ' + auth.user.email : ''}</p>
            <div className="ajuda-acoes">
              <Link className="ms-btn ms-btn--secundario ms-btn--48" to="/conta"><Icon n="ficha" s={18} />Sua conta</Link>
              <Link className="ms-btn ms-btn--secundario ms-btn--48" to="/trocar-senha"><Icon n="chave" s={18} />Trocar senha</Link>
              <button type="button" className="ms-btn ms-btn--secundario ms-btn--48" onClick={sair} disabled={saindo}><Icon n="sair" s={18} />{saindo ? 'Saindo…' : 'Sair da conta'}</button>
            </div>
            {erroSair ? <p className="ap-nota" role="alert">{erroSair}</p> : null}
            <p className="ap-note">Sua conta, a senha e a exclusão da conta ficam em «Sua conta». Sair também está em Minhas campanhas (cartão da conta, ao abrir o avatar).</p>
          </section>
          <section className="ms-cartao ajuda-sec">
            <h2 className="ap-h3">Licença e créditos</h2>
            <p className="ap-p">SRD 5.2.1 © Wizards of the Coast LLC · CC BY 4.0. Mestral não é afiliado à Wizards of the Coast.</p>
            <Link className="ms-btn ms-btn--secundario" to="/licenca">Abrir Licença e créditos</Link>
            <p className="ap-note">A Ajuda funciona offline; a página pública de licença precisa de conexão.</p>
          </section>
        </div>
      </div>
    </CampaignShell>
  )
}