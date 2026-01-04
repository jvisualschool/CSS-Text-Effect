import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/grid-view.css';
import './styles/effects-1-50.css';
import './styles/effects-51-100.css';

import { createIcons, Sun, Moon, ChevronDown, Star, ArrowUp, Dices, List, ChevronLeft, ChevronRight, Menu, Bookmark } from 'lucide';
import { initHeroAnimation, type HeroAnimationInstance } from './utils/hero-animation';

import { allTextEffects, categories, getEffectById } from './data';
import type { Category } from './data';
import { getTranslation } from './i18n/translations';
import type { Language } from './i18n/translations';
import {
  loadTheme, saveTheme, loadLanguage, saveLanguage,
  loadViewedEffects, saveViewedEffects,
  loadBookmarkedEffects, saveBookmarkedEffects,
  copyToClipboard, generateFullCode, playTwinkleSound, playSadSound
} from './utils';

// State
let currentEffect: number | null = null;
let viewedEffects: Set<number> = new Set();
let bookmarkedEffects: Set<number> = new Set();
let activeCategory: Category | 'all' = 'all';
let theme: 'light' | 'dark' = 'dark';
let language: Language = 'ko';
let bookmarkFilterActive = false;
let heroAnimInstance: HeroAnimationInstance | null = null;
let previewScale = 1.5;

// Initialize
function init(): void {
  // Load saved state
  theme = loadTheme();
  language = loadLanguage();
  viewedEffects = new Set(loadViewedEffects());
  bookmarkedEffects = new Set(loadBookmarkedEffects());

  // Apply theme
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.lang = language;

  // Render
  renderApp();
  setupEventListeners();
  initIcons();
  initHero();
}

function initIcons(): void {
  createIcons({ icons: { Sun, Moon, ChevronDown, Star, ArrowUp, Dices, List, ChevronLeft, ChevronRight, Menu, Bookmark } });
}

function getT() {
  return getTranslation(language);
}

function renderApp(): void {
  const t = getT();
  const app = document.getElementById('app');
  if (!app) return;

  // Preserve canvas element if exists to avoid re-initialization flicker
  const oldCanvas = document.getElementById('hero-canvas');

  // Determine main content view
  const mainView = currentEffect === null ? renderGridView() : renderEffectCards();

  app.innerHTML = `
    <a href="#main-content" class="skip-link">${t.accessibility.mainContent}</a>
    
    <header class="header" role="banner">
      <div class="logo" id="logo-trigger" style="cursor: pointer;" title="About This Project">
        <img src="/CSS/css.svg" alt="" class="logo-icon">
        <span>${t.header.logo}</span>
        <span class="logo-sub">${t.header.logoSub}</span>
      </div>
      
      <div class="header-controls">
        <button class="toggle-btn ${bookmarkFilterActive ? 'active' : ''}" id="bookmarkFilterBtn" aria-label="${t.actions.bookmarked}" title="${t.actions.bookmarked}">
          <i data-lucide="star" class="${bookmarkFilterActive ? 'filled' : ''}"></i>
        </button>
        
        <button class="toggle-btn" id="randomBtn" aria-label="${t.actions.random}" title="${t.actions.random}">
          <i data-lucide="dices"></i>
        </button>
        
        <button class="toggle-btn" id="langToggle" aria-label="${t.language.toggle}" title="${t.language.current}">
          ${language === 'ko' ? 'EN' : '한'}
        </button>
        
        <button class="toggle-btn" id="themeToggle" aria-label="${t.theme.toggle}" title="${theme === 'dark' ? t.theme.light : t.theme.dark}">
          <i data-lucide="${theme === 'dark' ? 'sun' : 'moon'}"></i>
        </button>
      </div>
    </header>
    
    
    <main class="main-container" id="main-content" role="main">
        <div class="content-header">
          <canvas id="hero-canvas"></canvas>
          <div class="hero-text">
            <h1>${t.app.title}</h1>
          </div>
          ${renderCategoryFilters()}
        </div>
        
        <div class="main-view-container">
          ${mainView}
        </div>
    </main>
    
    <footer class="footer" role="contentinfo">
      <p>${t.footer.copyright}</p>
      <p>${t.footer.developer}</p>
    </footer>
  `;

  // Restore preserved canvas
  if (oldCanvas) {
    const newCanvas = document.getElementById('hero-canvas');
    if (newCanvas) {
      newCanvas.replaceWith(oldCanvas);
    }
  }
}


