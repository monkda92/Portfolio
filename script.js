// Menú (tablet y móvil)
const menu = document.querySelector('.menu');
const nav = document.querySelector('.nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  setMenu(open);
  menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
});
nav.addEventListener('click', e => {
  if (e.target.closest('a')) {
    setMenu(false);
    menu.setAttribute('aria-label', 'Abrir menú');
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.setAttribute('aria-label', 'Abrir menú');
    menu.focus();
  }
});

// Carrusel de premios (flechas, teclado y arrastre)
const pages = [...document.querySelectorAll('.page')];
const prev = document.querySelector('.prev');
const next = document.querySelector('.next');
const track = document.querySelector('.pages');
let current = 0;
function place(offset = 0) {
  pages.forEach(p => { p.style.transform = `translateX(calc(${-current * 100}% + ${offset}px))`; });
}
function show(n) {
  current = Math.max(0, Math.min(n, pages.length - 1));
  pages.forEach((p, i) => { p.inert = i !== current; });
  prev.disabled = current === 0;
  next.disabled = current === pages.length - 1;
  track.scrollLeft = 0;
  place();
}
prev.addEventListener('click', () => show(current - 1));
next.addEventListener('click', () => show(current + 1));
document.querySelector('.carousel').addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
});

let startX = null;
let dx = 0;
let dragged = false;
track.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  startX = e.clientX;
  dx = 0;
  dragged = false;
});
track.addEventListener('pointermove', e => {
  if (startX === null) return;
  dx = e.clientX - startX;
  if (!dragged && Math.abs(dx) > 8) {
    dragged = true;
    track.setPointerCapture(e.pointerId);
    track.classList.add('dragging');
  }
  if (!dragged) return;
  const atEdge = (current === 0 && dx > 0) || (current === pages.length - 1 && dx < 0);
  place(atEdge ? dx / 4 : dx);
});
function release() {
  if (startX === null) return;
  startX = null;
  track.classList.remove('dragging');
  if (dragged && Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  else place();
}
track.addEventListener('pointerup', release);
track.addEventListener('pointercancel', release);
// que arrastrar no abra el reportaje
track.addEventListener('click', e => { if (dragged) { e.preventDefault(); dragged = false; } }, true);
track.addEventListener('dragstart', e => e.preventDefault());
show(0);

// Mostrar inicialmente ocho fotografías por galería y permitir desplegar el resto.
document.querySelectorAll('#modal-audio .photo-gallery').forEach(gallery => {
  const photos = [...gallery.querySelectorAll('.photo-thumb')];
  if (photos.length <= 8) return;

  const moreButton = document.createElement('button');
  moreButton.type = 'button';
  moreButton.className = 'gallery-more mono';
  moreButton.textContent = 'Ver más';
  moreButton.setAttribute('aria-expanded', 'false');

  photos.slice(8).forEach(photo => { photo.hidden = true; });
  // El botón ocupa la celda vacía que correspondería a la novena fotografía.
  gallery.appendChild(moreButton);

  moreButton.addEventListener('click', () => {
    const expanded = moreButton.getAttribute('aria-expanded') === 'true';
    photos.slice(8).forEach(photo => { photo.hidden = expanded; });
    moreButton.setAttribute('aria-expanded', String(!expanded));
    moreButton.textContent = expanded ? 'Ver más' : 'Ver menos';

    if (expanded) {
      gallery.appendChild(moreButton);
    } else {
      gallery.insertAdjacentElement('afterend', moreButton);
    }
  });
});

// Abrir los especiales desde la cabecera de Audiovisuales.
document.querySelector('.audio-specials').addEventListener('click', () => {
  const audioDialog = document.getElementById('modal-audio');
  const webDialog = document.getElementById('modal-web');
  closeDialogSmooth(audioDialog);
  window.setTimeout(() => openDialogSmooth(webDialog), 260);
});

// Experiencia laboral
const logos = document.querySelector('.logos');
const jobButtons = [...logos.querySelectorAll('button')];
jobButtons.forEach(button => button.addEventListener('click', () => {
  const open = button.getAttribute('aria-expanded') !== 'true';
  jobButtons.forEach(b => {
    const active = open && b === button;
    b.setAttribute('aria-expanded', active);
    document.getElementById(b.getAttribute('aria-controls')).hidden = !active;
  });
  logos.classList.toggle('has-active', open);
}));

// Apertura y cierre fluido de diálogos (<dialog>)
function openDialogSmooth(dialog) {
  if (!dialog.open) dialog.showModal();
  requestAnimationFrame(() => dialog.classList.add('is-visible'));
}

function closeDialogSmooth(dialog) {
  if (!dialog.open) return;
  dialog.classList.remove('is-visible');
  window.setTimeout(() => {
    if (dialog.open) dialog.close();
  }, 240);
}

// Ventana de proyectos
document.querySelectorAll('[data-open]').forEach(trigger => {
  const dialog = document.getElementById(trigger.dataset.open);
  trigger.addEventListener('click', () => openDialogSmooth(dialog));
  dialog.querySelector('.close').addEventListener('click', () => closeDialogSmooth(dialog));
  dialog.addEventListener('click', e => { if (e.target === dialog) closeDialogSmooth(dialog); });
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    closeDialogSmooth(dialog);
  });
});

