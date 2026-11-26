/**
 * STITCHED – Memory Gallery System
 * Scrapbook collage view, search, multi-faceted filtering (mood, tag, date),
 * sorting, and double-page vintage journal detail inspection modal.
 */

const GalleryManager = {
  searchQuery: '',
  selectedMoodFilter: 'all',
  selectedTagFilter: 'all',
  selectedDateFilter: 'all',
  selectedSort: 'newest',
  activeDetailMemoryId: null,

  init() {
    this.bindEvents();
    this.render();
  },

  bindEvents() {
    // Search input
    const searchInput = document.getElementById('gallerySearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.render();
      });
    }

    // Mood filter pills
    const moodFilterContainer = document.getElementById('galleryMoodFilters');
    if (moodFilterContainer) {
      moodFilterContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-chip-btn');
        if (!btn) return;
        const mood = btn.getAttribute('data-mood');
        this.selectedMoodFilter = mood;

        moodFilterContainer.querySelectorAll('.filter-chip-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        if (window.SoundManager) SoundManager.playStamp();
        this.render();
      });
    }

    // Date range filter
    const dateFilterSelect = document.getElementById('galleryDateFilter');
    if (dateFilterSelect) {
      dateFilterSelect.addEventListener('change', (e) => {
        this.selectedDateFilter = e.target.value;
        this.render();
      });
    }

    // Sort select
    const sortSelect = document.getElementById('gallerySortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.selectedSort = e.target.value;
        this.render();
      });
    }

    // Memory detail modal close
    const closeDetailBtn = document.getElementById('closeMemoryDetailModalBtn');
    if (closeDetailBtn) {
      closeDetailBtn.addEventListener('click', () => this.closeDetailModal());
    }

    const detailModal = document.getElementById('memoryDetailModal');
    if (detailModal) {
      detailModal.addEventListener('click', (e) => {
        if (e.target === detailModal) this.closeDetailModal();
      });
    }

    // Detail modal Edit button
    const editBtn = document.getElementById('detailEditMemoryBtn');
    if (editBtn) {
      editBtn.addEventListener('click', () => {
        if (this.activeDetailMemoryId) {
          const id = this.activeDetailMemoryId;
          this.closeDetailModal();
          if (window.MemoriesManager) MemoriesManager.openEditModal(id);
        }
      });
    }

    // Detail modal Delete button
    const deleteBtn = document.getElementById('detailDeleteMemoryBtn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', () => {
        if (this.activeDetailMemoryId) {
          const id = this.activeDetailMemoryId;
          if (window.MemoriesManager) MemoriesManager.confirmDelete(id);
        }
      });
    }

    // Print / Save memory card button
    const printBtn = document.getElementById('detailPrintMemoryBtn');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        window.print();
      });
    }
  },

  render() {
    const grid = document.getElementById('galleryScrapGrid');
    if (!grid) return;

    let memories = StorageManager.getMemories();

    // 1. Text Search Filter
    if (this.searchQuery) {
      memories = memories.filter(m => {
        const titleMatch = m.title && m.title.toLowerCase().includes(this.searchQuery);
        const descMatch = m.description && m.description.toLowerCase().includes(this.searchQuery);
        const locMatch = m.location && m.location.toLowerCase().includes(this.searchQuery);
        const tagsMatch = m.tags && m.tags.some(t => t.toLowerCase().includes(this.searchQuery));
        return titleMatch || descMatch || locMatch || tagsMatch;
      });
    }

    // 2. Mood Filter
    if (this.selectedMoodFilter !== 'all') {
      memories = memories.filter(m => m.mood && m.mood.id === this.selectedMoodFilter);
    }

    // 3. Date Range Filter
    const now = new Date();
    if (this.selectedDateFilter === 'this-month') {
      const currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      memories = memories.filter(m => m.date && m.date.startsWith(currentYearMonth));
    } else if (this.selectedDateFilter === 'this-year') {
      const currentYear = `${now.getFullYear()}`;
      memories = memories.filter(m => m.date && m.date.startsWith(currentYear));
    } else if (this.selectedDateFilter === 'past-years') {
      const currentYear = `${now.getFullYear()}`;
      memories = memories.filter(m => m.date && !m.date.startsWith(currentYear));
    }

    // 4. Tag Filter
    if (this.selectedTagFilter !== 'all') {
      memories = memories.filter(m => m.tags && m.tags.includes(this.selectedTagFilter));
    }

    // 5. Sorting
    memories.sort((a, b) => {
      if (this.selectedSort === 'newest') {
        return new Date(b.date || 0) - new Date(a.date || 0);
      } else if (this.selectedSort === 'oldest') {
        return new Date(a.date || 0) - new Date(b.date || 0);
      } else if (this.selectedSort === 'title') {
        return (a.title || '').localeCompare(b.title || '');
      }
      return 0;
    });

    // Render tag filter chips in the toolbar
    this.renderPopularTagFilters();

    // Render Grid Cards or Empty State
    if (memories.length === 0) {
      grid.innerHTML = `
        <div class="empty-scrap-state" style="grid-column: 1 / -1;">
          <div class="empty-state-art">🍂</div>
          <h3 class="empty-state-title">No scrapbook memories found</h3>
          <p class="empty-state-desc">
            ${this.searchQuery || this.selectedMoodFilter !== 'all' ? 
              'Try clearing your search or filters to see more of your journal.' : 
              'Your scrapbook is a blank canvas. Start collecting your everyday memories today!'}
          </p>
          <button class="btn-primary" onclick="MemoriesManager.openAddModal()">
            <span>✨ Pin a New Memory</span>
          </button>
        </div>
      `;
      return;
    }

    const washiStyles = ['tape-green', 'tape-gold', 'tape-lavender'];

    grid.innerHTML = memories.map((mem, index) => {
      const washiClass = washiStyles[index % washiStyles.length];
      const decorationsHTML = (window.MemoriesManager && MemoriesManager.renderDecorations) 
        ? MemoriesManager.renderDecorations(mem.stickers) 
        : `<div class="washi-tape tape-top-center ${washiClass}"></div>`;

      return `
        <article class="memory-scrap-card" onclick="GalleryManager.openMemoryDetail('${mem.id}')" tabindex="0" role="button" aria-label="Open memory: ${mem.title}">
          ${decorationsHTML}
          ${mem.image ? `
            <div class="card-photo-wrapper">
              <img src="${mem.image}" alt="${mem.title}" loading="lazy">
            </div>
          ` : `
            <div class="card-photo-wrapper">
              <div class="card-photo-placeholder">
                <span>📖</span>
                <span>${mem.mood?.label || 'A little memory'}</span>
              </div>
            </div>
          `}
          <div class="card-header-meta">
            <span class="card-date-badge">📅 ${mem.date}</span>
            <span class="card-mood-indicator" title="${mem.mood?.label || ''}">${mem.mood?.emoji || '🌸'}</span>
          </div>
          <h3 class="card-title">${mem.title}</h3>
          ${mem.location ? `<div class="card-location-chip">📍 ${mem.location}</div>` : ''}
          <p class="card-excerpt">${mem.description || ''}</p>
          ${mem.tags && mem.tags.length ? `
            <div class="card-footer-tags">
              ${mem.tags.map(t => `<span class="tag-pill">#${t}</span>`).join('')}
            </div>
          ` : ''}
        </article>
      `;
    }).join('');
  },

  renderPopularTagFilters() {
    const container = document.getElementById('galleryTagFilters');
    if (!container) return;

    const memories = StorageManager.getMemories();
    const tagCount = {};
    memories.forEach(m => {
      (m.tags || []).forEach(t => {
        tagCount[t] = (tagCount[t] || 0) + 1;
      });
    });

    const popularTags = Object.keys(tagCount).sort((a, b) => tagCount[b] - tagCount[a]).slice(0, 8);

    if (popularTags.length === 0) {
      container.innerHTML = '';
      return;
    }

    container.innerHTML = `
      <span style="font-size:0.8rem; font-weight:600; color:var(--text-muted); margin-right:4px;">Tags:</span>
      <button class="filter-chip-btn ${this.selectedTagFilter === 'all' ? 'active' : ''}" onclick="GalleryManager.setTagFilter('all')">
        All
      </button>
      ${popularTags.map(tag => `
        <button class="filter-chip-btn ${this.selectedTagFilter === tag ? 'active' : ''}" onclick="GalleryManager.setTagFilter('${tag}')">
          #${tag} (${tagCount[tag]})
        </button>
      `).join('')}
    `;
  },

  setTagFilter(tag) {
    this.selectedTagFilter = tag;
    if (window.SoundManager) SoundManager.playStamp();
    this.render();
  },

  openMemoryDetail(memoryId) {
    const memory = StorageManager.getMemoryById(memoryId);
    if (!memory) return;

    this.activeDetailMemoryId = memory.id;

    // Populate modal
    const modal = document.getElementById('memoryDetailModal');
    const photoContainer = document.getElementById('detailPhotoContainer');
    const titleEl = document.getElementById('detailMemoryTitle');
    const dateEl = document.getElementById('detailMemoryDate');
    const moodEl = document.getElementById('detailMemoryMood');
    const locEl = document.getElementById('detailMemoryLocation');
    const storyEl = document.getElementById('detailMemoryStory');
    const tagsContainer = document.getElementById('detailMemoryTags');

    if (!modal) return;

    titleEl.textContent = memory.title;
    dateEl.textContent = memory.date;
    moodEl.innerHTML = `${memory.mood?.emoji || '🌸'} <span style="font-size:0.85rem; font-weight:500;">${memory.mood?.label || ''}</span>`;
    
    if (memory.location) {
      locEl.style.display = 'inline-flex';
      locEl.innerHTML = `📍 ${memory.location}`;
    } else {
      locEl.style.display = 'none';
    }

    storyEl.textContent = memory.description || 'No written journal text for this memory.';

    // Tags
    if (memory.tags && memory.tags.length) {
      tagsContainer.innerHTML = memory.tags.map(t => `<span class="tag-pill">#${t}</span>`).join('');
      tagsContainer.style.display = 'flex';
    } else {
      tagsContainer.style.display = 'none';
    }

    // Photo side (Polaroid frame with decorations and tilt)
    const detailDecorations = (window.MemoriesManager && MemoriesManager.renderDecorations)
      ? MemoriesManager.renderDecorations(memory.stickers)
      : '<div class="paperclip"></div><div class="washi-tape tape-top-right tape-gold"></div>';

    if (memory.image) {
      photoContainer.innerHTML = `
        <div class="polaroid-frame" style="transform: rotate(-2deg); max-width: 300px; margin: 0 auto; position: relative;">
          ${detailDecorations}
          <div class="polaroid-image-box" style="height: 250px;">
            <img src="${memory.image}" alt="${memory.title}">
          </div>
          <div class="polaroid-caption">${memory.title}</div>
        </div>
      `;
    } else {
      photoContainer.innerHTML = `
        <div class="polaroid-frame" style="transform: rotate(1deg); max-width: 280px; margin: 0 auto; position: relative;">
          ${detailDecorations}
          <div class="polaroid-image-box" style="height: 220px;">
            <div class="card-photo-placeholder">
              <span style="font-size: 2.5rem;">💌</span>
              <span>Memory Keepsake</span>
            </div>
          </div>
          <div class="polaroid-caption">A quiet moment</div>
        </div>
      `;
    }

    modal.classList.add('active');
    if (window.SoundManager) SoundManager.playPaperRustle();
  },

  closeDetailModal() {
    const modal = document.getElementById('memoryDetailModal');
    if (modal) modal.classList.remove('active');
    this.activeDetailMemoryId = null;
  }
};

window.GalleryManager = GalleryManager;
