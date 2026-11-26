/**
 * STITCHED – Main Application Controller
 * Manages routing, home view statistics, "On This Day" throwbacks,
 * daily inspiration prompts, "Surprise Me" random memory,
 * themes, settings, profile, and HCI feedback modals.
 */

const App = {
  activeSection: 'home',

  init() {
    // 1. Initialize subsystems
    StorageManager.init();
    SoundManager.init();
    PromptsManager.init();
    MemoriesManager.init();
    CalendarManager.init();
    GalleryManager.init();
    TimeCapsuleManager.init();

    // 2. Bind application-level events
    this.bindNavigation();
    this.bindHomeActions();
    this.bindSettings();
    this.bindHciGuideModal();

    // 3. Load saved preferences
    this.applySavedPreferences();

    // 4. Initial views render
    this.renderHome();
    this.updateQuickStats();

    // 5. Check hash in URL or default to home
    const initialHash = window.location.hash.replace('#', '');
    if (['home', 'journal', 'calendar', 'gallery', 'capsules', 'settings'].includes(initialHash)) {
      this.switchSection(initialHash);
    } else {
      this.switchSection('home');
    }
  },

  /* ---------------- Navigation & Routing ---------------- */
  bindNavigation() {
    // Desktop and mobile navigation links
    document.querySelectorAll('[data-nav-target]').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const target = link.getAttribute('data-nav-target');
        this.switchSection(target);
      });
    });

    // Audio toggle button in sidebar
    const audioBtn = document.getElementById('sidebarAudioToggle');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        const isEnabled = SoundManager.toggle();
        this.updateAudioButtonState(isEnabled);
        this.showToast(isEnabled ? 'Sound effects enabled 🎵' : 'Sound effects muted 🔇', 'info');
      });
      this.updateAudioButtonState(SoundManager.enabled);
    }
  },

  updateAudioButtonState(isEnabled) {
    const textEl = document.getElementById('audioToggleText');
    const iconEl = document.getElementById('audioToggleIcon');
    if (textEl && iconEl) {
      textEl.textContent = isEnabled ? 'Audio: On' : 'Audio: Off';
      iconEl.textContent = isEnabled ? '🔔' : '🔕';
    }
  },

  switchSection(sectionId) {
    this.activeSection = sectionId;
    window.location.hash = sectionId;

    // Update active view
    document.querySelectorAll('.section-view').forEach(view => {
      view.classList.remove('active');
    });
    const targetView = document.getElementById(`section-${sectionId}`);
    if (targetView) {
      targetView.classList.add('active');
    }

    // Update active nav styling
    document.querySelectorAll('[data-nav-target]').forEach(link => {
      if (link.getAttribute('data-nav-target') === sectionId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    if (window.SoundManager) SoundManager.playPaperRustle();

    // Section specific updates
    if (sectionId === 'home') {
      this.renderHome();
      this.updateQuickStats();
    } else if (sectionId === 'journal') {
      MemoriesManager.renderJournalStream();
    } else if (sectionId === 'gallery') {
      GalleryManager.render();
    } else if (sectionId === 'calendar') {
      CalendarManager.render();
    } else if (sectionId === 'capsules') {
      TimeCapsuleManager.render();
    } else if (sectionId === 'settings') {
      this.renderSettings();
    }

    // Scroll back to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  /* ---------------- Home Page Details ---------------- */
  renderHome() {
    this.renderOnThisDay();
    this.renderDailyPrompt();
    this.renderHomeRecentMemories();
  },

  updateQuickStats() {
    const memories = StorageManager.getMemories();
    const capsules = StorageManager.getCapsules();
    const photosCount = memories.filter(m => m.image).length;

    const totalMemoriesEl = document.getElementById('statTotalMemories');
    const totalPhotosEl = document.getElementById('statTotalPhotos');
    const totalEntriesEl = document.getElementById('statTotalEntries');
    const totalCapsulesEl = document.getElementById('statTotalCapsules');

    if (totalMemoriesEl) totalMemoriesEl.textContent = memories.length;
    if (totalPhotosEl) totalPhotosEl.textContent = photosCount;
    if (totalEntriesEl) totalEntriesEl.textContent = memories.length;
    if (totalCapsulesEl) totalCapsulesEl.textContent = capsules.length;
  },

  renderOnThisDay() {
    const container = document.getElementById('onThisDayContent');
    if (!container) return;

    const memories = StorageManager.getMemories();
    const today = new Date();
    const currentMonth = today.getMonth() + 1;
    const currentDay = today.getDate();

    // Look for memories with matching month and day from any year
    let match = memories.find(m => {
      if (!m.date) return false;
      const [year, month, day] = m.date.split('-').map(Number);
      return month === currentMonth && day === currentDay;
    });

    // If no exact day match, pick an older nostalgic memory
    if (!match && memories.length > 0) {
      match = memories[memories.length - 1]; // oldest memory as nostalgic throwback
    }

    if (match) {
      const matchDate = new Date(match.date + 'T00:00:00');
      const dateFormatted = matchDate.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      container.innerHTML = `
        <div class="throwback-content-box" onclick="GalleryManager.openMemoryDetail('${match.id}')" style="cursor:pointer;" tabindex="0" role="button">
          ${match.image ? `
            <img src="${match.image}" class="throwback-thumbnail" alt="${match.title}">
          ` : `
            <div class="throwback-thumbnail" style="display:flex;align-items:center;justify-content:center;font-size:1.8rem;">
              🌸
            </div>
          `}
          <div class="throwback-info">
            <span class="throwback-date">🕰️ ${dateFormatted}</span>
            <h4 class="throwback-title">${match.title}</h4>
            <p class="throwback-excerpt">${match.description || 'A cherished journal page.'}</p>
            <span class="btn-link-action">Read full memory &rarr;</span>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div class="throwback-content-box" style="text-align:center; flex-direction:column; padding:1.5rem;">
          <p style="color:var(--text-muted); margin-bottom:0.75rem;">
            No throwback memories on this date yet. Every entry you pin today becomes a future treasure!
          </p>
          <button class="btn-secondary" style="font-size:0.85rem;" onclick="MemoriesManager.openAddModal()">
            <span>✨ Create a memory today</span>
          </button>
        </div>
      `;
    }
  },

  renderDailyPrompt() {
    const promptTextEl = document.getElementById('dailyPromptText');
    if (promptTextEl) {
      promptTextEl.textContent = `"${PromptsManager.getCurrentPrompt()}"`;
    }
  },

  renderHomeRecentMemories() {
    const container = document.getElementById('homeRecentGrid');
    if (!container) return;

    const memories = StorageManager.getMemories().slice(0, 4); // Latest 4 memories

    if (memories.length === 0) {
      container.innerHTML = `
        <div class="empty-scrap-state" style="grid-column: 1 / -1; padding: 2.5rem 1rem;">
          <div class="empty-state-art">📓</div>
          <h3 class="empty-state-title">Your Scrapbook Awaits</h3>
          <p class="empty-state-desc">Capture your first morning coffee, a ticket stub, or a peaceful evening.</p>
          <button class="btn-primary" onclick="MemoriesManager.openAddModal()">
            <span>✨ Pin Your First Memory</span>
          </button>
        </div>
      `;
      return;
    }

    const washiStyles = ['tape-green', 'tape-gold', 'tape-lavender'];

    container.innerHTML = memories.map((mem, index) => {
      const washiClass = washiStyles[index % washiStyles.length];
      const decorationsHTML = (window.MemoriesManager && MemoriesManager.renderDecorations)
        ? MemoriesManager.renderDecorations(mem.stickers)
        : `<div class="washi-tape tape-top-center ${washiClass}"></div>`;

      return `
        <article class="memory-scrap-card" onclick="GalleryManager.openMemoryDetail('${mem.id}')" tabindex="0" role="button">
          ${decorationsHTML}
          ${mem.image ? `
            <div class="card-photo-wrapper">
              <img src="${mem.image}" alt="${mem.title}">
            </div>
          ` : `
            <div class="card-photo-wrapper">
              <div class="card-photo-placeholder">
                <span>📖</span>
                <span>${mem.mood?.label || 'A quiet moment'}</span>
              </div>
            </div>
          `}
          <div class="card-header-meta">
            <span class="card-date-badge">📅 ${mem.date}</span>
            <span class="card-mood-indicator" title="${mem.mood?.label || ''}">${mem.mood?.emoji || '🌸'}</span>
          </div>
          <h4 class="card-title">${mem.title}</h4>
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

  bindHomeActions() {
    // Shuffle Prompt Button
    const shuffleBtn = document.getElementById('shufflePromptBtn');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        const newPrompt = PromptsManager.getRandomPrompt();
        const promptEl = document.getElementById('dailyPromptText');
        if (promptEl) {
          promptEl.style.opacity = '0';
          setTimeout(() => {
            promptEl.textContent = `"${newPrompt}"`;
            promptEl.style.opacity = '1';
          }, 150);
        }
        if (window.SoundManager) SoundManager.playStamp();
      });
    }

    // Use Prompt as Journal Entry
    const usePromptBtn = document.getElementById('usePromptBtn');
    if (usePromptBtn) {
      usePromptBtn.addEventListener('click', () => {
        const prompt = PromptsManager.getCurrentPrompt();
        MemoriesManager.openAddModal({
          title: prompt,
          description: `Reflection on: ${prompt}\n\n`
        });
      });
    }

    // Surprise Me Button (Opens a random memory)
    const surpriseBtn = document.getElementById('surpriseMeBtn');
    if (surpriseBtn) {
      surpriseBtn.addEventListener('click', () => {
        const memories = StorageManager.getMemories();
        if (memories.length === 0) {
          this.showToast('No memories saved yet to surprise you! ✨', 'info');
          return;
        }
        const randomMem = memories[Math.floor(Math.random() * memories.length)];
        GalleryManager.openMemoryDetail(randomMem.id);
        if (window.SoundManager) SoundManager.playUnlockChime();
      });
    }
  },

  /* ---------------- Settings & Preferences ---------------- */
  bindSettings() {
    // Theme options
    document.querySelectorAll('[data-theme-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        const theme = btn.getAttribute('data-theme-choice');
        this.setTheme(theme);
      });
    });

    // Font size options
    document.querySelectorAll('[data-font-size]').forEach(btn => {
      btn.addEventListener('click', () => {
        const size = btn.getAttribute('data-font-size');
        this.setFontSize(size);
      });
    });

    // High Contrast toggle
    const contrastToggle = document.getElementById('highContrastToggle');
    if (contrastToggle) {
      contrastToggle.addEventListener('change', (e) => {
        this.setHighContrast(e.target.checked);
      });
    }

    // Sound toggle in settings
    const soundToggle = document.getElementById('settingsSoundToggle');
    if (soundToggle) {
      soundToggle.addEventListener('change', (e) => {
        SoundManager.enabled = e.target.checked;
        localStorage.setItem('stitched_sound_enabled', SoundManager.enabled);
        this.updateAudioButtonState(SoundManager.enabled);
        this.showToast(SoundManager.enabled ? 'Audio feedback enabled 🔔' : 'Audio muted 🔕', 'info');
      });
    }

    // Profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
      profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('profileNameInput').value.trim();
        const bio = document.getElementById('profileBioInput').value.trim();
        const profile = StorageManager.getProfile();
        profile.name = name || 'Journal Keeper';
        profile.bio = bio;
        StorageManager.saveProfile(profile);
        this.renderProfileCard();
        this.showToast('Profile updated! 🌸', 'success');
      });
    }

    // Avatar emoji picker
    document.querySelectorAll('[data-avatar-choice]').forEach(btn => {
      btn.addEventListener('click', () => {
        const emoji = btn.getAttribute('data-avatar-choice');
        const profile = StorageManager.getProfile();
        profile.avatarEmoji = emoji;
        StorageManager.saveProfile(profile);
        this.renderProfileCard();
        document.querySelectorAll('[data-avatar-choice]').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        if (window.SoundManager) SoundManager.playStamp();
        this.showToast('Avatar updated ✨', 'info');
      });
    });

    // Export JSON Backup
    const exportBtn = document.getElementById('exportBackupBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        StorageManager.exportBackupJSON();
        this.showToast('Journal backup downloaded! 💾', 'success');
      });
    }

    // Import JSON Backup
    const importInput = document.getElementById('importBackupInput');
    const importBtn = document.getElementById('importBackupBtn');
    if (importBtn && importInput) {
      importBtn.addEventListener('click', () => importInput.click());
      importInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          const reader = new FileReader();
          reader.onload = (event) => {
            const success = StorageManager.importBackupJSON(event.target.result);
            if (success) {
              this.refreshAllViews();
              this.showToast('Journal backup restored! 📖', 'success');
            } else {
              this.showToast('Invalid backup file format.', 'warning');
            }
          };
          reader.readAsText(e.target.files[0]);
        }
      });
    }

    // Clear All Data
    const clearBtn = document.getElementById('clearAllDataBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        this.showConfirmDialog({
          title: 'Clear All Journal Data?',
          message: 'This will reset your journal, delete all memories and time capsules, and restore initial sample data. Ensure you have exported a backup if needed.',
          confirmText: 'Reset Everything',
          confirmClass: 'btn-delete',
          onConfirm: () => {
            StorageManager.clearAllData();
            this.refreshAllViews();
            this.showToast('Journal has been reset to fresh state.', 'info');
          }
        });
      });
    }
  },

  applySavedPreferences() {
    const settings = StorageManager.getSettings();
    if (settings.theme) this.setTheme(settings.theme, false);
    if (settings.fontSize) this.setFontSize(settings.fontSize, false);
    if (settings.highContrast) this.setHighContrast(settings.highContrast, false);

    const soundToggle = document.getElementById('settingsSoundToggle');
    if (soundToggle) soundToggle.checked = SoundManager.enabled;

    this.renderProfileCard();
  },

  setTheme(themeName, persist = true) {
    document.body.removeAttribute('data-theme');
    if (themeName !== 'linen') {
      document.body.setAttribute('data-theme', themeName);
    }

    document.querySelectorAll('[data-theme-choice]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-choice') === themeName);
    });

    if (persist) {
      const settings = StorageManager.getSettings();
      settings.theme = themeName;
      StorageManager.saveSettings(settings);
      if (window.SoundManager) SoundManager.playStamp();
      this.showToast(`Theme changed to ${themeName.charAt(0).toUpperCase() + themeName.slice(1)} 🎨`, 'info');
    }
  },

  setFontSize(size, persist = true) {
    document.documentElement.classList.remove('font-compact', 'font-normal', 'font-large');
    document.body.classList.remove('font-compact', 'font-normal', 'font-large');
    document.documentElement.classList.add(`font-${size}`);
    document.body.classList.add(`font-${size}`);

    document.querySelectorAll('[data-font-size]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-font-size') === size);
    });

    if (persist) {
      const settings = StorageManager.getSettings();
      settings.fontSize = size;
      StorageManager.saveSettings(settings);
      const label = size === 'compact' ? 'Compact' : (size === 'large' ? 'Generous' : 'Standard');
      this.showToast(`Font size adjusted to ${label} 🔤`, 'info');
    }
  },

  setHighContrast(enabled, persist = true) {
    document.body.classList.toggle('high-contrast', enabled);
    const toggle = document.getElementById('highContrastToggle');
    if (toggle) toggle.checked = enabled;

    if (persist) {
      const settings = StorageManager.getSettings();
      settings.highContrast = enabled;
      StorageManager.saveSettings(settings);
      this.showToast(enabled ? 'High contrast mode on' : 'High contrast mode off', 'info');
    }
  },

  renderProfileCard() {
    const profile = StorageManager.getProfile();
    const nameEl = document.getElementById('profileCardName');
    const bioEl = document.getElementById('profileCardBio');
    const avatarEl = document.getElementById('profileCardAvatar');
    const nameInput = document.getElementById('profileNameInput');
    const bioInput = document.getElementById('profileBioInput');

    if (nameEl) nameEl.textContent = profile.name || 'Journal Keeper';
    if (bioEl) bioEl.textContent = profile.bio || 'Collecting pieces of my story.';
    if (avatarEl) avatarEl.textContent = profile.avatarEmoji || '🌸';
    if (nameInput) nameInput.value = profile.name || '';
    if (bioInput) bioInput.value = profile.bio || '';
  },

  renderSettings() {
    this.renderProfileCard();

    // Update storage usage meter
    const usage = StorageManager.getStorageUsage();
    const meterBar = document.getElementById('storageMeterBar');
    const meterText = document.getElementById('storageMeterText');

    if (meterBar) meterBar.style.width = `${Math.max(usage.percent, 3)}%`;
    if (meterText) meterText.textContent = `${usage.kb} KB of ~5,120 KB used (${usage.percent}%)`;
  },

  refreshAllViews() {
    this.updateQuickStats();
    this.renderHome();
    MemoriesManager.renderJournalStream();
    GalleryManager.render();
    CalendarManager.render();
    TimeCapsuleManager.render();
    this.renderSettings();
  },

  /* ---------------- Toast Notification System ---------------- */
  showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'vintage-toast';

    let icon = '📌';
    if (type === 'success') icon = '🌸';
    if (type === 'warning') icon = '⚠️';
    if (type === 'info') icon = '✨';

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    // Slide in
    setTimeout(() => toast.classList.add('show'), 10);

    // Slide out after 3.2s
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 350);
    }, 3200);
  },

  /* ---------------- Custom Confirmation Dialog ---------------- */
  showConfirmDialog({ title, message, confirmText = 'Confirm', confirmClass = '', onConfirm }) {
    const modal = document.getElementById('confirmModal');
    const titleEl = document.getElementById('confirmModalTitle');
    const msgEl = document.getElementById('confirmModalMessage');
    const confirmBtn = document.getElementById('confirmModalActionBtn');
    const cancelBtn = document.getElementById('confirmModalCancelBtn');

    if (!modal) return;

    titleEl.textContent = title;
    msgEl.textContent = message;
    confirmBtn.textContent = confirmText;
    confirmBtn.className = `btn-primary ${confirmClass}`;

    const handleConfirm = () => {
      modal.classList.remove('active');
      cleanup();
      if (onConfirm) onConfirm();
    };

    const handleCancel = () => {
      modal.classList.remove('active');
      cleanup();
    };

    const cleanup = () => {
      confirmBtn.removeEventListener('click', handleConfirm);
      cancelBtn.removeEventListener('click', handleCancel);
    };

    confirmBtn.addEventListener('click', handleConfirm);
    cancelBtn.addEventListener('click', handleCancel);

    modal.classList.add('active');
  },

  /* ---------------- HCI Evaluator Guide Modal ---------------- */
  bindHciGuideModal() {
    const openBtn = document.getElementById('openHciGuideBtn');
    const closeBtn = document.getElementById('closeHciGuideModalBtn');
    const modal = document.getElementById('hciGuideModal');

    if (openBtn && modal) {
      openBtn.addEventListener('click', () => {
        modal.classList.add('active');
        if (window.SoundManager) SoundManager.playPaperRustle();
      });
    }

    if (closeBtn && modal) {
      closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    }

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
      });
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

window.App = App;
