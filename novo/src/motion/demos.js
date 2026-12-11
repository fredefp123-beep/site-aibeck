// Os testes interativos da AIBeck: console AIBeck OS, IA em ação, white label, simulador, guia de soluções, modelos
// de sites, laboratório e o formulário de proposta. Tudo local, com dados fictícios; nada é enviado (só o formulário).
import gsap from 'gsap';
import { REDUZIDO } from './ease.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const brl = (n) => 'R$ ' + Math.round(n).toLocaleString('pt-BR');
const track = (nome, campos = {}) => window.aiTrack?.(nome, campos);
const surgir = (el) => !REDUZIDO && gsap.fromTo(el, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'se-out' });

function abas(botoes, attr, aoEscolher) {
  botoes.forEach((b) => b.addEventListener('click', () => {
    botoes.forEach((o) => o.setAttribute(attr, String(o === b)));
    aoEscolher(b);
  }));
}

// ---------------------------------------------------------------- console AIBeck OS
const SEG = {
  b2b: { nome: 'Operação completa', receita: 482, pipe: '1,2 mi', conv: '24,8%', neg: 148, contatos: ['Orion Tech', 'Grupo Atlas', 'Nexa Digital', 'Cobalto Lab'], item: 'proposta', msg: 'Queria uma proposta para 20 usuários.' },
  clinica: { nome: 'Clínicas', receita: 236, pipe: '410 mil', conv: '31,2%', neg: 212, contatos: ['Marina Souza', 'João Lima', 'Ana Costa', 'Paulo Reis'], item: 'consulta', msg: 'Tem horário para avaliação essa semana?' },
  varejo: { nome: 'Varejo & E-commerce', receita: 318, pipe: '640 mil', conv: '3,9%', neg: 1240, contatos: ['Pedido #4821', 'Pedido #4822', 'Carrinho #990', 'Pedido #4825'], item: 'pedido', msg: 'Meu pedido já saiu para entrega?' },
  servicos: { nome: 'Serviços', receita: 154, pipe: '380 mil', conv: '28,4%', neg: 96, contatos: ['Reforma Lima', 'Contrato Vale', 'Manutenção Sol', 'Obra Central'], item: 'orçamento', msg: 'Preciso de um orçamento para a próxima semana.' },
};
function telaConsole(mod, s) {
  const linhas = (l) => l.map(([a, b, c]) => `<li><b>${a}</b><span>${b}</span>${c ? `<em>${c}</em>` : ''}</li>`).join('');
  switch (mod) {
    case 'visao': return `<p class="rotulo">Visão 360° · sua operação em uma tela</p><div class="kpis"><span><small>Receita</small><b>R$ ${s.receita} mil</b><em>↗ 18,6%</em></span><span><small>Pipeline</small><b>R$ ${s.pipe}</b><em>↗ 12,3%</em></span><span><small>Conversão</small><b>${s.conv}</b><em>↗ 3,4 pp</em></span><span><small>Negócios</small><b>${s.neg}</b><em>↗ 22 novos</em></span></div><div class="grafico">${[38, 52, 44, 61, 58, 72, 69, 84, 78, 92].map((v) => `<i style="--v:${v}"></i>`).join('')}</div>`;
    case 'ia': return `<p class="rotulo">Atendimento IA · inbox e qualificação</p><ul class="lista">${linhas(s.contatos.map((c, i) => [c, ['IA atendendo', 'Qualificado', 'Aguardando retorno', 'Equipe humana'][i], ['agora', '2 min', '14 min', '1 h'][i]]))}</ul><div class="bolha">“${s.msg}”<small>IA: intenção identificada · ${s.item} · próxima ação criada no CRM</small></div>`;
    case 'pipeline': return `<p class="rotulo">Pipeline CRM · negócios e etapas</p><div class="etapas">${['Entrada', 'Em contato', 'Proposta', 'Fechado'].map((e, i) => `<div><small>${e}</small><i>${s.contatos[i]}</i></div>`).join('')}</div>`;
    case 'bi': return `<p class="rotulo">Dashboards · BI em tempo real</p><div class="kpis"><span><small>Meta do mês</small><b>72%</b></span><span><small>Atividades</small><b>214</b></span><span><small>Tempo de resposta</small><b>2 min</b></span></div><div class="barras">${['Seg', 'Ter', 'Qua', 'Qui', 'Sex'].map((d, i) => `<span><i style="--v:${[46, 63, 58, 81, 74][i]}"></i><small>${d}</small></span>`).join('')}</div>`;
    case 'fluxos': return `<p class="rotulo">Automações · fluxos e atividades</p><ol class="fluxo"><li><small>Gatilho</small>Novo contato · WhatsApp / site</li><li><small>IA</small>Qualificar intenção e prioridade</li><li><small>CRM</small>Registrar oportunidade no funil</li><li><small>Equipe</small>Notificar responsável</li></ol>`;
    case 'consultoria': return `<p class="rotulo">Consultoria comercial · o método por trás do sistema</p><ol class="fluxo"><li><small>Semana 1</small>Diagnóstico do funil, metas e gargalos</li><li><small>Semana 2</small>Processo, playbook e rituais do time</li><li><small>Semana 3</small>AIBeck OS configurado no seu processo</li><li><small>Contínuo</small>Treinamento, indicadores e ajustes</li></ol><div class="bolha">“Antes de vender uma ferramenta, a gente entende como sua empresa vende.”<small>Consultoria comercial AIBeck · conduzida por quem vive vendas</small></div>`;
    default: return `<p class="rotulo">Administração · configurações e canais</p><ul class="lista">${linhas([['WhatsApp', 'Canal de atendimento', 'demo'], ['Site', 'Formulário de contato', 'demo'], ['Usuários', '6 perfis com permissões', ''], ['LGPD', 'Registro de acessos', 'ativo']])}</ul>`;
  }
}
function console_() {
  const tela = $('[data-console-tela]');
  if (!tela) return;
  let seg = 'b2b', mod = 'visao';
  const pintar = () => { tela.innerHTML = telaConsole(mod, SEG[seg]); surgir(tela); };
  abas($$('.segmento'), 'aria-checked', (b) => { seg = b.dataset.seg; $('[data-console-seg]').textContent = SEG[seg].nome; $('#ai-field-segmento').value = SEG[seg].nome; track('demo_segment', { segment: seg }); pintar(); });
  const mods = $$('.console__menu [role=tab]');
  abas(mods, 'aria-selected', (b) => { mod = b.dataset.mod; pintar(); });
  pintar();

  // jornada guiada: o mesmo contato passa pelos seis passos
  const passos = $$('[data-jornada-passos] span'), txt = $('[data-jornada-txt]');
  const roteiro = [
    ['ia', 'Uma conversa começa: o contato chega pelo WhatsApp.'],
    ['ia', 'A IA entende a intenção e qualifica o contato.'],
    ['pipeline', 'O CRM registra a oportunidade, com histórico.'],
    ['pipeline', 'O negócio entra no pipeline, com responsável.'],
    ['bi', 'Os indicadores refletem o novo negócio.'],
    ['fluxos', 'A automação agenda o follow-up. Nenhum contato esquecido.'],
  ];
  let t;
  $('[data-jornada-iniciar]').addEventListener('click', () => {
    clearTimeout(t); track('demo_journey', {});
    let i = 0;
    const passo = () => {
      passos.forEach((p, k) => p.classList.toggle('ativo', k <= i));
      mod = roteiro[i][0]; mods.forEach((m) => m.setAttribute('aria-selected', String(m.dataset.mod === mod)));
      pintar(); txt.textContent = roteiro[i][1];
      if (++i < roteiro.length) t = setTimeout(passo, 2200);
    };
    passo();
  });
}

