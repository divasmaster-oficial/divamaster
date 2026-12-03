document.addEventListener("DOMContentLoaded", () => {
  initMenuMobile();
  initHeaderScroll();
  initAnoAtual();
  initMidiasAtivas();
  initSecao15Video();
  initRevealAnimations();
  initControlesSom();
  initEdicaoRapida();
});

/**
 * Abre e fecha o menu de navegação no mobile.
 */
function initMenuMobile() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");
  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/**
 * Adiciona sombra ao cabeçalho conforme a rolagem da página.
 */
function initHeaderScroll() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 16);
  };

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/**
 * Atualiza automaticamente o ano no rodapé.
 */
function initAnoAtual() {
  const anoEl = document.getElementById("anoAtual");
  if (anoEl) {
    anoEl.textContent = String(new Date().getFullYear());
  }
}

/**
 * Detecta imagens e vídeos com origem válida para exibir mídia ou manter o placeholder.
 */
function initMidiasAtivas() {
  const heroMediaSide = document.querySelector(".hero-media-side");
  const heroVideo = document.querySelector(".hero-video");
  if (heroVideo && heroMediaSide) {
    const source = heroVideo.querySelector("source");
    const src = (source && source.getAttribute("src")) || heroVideo.getAttribute("src") || "";
    const temOrigem = src.trim().length > 0;
    heroMediaSide.classList.toggle("has-video", temOrigem);
    heroVideo.classList.toggle("has-media", temOrigem);
  }

  document.querySelectorAll("img.media-asset").forEach((img) => {
    const src = (img.getAttribute("src") || "").trim();
    if (src.length > 0) {
      img.classList.add("has-media");
      img.addEventListener("error", () => {
        img.classList.remove("has-media");
      });
    } else {
      img.classList.remove("has-media");
    }
  });

  document.querySelectorAll("video.media-asset").forEach((video) => {
    const source = video.querySelector("source");
    const src = ((source && source.getAttribute("src")) || video.getAttribute("src") || "").trim();
    if (src.length > 0) {
      video.classList.add("has-media");
      video.addEventListener("error", () => {
        video.classList.remove("has-media");
      });
    } else {
      video.classList.remove("has-media");
    }
  });
}

/**
 * Reproduz automaticamente o vídeo da Seção 15 em loop ao entrar na tela.
 */
function initSecao15Video() {
  const sections = document.querySelectorAll("#secao-15");
  const videos = document.querySelectorAll("#secao-15 video");
  if (!sections.length || !videos.length) return;

  videos.forEach((vid) => {
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
  });

  if (!("IntersectionObserver" in window)) {
    videos.forEach((vid) => vid.play().catch(() => {}));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const vid = entry.target.querySelector("video");
        if (!vid) return;

        if (entry.isIntersecting) {
          vid.muted = true;
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      });
    },
    { threshold: 0.25 }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/**
 * Revela suavemente as seções conforme entram na área visível da tela.
 */
function initRevealAnimations() {
  const sections = document.querySelectorAll(".reveal");
  if (!sections.length) return;

  if (!("IntersectionObserver" in window)) {
    sections.forEach((sec) => sec.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  sections.forEach((sec) => observer.observe(sec));
}

/**
 * Controla botões de ativar/desativar som em vídeos do banner e das seções.
 */
function initControlesSom() {
  document.querySelectorAll(".btn-sound-hero").forEach((btn) => {
    const seletorAlvo = btn.getAttribute("data-sound-target");
    const video = seletorAlvo ? document.querySelector(seletorAlvo) : null;
    const label = btn.querySelector(".sound-label");
    if (!video) return;

    video.muted = true;

    btn.addEventListener("click", () => {
      const vaiAtivar = video.muted;
      video.muted = !vaiAtivar;
      if (vaiAtivar) {
        video.volume = 0.85;
        video.play().catch(() => {});
      }
      btn.classList.toggle("is-unmuted", vaiAtivar);
      btn.setAttribute("aria-pressed", String(vaiAtivar));
      if (label) {
        label.textContent = vaiAtivar ? "Silenciar Música" : "Ativar Música";
      }
    });
  });

  document.querySelectorAll(".btn-sound-overlay").forEach((btn) => {
    const container = btn.closest(".media-frame, .video-stage, .hero-banner");
    const video = container ? container.querySelector("video") : null;
    const label = btn.querySelector(".sound-label");
    if (!video) return;

    video.muted = true;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const vaiAtivar = video.muted;
      video.muted = !vaiAtivar;
      if (vaiAtivar) {
        video.volume = 1;
        video.play().catch(() => {});
      }
      btn.classList.toggle("is-unmuted", vaiAtivar);
      btn.setAttribute("aria-pressed", String(vaiAtivar));
      if (label) {
        label.textContent = vaiAtivar ? "Mudo" : "Ouvir com Som";
      }
    });
  });
}

/**
 * Edição rápida de textos no navegador com persistência em localStorage.
 */
function initEdicaoRapida() {
  const STORAGE_KEY = "divas_master_textos_v1";
  const editables = Array.from(document.querySelectorAll('[data-editable="true"]'));
  const toggleBtn = document.getElementById("toggleEditBtn");
  const resetBtn = document.getElementById("resetEditBtn");
  if (!editables.length || !toggleBtn) return;

  editables.forEach((el, index) => {
    if (!el.dataset.editId) {
      el.dataset.editId = `editable-${index}`;
    }
    if (!el.dataset.defaultHtml) {
      el.dataset.defaultHtml = el.innerHTML;
    }
  });

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    editables.forEach((el) => {
      const id = el.dataset.editId;
      if (Object.prototype.hasOwnProperty.call(saved, id)) {
        el.innerHTML = saved[id];
      }
    });
  } catch (err) {
    // Ignora erros de leitura do localStorage em ambientes restritos
  }

  let editando = false;

  toggleBtn.addEventListener("click", () => {
    editando = !editando;
    toggleBtn.textContent = editando ? "Salvar Textos" : "Editar Textos";

    editables.forEach((el) => {
      el.contentEditable = String(editando);
      el.classList.toggle("is-editing", editando);
    });

    if (!editando) {
      const payload = {};
      editables.forEach((el) => {
        payload[el.dataset.editId] = el.innerHTML;
      });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (err) {
        // Ignora erros de escrita do localStorage
      }
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      editando = false;
      toggleBtn.textContent = "Editar Textos";
      editables.forEach((el) => {
        el.contentEditable = "false";
        el.classList.remove("is-editing");
        el.innerHTML = el.dataset.defaultHtml;
      });
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (err) {
        // Ignora erros de remoção do localStorage
      }
    });
  }
}