// Índices para entrada escalonada en las miniaturas de cada galería
document.querySelectorAll('.photo-gallery').forEach(gallery => {
  gallery.querySelectorAll('.photo-thumb').forEach((thumb, i) => {
    thumb.style.setProperty('--i', i);
  });
});

// Fallback accesible para imágenes externas que no estén disponibles desde el navegador.
document.querySelectorAll('.photo-thumb img[src^="https://"]').forEach(image => {
  image.addEventListener('error', () => {
    const button = image.closest('.photo-thumb');
    button.classList.add('is-unavailable');
    button.disabled = true;
    button.setAttribute('aria-disabled', 'true');
  }, { once: true });
});

// Galerías de Audiovisuales: el visor navega dentro del proyecto abierto (sin pie de foto).
const photoViewer = document.getElementById('photo-viewer');
const viewerImage = document.getElementById('viewer-image');
const viewerCount = document.getElementById('viewer-count');
const viewerPrev = document.querySelector('.viewer-prev');
const viewerNext = document.querySelector('.viewer-next');
const viewerClose = photoViewer.querySelector('.viewer-close');
let activeGallery = [];
let activePhoto = 0;

function showPhoto(index) {
  if (!activeGallery.length) return;
  activePhoto = (index + activeGallery.length) % activeGallery.length;
  const button = activeGallery[activePhoto];
  const thumb = button.querySelector('img');
  const nextSrc = button.dataset.full;

  viewerCount.textContent = `${String(activePhoto + 1).padStart(2, '0')} / ${String(activeGallery.length).padStart(2, '0')}`;
  viewerImage.classList.remove('is-ready');

  const reveal = () => {
    viewerImage.alt = thumb.alt;
    requestAnimationFrame(() => viewerImage.classList.add('is-ready'));
    // Adelanta la foto siguiente y la anterior para que las flechas respondan al instante.
    [1, -1].forEach(step => {
      const near = activeGallery[(activePhoto + step + activeGallery.length) % activeGallery.length];
      new Image().src = near.dataset.full;
    });
  };

  if (viewerImage.getAttribute('src') === nextSrc && viewerImage.complete) {
    reveal();
  } else {
    viewerImage.onload = reveal;
    viewerImage.src = nextSrc;
    if (viewerImage.complete) reveal();
  }
}

document.querySelectorAll('.photo-thumb').forEach(button => {
  button.addEventListener('click', () => {
    const gallery = button.closest('.photo-gallery');
    activeGallery = [...gallery.querySelectorAll('.photo-thumb')];
    openDialogSmooth(photoViewer);
    showPhoto(activeGallery.indexOf(button));
  });
});
viewerPrev.addEventListener('click', () => showPhoto(activePhoto - 1));
viewerNext.addEventListener('click', () => showPhoto(activePhoto + 1));
viewerClose.addEventListener('click', () => closeDialogSmooth(photoViewer));
photoViewer.addEventListener('click', e => {
  if (e.target === photoViewer) closeDialogSmooth(photoViewer);
});
photoViewer.addEventListener('cancel', e => {
  e.preventDefault();
  closeDialogSmooth(photoViewer);
});
document.addEventListener('keydown', e => {
  if (!photoViewer.open) return;
  if (e.key === 'ArrowLeft') showPhoto(activePhoto - 1);
  if (e.key === 'ArrowRight') showPhoto(activePhoto + 1);
});