// ---------------------------------------------------------------- IA em ação
const CENAS = {
  novo: { msgs: [['c', 'Olá! Gostaria de saber mais sobre os serviços.'], ['ia', 'Claro! Me conta qual é a sua necessidade para eu te orientar.']], int: 'Conhecer serviços', passo: 'Qualificar necessidade' },
  acomp: { msgs: [['ia', 'Oi, Marina! Passando para saber se ficou alguma dúvida sobre o orçamento.'], ['c', 'Ficou sim, dá para parcelar?'], ['ia', 'Dá sim. Vou encaminhar as condições e avisar a equipe.']], int: 'Negociação', passo: 'Enviar condições' },
  humano: { msgs: [['c', 'Quero falar com uma pessoa, por favor.'], ['ia', 'Claro. Já chamei a equipe e passei o histórico da conversa para você não repetir nada.']], int: 'Atendimento humano', passo: 'Transferir com contexto' },
};
function respostaIA(t) {
  const s = t.toLowerCase();
  if (/pre[çc]o|valor|quanto|custa/.test(s)) return ['Os valores dependem do escopo. Posso fazer três perguntas rápidas e já te passo uma faixa.', 'Orçamento', 'Coletar escopo'];
  if (/hor[áa]rio|agenda|hoje|amanh/.test(s)) return ['Posso verificar a agenda. Você prefere manhã ou tarde?', 'Agendamento', 'Confirmar disponibilidade'];
  if (/site|crm|ia|automa/.test(s)) return ['Perfeito, esse é o nosso dia a dia. Qual é o maior desafio hoje: atender, vender ou organizar?', 'Interesse em solução', 'Diagnóstico'];
  return ['Entendi. Vou registrar isso no CRM e te encaminhar para o próximo passo.', 'Dúvida geral', 'Registrar no CRM'];
}
function ia() {
  const caixa = $('[data-chat]');
  if (!caixa) return;
  const add = (quem, txt) => { const p = document.createElement('p'); p.className = 'msg msg--' + quem; p.textContent = txt; caixa.append(p); surgir(p); caixa.scrollTop = caixa.scrollHeight; };
  const cena = (k) => { caixa.innerHTML = ''; CENAS[k].msgs.forEach(([q, m], i) => setTimeout(() => add(q, m), i * 500)); $('[data-ia-intencao]').textContent = CENAS[k].int; $('[data-ia-passo]').textContent = CENAS[k].passo; };
  abas($$('[data-cena-ia]'), 'aria-selected', (b) => cena(b.dataset.cenaIa));
  cena('novo');
  $('[data-chat-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = $('[data-chat-input]'), v = inp.value.trim();
    if (!v) return;
    add('c', v); inp.value = '';
    const [r, int, passo] = respostaIA(v);
    setTimeout(() => { add('ia', r); $('[data-ia-intencao]').textContent = int; $('[data-ia-passo]').textContent = passo; }, 650);
    track('demo_chat', {});
  });
}

