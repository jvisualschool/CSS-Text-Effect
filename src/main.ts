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
  copyToClipboard, debounce, generateFullCode
} from './utils';

// State
let currentEffect: number | null = null;
let viewedEffects: Set<number> = new Set();
let bookmarkedEffects: Set<number> = new Set();
let activeCategory: Category | 'all' = 'all';
let theme: 'light' | 'dark' = 'dark';
let language: Language = 'ko';
let sidebarOpen = false;
let bookmarkFilterActive = false;
let heroAnimInstance: HeroAnimationInstance | null = null;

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
      <div class="logo">
        <span>${t.header.logo}</span>
        <span class="logo-sub">${t.header.logoSub}</span>
      </div>
      
      <div class="header-controls">
        <button class="toggle-btn ${bookmarkFilterActive ? 'active' : ''}" id="bookmarkFilterBtn" aria-label="${t.actions.bookmarked}" title="${t.actions.bookmarked}">
          <i data-lucide="bookmark" class="${bookmarkFilterActive ? 'filled' : ''}"></i>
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
        
        <button class="menu-toggle" id="menuToggle" aria-label="Menu" aria-expanded="false">
          <i data-lucide="menu"></i>
        </button>
      </div>
    </header>
    
    <div class="sidebar-overlay" id="sidebarOverlay"></div>
    
    <nav class="sidebar" id="sidebar" role="navigation" aria-label="${t.accessibility.navigation}">
      <div class="search-box">
        <input type="search" class="search-input" id="searchInput" placeholder="${t.sidebar.search}" aria-label="${t.sidebar.search}">
      </div>
      
      ${renderSidebarSections()}
    </nav>
    
    <main class="main-container" id="main-content" role="main">
      <div class="content">
        <div class="content-header">
          <canvas id="hero-canvas"></canvas>
          <h1>${t.app.title}</h1>
          <span class="header-divider">—</span>
          <p>${t.app.description}</p>
        </div>
        
        ${renderCategoryFilters()}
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

function renderSidebarSections(): string {
  const t = getT();
  let html = '';

  categories.forEach(cat => {
    if (cat.id === 'all') return;
    const catName = t.sidebar.categories[cat.id as keyof typeof t.sidebar.categories];
    const effects = allTextEffects.filter(e => e.category === cat.id);

    html += `
      <div class="sidebar-section">
        <div class="sidebar-section-title" data-category="${cat.id}" role="button" aria-expanded="true">
          <span>${catName} (${effects.length})</span>
          <span class="arrow"><i data-lucide="chevron-down"></i></span>
        </div>
        <div class="sidebar-items" id="section-${cat.id}">
          ${effects.map(e => `
            <div class="sidebar-item ${currentEffect === e.id ? 'active' : ''}" 
                 data-id="${e.id}" 
                 role="button" 
                 tabindex="0"
                 aria-label="${language === 'ko' ? e.nameKo : e.nameEn}">
              <span class="item-number">${String(e.id).padStart(2, '0')}</span>
              <span>${language === 'ko' ? e.nameKo : e.nameEn}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  });

  return html;
}