// Visor de infografías: navegación limitada al proyecto seleccionado.
const infoViewer = document.getElementById('info-viewer');
const ivFigure = infoViewer.querySelector('.iv-figure');
const ivPrev = infoViewer.querySelector('.iv-prev');
const ivNext = infoViewer.querySelector('.iv-next');
let activeInfoGallery = [];
let activeInfoIndex = 0;

function renderInfoThumb(thumb) {
  const { full, titulo, meta, proyecto, texto, link, embed, ratio, video: videoSrc } = thumb.dataset;
  const img = document.getElementById('iv-img');
  const frame = document.getElementById('iv-embed');
  const video = document.getElementById('iv-video');
  const isVideo = Boolean(videoSrc);
  const ratioParts = ratio ? ratio.split('/').map(Number) : [];
  const hasEmbedRatio = Boolean(embed && ratioParts.length === 2 && ratioParts.every(value => Number.isFinite(value) && value > 0));
  infoViewer.classList.toggle('is-embed', Boolean(embed));
  infoViewer.classList.toggle('is-ratio-embed', hasEmbedRatio);
  infoViewer.classList.toggle('is-video', isVideo);
  video.pause();
  video.muted = true;
  video.defaultMuted = true;
  video.autoplay = true;
  video.removeAttribute('src');
  video.load();
  img.hidden = Boolean(embed) || isVideo;
  frame.hidden = !embed;
  video.hidden = !isVideo;
  ivFigure.classList.remove('is-wide', 'is-zoomed');
  if (embed) {
    img.removeAttribute('src');
    frame.style.aspectRatio = hasEmbedRatio ? `${ratioParts[0]} / ${ratioParts[1]}` : '';
    frame.title = titulo;
    frame.src = embed;
  } else if (isVideo) {
    frame.removeAttribute('src');
    img.removeAttribute('src');
    video.src = videoSrc;
    video.load();
    const startVideo = () => {
      if (!infoViewer.open || video.hidden || video.currentSrc === '') return;
      const playRequest = video.play();
      if (playRequest && typeof playRequest.catch === 'function') {
        playRequest.catch(() => {
          // El usuario puede iniciar la reproducción desde los controles nativos.
        });
      }
    };
    // El visor ya debe estar visible antes de cargar y reproducir el video.
    requestAnimationFrame(startVideo);
    video.addEventListener('canplay', startVideo, { once: true });
  } else {
    frame.removeAttribute('src');
    video.removeAttribute('src');
    video.load();
    img.onload = () => ivFigure.classList.toggle('is-wide', img.naturalWidth > img.naturalHeight);
    img.src = full;
    img.alt = thumb.querySelector('img').alt;
  }
  document.getElementById('iv-titulo').textContent = titulo;
  document.getElementById('iv-meta').textContent = meta;
  document.getElementById('iv-proyecto').textContent = proyecto;
  document.getElementById('iv-texto').textContent = texto;
  document.getElementById('iv-link').href = link;
  const credito = document.getElementById('iv-credito');
  credito.textContent = thumb.dataset.credito || '';
  credito.hidden = !thumb.dataset.credito;
  ivPrev.hidden = activeInfoGallery.length < 2;
  ivNext.hidden = activeInfoGallery.length < 2;
}

function showInfoThumb(index) {
  if (!activeInfoGallery.length) return;
  activeInfoIndex = (index + activeInfoGallery.length) % activeInfoGallery.length;
  renderInfoThumb(activeInfoGallery[activeInfoIndex]);
}

document.querySelectorAll('.info-thumb').forEach(thumb => {
  thumb.addEventListener('click', () => {
    const gallery = thumb.closest('.info-project-gallery');
    activeInfoGallery = [...gallery.querySelectorAll('.info-thumb')];
    openDialogSmooth(infoViewer);
    showInfoThumb(activeInfoGallery.indexOf(thumb));
  });
});

ivPrev.addEventListener('click', e => {
  e.preventDefault();
  e.stopPropagation();
  showInfoThumb(activeInfoIndex - 1);
});
ivNext.addEventListener('click', e => {
  e.preventDefault();
  e.stopPropagation();
  showInfoThumb(activeInfoIndex + 1);
});