// ---------------------------------------------------------------- white label
function whiteLabel() {
  const app = $('[data-wl-app]');
  if (!app) return;
  const nome = $('[data-wl-nome]');
  const atualizar = () => {
    const v = nome.value.trim() || 'Minha Empresa';
    $('[data-wl-titulo]').textContent = v;
    $('[data-wl-logo]').textContent = v.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  };
  nome.addEventListener('input', atualizar);
  abas($$('[data-wl-cor]'), 'aria-checked', (b) => app.style.setProperty('--marca', b.dataset.wlCor));
}

// ---------------------------------------------------------------- simulador
function simulador() {
  const ent = Object.fromEntries($$('[data-sim]').map((i) => [i.dataset.sim, i]));
  if (!ent.contatos) return;
  const out = (k) => $(`[data-sim-out="${k}"]`), res = (k) => $(`[data-sim-res="${k}"]`);
  const o = { qtd: 36, valor: 17280 };
  let usado = false;
  function calc() {
    const c = +ent.contatos.value, p = +ent.perda.value, t = +ent.ticket.value;
    out('contatos').textContent = c.toLocaleString('pt-BR'); out('perda').textContent = p + '%'; out('ticket').textContent = brl(t);
    const qtd = Math.round((c * p) / 100), valor = qtd * t;
    gsap.to(o, { qtd, valor, duration: REDUZIDO ? 0 : 0.6, ease: 'se-out', overwrite: true, onUpdate: () => { res('qtd').textContent = Math.round(o.qtd).toLocaleString('pt-BR'); res('valor').textContent = brl(o.valor); } });
    $('[data-sim-traco]').style.setProperty('--p', Math.max(0.04, p / 70).toFixed(3));
    if (!usado) { usado = true; track('simulator_used', {}); }
  }
  Object.values(ent).forEach((i) => i.addEventListener('input', calc));
}

