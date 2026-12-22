// Cole aqui o link de pagamento (Hotmart, Kiwify, Mercado Pago...).
// Vazio = abre o checkout de demonstração.
const CHECKOUT_URL = '';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Checkout
const dlg = $('#checkout'), form = $('#ck-form'), ok = $('#ck-ok');
$$('[data-comprar]').forEach(b => b.addEventListener('click', () => {
  if (CHECKOUT_URL) return location.assign(CHECKOUT_URL);
  form.reset(); form.hidden = false; ok.hidden = true;
  dlg.showModal();
}));
$('.fechar').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
form.addEventListener('submit', e => { e.preventDefault(); form.hidden = true; ok.hidden = false; });

// Diagnóstico das dores
const dores = $$('.dores button');
dores.forEach(b => b.addEventListener('click', () => {
  b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
  const n = dores.filter(d => d.getAttribute('aria-pressed') === 'true').length;
  $('#barra').style.width = (n / dores.length * 100) + '%';
  $('#veredito').textContent =
    n === 0 ? 'Marque pelo menos uma para ver o diagnóstico.' :
    n <= 2 ? `${n} de ${dores.length}: o sinal amarelo acendeu. Melhor planejar a virada antes de apertar.` :
    n <= 4 ? `${n} de ${dores.length}: a estrutura está pesando mais que o resultado. Vale conhecer o modelo estúdio.` :
             `${n} de ${dores.length}: você não precisa de mais cadeira. Precisa de outro modelo.`;
}));

// Calculadora
const reais = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const val = id => Math.max(0, Number($('#' + id).value) || 0);
function calcular() {
  const at = val('eq_at'), t = val('eq_t'), n = val('eq_n'), c = Math.min(val('eq_c'), 100) / 100;
  const eqFat = (n + 1) * at * t;
  const eqSobra = at * t + n * at * t * (1 - c) - val('eq_f');
  const soFat = val('so_at') * val('so_t');
  const soSobra = soFat - val('so_f');
  const pct = (s, f) => f ? Math.round(s / f * 100) : 0;
  const bloco = (s, f) => `<small>Sobra por mês</small><b>${reais(s)}</b><small>${reais(f)} faturados · ficam R$ ${pct(s, f)} de cada R$ 100</small>`;
  $('#eq_out').innerHTML = bloco(eqSobra, eqFat);
  $('#so_out').innerHTML = bloco(soSobra, soFat);
  const d = soSobra - eqSobra;
  $('#resumo').textContent =
    d > 0 ? `Nesta simulação, o estúdio deixa ${reais(d)} a mais por mês, faturando ${soFat < eqFat ? 'menos' : 'mais'} e sem equipe para administrar.` :
    d < 0 ? `Nesta simulação, a equipe ainda deixa ${reais(-d)} a mais. A virada passa por preço, agenda e custo.` :
            'Nesta simulação, sobra o mesmo. A diferença está na equipe que você não precisa administrar.';
}
$('#calc').addEventListener('input', calcular);
calcular();

// Barra de compra: aparece depois do topo, some na oferta
const barra = $('#barraCompra');
function barraCompra() {
  const o = $('#oferta').getBoundingClientRect();
  barra.classList.toggle('on', scrollY > 600 && !(o.top < innerHeight && o.bottom > 0));
}
addEventListener('scroll', barraCompra, { passive: true });
barraCompra();

// Entrada suave das seções e um vídeo por vez
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.sec > .wrap').forEach(el => { el.classList.add('surge'); io.observe(el); });
}
const videos = $$('video');
videos.forEach(v => v.addEventListener('play', () => videos.forEach(o => o !== v && o.pause())));
videos.forEach(v => v.addEventListener('play', () => v.classList.add('tocando')));
