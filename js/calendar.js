/**
 * STITCHED – Scrapbook Calendar System
 * Interactive vintage paper monthly calendar with memory indicators,
 * date inspection, and instant memory pinning for specific dates.
 */

const CalendarManager = {
  currentDate: new Date(),
  selectedDayString: null,

  monthNames: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ],

  init() {
    this.bindEvents();
    this.render();
  },

  bindEvents() {
    const prevBtn = document.getElementById('calPrevMonthBtn');
    const nextBtn = document.getElementById('calNextMonthBtn');
    const todayBtn = document.getElementById('calTodayBtn');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        if (window.SoundManager) SoundManager.playPaperRustle();
        this.render();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        if (window.SoundManager) SoundManager.playPaperRustle();
        this.render();
      });
    }

    if (todayBtn) {
      todayBtn.addEventListener('click', () => {
        this.currentDate = new Date();
        if (window.SoundManager) SoundManager.playStamp();
        this.render();
      });
    }

    // Day details modal close
    const closeDayModalBtn = document.getElementById('closeDayDetailModalBtn');
    if (closeDayModalBtn) {
      closeDayModalBtn.addEventListener('click', () => this.closeDayModal());
    }

    const dayModal = document.getElementById('dayDetailModal');
    if (dayModal) {
      dayModal.addEventListener('click', (e) => {
        if (e.target === dayModal) this.closeDayModal();
      });
    }

    // Add memory on selected day button
    const addOnDayBtn = document.getElementById('addMemoryOnDayBtn');
    if (addOnDayBtn) {
      addOnDayBtn.addEventListener('click', () => {
        const dateStr = this.selectedDayString;
        this.closeDayModal();
        if (window.MemoriesManager) {
          MemoriesManager.openAddModal({ date: dateStr });
        }
      });
    }
  },

  render() {
    const monthTitle = document.getElementById('calMonthTitle');
    const yearSub = document.getElementById('calYearSub');
    const daysGrid = document.getElementById('calDaysGrid');

    if (!monthTitle || !daysGrid) return;

    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    monthTitle.textContent = this.monthNames[month];
    if (yearSub) yearSub.textContent = year;

    // Load all memories to index by date
    const memories = StorageManager.getMemories();
    const memoriesByDate = {};
    memories.forEach(mem => {
      if (!mem.date) return;
      if (!memoriesByDate[mem.date]) {
        memoriesByDate[mem.date] = [];
      }
      memoriesByDate[mem.date].push(mem);
    });

    // Calendar math
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
    // Adjust to Monday-first (0 = Monday, 6 = Sunday)
    const startingDay = (firstDayIndex + 6) % 7;

    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const todayStr = new Date().toISOString().split('T')[0];

    let gridHTML = '';

    // Previous month filler days
    for (let i = startingDay - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      gridHTML += `
        <div class="cal-day-cell other-month" aria-hidden="true">
          <span class="cal-day-number">${dayNum}</span>
        </div>
      `;
    }

    // Current month days
    for (let day = 1; day <= totalDaysInMonth; day++) {
      const formattedMonth = String(month + 1).padStart(2, '0');
      const formattedDay = String(day).padStart(2, '0');
      const dateString = `${year}-${formattedMonth}-${formattedDay}`;

      const isToday = dateString === todayStr;
      const dayMemories = memoriesByDate[dateString] || [];
      const hasMemories = dayMemories.length > 0;

      let indicatorsHTML = '';
      if (hasMemories) {
        indicatorsHTML += `<div class="cal-day-indicators">`;
        // If there's an image memory, show a tiny thumbnail
        const photoMem = dayMemories.find(m => m.image);
        if (photoMem) {
          indicatorsHTML += `<img src="${photoMem.image}" class="cal-memory-thumb" alt="Memory thumbnail" loading="lazy">`;
        }
        // Mood dots or count badge
        indicatorsHTML += `<span class="cal-day-count-badge">${dayMemories.length}</span>`;
        dayMemories.slice(0, 3).forEach(m => {
          indicatorsHTML += `<span class="cal-memory-dot" title="${m.mood ? m.mood.label : 'Memory'}"></span>`;
        });
        indicatorsHTML += `</div>`;
      }

      gridHTML += `
        <div class="cal-day-cell ${isToday ? 'is-today' : ''} ${hasMemories ? 'has-memories' : ''}" 
             data-date="${dateString}" 
             tabindex="0" 
             role="button" 
             aria-label="${this.monthNames[month]} ${day}, ${year}${hasMemories ? `, ${dayMemories.length} memories` : ''}">
          <span class="cal-day-number">${day}</span>
          ${indicatorsHTML}
        </div>
      `;
    }

    // Next month filler days to complete 35 or 42 grid cells
    const totalRendered = startingDay + totalDaysInMonth;
    const remainingDays = totalRendered > 35 ? 42 - totalRendered : 35 - totalRendered;
    for (let i = 1; i <= remainingDays; i++) {
      gridHTML += `
        <div class="cal-day-cell other-month" aria-hidden="true">
          <span class="cal-day-number">${i}</span>
        </div>
      `;
    }

    daysGrid.innerHTML = gridHTML;

    // Attach click listeners to all active day cells
    daysGrid.querySelectorAll('.cal-day-cell:not(.other-month)').forEach(cell => {
      const dateStr = cell.getAttribute('data-date');

      const handleDayClick = () => {
        const dayMemories = memoriesByDate[dateStr] || [];
        if (dayMemories.length > 0) {
          this.openDayModal(dateStr, dayMemories);
        } else {
          // Open Memory modal directly prefilled with this date!
          if (window.MemoriesManager) {
            MemoriesManager.openAddModal({ date: dateStr });
          }
        }
      };

      cell.addEventListener('click', handleDayClick);
      cell.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleDayClick();
        }
      });
    });
  },

  openDayModal(dateString, dayMemories) {
    this.selectedDayString = dateString;
    const modal = document.getElementById('dayDetailModal');
    const title = document.getElementById('dayDetailModalTitle');
    const container = document.getElementById('dayDetailMemoriesList');

    if (!modal || !title || !container) return;

    const dateObj = new Date(dateString + 'T00:00:00');
    const formattedDate = dateObj.toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    title.textContent = formattedDate;

    container.innerHTML = dayMemories.map(mem => `
      <div class="memory-scrap-card" onclick="GalleryManager.openMemoryDetail('${mem.id}')">
        <div class="washi-tape tape-top-center tape-green"></div>
        ${mem.image ? `
          <div class="card-photo-wrapper">
            <img src="${mem.image}" alt="${mem.title}">
          </div>
        ` : ''}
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
      </div>
    `).join('');

    modal.classList.add('active');
    if (window.SoundManager) SoundManager.playPaperRustle();
  },

  closeDayModal() {
    const modal = document.getElementById('dayDetailModal');
    if (modal) modal.classList.remove('active');
  }
};

window.CalendarManager = CalendarManager;