// ---------------------------------------------------------------- guia de soluções
const RECOMENDA = {
  atendimento: ['Comece pelo atendimento com IA.', 'Um agente de IA no WhatsApp responde na hora, qualifica e registra cada contato no CRM, para nenhuma oportunidade ficar esquecida.', 'Agentes de IA', '#ia'],
  vendas: ['Comece pelo CRM: o AIBeck OS.', 'Funil, responsáveis e indicadores numa só tela. Sua equipe sabe o que fazer a seguir e você enxerga a operação.', 'CRM & BI', '#tour'],
  presenca: ['Comece por um site premium.', 'Um site que transmite confiança, mostra o valor da empresa e facilita o próximo contato, pensado para o celular.', 'Sites premium', '#modelos'],
  sistemas: ['Comece por integrações e sistemas.', 'Conectamos o que já existe e criamos o que falta: planilhas que viram sistema, integrações e automações sob medida.', 'Plataformas e sistemas', '#laboratorio'],
};
function guia() {
  const q = $$('.quiz__q');
  if (!q.length) return;
  const resp = [];
  let atual = 0;
  const ir = (n) => {
    atual = n;
    q.forEach((el, i) => { el.hidden = i !== n; });
    $('[data-quiz-passo]').textContent = n < 3 ? `Passo 0${n + 1} / 03` : 'Recomendação';
    surgir(q[n]);
  };
  q.slice(0, 3).forEach((el, i) => $$('button', el).forEach((b) => b.addEventListener('click', () => {
    resp[i] = b.dataset.r;
    if (i < 2) return ir(i + 1);
    const [tit, texto, produto, demo] = RECOMENDA[resp[1]];
    $('[data-quiz-titulo]').textContent = tit;
    $('[data-quiz-texto]').textContent = texto;
    $('[data-quiz-produto]').dataset.produto = produto;
    $('[data-quiz-demo]').setAttribute('href', demo);
    $('#ai-field-blueprint').value = `${resp[0]} · ${resp[1]} · ${resp[2]}`;
    track('guide_completed', { need: resp[1] });
    ir(3);
  })));
  $('[data-quiz-voltar]').addEventListener('click', () => ir(Math.max(0, atual - 1)));
  $('[data-quiz-reset]').addEventListener('click', () => { resp.length = 0; ir(0); });
}

// ---------------------------------------------------------------- sites reais (iframes ao vivo)
function sitesReais() {
  const desk = $('[data-tela-desk]'), cel = $('[data-tela-cel]');
  if (!desk) return;
  let atual = '';
  // no celular (ou tela de toque) os sites não entram ao vivo: um site pesado dentro da página trava a rolagem
  // e a memória do aparelho. Mostra o print da página inteira rolando sozinho e abre o site real numa aba.
  const leve = matchMedia('(max-width: 1023px), (hover: none)').matches;
  const montar = (url, print) => {
    if (url === atual) return; atual = url;
    if (leve) {
      desk.innerHTML = `<div class="if-print"><img src="${print}" alt="Prévia do site entregue pela AIBeck" loading="lazy"></div>`;
      cel.innerHTML = '';
    } else {
      const ifr = (cls) => `<iframe class="${cls}" src="${url}" title="Site entregue pela AIBeck" loading="lazy" referrerpolicy="no-referrer"></iframe>`;
      desk.innerHTML = ifr('if-desk'); cel.innerHTML = ifr('if-cel');
    }
    $('[data-site-url]').textContent = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    $('[data-site-link]').href = url;
  };
  const botoes = $$('[data-site]');
  abas(botoes, 'aria-selected', (b) => { montar(b.dataset.site, b.dataset.print); track('real_site_view', { site: b.textContent.trim() }); });
  // carrega o primeiro só quando a seção chega perto (os sites são pesados)
  const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { montar(botoes[0].dataset.site, botoes[0].dataset.print); io.disconnect(); } }, { rootMargin: '600px' });
  io.observe(desk);
  // escala: o iframe é desenhado em 1440 x 900 (computador) e 390 x 844 (celular) e reduzido para caber
  const escalar = () => {
    desk.style.setProperty('--k', desk.clientWidth / 1440);
    cel.style.setProperty('--k', cel.clientWidth / 390);
  };
  new ResizeObserver(escalar).observe(desk); escalar();
}

