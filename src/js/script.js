// Portfólio — controla a tela de loading.
// O site começa escondido (body.is-loading) e só é revelado quando a
// janela termina de carregar; o loader some com uma transição de saída.

// Espera todos os recursos da pagina terminarem de carregar antes de revelar o site.
window.addEventListener('load', loadEnd);

// Finaliza a tela de loading e libera a navegacao.
function loadEnd() {
  const body = document.body;
  const loading = document.getElementById('loading');

  if (!body || !loading) {
    return;
  }

  body.classList.remove('is-loading');
  body.classList.add('is-loaded');

  // Remove o overlay do fluxo apos a animacao de saida terminar.
  // Fallback: se o 'transitionend' não disparar (ex.: animações desativadas),
  // o loader some mesmo assim após 1s, para a tela nunca ficar presa.
  const hideLoading = () => loading.setAttribute('hidden', '');
  loading.addEventListener('transitionend', hideLoading, { once: true });
  setTimeout(hideLoading, 1000);
}