document.getElementById('iv-img').addEventListener('click', () => {
  ivFigure.classList.toggle('is-zoomed');
  // Al acercar, arrancar centrado en horizontal y desde arriba.
  ivFigure.scrollTo((ivFigure.scrollWidth - ivFigure.clientWidth) / 2, 0);
});
infoViewer.querySelector('.iv-close').addEventListener('click', () => {
  document.getElementById('iv-video').pause();
  closeDialogSmooth(infoViewer);
});
infoViewer.addEventListener('cancel', e => {
  e.preventDefault();
  document.getElementById('iv-video').pause();
  closeDialogSmooth(infoViewer);
});
document.addEventListener('keydown', e => {
  if (!infoViewer.open || activeInfoGallery.length < 2) return;
  if (e.key === 'ArrowLeft') {
    e.preventDefault();
    showInfoThumb(activeInfoIndex - 1);
  }
  if (e.key === 'ArrowRight') {
    e.preventDefault();
    showInfoThumb(activeInfoIndex + 1);
  }
});


// Privacidad: consentimiento analítico y carga de GTM solo después de aceptar.
const CONSENT_STORAGE_KEY = 'portfolio_analytics_consent';
const GTM_CONTAINER_ID = 'GTM-PF5GSGM7';
const consentBanner = document.getElementById('cookie-consent');
const acceptConsentButton = document.querySelector('[data-consent-accept]');
const rejectConsentButton = document.querySelector('[data-consent-reject]');
const cookieSettingsButton = document.querySelector('[data-cookie-settings]');
let gtmLoaded = false;

function hasAnalyticsConsent() {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY) === 'accepted';
  } catch (error) {
    return false;
  }
}

function updateConsent(analyticsGranted) {
  window.gtag('consent', 'update', {
    analytics_storage: analyticsGranted ? 'granted' : 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted'
  });
  window.dataLayer.push({
    event: 'privacy_consent_update',
    analytics_storage: analyticsGranted ? 'granted' : 'denied'
  });
}

function loadGoogleTagManager() {
  if (gtmLoaded) return;
  gtmLoaded = true;
  window.dataLayer.push({
    'gtm.start': new Date().getTime(),
    event: 'gtm.js'
  });
  const gtmScript = document.createElement('script');
  gtmScript.async = true;
  gtmScript.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_CONTAINER_ID;
  document.head.appendChild(gtmScript);
}

function saveConsent(analyticsGranted) {
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, analyticsGranted ? 'accepted' : 'rejected');
  } catch (error) {
    // Si el navegador bloquea localStorage, la elección se aplica durante esta visita.
  }
  updateConsent(analyticsGranted);
  if (analyticsGranted) loadGoogleTagManager();
  consentBanner.hidden = true;
}

if (hasAnalyticsConsent()) {
  updateConsent(true);
  loadGoogleTagManager();
} else {
  consentBanner.hidden = false;
}

acceptConsentButton.addEventListener('click', () => saveConsent(true));
rejectConsentButton.addEventListener('click', () => saveConsent(false));

cookieSettingsButton.addEventListener('click', () => {
  consentBanner.hidden = false;
  acceptConsentButton.focus();
});

// Eventos del portafolio: solo se envían después de aceptar analíticas.
function trackPortfolioEvent(eventName, parameters = {}) {
  if (!hasAnalyticsConsent()) return;
  window.dataLayer.push({ event: eventName, ...parameters });
}

document.addEventListener('click', event => {
  const target = event.target.closest('a, button, .card');
  if (!target) return;

  const categoryCard = target.closest('.card');
  if (categoryCard) {
    const category = [...categoryCard.classList].find(name => name.startsWith('c-')) || 'sin_categoria';
    trackPortfolioEvent('category_click', { category });
  }

  if (target.matches('[data-open]')) {
    trackPortfolioEvent('project_open', { project_group: target.dataset.open });
  }

  if (target.matches('.info-thumb')) {
    trackPortfolioEvent('project_open', {
      project_name: target.dataset.proyecto || target.dataset.titulo || 'proyecto'
    });
    trackPortfolioEvent('gallery_open', { gallery_type: 'infografia' });
  } else if (target.matches('.photo-thumb')) {
    trackPortfolioEvent('gallery_open', { gallery_type: 'fotografia' });
  }

  if (target.matches('a[href^="mailto:"]')) {
    trackPortfolioEvent('contact_click', { contact_method: 'email' });
  }

  if (target.matches('a[href*="linkedin.com"]')) {
    trackPortfolioEvent('linkedin_click', { link_url: target.href });
  }
});