// ---------------------------------------------------------------- vitrine dos 4 produtos (gira sozinha)
function vitrine() {
  const raiz = $('[data-vitrine]');
  if (!raiz) return;
  const slides = $$('.vt', raiz), janelas = $$('[data-vt-janela]', raiz), abasV = $$('[data-vt-ir]', raiz);
  const TAG = ['CRM · BI', 'Agentes IA', 'Integrações · white label', 'Sites premium'];
  const FA = [['R$ 482 mil', '↗ 18,6% no período'], ['2 min', 'tempo médio de resposta'], ['4 módulos', 'conectados num só fluxo'], ['Mobile-first', 'pensado para o celular']];
  const FB = [['+28 oportunidades', 'Comercial / tempo real'], ['Lead qualificado', 'Próxima ação criada no CRM'], ['Fluxo ativo', 'WhatsApp → IA → CRM'], ['Site no ar', 'Projeto entregue pela AIBeck']];
  const TEMPO = 5200;
  let i = 0, pausado = false, visivel = false, t0 = performance.now();
  const ir = (n) => {
    i = (n + 4) % 4; t0 = performance.now();
    slides.forEach((s, k) => { s.hidden = k !== i; });
    janelas.forEach((j, k) => { j.hidden = k !== i; });
    abasV.forEach((a, k) => { a.setAttribute('aria-selected', String(k === i)); a.style.setProperty('--prog', 0); });
    $('[data-vt-n]', raiz).textContent = '0' + (i + 1); $('[data-vt-tag]', raiz).textContent = TAG[i];
    $('[data-vt-fa]', raiz).textContent = FA[i][0]; $('[data-vt-fa2]', raiz).textContent = FA[i][1];
    $('[data-vt-fb]', raiz).textContent = FB[i][0]; $('[data-vt-fb2]', raiz).textContent = FB[i][1];
    if (!REDUZIDO) {
      gsap.fromTo(slides[i], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'se-out' });
      gsap.fromTo(janelas[i], { autoAlpha: 0, rotateY: -14, z: -120 }, { autoAlpha: 1, rotateY: -9, z: 0, duration: 0.8, ease: 'se-out' });
      gsap.fromTo('.flut', { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'se-out', stagger: 0.08, delay: 0.15 });
    }
  };
  abasV.forEach((a) => a.addEventListener('click', () => ir(+a.dataset.vtIr)));
  $('[data-produto-ir]')?.addEventListener('click', () => setTimeout(() => ir(3), 600));
  const pausa = $('[data-vt-pausa]', raiz);
  pausa.addEventListener('click', () => { pausado = !pausado; pausa.textContent = pausado ? '▶' : 'II'; pausa.setAttribute('aria-label', pausado ? 'Continuar' : 'Pausar'); t0 = performance.now(); });
  document.addEventListener('vitrine:on', () => { visivel = true; t0 = performance.now(); });
  document.addEventListener('vitrine:off', () => { visivel = false; });
  gsap.ticker.add(() => {
    if (!visivel || pausado || REDUZIDO) return;
    const p = (performance.now() - t0) / TEMPO;
    abasV[i].style.setProperty('--prog', Math.min(1, p).toFixed(3));
    if (p >= 1) ir(i + 1);
  });
  ir(0);
}

// ---------------------------------------------------------------- cases em carrossel
function carrossel() {
  const raiz = $('[data-carrossel]');
  if (!raiz) return;
  const figs = $$('[data-cs]', raiz), bts = $$('[data-cs-lista] button', raiz);
  const TEMPO = 6500;
  let i = 0, t0 = performance.now(), visivel = false, pausado = false;
  const ir = (n) => {
    const velho = figs[i];
    i = (n + figs.length) % figs.length; t0 = performance.now();
    figs.forEach((f, k) => { f.hidden = k !== i && f !== velho; f.classList.toggle('ativo', k === i); });
    bts.forEach((b, k) => { b.setAttribute('aria-current', String(k === i)); b.style.setProperty('--prog', 0); });
    const b = bts[i];
    $('[data-cs-tipo]', raiz).textContent = b.dataset.tipo;
    $('[data-cs-nome]', raiz).textContent = b.textContent.trim();
    $('[data-cs-txt]', raiz).textContent = b.dataset.txt;
    $('[data-cs-n]', raiz).textContent = String(i + 1).padStart(2, '0');
    if (!REDUZIDO) {
      if (velho !== figs[i]) gsap.to(velho, { autoAlpha: 0, scale: 0.96, duration: 0.5, ease: 'se-in', onComplete: () => { if (velho !== figs[i]) velho.hidden = true; } });
      gsap.fromTo(figs[i], { autoAlpha: 0, scale: 1.04, clipPath: 'inset(0 0 0 100%)' }, { autoAlpha: 1, scale: 1, clipPath: 'inset(0 0 0 0%)', duration: 0.9, ease: 'se-io' });
      gsap.fromTo($$('.carrossel__info > *', raiz), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'se-out', stagger: 0.05 });
    } else if (velho !== figs[i]) velho.hidden = true;
  };
  bts.forEach((b, k) => b.addEventListener('click', () => ir(k)));
  raiz.addEventListener('mouseenter', () => { pausado = true; });
  raiz.addEventListener('mouseleave', () => { pausado = false; t0 = performance.now(); });
  new IntersectionObserver((e) => { visivel = e[0].isIntersecting; t0 = performance.now(); }, { threshold: 0.3 }).observe(raiz);
  gsap.ticker.add(() => {
    if (!visivel || pausado || REDUZIDO) return;
    const p = (performance.now() - t0) / TEMPO;
    bts[i].style.setProperty('--prog', Math.min(1, p).toFixed(3));
    if (p >= 1) ir(i + 1);
  });
  ir(1);;
}

