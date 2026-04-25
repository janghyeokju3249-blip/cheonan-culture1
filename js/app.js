// ============================================
// Main Application
// ============================================

import { initSupabase, fetchVenues, fetchVenuesByCategory, searchVenues } from './supabase.js';
import { initI18n, changeLang, getCurrentLang, t } from './i18n.js';
import { initMap, updateMapMarkers } from './map.js';

// State
let allVenues = [];
let activeCategory = 'all';

// DOM Elements
const venuesGrid = document.getElementById('venuesGrid');
const emptyState = document.getElementById('emptyState');
const loadingGrid = document.getElementById('loadingGrid');
const errorState = document.getElementById('errorState');
const retryBtn = document.getElementById('retryBtn');
const langToggle = document.getElementById('langToggle');
const langDropdown = document.getElementById('langDropdown');
const searchBtn = document.getElementById('searchBtn');
const searchExpand = document.getElementById('searchExpand');
const searchClose = document.getElementById('searchClose');
const searchInput = document.getElementById('searchInput');
const heroSearchInput = document.getElementById('heroSearchInput');
const menuBtn = document.getElementById('menuBtn');
const tabsWrapper = document.querySelector('.tabs-wrapper');

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  // Init Lucide icons
  lucide.createIcons();

  // Init i18n
  await initI18n();

  // Init Supabase
  await initSupabase();

  // Load venues
  await loadVenues();

  // Init map
  initMap();

  // Bind events
  bindEvents();
});

// Bind all event listeners
function bindEvents() {
  // Language toggle
  langToggle?.addEventListener('click', (e) => {
    e.stopPropagation();
    langDropdown.classList.toggle('open');
  });

  // Close lang dropdown on outside click
  document.addEventListener('click', () => {
    langDropdown?.classList.remove('open');
  });

  // Language options
  document.querySelectorAll('.lang-option').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await changeLang(btn.dataset.lang);
      langDropdown?.classList.remove('open');
      // Re-render cards in new language
      renderCards(allVenues);
    });
  });

  // Category tabs
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', async () => {
      const category = tab.dataset.category;
      setActiveTab(category);
      await loadVenues(category === 'all' ? null : category);
    });
  });

  // Search expand
  searchBtn?.addEventListener('click', () => {
    searchExpand.classList.toggle('open');
    searchInput?.focus();
  });

  searchClose?.addEventListener('click', () => {
    searchExpand.classList.remove('open');
    searchInput.value = '';
  });

  // Search input (debounced)
  let searchTimer;
  searchInput?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(async () => {
      const query = searchInput.value.trim();
      if (query.length > 1) {
        await searchAndRender(query);
      } else if (query.length === 0) {
        await loadVenues(activeCategory === 'all' ? null : activeCategory);
      }
    }, 300);
  });

  // Hero search
  heroSearchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const query = heroSearchInput.value.trim();
      if (query) {
        searchInput.value = query;
        searchExpand.classList.add('open');
        searchAndRender(query);
      }
    }
  });

  // Retry button
  retryBtn?.addEventListener('click', async () => {
    await loadVenues(activeCategory === 'all' ? null : activeCategory);
  });

  // Modal close
  document.getElementById('modalOverlay')?.addEventListener('click', closeModal);
  document.getElementById('modalClose')?.addEventListener('click', closeModal);

  // Header scroll effect
  window.addEventListener('scroll', () => {
    const header = document.querySelector('.header');
    header?.classList.toggle('scrolled', window.scrollY > 10);
  });

  // Escape key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// Set active tab
function setActiveTab(category) {
  activeCategory = category;
  document.querySelectorAll('.tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.category === category);
  });
}

// Load venues from Supabase
async function loadVenues(category = null) {
  showLoading(true);

  try {
    const result = category
      ? await fetchVenuesByCategory(category)
      : await fetchVenues();

    if (result.error) {
      showError(true);
      return;
    }

    allVenues = result.data;
    showError(false);
    renderCards(allVenues);
    updateMapMarkers(allVenues);
  } catch (err) {
    console.error('Load venues failed:', err);
    showError(true);
  } finally {
    showLoading(false);
  }
}

// Search and render
async function searchAndRender(query) {
  showLoading(true);

  try {
    const result = await searchVenues(query);
    if (result.error) {
      showError(true);
      return;
    }
    allVenues = result.data;
    showError(false);
    renderCards(allVenues);
  } catch (err) {
    showError(true);
  } finally {
    showLoading(false);
  }
}

