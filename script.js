/**
 * Cantillana — Café, Copas & Más
 * Motor de interactividad y motion moderno: barra de progreso, scroll-spy,
 * parallax + tilt 3D en portada, indicador deslizante de pestañas, spotlights,
 * galería por carpetas y lightbox navegable.
 */
document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initScrollProgress();
  initScrollSpy();
  initHeroParallax();
  initHeroTilt();
  initCardSpotlights();
  initMobileMenu();
  initMenuTabs();
  initGalleryFilters();
  initGalleryLightbox();
  initOpeningHoursStatus();
  initScrollReveal();
  updateFooterYear();
});

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function initStickyHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const toggleScrolled = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 36);
  };

  toggleScrolled();
  window.addEventListener('scroll', toggleScrolled, { passive: true });
}

function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    bar.style.setProperty('--scroll-progress', progress.toFixed(4));
  };

  update();
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });
}

function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (!navLinks.length || !sections.length) return;

  const setActive = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
    });
  };

  const updateOnScroll = () => {
    const marker = window.scrollY + 140;
    let currentId = sections[0].id;
    sections.forEach((sec) => {
      if (sec.offsetTop <= marker) {
        currentId = sec.id;
      }
    });
    setActive(currentId);
  };

  updateOnScroll();
  window.addEventListener('scroll', updateOnScroll, { passive: true });
}

function initHeroParallax() {
  const hero = document.getElementById('inicio');
  if (!hero || prefersReducedMotion()) return;

  const desktopQuery = window.matchMedia('(min-width: 961px)');
  let ticking = false;

  const update = () => {
    ticking = false;
    if (!desktopQuery.matches) {
      hero.style.removeProperty('--parallax-main');
      hero.style.removeProperty('--parallax-accent');
      hero.style.removeProperty('--parallax-stamp');
      return;
    }

    const scrollY = Math.min(window.scrollY, hero.offsetHeight);
    hero.style.setProperty('--parallax-main', `${(scrollY * 0.045).toFixed(1)}px`);
    hero.style.setProperty('--parallax-accent', `${(scrollY * -0.065).toFixed(1)}px`);
    hero.style.setProperty('--parallax-stamp', `${(scrollY * -0.08).toFixed(1)}px`);
  };

  update();
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

function initHeroTilt() {
  const stack = document.querySelector('.hero-photo-stack');
  if (!stack || prefersReducedMotion()) return;
  if (!window.matchMedia('(pointer: fine) and (min-width: 961px)').matches) return;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = null;

  const animate = () => {
    currentX += (targetX - currentX) * 0.14;
    currentY += (targetY - currentY) * 0.14;
    stack.style.setProperty('--tilt-x', `${currentX.toFixed(2)}deg`);
    stack.style.setProperty('--tilt-y', `${currentY.toFixed(2)}deg`);

    if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
      rafId = window.requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  };

  const schedule = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(animate);
    }
  };

  stack.addEventListener('pointermove', (event) => {
    const rect = stack.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    targetX = -ny * 6;
    targetY = nx * 7;
    schedule();
  });

  stack.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
    schedule();
  });
}