// ---------------------------------------------------------------- barra de cima: menus
function navTopo() {
  const grupos = $$('.nav__grupo');
  const fechar = () => grupos.forEach((g) => { g.classList.remove('aberto'); $('.nav__gatilho', g).setAttribute('aria-expanded', 'false'); });
  grupos.forEach((g) => {
    const b = $('.nav__gatilho', g);
    b.addEventListener('click', (e) => { e.stopPropagation(); const ab = !g.classList.contains('aberto'); fechar(); if (ab) { g.classList.add('aberto'); b.setAttribute('aria-expanded', 'true'); } });
    g.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) { fechar(); g.classList.add('aberto'); b.setAttribute('aria-expanded', 'true'); } });
    g.addEventListener('mouseleave', () => { if (matchMedia('(hover: hover)').matches) fechar(); });
    $$('a', g).forEach((a) => a.addEventListener('click', fechar));
  });
  document.addEventListener('click', fechar);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
  const nav = $('.nav');
  const burger = $('.nav__burger'), painel = $('#navPainel');
  const alternar = (abrir) => {
    burger.setAttribute('aria-expanded', String(abrir));
    burger.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('painel-aberto', abrir);
    if (abrir) { painel.hidden = false; requestAnimationFrame(() => painel.classList.add('is-aberto')); document.documentElement.style.overflow = 'hidden'; }
    else { painel.classList.remove('is-aberto'); document.documentElement.style.overflow = ''; setTimeout(() => { if (!painel.classList.contains('is-aberto')) painel.hidden = true; }, 350); }
  };
  burger.addEventListener('click', (e) => { e.stopPropagation(); alternar(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', painel).forEach((a) => a.addEventListener('click', () => alternar(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !painel.hidden) alternar(false); });
  addEventListener('scroll', () => nav.classList.toggle('rolou', scrollY > 30), { passive: true });
}

// ---------------------------------------------------------------- laboratório
const LAB = [
  ['Vendas com visão total.', 'CRM, pipeline, relatórios, tarefas, metas e forecast em um só lugar. Acompanhe cada oportunidade, dê contexto ao time e decida com mais segurança.',
    '<div class="kpis"><span><small>Pipeline</small><b>R$ 824 mil</b><em>↗ 18,2%</em></span><span><small>Receita fechada</small><b>R$ 216 mil</b><em>↗ 11,4%</em></span><span><small>Conversão</small><b>24,8%</b></span><span><small>Ciclo médio</small><b>18 dias</b></span></div><ul class="lista"><li><b>Orion Tech</b><span>R$ 38.400</span></li><li><b>Grupo Atlas</b><span>R$ 22.500</span></li><li><b>Nexa Digital</b><span>R$ 16.800</span></li></ul>'],
  ['Integrações que trabalham por você.', 'Conecte WhatsApp, formulários, CRM, agendas e processos. Elimine tarefas repetitivas e crie fluxos que transformam uma mensagem em ação comercial.',
    '<ol class="fluxo" data-fluxo><li><small>Gatilho · 01</small>Novo lead · WhatsApp / site</li><li><small>IA · 02</small>Qualificar intenção e prioridade</li><li><small>CRM · 03</small>Registrar oportunidade no funil</li><li><small>Equipe · 04</small>Encaminhar e notificar responsável</li></ol><button type="button" class="link" data-fluxo-rodar>▶ Executar simulação</button>'],
  ['Atendimento que nunca perde o ritmo.', 'Agentes de IA para responder, qualificar, direcionar e acompanhar contatos com a linguagem e o contexto do seu negócio, complementando sua equipe humana.',
    '<ul class="lista"><li><b>Marina Souza</b><span>IA atendendo</span></li><li><b>João Lima</b><span>Qualificado</span></li><li><b>Ana Costa</b><span>Equipe humana</span></li></ul><div class="bolha">“Oi! Quero saber se vocês têm horário essa semana.”<small>IA: Claro! Você prefere manhã ou tarde? · intenção: agendamento</small></div>'],
  ['Sua marca. Sua plataforma.', 'Plataformas personalizáveis para operações e parceiros, respeitando licenças, escopo contratual e identidade visual de cada negócio.',
    '<div class="kpis"><span><small>Receita projetada</small><b>R$ 218 mil</b></span><span><small>Contatos ativos</small><b>1.248</b></span><span><small>Eficiência</small><b>92,4%</b></span></div><p class="lab__dica">Teste a prévia completa na seção <a class="link" href="#white-label">Seu CRM. Sua marca.</a></p>'],
  ['Uma operação. Um sistema.', 'Portais, agendas, áreas logadas e produtos digitais sob medida, conectando pessoas, processos e indicadores com uma experiência coerente.',
    '<div class="kpis"><span><small>Projetos ativos</small><b>18</b></span><span><small>Entregas concluídas</small><b>126</b></span><span><small>Dentro do prazo</small><b>94%</b></span></div><ol class="cronograma"><li>Discovery</li><li>Arquitetura</li><li>Desenvolvimento</li><li>Validação</li><li>Go-live</li></ol>'],
  ['Quatro modelos. Uma direção para cada negócio.', 'Advocacia, teatro musical, consultoria odontológica e paróquia. Cada modelo tem visual, narrativa e experiência próprios.',
    '<img src="/portfolio/prints/clinicas-desktop.webp" alt="Modelo de site premium para consultoria" loading="lazy"><p class="lab__dica"><a class="link" href="#modelos">Ver os quatro modelos</a></p>'],
];
function laboratorio() {
  const painel = $('[data-lab-painel]');
  if (!painel) return;
  const mostrar = (i) => {
    const [t, p, demo] = LAB[i];
    painel.innerHTML = `<div class="lab__texto"><p class="rotulo">0${i + 1} / 06 · ambiente demo</p><h3>${t}</h3><p>${p}</p><a class="botao botao--mini" href="#contato" data-abre-form><span class="botao__txt" data-txt="Construir algo assim">Construir algo assim</span></a></div><div class="lab__demo">${demo}</div>`;
    surgir(painel);
    $('[data-fluxo-rodar]', painel)?.addEventListener('click', () => {
      $$('[data-fluxo] li', painel).forEach((li, k) => { li.classList.remove('ativo'); setTimeout(() => li.classList.add('ativo'), 450 * (k + 1)); });
    });
  };
  abas($$('[data-lab]'), 'aria-selected', (b) => { mostrar(+b.dataset.lab); track('lab_view', { item: b.dataset.lab }); });
  mostrar(0);
}

// ---------------------------------------------------------------- formulário de proposta
function formulario({ lenis }) {
  const caixa = $('#form-proposta');
  if (!caixa) return;
  let ultimo;
  const abrir = (produto) => {
    ultimo = document.activeElement;
    if (produto) { const sel = $('#briefProduct'); [...sel.options].forEach((o) => { if (o.text === produto) sel.value = o.value; }); }
    caixa.hidden = false; lenis?.stop();
    requestAnimationFrame(() => caixa.classList.add('is-aberto'));
    setTimeout(() => $('input[name=nome]', caixa).focus(), 120);
    track('lead_form_open', { product: produto || 'geral' });
  };
  const fechar = () => { caixa.classList.remove('is-aberto'); lenis?.start(); setTimeout(() => { caixa.hidden = true; }, 400); ultimo?.focus?.({ preventScroll: true }); };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-abre-form]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    abrir(a.dataset.produto);
  }, true);
  $$('[data-fecha-form]', caixa).forEach((b) => b.addEventListener('click', fechar));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !caixa.hidden) fechar(); });
}