function renderCategoryFilters(): string {
  const t = getT();
  // Filter out 'all' to show only the 10 specific categories
  const specificCategories = categories.filter(cat => cat.id !== 'all');

  return `
    <div class="category-filters" role="group" aria-label="Category filters">
      ${specificCategories.map(cat => `
        <button class="category-btn ${activeCategory === cat.id ? 'active' : ''}" 
                data-category="${cat.id}"
                aria-pressed="${activeCategory === cat.id}">
          ${t.filters[cat.id as keyof typeof t.filters]}
        </button>
      `).join('')}
    </div>
  `;
}



function renderEffectCards(): string {
  return allTextEffects.map(effect => renderEffectCard(effect.id)).join('');
}

function renderEffectCard(id: number): string {
  const effect = getEffectById(id);
  if (!effect) return '';

  const t = getT();
  const isActive = currentEffect === id;
  const isBookmarked = bookmarkedEffects.has(id);
  const name = language === 'ko' ? effect.nameKo : effect.nameEn;
  const desc = language === 'ko' ? effect.descriptionKo : effect.descriptionEn;
  const difficultyLabels = [t.card.easy, t.card.medium, t.card.hard];

  return `
    <article class="effect-card ${isActive ? 'active' : ''}" id="card-${id}" aria-label="${name}">
      <div class="card-grid">
        <!-- Left Column: Info & Preview -->
        <div class="card-left-col">
          <header class="card-header-minimal">
            <span class="card-number">${id}</span>
            <h2 class="card-title">${name}</h2>
            <p class="card-description-inline">${desc}</p>
          </header>
          <div class="preview-section" aria-label="${t.accessibility.effectPreview}">
            <div class="preview-content" style="transform: scale(${previewScale})">
              ${effect.preview}
            </div>
          </div>
          <div class="card-left-footer">
            <div class="preview-controls-btn">
              <span class="scale-label">${language === 'ko' ? '크기' : 'Size'}</span>
              <input type="range" class="scale-slider" id="scale-slider-${id}" 
                     min="0.5" max="3" step="0.1" value="${previewScale}">
              <span class="scale-value" id="scale-value-${id}">${previewScale.toFixed(1)}x</span>
            </div>
          </div>
        </div>

        <!-- Right Column: Meta & Code -->
        <div class="card-right-col">
          <div class="card-right-header">
            <div class="meta-info">
              <div class="difficulty" aria-label="${t.card.difficulty}: ${difficultyLabels[effect.difficulty - 1]}">
                ${[1, 2, 3].map(i => `<span class="${i <= effect.difficulty ? 'filled' : ''}"></span>`).join('')}
              </div>
              <div class="features-inline" aria-label="${t.card.features}">
                ${effect.features.map(f => `<span class="feature-tag">${f}</span>`).join('')}
              </div>
            </div>
            <button class="bookmark-btn ${isBookmarked ? 'active' : ''}" 
                    data-id="${id}"
                    aria-label="${isBookmarked ? t.card.removeBookmark : t.card.bookmark}"
                    aria-pressed="${isBookmarked}">
              <i data-lucide="star" class="${isBookmarked ? 'filled' : ''}"></i>
            </button>
          </div>

          <div class="code-section" aria-label="${t.accessibility.codeBlock}">
            <div class="code-tabs" role="tablist">
              <button class="code-tab active" data-tab="html-${id}" role="tab" aria-selected="true">${t.card.codeHtml}</button>
              <button class="code-tab" data-tab="css-${id}" role="tab" aria-selected="false">${t.card.codeCss}</button>
              <button class="code-tab" data-tab="full-${id}" role="tab" aria-selected="false">${t.card.codeFull}</button>
            </div>
            
            <div class="code-block active" id="html-${id}" role="tabpanel">
              <div class="code-header">
                <span class="code-lang">HTML</span>
                <button class="copy-btn" data-code="html-code-${id}">${t.card.copy}</button>
              </div>
              <div class="code-content">
                <pre id="html-code-${id}">${escapeHtmlForDisplay(effect.html)}</pre>
              </div>
            </div>
            
            <div class="code-block" id="css-${id}" role="tabpanel">
              <div class="code-header">
                <span class="code-lang">CSS</span>
                <button class="copy-btn" data-code="css-code-${id}">${t.card.copy}</button>
              </div>
              <div class="code-content">
                <pre id="css-code-${id}">${effect.css}</pre>
              </div>
            </div>
            
            <div class="code-block" id="full-${id}" role="tabpanel">
              <div class="code-header">
                <span class="code-lang">HTML (Full)</span>
                <button class="copy-btn" data-code="full-code-${id}">${t.card.copy}</button>
              </div>
              <div class="code-content">
                <pre id="full-code-${id}">${escapeHtmlForDisplay(generateFullCode(name, effect.html, effect.css))}</pre>
              </div>
            </div>
          </div>
          
          <div class="card-right-footer">
            <button class="nav-btn prev-btn" data-id="${id}" ${id <= 1 ? 'disabled' : ''}>
              <i data-lucide="chevron-left"></i>
              <span>${language === 'ko' ? '이전' : 'Prev'}</span>
            </button>
            <button class="nav-btn next-btn" data-id="${id}" ${id >= 100 ? 'disabled' : ''}>
              <span>${language === 'ko' ? '다음' : 'Next'}</span>
              <i data-lucide="chevron-right"></i>
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function escapeHtmlForDisplay(html: string): string {
  return html
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}



function setupEventListeners(): void {
  document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

  // Logo click for Splash Modal
  document.getElementById('logo-trigger')?.addEventListener('click', showSplashModal);

  // Language toggle
  document.getElementById('langToggle')?.addEventListener('click', toggleLanguage);


  // Category filters
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-category') as Category | 'all';
      filterByCategory(cat);
    });
  });

  document.querySelectorAll('.grid-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = parseInt(card.getAttribute('data-id') || '0');
      if (id) showEffect(id);
    });
    card.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') {
        e.preventDefault();
        const id = parseInt(card.getAttribute('data-id') || '0');
        if (id) showEffect(id);
      }
    });
  });

  // Bookmark buttons
  document.querySelectorAll('.bookmark-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = parseInt(btn.getAttribute('data-id') || '0');
      if (id) toggleBookmark(id);
    });
  });

  // Code tabs
  document.querySelectorAll('.code-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const tabId = tab.getAttribute('data-tab');
      if (tabId) switchCodeTab(tabId);
    });
  });

  // Copy buttons
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const codeId = btn.getAttribute('data-code');
      if (codeId) {
        const codeEl = document.getElementById(codeId);
        if (codeEl) {
          const success = await copyToClipboard(codeEl.textContent || '');
          if (success) {
            const t = getT();
            const originalText = btn.textContent;
            btn.textContent = t.card.copied;
            setTimeout(() => { btn.textContent = originalText; }, 2000);
          }
        }
      }
    });
  });

  // Navigation buttons
  document.querySelectorAll('.prev-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id') || '0');
      navigateToPrev(id);
    });
  });
  document.querySelectorAll('.next-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = parseInt(btn.getAttribute('data-id') || '0');
      navigateToNext(id);
    });
  });

  // Quick actions
  document.getElementById('randomBtn')?.addEventListener('click', () => {
    showEffect(Math.floor(Math.random() * 100) + 1);
  });

  document.getElementById('bookmarkFilterBtn')?.addEventListener('click', filterByBookmarks);

  // Scale sliders
  document.querySelectorAll('.scale-slider').forEach(slider => {
    slider.addEventListener('input', (e) => {
      const value = parseFloat((e.target as HTMLInputElement).value);
      previewScale = value;
      const effectId = slider.id.split('-').pop();
      const previewContent = document.querySelector(`#card-${effectId} .preview-content`) as HTMLElement;
      const scaleValue = document.getElementById(`scale-value-${effectId}`);
      if (previewContent) {
        previewContent.style.transform = `scale(${value})`;
      }
      if (scaleValue) {
        scaleValue.textContent = `${value.toFixed(1)}x`;
      }
    });
  });

  // Resize listener for hero animation
  window.addEventListener('resize', () => {
    if (heroAnimInstance) {
      const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement;
      if (canvas) {
        // Update canvas size to match container
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        heroAnimInstance.resize(canvas.width, canvas.height);
      }
    }
  });

  window.addEventListener('mousemove', (e) => {
    if (heroAnimInstance) {
      heroAnimInstance.mousemove(e.clientX, e.clientY);
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (currentEffect !== null) {
      if (e.key === 'ArrowLeft') {
        navigateToPrev(currentEffect);
      } else if (e.key === 'ArrowRight') {
        navigateToNext(currentEffect);
      }
    } else if (e.key === 'Escape') {
      showAll();
    }
  });
}