// Render venue cards
function renderCards(venues) {
  if (!venuesGrid) return;

  if (venues.length === 0) {
    venuesGrid.style.display = 'none';
    emptyState.style.display = 'block';
    return;
  }

  venuesGrid.style.display = 'grid';
  emptyState.style.display = 'none';

  const lang = getCurrentLang();
  const categoryLabels = {
    exhibition: t('category.exhibition'),
    festival: t('category.festival'),
    park: t('category.park'),
    museum: t('category.museum'),
    performance: t('category.performance'),
  };

  venuesGrid.innerHTML = venues.map((venue, index) => {
    const name = venue[`name_${lang}`] || venue.name_ko || venue.name_en || '이름없음';
    const desc = venue[`description_${lang}`] || venue.description_ko || venue.description_en || '';
    const badgeClass = `badge-${venue.category}`;

    return `
      <article class="venue-card" data-id="${venue.id}" style="animation-delay: ${index * 100}ms">
        <div class="venue-card-image">
          <img src="${venue.image_url || 'https://picsum.photos/400/267?random=' + venue.id}" 
               alt="${name}"
               onerror="this.src='https://picsum.photos/400/267?random=${venue.id}'">
          <span class="venue-card-badge ${badgeClass}">${categoryLabels[venue.category] || venue.category}</span>
        </div>
        <div class="venue-card-body">
          <h3 class="venue-card-title">${name}</h3>
          <p class="venue-card-location">
            <i data-lucide="map-pin" style="width:14px;height:14px"></i>
            ${venue.address || '위치 미상'}
          </p>
          <p class="venue-card-desc">${desc}</p>
        </div>
      </article>
    `;
  }).join('');

  // Re-init Lucide for new cards
  lucide.createIcons();

  // Bind card click events
  venuesGrid.querySelectorAll('.venue-card').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.dataset.id;
      const venue = allVenues.find((v) => v.id === id);
      if (venue) openModal(venue);
    });
  });
}

// Show/hide loading skeleton
function showLoading(show) {
  if (!loadingGrid) return;
  loadingGrid.style.display = show ? 'grid' : 'none';
  venuesGrid.style.display = show ? 'none' : (allVenues.length ? 'grid' : 'none');
}

// Show/hide error state
function showError(show) {
  if (!errorState) return;
  errorState.style.display = show ? 'block' : 'none';
  venuesGrid.style.display = show ? 'none' : (allVenues.length ? 'grid' : 'none');
}

// Open detail modal
function openModal(venue) {
  const modal = document.getElementById('detailModal');
  const modalBody = document.getElementById('modalBody');
  if (!modal || !modalBody) return;

  const lang = getCurrentLang();
  const name = venue[`name_${lang}`] || venue.name_ko || venue.name_en || '이름없음';
  const desc = venue[`description_${lang}`] || venue.description_ko || venue.description_en || '';

  modalBody.innerHTML = `
    <div class="detail-image">
      <img src="${venue.image_url || 'https://picsum.photos/800/450?random=' + venue.id}"
           alt="${name}"
           onerror="this.src='https://picsum.photos/800/450?random=${venue.id}'">
    </div>
    <div class="detail-content">
      <div class="detail-header">
        <span class="detail-category badge-${venue.category}">${t('category.' + venue.category) || venue.category}</span>
        <h2 class="detail-title">${name}</h2>
        <div class="detail-meta">
          ${venue.address ? `
            <span class="detail-meta-item">
              <i data-lucide="map-pin" style="width:16px;height:16px"></i>
              ${venue.address}
            </span>
          ` : ''}
          ${venue.phone ? `
            <span class="detail-meta-item">
              <i data-lucide="phone" style="width:16px;height:16px"></i>
              ${venue.phone}
            </span>
          ` : ''}
          ${venue.operating_hours ? `
            <span class="detail-meta-item">
              <i data-lucide="clock" style="width:16px;height:16px"></i>
              ${venue.operating_hours}
            </span>
          ` : ''}
          ${venue.admission_fee ? `
            <span class="detail-meta-item">
              <i data-lucide="ticket" style="width:16px;height:16px"></i>
              ${venue.admission_fee}
            </span>
          ` : ''}
        </div>
      </div>
      <p class="detail-description">${desc}</p>
      <div class="detail-actions">
        <a href="https://map.kakao.com/?q=${encodeURIComponent(venue.address || name)}" 
           target="_blank" rel="noopener" class="btn-primary">
          ${t('detail.directions')}
        </a>
        ${venue.website ? `
          <a href="${venue.website}" target="_blank" rel="noopener" class="btn-secondary">
            ${t('detail.website')}
          </a>
        ` : ''}
      </div>
    </div>
  `;

  lucide.createIcons();
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal() {
  const modal = document.getElementById('detailModal');
  modal?.classList.remove('open');
  document.body.style.overflow = '';
}

// Export for map.js usage
export { openModal };