// ---------------------------------------------------------------- números que contam
function numeros() {
  const els = $$('[data-conta]');
  if (!els.length) return;
  let foi = false;
  const io = new IntersectionObserver((e) => {
    if (!e[0].isIntersecting || foi) return;
    foi = true; io.disconnect();
    els.forEach((el, i) => {
      const o = { v: 0 }, alvo = +el.dataset.conta;
      gsap.to(o, { v: alvo, duration: REDUZIDO ? 0 : 1.6, delay: i * 0.12, ease: 'se-out', onUpdate: () => { el.textContent = Math.round(o.v); } });
    });
    if (!REDUZIDO) gsap.fromTo('.numeros__lista li', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'se-out', stagger: 0.1 });
  }, { threshold: 0.35 });
  io.observe($('.numeros'));
}

// ---------------------------------------------------------------- cases: faixa lateral em 3D presa à rolagem
function trilho() {
  const raiz = $('[data-trilho]');
  if (!raiz) return;
  const faixa = $('[data-faixa]', raiz);
  // duplica os cartões para a faixa girar sem fim
  [...faixa.children].forEach((c) => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); faixa.append(d); });
  const cards = $$('.card', faixa);
  let x = 0, ultimo = performance.now(), visivel = false, arrasto = null;
  const VEL = REDUZIDO ? 0 : 38; // px por segundo: devagar
  new IntersectionObserver((e) => { visivel = e[0].isIntersecting; ultimo = performance.now(); }, { rootMargin: '200px' }).observe(raiz);
  // arrastar com o dedo ou o mouse também move a faixa
  faixa.addEventListener('pointerdown', (e) => { arrasto = { x0: e.clientX, base: x }; faixa.setPointerCapture(e.pointerId); });
  faixa.addEventListener('pointermove', (e) => { if (arrasto) x = arrasto.base - (e.clientX - arrasto.x0); });
  const solta = () => { arrasto = null; };
  faixa.addEventListener('pointerup', solta); faixa.addEventListener('pointercancel', solta);
  gsap.ticker.add(() => {
    const agora = performance.now(), dt = Math.min(0.05, (agora - ultimo) / 1000); ultimo = agora;
    if (!visivel) return;
    const meia = faixa.scrollWidth / 2;
    if (!arrasto) x += VEL * dt;
    if (x >= meia) x -= meia; if (x < 0) x += meia;
    faixa.style.transform = `translate3d(${(-x).toFixed(1)}px,0,0)`;
    const meio = innerWidth / 2;
    for (const c of cards) {
      const b = c.getBoundingClientRect();
      const d = Math.max(-1.4, Math.min(1.4, (b.left + b.width / 2 - meio) / innerWidth));
      c.classList.toggle('ativo', Math.abs(d) < 0.25);
      c.style.transform = REDUZIDO ? '' : `perspective(1400px) rotateY(${(-d * 24).toFixed(2)}deg) scale(${(1 - Math.min(0.14, Math.abs(d) * 0.16)).toFixed(3)})`;
    }
  });
}

