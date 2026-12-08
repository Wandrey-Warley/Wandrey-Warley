// Portfólio — foto de perfil arrastável.
//
// A antiga tela de loading (#loading, body.is-loading/is-loaded) foi removida:
// a animação de entrada do site agora é CSS pura (ver "Animação de entrada"
// em src/css/styles.css), então o conteúdo aparece mesmo com o JS desativado.
//
// O que este arquivo faz: deixar a foto de perfil ser arrastada com o mouse
// ou com o toque. O arraste move SÓ o wrapper da foto (.perfil-wrap), com um
// translate nas variáveis CSS --drag-x/--drag-y — a foto nunca sai do fluxo
// da página, então os outros textos não se movem. A animação de entrada
// continua na imagem (.perfil), dentro do wrapper, sem conflito de transform.

document.addEventListener('DOMContentLoaded', () => {
  // Foto de perfil (o wrapper que se move ao arrastar).
  const wrap = document.getElementById('perfil-wrap');
  if (!wrap) {
    return;
  }

  // Distância mínima (em px) para um clique virar arraste: um clique simples
  // sem mover o mouse não desloca a foto.
  const DRAG_THRESHOLD = 4;
  // Quanto da foto precisa continuar visível na tela (em px), para ela
  // nunca sumir totalmente para fora da viewport.
  const MIN_VISIBLE = 60;

  // Deslocamento atual da foto (persiste depois de soltar).
  let offsetX = 0;
  let offsetY = 0;

  // Estado do gesto em andamento (zerado a cada pointerdown).
  let pointerActive = false;
  let dragging = false;
  let startClientX = 0;
  let startClientY = 0;
  let startOffsetX = 0;
  let startOffsetY = 0;
  // Posição original da foto na viewport (sem o deslocamento), medida no
  // início do gesto — é a base para limitar o quanto ela pode ser movida.
  let baseLeft = 0;
  let baseTop = 0;

  // Mantém um valor dentro do intervalo [min, max].
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  // Aplica o deslocamento nas variáveis CSS lidas pelo .perfil-wrap.
  const applyOffset = () => {
    wrap.style.setProperty('--drag-x', `${offsetX}px`);
    wrap.style.setProperty('--drag-y', `${offsetY}px`);
  };

  // Começa o gesto: guarda onde o ponteiro e a foto estavam.
  wrap.addEventListener('pointerdown', (event) => {
    // Só o botão principal do mouse (o toque não tem botão).
    if (event.button !== undefined && event.button !== 0) {
      return;
    }

    const rect = wrap.getBoundingClientRect();
    baseLeft = rect.left - offsetX;
    baseTop = rect.top - offsetY;

    pointerActive = true;
    dragging = false;
    startClientX = event.clientX;
    startClientY = event.clientY;
    startOffsetX = offsetX;
    startOffsetY = offsetY;

    // O ponteiro continua sendo nosso mesmo fora da foto, até soltar.
    wrap.setPointerCapture(event.pointerId);
    event.preventDefault();
  });

  // Move a foto enquanto o ponteiro se move com o botão segurado.
  wrap.addEventListener('pointermove', (event) => {
    if (!pointerActive) {
      return;
    }

    const dx = event.clientX - startClientX;
    const dy = event.clientY - startClientY;

    // Só vira arraste depois de passar do limite mínimo: clique simples
    // não move a foto nem liga a sombra.
    if (!dragging && Math.hypot(dx, dy) <= DRAG_THRESHOLD) {
      return;
    }

    if (!dragging) {
      dragging = true;
      wrap.classList.add('dragging');
    }

    // Limita o deslocamento para a foto nunca sumir da tela: pelo menos
    // MIN_VISIBLE px dela continuam visíveis em cada lado da viewport.
    const width = wrap.offsetWidth;
    const height = wrap.offsetHeight;
    offsetX = clamp(
      startOffsetX + dx,
      -(baseLeft + width - MIN_VISIBLE),
      window.innerWidth - baseLeft - MIN_VISIBLE
    );
    offsetY = clamp(
      startOffsetY + dy,
      -(baseTop + height - MIN_VISIBLE),
      window.innerHeight - baseTop - MIN_VISIBLE
    );
    applyOffset();
  });

  // Solta a foto onde ela está: o deslocamento persiste, a sombra some
  // com uma transição suave (a classe .dragging é removida).
  const endDrag = () => {
    if (!pointerActive) {
      return;
    }
    pointerActive = false;
    if (dragging) {
      dragging = false;
      wrap.classList.remove('dragging');
    }
  };

  wrap.addEventListener('pointerup', endDrag);
  wrap.addEventListener('pointercancel', endDrag);

  // Segurança extra: nunca deixar o arrastar nativo do navegador agir.
  wrap.addEventListener('dragstart', (event) => event.preventDefault());
});

// PAINEL DE TESTE — remover depois.
// Sliders fixos no canto superior direito para testar a transparência e o
// desfoque do vidro da seção #content, ao vivo, antes de escolher os
// valores finais. Valores atuais (padrão): transparência 93% e desfoque 13px.
// Transparência t (0–100): opacidade do branco no topo = (100 − t) / 100 e
// embaixo = topo × 0,3. Ou seja, t=93 dá topo 0,07 e embaixo ~0,02, igual
// ao atual; t=100 dá vidro totalmente transparente; t=0 dá branco opaco.
document.addEventListener('DOMContentLoaded', () => {
  const content = document.getElementById('content');
  const transparency = document.getElementById('glass-transparency');
  const blur = document.getElementById('glass-blur');
  const transparencyValue = document.getElementById('glass-transparency-value');
  const blurValue = document.getElementById('glass-blur-value');
  const resetButton = document.getElementById('glass-test-reset');

  if (!content || !transparency || !blur || !transparencyValue || !blurValue) {
    return;
  }

  // Valores atuais do vidro, para o botão "Voltar ao atual".
  const DEFAULT_TRANSPARENCY = 93;
  const DEFAULT_BLUR = 13;

  // Aplica os valores dos sliders na seção #content, ao vivo.
  const applyGlass = () => {
    const transparencyPercent = Number(transparency.value);
    const topOpacity = (100 - transparencyPercent) / 100;
    const bottomOpacity = topOpacity * 0.3;
    content.style.background =
      `linear-gradient(180deg, rgba(255, 255, 255, ${topOpacity.toFixed(3)}), ` +
      `rgba(255, 255, 255, ${bottomOpacity.toFixed(3)}))`;

    const blurPx = Number(blur.value);
    content.style.webkitBackdropFilter = `blur(${blurPx}px) saturate(180%)`;
    content.style.backdropFilter = `blur(${blurPx}px) saturate(180%)`;

    transparencyValue.textContent = `${transparencyPercent}%`;
    blurValue.textContent = `${blurPx}px`;
  };

  // "input" atualiza enquanto o slider desliza, não só ao soltar.
  transparency.addEventListener('input', applyGlass);
  blur.addEventListener('input', applyGlass);

  // Volta para os valores atuais do vidro (93% e 13px).
  if (resetButton) {
    resetButton.addEventListener('click', () => {
      transparency.value = String(DEFAULT_TRANSPARENCY);
      blur.value = String(DEFAULT_BLUR);
      applyGlass();
    });
  }

  applyGlass();
});