function toggleTheme(): void {
  theme = theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', theme);

  // Update meta theme-color
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', theme === 'dark' ? '#1a1a1a' : '#f5f5f7');
  }

  // Update hero theme
  if (heroAnimInstance) {
    heroAnimInstance.setTheme(theme === 'dark');
  }

  saveTheme(theme);
  renderApp();
  setupEventListeners();
  initIcons();
}

function toggleLanguage(): void {
  language = language === 'ko' ? 'en' : 'ko';
  document.documentElement.lang = language;
  document.title = getT().app.title + ' - ' + getT().app.subtitle;
  saveLanguage(language);
  renderApp();
  setupEventListeners();
  initIcons();
}


function filterByCategory(category: Category | 'all'): void {
  activeCategory = category;
  bookmarkFilterActive = false;
  currentEffect = null; // 상세 페이지에서 나가서 메인 그리드로 돌아가기

  document.getElementById('bookmarkFilterBtn')?.classList.remove('active');
  renderApp();
  setupEventListeners();
  initIcons();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function filterByBookmarks(): void {
  const btn = document.getElementById('bookmarkFilterBtn');
  if (btn) {
    btn.classList.add('animating');
    setTimeout(() => btn.classList.remove('animating'), 600);
  }

  // 상세 페이지에서 나가서 메인 그리드로 돌아가도록 설정
  currentEffect = null;

  // Toggle mode
  if (bookmarkFilterActive) {
    // Turn OFF
    bookmarkFilterActive = false;
    playSadSound(); // 필터 해제 시 사운드
  } else {
    // Turn ON
    if (bookmarkedEffects.size === 0) {
      alert(language === 'ko' ? '북마크된 효과가 없습니다.' : 'No bookmarked effects.');
      return;
    }
    bookmarkFilterActive = true;
    activeCategory = 'all'; // 북마크 보기 시 카테고리 무시하고 전체 대상으로 설정
    playTwinkleSound(); // 필터 활성 시 사운드
  }

  renderApp(); // Re-render
  setupEventListeners();
  initIcons();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigateToPrev(currentId: number): void {
  if (bookmarkFilterActive) {
    const sortedBookmarks = [...bookmarkedEffects].sort((a, b) => a - b);
    const currentIndex = sortedBookmarks.indexOf(currentId);
    if (currentIndex > 0) {
      showEffect(sortedBookmarks[currentIndex - 1]);
    }
  } else {
    if (currentId > 1) showEffect(currentId - 1);
  }
}

function navigateToNext(currentId: number): void {
  if (bookmarkFilterActive) {
    const sortedBookmarks = [...bookmarkedEffects].sort((a, b) => a - b);
    const currentIndex = sortedBookmarks.indexOf(currentId);
    if (currentIndex < sortedBookmarks.length - 1) {
      showEffect(sortedBookmarks[currentIndex + 1]);
    }
  } else {
    if (currentId < 100) showEffect(currentId + 1);
  }
}

function showEffect(id: number): void {
  currentEffect = id;
  viewedEffects.add(id);
  saveViewedEffects([...viewedEffects]);

  renderApp();
  setupEventListeners();
  initIcons();

  document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showAll(): void {
  currentEffect = null;
  bookmarkFilterActive = false;
  document.getElementById('bookmarkFilterBtn')?.classList.remove('active');
  renderApp();
  setupEventListeners();
  initIcons();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initHero(): void {
  const canvas = document.getElementById('hero-canvas') as HTMLCanvasElement;
  if (!canvas) return;

  // Only init if not already initialized or element changed
  if (!heroAnimInstance) {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    heroAnimInstance = initHeroAnimation(canvas, theme === 'dark');
  } else {
    // If canvas element is new (was replaced by innerHTML), we need to rebind or replace logic
    // In renderApp we try to preserve canvas. If preserved, heroAnimInstance is still valid.
    // If not preserved, we need to cleanup and re-init.
    // However, renderApp logic will handle preservation.
  }
}

function toggleBookmark(id: number): void {
  const btn = document.querySelector(`.bookmark-btn[data-id="${id}"]`) as HTMLElement;
  if (btn) {
    btn.classList.add('animating');
    setTimeout(() => btn.classList.remove('animating'), 600);
  }

  if (bookmarkedEffects.has(id)) {
    bookmarkedEffects.delete(id);
    playSadSound(); // 북마크 취소 시 슬픈 소리
  } else {
    bookmarkedEffects.add(id);
    playTwinkleSound(); // "뽀로롱" 사운드 플레이
  }
  saveBookmarkedEffects([...bookmarkedEffects]);

  // Re-render button state
  if (currentEffect) {
    if (btn) {
      const isBookmarked = bookmarkedEffects.has(id);
      btn.classList.toggle('active', isBookmarked);
      btn.setAttribute('aria-pressed', String(isBookmarked));
    }
  } else {
    renderApp();
    setupEventListeners();
    initIcons();
  }
}

function showSplashModal(): void {
  const t = getT();
  const modalContainer = document.getElementById('modal-container');
  if (!modalContainer) return;

  const techStack = [
    { name: 'HTML5', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML' },
    { name: 'CSS3', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS' },
    { name: 'TypeScript', url: 'https://www.typescriptlang.org/' },
    { name: 'Vite', url: 'https://vitejs.dev/' },
    { name: 'Lucide Icons', url: 'https://lucide.dev/' },
    { name: 'Web Audio API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API' }
  ];

  modalContainer.innerHTML = `
    <div class="modal-overlay" id="splash-modal-overlay">
      <div class="modal-content">
        <button class="modal-close-btn" id="modal-close-btn" aria-label="Close">
          <i data-lucide="x"></i>
        </button>
        <div class="modal-image-container">
          <img src="/CSS/splash.jpg" alt="Splash Image" onerror="this.src='https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=1200'">
        </div>
        <div class="modal-info">
          <h2 class="modal-title">${t.app.title}</h2>
          
          <div class="modal-section">
            <h3 class="modal-section-title">${language === 'ko' ? '기술 스택' : 'Tech Stack'}</h3>
            <div class="tech-links">
              ${techStack.map(tech => `<a href="${tech.url}" target="_blank" class="tech-link">${tech.name}</a>`).join('')}
            </div>
          </div>

          <div class="modal-section" style="margin-top: 32px;">
            <h3 class="modal-section-title">${language === 'ko' ? '개발자' : 'Developer'}</h3>
            <a href="mailto:jvisualschool@gmail.com" class="developer-link">Jinho Jung</a>
          </div>
        </div>
        <div class="modal-footer">
          <p>© 2026 CSS Text Effect 100. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;

  initIcons(); // For the 'x' icon

  const overlay = document.getElementById('splash-modal-overlay');
  const closeBtn = document.getElementById('modal-close-btn');

  // Trigger animation
  setTimeout(() => overlay?.classList.add('active'), 10);

  const closeModal = () => {
    overlay?.classList.remove('active');
    setTimeout(() => {
      modalContainer.innerHTML = '';
    }, 300);
  };

  closeBtn?.addEventListener('click', closeModal);
  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });
}

function switchCodeTab(tabId: string): void {
  const parts = tabId.split('-');
  const effectId = parts.slice(1).join('-');

  const card = document.getElementById(`card-${effectId}`);
  if (!card) return;

  card.querySelectorAll('.code-tab').forEach(tab => {
    tab.classList.toggle('active', tab.getAttribute('data-tab') === tabId);
    tab.setAttribute('aria-selected', String(tab.getAttribute('data-tab') === tabId));
  });

  card.querySelectorAll('.code-block').forEach(block => {
    block.classList.toggle('active', block.id === tabId);
  });
}

function renderGridView(): string {

  let effects = allTextEffects;

  if (activeCategory !== 'all') {
    effects = effects.filter(e => e.category === activeCategory);
  }

  if (bookmarkFilterActive) {
    effects = effects.filter(e => bookmarkedEffects.has(e.id));
  }

  if (effects.length === 0) {
    return `<div class="empty-state" style="padding: 40px; text-align: center; color: var(--text-secondary);">${language === 'ko' ? '결과가 없습니다.' : 'No results found.'}</div>`;
  }

  return `
    <div class="effects-grid">
      ${effects.map(e => {
    const name = language === 'ko' ? e.nameKo : e.nameEn;
    return `
        <article class="grid-card" data-id="${e.id}" role="button" tabindex="0" aria-label="${name}">
           <div class="grid-preview">${e.preview}</div>
           <div class="grid-info">
             <h3>
                <span>${name}</span>
                <div class="grid-meta">
                  <span class="grid-number">${String(e.id).padStart(2, '0')}</span>
                  ${bookmarkedEffects.has(e.id) ? '<i data-lucide="star" class="grid-bookmark filled"></i>' : ''}
                </div>
             </h3>
           </div>
        </article>
      `;
  }).join('')}
    </div>
  `;
}

// Start app
document.addEventListener('DOMContentLoaded', init);
