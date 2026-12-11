// Abertura: a tela preta acende no horizonte da marca, o logo oficial AIBeck sobe em metal líquido, a linha de
// carregamento corre e a cena se abre (cresce, desfoca e some) revelando o site. ~3 s; qualquer gesto adianta.
// Devolve uma promessa que resolve quando a cena começa a sair (o hero entra junto).
import gsap from 'gsap';
import { criarHorizonte } from '../gl/horizonte.js';

export function abertura({ lenis, pronto: tudoPronto = Promise.resolve() }) {
  const html = document.documentElement;
  const el = document.querySelector('.intro');
  if (!el) return tudoPronto.then(() => {});
  if (!html.classList.contains('com-abertura')) { el.remove(); return tudoPronto.then(() => {}); }
  html.classList.add('abertura-viva');
  lenis?.stop();
  const cena = criarHorizonte(el, '/logo-aibeck.webp', () => el.classList.add('pronta'));
  const linha = el.querySelector('.intro__linha b');
  gsap.fromTo(linha, { scaleX: 0 }, { scaleX: 1, duration: 2.8, ease: 'power1.inOut' });

  let sair;
  const saiu = new Promise((r) => { sair = r; });
  let foi = false;
  function fim() {
    if (foi) return; foi = true;
    sair();
    gsap.timeline({ onComplete: () => { cena?.parar(); el.remove(); html.classList.remove('com-abertura'); lenis?.start(); } })
      .to(el.querySelector('.intro__copy'), { autoAlpha: 0, y: 20, duration: 0.35, ease: 'se-in' }, 0)
      .to(el, { scale: 1.18, filter: 'blur(14px)', autoAlpha: 0, duration: 0.95, ease: 'se-io' }, 0.1);
  }
  const minimo = new Promise((r) => setTimeout(r, 3000));
  const limite = new Promise((r) => setTimeout(r, 6500));
  Promise.race([Promise.all([minimo, tudoPronto]), limite]).then(fim);
  const pular = () => { if (!foi) Promise.race([tudoPronto, new Promise((r) => setTimeout(r, 900))]).then(fim); };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((ev) => addEventListener(ev, pular, { once: true, passive: true }));
  return saiu;
}