// ---------------------------------------------------------------- fim: o horizonte com o logo metálico
function finale() {
  const el = $('.final');
  if (!el) return;
  let cena = null;
  new IntersectionObserver((e) => {
    if (e[0].isIntersecting && !cena) import('../gl/horizonte.js').then((m) => { cena = m.criarHorizonte(el, '/logo-aibeck.webp') || true; });
  }, { rootMargin: '400px' }).observe(el);
}

// ---------------------------------------------------------------- fundador: retrato que inclina, linha do tempo que acende
function fundador() {
  const raiz = $('.fund');
  if (!raiz) return;
  const ret = $('[data-tilt]', raiz);
  if (!REDUZIDO && matchMedia('(hover: hover)').matches) {
    ret.addEventListener('pointermove', (e) => {
      const r = ret.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(ret, { rotateY: x * 14, rotateX: -y * 12, duration: 0.6, ease: 'se-out' });
      ret.style.setProperty('--mx', (x + 0.5) * 100 + '%'); ret.style.setProperty('--my', (y + 0.5) * 100 + '%');
    });
    ret.addEventListener('pointerleave', () => gsap.to(ret, { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1, 0.4)' }));
  }
  const itens = $$('[data-linha] li', raiz);
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('aceso'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -18% 0px' });
  itens.forEach((li) => io.observe(li));
  const io2 = new IntersectionObserver((es) => { if (es[0].isIntersecting) { raiz.classList.add('visto'); io2.disconnect(); } }, { threshold: 0.2 });
  io2.observe(raiz);
}

function revelar() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$('[data-revela]').forEach((el) => io.observe(el));
}

function osFrame() {
  const f = $('.os-frame');
  if (!f) return;
  addEventListener('message', (e) => { if (e.source === f.contentWindow && e.data && e.data.aibeckOS) f.style.height = e.data.aibeckOS + 'px'; });
}

export function demos({ lenis }) {
  console_(); ia(); whiteLabel(); simulador(); guia(); sitesReais(); vitrine(); carrossel(); navTopo(); numeros(); trilho(); finale(); fundador(); revelar(); osFrame(); laboratorio(); formulario({ lenis });
}