function initCardSpotlights() {
  if (prefersReducedMotion()) return;
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const cards = document.querySelectorAll('.menu-card, .folder-card, .menu-board');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`);
    });
  });
}

function initMobileMenu() {
  const toggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  if (!toggle || !mobileMenu) return;

  const setOpen = (isOpen) => {
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
    mobileMenu.hidden = !isOpen;
  };

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!expanded);
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileMenu.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
}

function initMenuTabs() {
  const tabsContainer = document.querySelector('.menu-tabs');
  const indicator = document.getElementById('menuTabIndicator');
  const tabs = document.querySelectorAll('.menu-tab');
  const panels = document.querySelectorAll('.menu-panel');
  if (!tabsContainer || !tabs.length || !panels.length) return;

  const moveIndicator = (activeTab) => {
    if (!indicator || !activeTab) return;
    tabsContainer.classList.add('has-indicator');
    indicator.style.width = `${activeTab.offsetWidth}px`;
    indicator.style.height = `${activeTab.offsetHeight}px`;
    indicator.style.transform = `translate3d(${activeTab.offsetLeft}px, ${activeTab.offsetTop}px, 0)`;
  };

  const initialActive = document.querySelector('.menu-tab.is-active') || tabs[0];
  moveIndicator(initialActive);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      moveIndicator(document.querySelector('.menu-tab.is-active') || tabs[0]);
    });
  }

  window.addEventListener('resize', () => {
    moveIndicator(document.querySelector('.menu-tab.is-active') || tabs[0]);
  }, { passive: true });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetCategory = tab.dataset.category;

      tabs.forEach((item) => {
        const isSelected = item === tab;
        item.classList.toggle('is-active', isSelected);
        item.setAttribute('aria-selected', String(isSelected));
      });

      moveIndicator(tab);

      panels.forEach((panel) => {
        const match = panel.dataset.panel === targetCategory;
        panel.classList.toggle('is-active', match);
        panel.hidden = !match;
        if (match) {
          panel.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
        }
      });
    });
  });
}

function initGalleryFilters() {
  const foldersGrid = document.getElementById('galleryFolders');
  const albumView = document.getElementById('galleryAlbumView');
  const albumTitle = document.getElementById('galleryAlbumTitle');
  const albumCount = document.getElementById('galleryAlbumCount');
  const backBtn = document.getElementById('galleryBackBtn');
  const folderCards = document.querySelectorAll('[data-open-folder]');
  const items = document.querySelectorAll('.gallery-item[data-gallery-cat]');

  if (!foldersGrid || !albumView || !folderCards.length || !items.length) return;

  const replayClass = (el, cls) => {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  };

  const openFolder = (folderId, titleText) => {
    let visibleCount = 0;
    items.forEach((item) => {
      const match = item.dataset.galleryCat === folderId;
      item.hidden = !match;
      if (match) {
        item.classList.add('reveal', 'is-visible');
        item.style.setProperty('--reveal-delay', `${Math.min(visibleCount, 8) * 45}ms`);
        visibleCount += 1;
      }
    });

    if (albumTitle) albumTitle.textContent = titleText || '';
    if (albumCount) albumCount.textContent = visibleCount === 1 ? '1 foto' : `${visibleCount} fotos`;

    foldersGrid.hidden = true;
    albumView.hidden = false;
    replayClass(albumView, 'is-entering');
    if (backBtn) backBtn.focus();
  };

  const showFolders = () => {
    albumView.hidden = true;
    foldersGrid.hidden = false;
    replayClass(foldersGrid, 'is-entering');
  };

  folderCards.forEach((card) => {
    card.addEventListener('click', () => {
      openFolder(card.dataset.openFolder, card.dataset.folderTitle);
    });
  });

  if (backBtn) {
    backBtn.addEventListener('click', showFolders);
  }
}

function initGalleryLightbox() {
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const triggers = document.querySelectorAll('[data-lightbox-src]');

  if (!lightbox || !lightboxImg || !lightboxCaption || !closeBtn || !triggers.length) return;

  let lastFocused = null;
  let activeList = [];
  let activeIndex = 0;

  const renderSlide = () => {
    const item = activeList[activeIndex];
    if (!item) return;

    const img = item.querySelector('img');
    lightboxImg.src = item.dataset.lightboxSrc || '';
    lightboxImg.alt = img ? img.alt : '';
    lightboxCaption.textContent = item.dataset.lightboxCaption || '';

    const hasNav = activeList.length > 1;
    if (prevBtn) prevBtn.hidden = !hasNav;
    if (nextBtn) nextBtn.hidden = !hasNav;
    if (lightboxCounter) {
      lightboxCounter.hidden = !hasNav;
      lightboxCounter.textContent = hasNav ? `${activeIndex + 1} / ${activeList.length}` : '';
    }
  };

  const stepSlide = (delta) => {
    if (activeList.length <= 1) return;
    activeIndex = (activeIndex + delta + activeList.length) % activeList.length;
    renderSlide();
  };

  const openFromTrigger = (trigger) => {
    lastFocused = document.activeElement;

    if (trigger.classList.contains('gallery-item')) {
      const cat = trigger.dataset.galleryCat;
      activeList = Array.from(
        document.querySelectorAll(`.gallery-item[data-gallery-cat="${cat}"]`)
      );
      activeIndex = Math.max(0, activeList.indexOf(trigger));
    } else {
      activeList = [trigger];
      activeIndex = 0;
    }

    renderSlide();
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    lightboxImg.src = '';
    activeList = [];
    document.body.style.overflow = '';
    if (lastFocused instanceof HTMLElement) {
      lastFocused.focus();
    }
  };

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openFromTrigger(trigger));
  });

  if (prevBtn) prevBtn.addEventListener('click', () => stepSlide(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => stepSlide(1));
  closeBtn.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') stepSlide(-1);
    if (event.key === 'ArrowRight') stepSlide(1);
  });
}

function initOpeningHoursStatus() {
  const statusBadge = document.getElementById('openStatus');
  const hoursList = document.getElementById('hoursList');
  if (!statusBadge || !hoursList) return;

  // Horario de invierno (0 = Domingo ... 6 = Sábado) en minutos desde medianoche
  const schedule = {
    0: [[1020, 1440]],                // Domingo: 17:00 - 00:00
    1: [[480, 720]],                  // Lunes: 8:00 - 12:00
    2: [[480, 720]],                  // Martes: 8:00 - 12:00
    3: [[480, 720]],                  // Miércoles: 8:00 - 12:00
    4: [[480, 720]],                  // Jueves: 8:00 - 12:00
    5: [[480, 720], [1020, 1590]],    // Viernes: 8:00 - 12:00, 17:00 - 2:30
    6: [[480, 720], [1020, 1590]]     // Sábado: 8:00 - 12:00, 17:00 - 2:30
  };

  const nowParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Madrid',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).formatToParts(new Date());

  const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const partMap = Object.fromEntries(nowParts.map((p) => [p.type, p.value]));
  const today = weekdayMap[partMap.weekday] ?? new Date().getDay();
  const minutesNow = Number(partMap.hour) * 60 + Number(partMap.minute);

  hoursList.querySelectorAll('li').forEach((item) => {
    item.classList.toggle('is-today', Number(item.dataset.day) === today);
  });

  const yesterday = (today + 6) % 7;
  const openToday = (schedule[today] || []).some(([start, end]) => minutesNow >= start && minutesNow < end);
  const openFromYesterday = (schedule[yesterday] || []).some(([start, end]) => end > 1440 && minutesNow < end - 1440);
  const isOpen = openToday || openFromYesterday;

  statusBadge.classList.toggle('is-open', isOpen);
  statusBadge.classList.toggle('is-closed', !isOpen);
  const statusText = statusBadge.querySelector('.status-text');
  if (statusText) {
    statusText.textContent = isOpen ? 'Abierto ahora' : 'Cerrado ahora';
  }
}

function initScrollReveal() {
  const staggerContainers = document.querySelectorAll(
    '.story-strip-grid, .gallery-folders, .menu-grid, .decor-grid, .location-grid'
  );
  staggerContainers.forEach((container) => {
    Array.from(container.children).forEach((child, idx) => {
      child.classList.add('reveal');
      child.style.setProperty('--reveal-delay', `${Math.min(idx, 5) * 75}ms`);
    });
  });

  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const revealAllAboveOrNearViewport = () => {
    const triggerBottom = window.innerHeight + 120;
    elements.forEach((el) => {
      if (!el.classList.contains('is-visible') && el.getBoundingClientRect().top <= triggerBottom) {
        el.classList.add('is-visible');
      }
    });
  };

  if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '0px 0px 120px 0px' }
  );

  elements.forEach((el) => observer.observe(el));
  revealAllAboveOrNearViewport();
  window.addEventListener('scroll', revealAllAboveOrNearViewport, { passive: true });
}

function updateFooterYear() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}