function renderCategoryFilters(): string {
  const t = getT();
  return `
    <div class="category-filters" role="group" aria-label="Category filters">
      ${categories.map(cat => `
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
      <header class="card-header">
        <h2 class="card-title">
          <span class="card-number">${id}</span>
          <span>${name}</span>
        </h2>
        <div class="card-meta">
          <div class="difficulty" aria-label="${t.card.difficulty}: ${difficultyLabels[effect.difficulty - 1]}">
            ${[1, 2, 3].map(i => `<span class="${i <= effect.difficulty ? 'filled' : ''}"></span>`).join('')}
          </div>
          <button class="bookmark-btn ${isBookmarked ? 'active' : ''}" 
                  data-id="${id}"
                  aria-label="${isBookmarked ? t.card.removeBookmark : t.card.bookmark}"
                  aria-pressed="${isBookmarked}">
            <i data-lucide="${isBookmarked ? 'star' : 'star'}" class="${isBookmarked ? 'filled' : ''}"></i>
          </button>
        </div>
      </header>
      
      <div class="preview-section" aria-label="${t.accessibility.effectPreview}">
        ${effect.preview}
      </div>
      
      <div class="description-section">
        <div class="description-header">
          <div class="description-content">
            <h3>${t.card.description}</h3>
            <p>${desc}</p>
          </div>
          <div class="nav-buttons-inline">
            <button class="nav-btn-sm prev-btn" data-id="${id}" ${id <= 1 ? 'disabled' : ''}>
              <i data-lucide="chevron-left"></i>
            </button>
            <button class="nav-btn-sm next-btn" data-id="${id}" ${id >= 100 ? 'disabled' : ''}>
              <i data-lucide="chevron-right"></i>
            </button>
          </div>
        </div>
        <div class="features" aria-label="${t.card.features}">
          ${effect.features.map(f => `<span class="feature-tag">${f}</span>`).join('')}
        </div>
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
  // Theme toggle
  document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);

  // Language toggle
  document.getElementById('langToggle')?.addEventListener('click', toggleLanguage);

  // Menu toggle
  document.getElementById('menuToggle')?.addEventListener('click', toggleSidebar);
  document.getElementById('sidebarOverlay')?.addEventListener('click', closeSidebar);

  // Search
  document.getElementById('searchInput')?.addEventListener('input', debounce(handleSearch, 300));

  // Sidebar items
  document.querySelectorAll('.sidebar-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = parseInt(item.getAttribute('data-id') || '0');
      if (id) showEffect(id);
    });
    item.addEventListener('keydown', (e) => {
      if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') {
        e.preventDefault();
        const id = parseInt(item.getAttribute('data-id') || '0');
        if (id) showEffect(id);
      }
    });
  });

  // Sidebar section collapse
  document.querySelectorAll('.sidebar-section-title').forEach(title => {
    title.addEventListener('click', () => {
      const cat = title.getAttribute('data-category');
      const section = document.getElementById(`section-${cat}`);
      if (section) {
        title.classList.toggle('collapsed');
        section.style.display = title.classList.contains('collapsed') ? 'none' : 'flex';
      }
    });
  });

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

function toggleSidebar(): void {
  sidebarOpen = !sidebarOpen;
  document.getElementById('sidebar')?.classList.toggle('open', sidebarOpen);
  document.getElementById('sidebarOverlay')?.classList.toggle('active', sidebarOpen);
  document.getElementById('menuToggle')?.setAttribute('aria-expanded', String(sidebarOpen));
}

function closeSidebar(): void {
  sidebarOpen = false;
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebarOverlay')?.classList.remove('active');
  document.getElementById('menuToggle')?.setAttribute('aria-expanded', 'false');
}

function handleSearch(e: Event): void {
  const query = (e.target as HTMLInputElement).value.toLowerCase();

  document.querySelectorAll('.sidebar-item').forEach(item => {
    const text = (item.textContent || '').toLowerCase();
    const matches = text.includes(query);
    (item as HTMLElement).style.display = matches ? 'flex' : 'none';
  });
}

function filterByCategory(category: Category | 'all'): void {
  activeCategory = category;
  bookmarkFilterActive = false;
  document.getElementById('bookmarkFilterBtn')?.classList.remove('active');
  renderApp(); // Re-render to update Grid View or Sidebar
  setupEventListeners(); // Re-attach listeners
  initIcons();
}

function filterByBookmarks(): void {
  // Toggle mode
  if (bookmarkFilterActive) {
    // Turn OFF
    bookmarkFilterActive = false;
  } else {
    // Turn ON
    if (bookmarkedEffects.size === 0) {
      alert(language === 'ko' ? '북마크된 효과가 없습니다.' : 'No bookmarked effects.');
      return;
    }
    bookmarkFilterActive = true;
  }

  renderApp(); // Re-render
  setupEventListeners();
  initIcons();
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

  closeSidebar();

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
  if (bookmarkedEffects.has(id)) {
    bookmarkedEffects.delete(id);
  } else {
    bookmarkedEffects.add(id);
  }
  saveBookmarkedEffects([...bookmarkedEffects]);

  // Re-render button state without full app re-render if possible, but for simplicity re-render app or toggle class
  // Since we might be in Grid View or Detail View
  if (currentEffect) {
    // Detail View: just toggle class
    const btn = document.querySelector(`.bookmark-btn[data-id="${id}"]`);
    if (btn) {
      const isBookmarked = bookmarkedEffects.has(id);
      btn.classList.toggle('active', isBookmarked);
      const icon = btn.querySelector('i');
      // Re-render icon SVG?? No, just class toggle
      // Lucide icons are SVGs. We need to fill it.
      // Actually renderEffectCard uses 'filled' class on <i>
      if (icon) icon.classList.toggle('filled', isBookmarked);
      btn.setAttribute('aria-pressed', String(isBookmarked));
    }
  } else {
    // Grid View: re-render app to update bookmark icon if we decide to show bookmark icon on grid card
    // Currently grid card doesn't show bookmark icon.
    renderApp();
    setupEventListeners();
    initIcons();
  }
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
                <span class="grid-number">${String(e.id).padStart(2, '0')}</span>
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
