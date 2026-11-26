/**
 * STITCHED – Memory Management Module
 * Handles memory creation, editing, deletion, Polaroid live preview,
 * photo compression, tag chip manipulation, and sticker selection.
 */

const MemoriesManager = {
  activeMemoryId: null, // null when creating, string id when editing
  selectedMood: { id: 'peaceful', emoji: '😌', label: 'Peaceful' },
  uploadedImageDataUrl: null,
  currentTags: [],
  selectedStickers: ['flower-daisy', 'washi-green'],

  moods: [
    { id: 'happy', emoji: '😊', label: 'Happy' },
    { id: 'excited', emoji: '🥰', label: 'Excited' },
    { id: 'peaceful', emoji: '😌', label: 'Peaceful' },
    { id: 'loved', emoji: '❤️', label: 'Loved' },
    { id: 'grateful', emoji: '🌸', label: 'Grateful' },
    { id: 'sad', emoji: '😔', label: 'Sad' },
    { id: 'anxious', emoji: '😟', label: 'Anxious' },
    { id: 'tired', emoji: '😴', label: 'Tired' },
    { id: 'nostalgic', emoji: '🥹', label: 'Nostalgic' }
  ],

  stickersList: [
    { id: 'flower-daisy', icon: '🌼', name: 'Daisy' },
    { id: 'pressed-rose', icon: '🌸', name: 'Pressed Rose' },
    { id: 'washi-green', icon: '🎗️', name: 'Sage Washi' },
    { id: 'washi-gold', icon: '🎀', name: 'Gold Washi' },
    { id: 'washi-pink', icon: '🏷️', name: 'Rose Washi' },
    { id: 'stamp-postage', icon: '💌', name: 'Air Mail' },
    { id: 'paperclip', icon: '📎', name: 'Paperclip' },
    { id: 'heart-doodle', icon: '❤️', name: 'Heart Doodle' },
    { id: 'sparkle-star', icon: '✨', name: 'Sparkles' },
    { id: 'coffee-cup', icon: '☕', name: 'Warm Cup' },
    { id: 'vintage-camera', icon: '📷', name: 'Camera' }
  ],

  init() {
    this.bindEvents();
    this.renderMoodPicker();
    this.renderStickerPicker();
    this.updateModalDecorationsPreview();
    this.renderJournalStream();
  },

  bindEvents() {
    // Open memory modal buttons
    document.querySelectorAll('[data-action="open-add-memory"]').forEach(btn => {
      btn.addEventListener('click', () => this.openAddModal());
    });

    // Close modal
    const closeBtn = document.getElementById('closeMemoryModalBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.closeModal());
    }

    const cancelBtn = document.getElementById('cancelMemoryFormBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => this.closeModal());
    }

    // Modal overlay click outside to close
    const modalOverlay = document.getElementById('memoryModal');
    if (modalOverlay) {
      modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) this.closeModal();
      });
    }

    // Form submission
    const form = document.getElementById('memoryForm');
    if (form) {
      form.addEventListener('submit', (e) => this.handleFormSubmit(e));
    }

    // Photo file input & dropzone
    const photoInput = document.getElementById('memoryPhotoInput');
    const dropzone = document.getElementById('photoUploadZone');
    const removePhotoBtn = document.getElementById('removePhotoBtn');

    if (dropzone && photoInput) {
      dropzone.addEventListener('click', (e) => {
        if (e.target !== removePhotoBtn && !removePhotoBtn?.contains(e.target)) {
          photoInput.click();
        }
      });

      photoInput.addEventListener('change', async (e) => {
        if (e.target.files && e.target.files[0]) {
          await this.handlePhotoSelection(e.target.files[0]);
        }
      });

      // Drag and drop support
      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.style.borderColor = 'var(--accent-sepia)';
        dropzone.style.background = 'var(--bg-page-alt)';
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.style.borderColor = '';
        dropzone.style.background = '';
      });

      dropzone.addEventListener('drop', async (e) => {
        e.preventDefault();
        dropzone.style.borderColor = '';
        dropzone.style.background = '';
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          await this.handlePhotoSelection(e.dataTransfer.files[0]);
        }
      });
    }

    if (removePhotoBtn) {
      removePhotoBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.clearUploadedPhoto();
      });
    }

    // Tag chip input
    const tagInput = document.getElementById('memoryTagBareInput');
    if (tagInput) {
      tagInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ',') {
          e.preventDefault();
          this.addTagFromInput(tagInput.value);
          tagInput.value = '';
        }
      });
    }
  },

  renderMoodPicker() {
    const container = document.getElementById('moodPickerGrid');
    if (!container) return;

    container.innerHTML = this.moods.map(mood => `
      <div class="mood-radio-card ${mood.id === this.selectedMood.id ? 'selected' : ''}" data-mood-id="${mood.id}" tabindex="0" role="button" aria-label="${mood.label}">
        <span class="mood-emoji">${mood.emoji}</span>
        <span class="mood-name">${mood.label}</span>
      </div>
    `).join('');

    container.querySelectorAll('.mood-radio-card').forEach(card => {
      const selectAction = () => {
        const moodId = card.getAttribute('data-mood-id');
        this.selectedMood = this.moods.find(m => m.id === moodId) || this.moods[0];
        container.querySelectorAll('.mood-radio-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        if (window.SoundManager) SoundManager.playStamp();
      };

      card.addEventListener('click', selectAction);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectAction();
        }
      });
    });
  },

  getStickerDecorationHTML(stickerId) {
    switch (stickerId) {
      case 'washi-green':
        return '<div class="washi-tape tape-top-center tape-green" title="Sage Washi"></div>';
      case 'washi-gold':
        return '<div class="washi-tape tape-top-right tape-gold" title="Gold Washi"></div>';
      case 'washi-pink':
        return '<div class="washi-tape tape-top-left tape-pink" title="Rose Washi"></div>';
      case 'paperclip':
        return '<div class="paperclip" title="Paperclip"></div>';
      case 'flower-daisy':
        return '<div class="scrap-sticker sticker-daisy" title="Daisy">🌼</div>';
      case 'pressed-rose':
        return '<div class="scrap-sticker sticker-rose" title="Pressed Rose">🌸</div>';
      case 'stamp-postage':
        return '<div class="scrap-sticker sticker-postage" title="Air Mail Stamp"><span class="mini-postmark">AIR MAIL</span>💌</div>';
      case 'heart-doodle':
        return '<div class="scrap-sticker sticker-heart" title="Heart Doodle">❤️</div>';
      case 'sparkle-star':
        return '<div class="scrap-sticker sticker-sparkle" title="Sparkles">✨</div>';
      case 'coffee-cup':
        return '<div class="scrap-sticker sticker-coffee" title="Warm Cup">☕</div>';
      case 'vintage-camera':
        return '<div class="scrap-sticker sticker-camera" title="Camera">📷</div>';
      default:
        return '';
    }
  },

  renderDecorations(stickers) {
    if (!stickers || !Array.isArray(stickers) || stickers.length === 0) {
      return '<div class="scrap-decorations-layer"><div class="washi-tape tape-top-center tape-green"></div></div>';
    }
    const elements = stickers.map(s => this.getStickerDecorationHTML(s)).filter(Boolean);
    return `<div class="scrap-decorations-layer">${elements.join('')}</div>`;
  },

  updateModalDecorationsPreview() {
    const polaroidDecorations = document.getElementById('modalPolaroidDecorations');
    if (polaroidDecorations) {
      polaroidDecorations.innerHTML = this.renderDecorations(this.selectedStickers);
    }

    const appliedContainer = document.getElementById('modalAppliedDecorations');
    if (appliedContainer) {
      if (!this.selectedStickers || this.selectedStickers.length === 0) {
        appliedContainer.innerHTML = `
          <span class="bar-label">Applied:</span>
          <span class="applied-empty-note">No decorations chosen yet. Click any sticker or tape above to decorate this memory!</span>
        `;
      } else {
        const chipsHTML = this.selectedStickers.map(id => {
          const item = this.stickersList.find(s => s.id === id);
          if (!item) return '';
          return `
            <span class="applied-chip" onclick="MemoriesManager.toggleSticker('${id}')" title="Click to remove ${item.name}">
              <span>${item.icon}</span>
              <span>${item.name}</span>
              <span class="applied-chip-remove">&times;</span>
            </span>
          `;
        }).join('');
        appliedContainer.innerHTML = `
          <span class="bar-label">Applied (${this.selectedStickers.length}):</span>
          ${chipsHTML}
        `;
      }
    }
  },

  toggleSticker(id) {
    if (this.selectedStickers.includes(id)) {
      this.selectedStickers = this.selectedStickers.filter(s => s !== id);
    } else {
      this.selectedStickers.push(id);
    }
    this.renderStickerPicker();
    this.updateModalDecorationsPreview();
    if (window.SoundManager) SoundManager.playStamp();
  },

  renderStickerPicker() {
    const container = document.getElementById('stickersSelectorRow');
    if (!container) return;

    container.innerHTML = this.stickersList.map(sticker => `
      <div class="sticker-toggle-item ${this.selectedStickers.includes(sticker.id) ? 'selected' : ''}" data-sticker-id="${sticker.id}" tabindex="0" role="button" aria-pressed="${this.selectedStickers.includes(sticker.id)}">
        <span>${sticker.icon}</span>
        <span>${sticker.name}</span>
      </div>
    `).join('');

    container.querySelectorAll('.sticker-toggle-item').forEach(item => {
      const id = item.getAttribute('data-sticker-id');

      item.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleSticker(id);
      });
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleSticker(id);
        }
      });
    });
  },

  async handlePhotoSelection(file) {
    try {
      if (window.SoundManager) SoundManager.playCameraShutter();
      const compressedDataUrl = await StorageManager.compressImageFile(file, 900, 900, 0.78);
      this.uploadedImageDataUrl = compressedDataUrl;
      this.displayPhotoPreview(compressedDataUrl);
    } catch (err) {
      console.error('Image compression failed:', err);
      alert('Could not process this image. Please try a different photo.');
    }
  },

  displayPhotoPreview(dataUrl) {
    const previewContainer = document.getElementById('uploadPreviewContainer');
    const placeholderContent = document.getElementById('uploadPlaceholderContent');
    const previewImg = document.getElementById('uploadPreviewImage');

    if (previewContainer && placeholderContent && previewImg) {
      previewImg.src = dataUrl;
      previewContainer.classList.add('has-image');
      placeholderContent.style.display = 'none';
    }
  },

  clearUploadedPhoto() {
    this.uploadedImageDataUrl = null;
    const previewContainer = document.getElementById('uploadPreviewContainer');
    const placeholderContent = document.getElementById('uploadPlaceholderContent');
    const previewImg = document.getElementById('uploadPreviewImage');
    const photoInput = document.getElementById('memoryPhotoInput');

    if (previewContainer && placeholderContent && previewImg) {
      previewImg.src = '';
      previewContainer.classList.remove('has-image');
      placeholderContent.style.display = 'flex';
    }
    if (photoInput) photoInput.value = '';
  },

  addTagFromInput(rawTag) {
    const cleaned = rawTag.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (cleaned && !this.currentTags.includes(cleaned)) {
      this.currentTags.push(cleaned);
      this.renderTags();
      if (window.SoundManager) SoundManager.playStamp();
    }
  },

  removeTag(tagToRemove) {
    this.currentTags = this.currentTags.filter(t => t !== tagToRemove);
    this.renderTags();
  },

  renderTags() {
    const container = document.getElementById('tagsChipsWrap');
    if (!container) return;

    container.innerHTML = this.currentTags.map(tag => `
      <span class="tag-entry-chip">
        #${tag}
        <span class="tag-remove-cross" onclick="MemoriesManager.removeTag('${tag}')" aria-label="Remove tag">&times;</span>
      </span>
    `).join('');
  },

  openAddModal(prefillData = {}) {
    this.activeMemoryId = null;
    document.getElementById('memoryModalTitle').textContent = 'Pin a New Memory';
    document.getElementById('memoryModalSubtitle').textContent = 'Stitch this little moment into your digital journal.';
    document.getElementById('memorySubmitBtnText').textContent = 'Pin to Journal';

    // Reset fields
    document.getElementById('memoryForm').reset();
    document.getElementById('memoryDate').value = prefillData.date || new Date().toISOString().split('T')[0];
    document.getElementById('memoryTitle').value = prefillData.title || '';
    document.getElementById('memoryDescription').value = prefillData.description || '';
    document.getElementById('memoryLocation').value = prefillData.location || '';

    this.selectedMood = prefillData.mood || this.moods[2]; // Default to peaceful
    this.renderMoodPicker();

    this.selectedStickers = prefillData.stickers || ['flower-daisy', 'washi-green'];
    this.renderStickerPicker();
    this.updateModalDecorationsPreview();

    this.currentTags = prefillData.tags || [];
    this.renderTags();

    if (prefillData.image) {
      this.uploadedImageDataUrl = prefillData.image;
      this.displayPhotoPreview(prefillData.image);
    } else {
      this.clearUploadedPhoto();
    }

    const modal = document.getElementById('memoryModal');
    modal.classList.add('active');
    if (window.SoundManager) SoundManager.playPaperRustle();
    document.getElementById('memoryTitle').focus();
  },

  openEditModal(memoryId) {
    const memory = StorageManager.getMemoryById(memoryId);
    if (!memory) return;

    this.activeMemoryId = memory.id;
    document.getElementById('memoryModalTitle').textContent = 'Edit Journal Memory';
    document.getElementById('memoryModalSubtitle').textContent = 'Update the details or story of this scrapbook page.';
    document.getElementById('memorySubmitBtnText').textContent = 'Save Changes';

    document.getElementById('memoryTitle').value = memory.title || '';
    document.getElementById('memoryDescription').value = memory.description || '';
    document.getElementById('memoryDate').value = memory.date || new Date().toISOString().split('T')[0];
    document.getElementById('memoryLocation').value = memory.location || '';

    this.selectedMood = memory.mood || this.moods[0];
    this.renderMoodPicker();

    this.selectedStickers = memory.stickers || ['washi-green'];
    this.renderStickerPicker();
    this.updateModalDecorationsPreview();

    this.currentTags = [...(memory.tags || [])];
    this.renderTags();

    if (memory.image) {
      this.uploadedImageDataUrl = memory.image;
      this.displayPhotoPreview(memory.image);
    } else {
      this.clearUploadedPhoto();
    }

    const modal = document.getElementById('memoryModal');
    modal.classList.add('active');
    if (window.SoundManager) SoundManager.playPaperRustle();
  },

  closeModal() {
    const modal = document.getElementById('memoryModal');
    if (modal) modal.classList.remove('active');
  },

  handleFormSubmit(e) {
    e.preventDefault();

    const titleInput = document.getElementById('memoryTitle');
    const dateInput = document.getElementById('memoryDate');
    const descInput = document.getElementById('memoryDescription');
    const locInput = document.getElementById('memoryLocation');

    const title = titleInput.value.trim();
    const date = dateInput.value;
    const description = descInput.value.trim();
    const location = locInput.value.trim();

    if (!title) {
      titleInput.focus();
      if (window.App) App.showToast('Please give your memory a title 🌸', 'warning');
      return;
    }

    if (!date) {
      dateInput.focus();
      if (window.App) App.showToast('Please choose a date 📅', 'warning');
      return;
    }

    const memoryPayload = {
      title,
      description,
      date,
      location,
      mood: this.selectedMood,
      tags: this.currentTags,
      stickers: this.selectedStickers,
      image: this.uploadedImageDataUrl || null
    };

    if (this.activeMemoryId) {
      // Update existing memory
      memoryPayload.id = this.activeMemoryId;
      StorageManager.updateMemory(memoryPayload);
      if (window.App) App.showToast('Memory updated beautifully! ✨', 'success');
    } else {
      // Create new memory
      memoryPayload.id = 'mem_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
      memoryPayload.createdAt = new Date().toISOString();
      StorageManager.addMemory(memoryPayload);
      if (window.App) App.showToast('Memory pinned to your journal! 📌', 'success');
    }

    if (window.SoundManager) SoundManager.playStamp();
    this.closeModal();

    // Refresh views
    if (window.App) App.refreshAllViews();
  },

  confirmDelete(memoryId) {
    const memory = StorageManager.getMemoryById(memoryId);
    if (!memory) return;

    if (window.App) {
      App.showConfirmDialog({
        title: 'Tear out this memory?',
        message: `Are you sure you want to remove "${memory.title}" from your journal? This action cannot be undone.`,
        confirmText: 'Yes, Delete',
        confirmClass: 'btn-delete',
        onConfirm: () => {
          StorageManager.deleteMemory(memoryId);
          App.showToast('Memory removed from journal.', 'info');
          if (window.SoundManager) SoundManager.playPaperRustle();
          App.refreshAllViews();
          // If modal inspect is open, close it
          const detailModal = document.getElementById('memoryDetailModal');
          if (detailModal) detailModal.classList.remove('active');
        }
      });
    }
  },

  renderJournalStream() {
    const container = document.getElementById('journalStreamList');
    if (!container) return;

    const memories = StorageManager.getMemories();
    memories.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    if (memories.length === 0) {
      container.innerHTML = `
        <div class="empty-scrap-state">
          <div class="empty-state-art">📖</div>
          <h3 class="empty-state-title">Your Journal is Waiting for Its First Story</h3>
          <p class="empty-state-desc">Write down what you saw, felt, or thought today. Simple words become treasured nostalgia.</p>
          <button class="btn-primary" onclick="MemoriesManager.openAddModal()">
            <span>✨ Write an Entry</span>
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = memories.map((mem, index) => {
      const formattedDate = mem.date ? new Date(mem.date + 'T00:00:00').toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }) : 'Undated Memory';

      return `
        <article class="journal-entry-sheet">
          <div class="journal-sheet-binder-holes" aria-hidden="true">
            <span class="binder-hole"></span>
            <span class="binder-hole"></span>
            <span class="binder-hole"></span>
          </div>

          <!-- Photo Side / Polaroid -->
          <div style="display:flex; justify-content:center;">
            ${mem.image ? `
              <div class="polaroid-frame" style="transform: rotate(${index % 2 === 0 ? '-2deg' : '1.5deg'}); max-width:210px; width:100%; position:relative;">
                ${this.renderDecorations(mem.stickers)}
                <div class="polaroid-image-box" style="height:150px;">
                  <img src="${mem.image}" alt="${mem.title}" loading="lazy">
                </div>
                <div class="polaroid-caption">${mem.title}</div>
              </div>
            ` : `
              <div class="polaroid-frame" style="transform: rotate(-1deg); max-width:200px; width:100%; position:relative;">
                ${this.renderDecorations(mem.stickers)}
                <div class="polaroid-image-box" style="height:140px;">
                  <div class="card-photo-placeholder">
                    <span style="font-size:2rem;">🌸</span>
                    <span>${mem.mood?.label || 'A quiet page'}</span>
                  </div>
                </div>
                <div class="polaroid-caption">Journal Entry</div>
              </div>
            `}
          </div>

          <!-- Story Text Side -->
          <div>
            <div class="journal-sheet-meta">
              <span class="card-date-badge">📅 ${formattedDate}</span>
              <span class="card-mood-indicator" title="${mem.mood?.label || ''}">${mem.mood?.emoji || '🌸'} <span style="font-size:0.8rem; font-weight:600; color:var(--text-muted);">${mem.mood?.label || ''}</span></span>
            </div>

            <h3 class="journal-sheet-title">${mem.title}</h3>
            ${mem.location ? `<div class="card-location-chip" style="margin-bottom:0.75rem;">📍 ${mem.location}</div>` : ''}

            <div class="journal-sheet-story">${mem.description || 'No written text recorded for this entry.'}</div>

            ${mem.tags && mem.tags.length ? `
              <div class="card-footer-tags" style="margin-bottom:0.75rem;">
                ${mem.tags.map(t => `<span class="tag-pill">#${t}</span>`).join('')}
              </div>
            ` : ''}

            <div class="journal-sheet-actions">
              <button class="btn-secondary" style="font-size:0.82rem; padding:0.4rem 0.8rem;" onclick="MemoriesManager.openEditModal('${mem.id}')">
                <span>✏️ Edit Entry</span>
              </button>
              <button class="btn-secondary" style="font-size:0.82rem; padding:0.4rem 0.8rem;" onclick="GalleryManager.openMemoryDetail('${mem.id}')">
                <span>🔍 Inspect Page</span>
              </button>
              <button class="btn-secondary" style="font-size:0.82rem; padding:0.4rem 0.8rem; color:var(--accent-terracotta); border-color:var(--accent-terracotta); margin-left:auto;" onclick="MemoriesManager.confirmDelete('${mem.id}')">
                <span>🗑️ Tear Out</span>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }
};

window.MemoriesManager = MemoriesManager;
