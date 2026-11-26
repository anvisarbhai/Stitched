/**
 * STITCHED – Persistent Storage & Data Management System
 * Handles LocalStorage CRUD, automatic image compression,
 * storage quota monitoring, JSON export/import, and initial seed data.
 */

const StorageManager = {
  KEYS: {
    MEMORIES: 'stitched_memories',
    CAPSULES: 'stitched_capsules',
    PROFILE: 'stitched_profile',
    SETTINGS: 'stitched_settings'
  },

  init() {
    this.seedDefaultDataIfEmpty();
  },

  /**
   * Seed realistic, beautiful scrapbook memories if visiting for the first time
   */
  seedDefaultDataIfEmpty() {
    const existing = localStorage.getItem(this.KEYS.MEMORIES);
    if (!existing || JSON.parse(existing).length === 0) {
      const sampleMemories = [
        {
          id: 'mem_seed_1',
          title: 'Lavender Latte & The Old Bookshop',
          description: 'Spent the entire rainy afternoon tucked into the corner armchair of "Page & Quill". The smell of aged paper and cinnamon was heaven. Found a 1954 collection of botanical poems with hand-pressed clover inside!',
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days ago
          mood: { id: 'peaceful', emoji: '😌', label: 'Peaceful' },
          tags: ['reading', 'coffee', 'vintage', 'rainy-day'],
          location: 'Old Town Bookshop',
          stickers: ['flower-daisy', 'washi-green', 'heart-doodle'],
          image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=700&q=80',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'mem_seed_2',
          title: 'Sunday Morning Flea Market Treasures',
          description: 'Woke up at 7 AM to catch the vintage market before the crowd. Walked away with three brass keys, an antique wooden stamp from 1928, and a bouquet of fresh eucalyptus. The morning sun felt like golden honey.',
          date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days ago
          mood: { id: 'excited', emoji: '🥰', label: 'Excited' },
          tags: ['vintage', 'weekend', 'flea-market', 'antiques'],
          location: 'Cobblestone Market',
          stickers: ['stamp-postage', 'washi-gold', 'sparkle-star'],
          image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=700&q=80',
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'mem_seed_3',
          title: 'Wild Daisies by the Meadow Path',
          description: 'Took a detour through the back meadows after lunch. The sky was the softest watercolor blue. I pressed three little daisies between the pages of my journal when I got home. Simple days are often the most profound.',
          date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 14 days ago
          mood: { id: 'grateful', emoji: '🌸', label: 'Grateful' },
          tags: ['nature', 'walk', 'botanical', 'gratitude'],
          location: 'Meadow Trail',
          stickers: ['flower-daisy', 'paperclip', 'washi-pink'],
          image: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=700&q=80',
          createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];
      this.saveMemories(sampleMemories);
    }

    // Seed default time capsules
    const existingCapsules = localStorage.getItem(this.KEYS.CAPSULES);
    if (!existingCapsules || JSON.parse(existingCapsules).length === 0) {
      // Create 1 locked capsule unlocking next year, and 1 unlocked ready for demo testing!
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);

      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 5);

      const sampleCapsules = [
        {
          id: 'cap_seed_1',
          title: 'A Letter for Future Graduation Day',
          letter: 'Dear Future Me,\n\nI hope when you open this, you are proud of how hard you tried, even on the days when code refused to compile and deadlines felt overwhelming. Remember to stay curious, be gentle with yourself, and never lose your wonder for little things.\n\nP.S. Did you finally buy that mechanical typewriter you wanted?',
          unlockDate: futureDate.toISOString(),
          image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=700&q=80',
          waxSealColor: 'red',
          isOpened: false,
          createdAt: new Date().toISOString()
        },
        {
          id: 'cap_seed_2',
          title: 'Reflection From One Week Ago',
          letter: 'Hey there!\n\nThis is a quick little note sent just a few days ago to test this digital time capsule. If you are reading this, time has traveled forward and your memory safely arrived. Smile!',
          unlockDate: pastDate.toISOString(), // Ready to open!
          image: 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=700&q=80',
          waxSealColor: 'gold',
          isOpened: false,
          createdAt: pastDate.toISOString()
        }
      ];
      this.saveCapsules(sampleCapsules);
    }

    // Seed default profile
    if (!localStorage.getItem(this.KEYS.PROFILE)) {
      this.saveProfile({
        name: 'Clara Oswald',
        bio: 'Preserving quiet moments, dried leaves & little serendipities.',
        avatarEmoji: '🌸'
      });
    }

    // Seed default settings
    if (!localStorage.getItem(this.KEYS.SETTINGS)) {
      this.saveSettings({
        theme: 'linen',
        fontSize: 'normal',
        highContrast: false,
        soundEnabled: true
      });
    }
  },

  /* ---------------- Memories CRUD ---------------- */
  getMemories() {
    try {
      const data = localStorage.getItem(this.KEYS.MEMORIES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to parse memories from LocalStorage:', e);
      return [];
    }
  },

  saveMemories(memories) {
    try {
      localStorage.setItem(this.KEYS.MEMORIES, JSON.stringify(memories));
      return true;
    } catch (e) {
      console.error('LocalStorage write error:', e);
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        alert('Storage quota reached! Please delete older photos or export your journal.');
      }
      return false;
    }
  },

  addMemory(memory) {
    const memories = this.getMemories();
    memories.unshift(memory);
    return this.saveMemories(memories);
  },

  updateMemory(updatedMemory) {
    const memories = this.getMemories();
    const index = memories.findIndex(m => m.id === updatedMemory.id);
    if (index !== -1) {
      memories[index] = { ...memories[index], ...updatedMemory, updatedAt: new Date().toISOString() };
      return this.saveMemories(memories);
    }
    return false;
  },

  deleteMemory(id) {
    const memories = this.getMemories();
    const filtered = memories.filter(m => m.id !== id);
    return this.saveMemories(filtered);
  },

  getMemoryById(id) {
    return this.getMemories().find(m => m.id === id);
  },

  /* ---------------- Time Capsules CRUD ---------------- */
  getCapsules() {
    try {
      const data = localStorage.getItem(this.KEYS.CAPSULES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Failed to parse capsules:', e);
      return [];
    }
  },

  saveCapsules(capsules) {
    try {
      localStorage.setItem(this.KEYS.CAPSULES, JSON.stringify(capsules));
      return true;
    } catch (e) {
      console.error('Error saving capsules:', e);
      return false;
    }
  },

  addCapsule(capsule) {
    const capsules = this.getCapsules();
    capsules.unshift(capsule);
    return this.saveCapsules(capsules);
  },

  updateCapsule(updatedCapsule) {
    const capsules = this.getCapsules();
    const index = capsules.findIndex(c => c.id === updatedCapsule.id);
    if (index !== -1) {
      capsules[index] = { ...capsules[index], ...updatedCapsule };
      return this.saveCapsules(capsules);
    }
    return false;
  },

  deleteCapsule(id) {
    const capsules = this.getCapsules();
    const filtered = capsules.filter(c => c.id !== id);
    return this.saveCapsules(filtered);
  },

  /* ---------------- Profile & Settings ---------------- */
  getProfile() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.PROFILE)) || {
        name: 'Journal Keeper',
        bio: 'Collecting pieces of my story.',
        avatarEmoji: '🌸'
      };
    } catch (e) {
      return { name: 'Journal Keeper', bio: '', avatarEmoji: '🌸' };
    }
  },

  saveProfile(profile) {
    localStorage.setItem(this.KEYS.PROFILE, JSON.stringify(profile));
  },

  getSettings() {
    try {
      return JSON.parse(localStorage.getItem(this.KEYS.SETTINGS)) || {
        theme: 'linen',
        fontSize: 'normal',
        highContrast: false,
        soundEnabled: true
      };
    } catch (e) {
      return { theme: 'linen', fontSize: 'normal', highContrast: false, soundEnabled: true };
    }
  },

  saveSettings(settings) {
    localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
  },

  /* ---------------- Automatic Canvas Image Compression ---------------- */
  /**
   * Resizes user uploaded image to max 900px and compresses to JPEG ~0.78 quality.
   * Decreases 10MB photo to ~60KB so LocalStorage never fills up!
   */
  compressImageFile(file, maxWidth = 900, maxHeight = 900, quality = 0.78) {
    return new Promise((resolve, reject) => {
      if (!file.type.match(/image.*/)) {
        reject(new Error('Selected file is not an image'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;

          // Scale maintaining aspect ratio
          if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          // Fill background with warm off-white in case of PNG transparency
          ctx.fillStyle = '#fcf9f2';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(compressedDataUrl);
        };
        img.onerror = () => reject(new Error('Failed to load image into canvas'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  },

  /* ---------------- Storage Quota Calculation ---------------- */
  getStorageUsage() {
    let totalBytes = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        totalBytes += (localStorage[key].length + key.length) * 2; // UTF-16 characters
      }
    }
    const maxQuotaApprox = 5 * 1024 * 1024; // Standard 5MB LocalStorage limit
    const percentUsed = Math.min(100, Math.round((totalBytes / maxQuotaApprox) * 100));
    const kbUsed = (totalBytes / 1024).toFixed(1);

    return {
      bytes: totalBytes,
      kb: kbUsed,
      percent: percentUsed
    };
  },

  /* ---------------- JSON Export & Import ---------------- */
  exportBackupJSON() {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      memories: this.getMemories(),
      capsules: this.getCapsules(),
      profile: this.getProfile(),
      settings: this.getSettings()
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `stitched-journal-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  importBackupJSON(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (Array.isArray(data.memories)) {
        this.saveMemories(data.memories);
      }
      if (Array.isArray(data.capsules)) {
        this.saveCapsules(data.capsules);
      }
      if (data.profile) {
        this.saveProfile(data.profile);
      }
      if (data.settings) {
        this.saveSettings(data.settings);
      }
      return true;
    } catch (e) {
      console.error('Failed to import backup JSON:', e);
      return false;
    }
  },

  clearAllData() {
    localStorage.removeItem(this.KEYS.MEMORIES);
    localStorage.removeItem(this.KEYS.CAPSULES);
    localStorage.removeItem(this.KEYS.PROFILE);
    localStorage.removeItem(this.KEYS.SETTINGS);
    this.seedDefaultDataIfEmpty();
  }
};

window.StorageManager = StorageManager;
