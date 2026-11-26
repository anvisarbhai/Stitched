# STITCHED – Every Moment, A Piece of Your Story 🧵📖

> **Human-Computer Interaction (HCI) Mini-Project**  
> An interactive digital memory journal and scrapbook inspired by traditional junk journaling, vintage diaries, paper collages, and memory keeping.

---

## 🌸 1. Project Concept & Inspiration

**STITCHED** bridges the nostalgic warmth of tactile paper memory-keeping with the accessibility of modern web technologies. Instead of another cold, corporate productivity app or clinical SaaS dashboard, STITCHED is designed to feel like your personal, handmade scrapbook: complete with textured paper sheets, torn edges, washi tape ribbons, Polaroid photographs clipped with brass paper clips, postmark date stamps, and embossed wax seals.

---

## 🛠️ 2. Technology Stack

- **HTML5**: Semantic, accessible markup (`<article>`, `<section>`, `<aside>`, `<nav>`, `<dialog>`-like accessible overlays, ARIA labels, focus states).
- **CSS3**: Modern CSS Custom Properties (Theme tokens), responsive Flexbox & CSS Grid, skeuomorphic paper drop-shadows, realistic washi tape transforms, and smooth micro-animations.
- **JavaScript (ES6+)**: Clean, modular, zero-dependency vanilla JavaScript organized into single-responsibility modules.
- **Web Audio API**: Synthetic tactile sound feedback (paper rustling, camera shutter, postmark stamps, bell chimes) generated algorithmically without needing external MP3/WAV assets.
- **HTML5 Canvas API**: Automatic client-side image compression resizing high-res photos to lightweight base64 JPEG format (~50KB each), preventing browser LocalStorage quota overflow.
- **LocalStorage API**: Full offline persistent storage of memories, time capsules, user profile, and theme preferences.

---

## 📂 3. Project Structure

```
stitched/
│
├── index.html                   # Semantic HTML5 single-page application structure
│
├── css/
│   └── style.css                # Vintage themes, paper textures, responsive styles
│
├── js/
│   ├── app.js                   # Application controller, routing, stats, modals
│   ├── memories.js              # Journal CRUD, Polaroid preview, stickers, tags
│   ├── calendar.js              # Interactive scrapbook monthly calendar
│   ├── gallery.js               # Masonry collage, search, filters, spread inspection
│   ├── timecapsule.js           # Digital time capsules, ticking countdown, wax seals
│   ├── storage.js               # LocalStorage manager, canvas compression, JSON backup
│   ├── sound.js                 # Web Audio API tactile auditory feedback
│   └── prompts.js               # Curated daily inspiration writing prompts
│
├── assets/
│   └── textures/
│       └── paper-grain.svg      # Subtle SVG paper texture overlay
│
└── README.md                    # Project documentation & HCI evaluation guide
```

---

## ✨ 4. Key Features Checklist

### 🏠 Home Page
- **Welcome Scrapbook Banner**: Romantic scrapbook vignette with prompt to start journaling.
- **Quick Statistics**: Live counters for Memories Saved, Photographs Attached, Journal Entries, and Time Capsules.
- **On This Day (Throwbacks)**: Automatically finds memories recorded on the same calendar day in past weeks, months, or years.
- **Daily Spark (Inspiration Prompt)**: Generates random journal prompts with an instant **"🔄 Shuffle"** button and **"✍️ Write this story"** action that pre-fills the memory editor.
- **"🎲 Surprise Me" Button**: Picks a random memory from your archive and opens it in the scrapbook inspection view.

### 📖 My Journal (Chronological Diary Stream)
- **Binder Hole Diary Sheets**: Vintage ruled paper sheets styled with binder holes, clipped Polaroids, location chips, and tag badges.
- **Inline Memory Composer**: Click-to-write "Dear Journal..." prompt.
- **Full Entry Management**: Create, edit, inspect, and delete journal entries.

### 📅 Interactive Scrapbook Calendar
- **Vintage Monthly Calendar**: Authentic parchment calendar with handwritten month headers and Mon–Sun navigation.
- **Memory Indicators**: Dates with entries display mood dots, postmark stamps, and thumbnail photo previews.
- **Click-to-Inspect**: Clicking any day opens the **Day Memories Drawer** showing all memories pinned to that date.
- **Direct Date Pinning**: Easily pin a new memory directly onto a selected date.

### 🖼️ Memory Gallery (Pinterest-Style Collage)
- **Masonry Layout**: Varied card heights with playful tilts and alternating washi tape colors.
- **Live Search**: Instant multi-field search across memory titles, descriptions, locations, and tags.
- **Mood Filter Pills**: Filter by 9 emotions (Happy 😊, Excited 🥰, Peaceful 😌, Loved ❤️, Grateful 🌸, Sad 😔, Anxious 😟, Tired 😴, Nostalgic 🥹).
- **Date Range & Tag Filters**: Narrow memories by month, year, or popular tags.
- **Double-Page Scrapbook Spread**: Clicking a card opens a double-page vintage journal view featuring the Polaroid snapshot on the left and handwritten lined story on the right.
- **Print Memory Card**: One-click printable keepsake card format.

### ⏳ Time Capsules (Letters to Future Self)
- **Sealed Envelope Design**: Illustrated folded vintage envelope sealed with 3D embossed wax seals.
- **Real-Time Countdown**: Live ticker updating every second (e.g. `⏳ 42d 18h 22m 10s`).
- **Wax Seal Color Options**: Ruby Red, Antique Gold, Forest Sage, and Royal Lavender.
- **Unsealing Celebration**: Joyful confetti particle burst and musical chime when opening unlocked capsules.
- **🎓 HCI Evaluator Demo Unlock**: Built-in test button so evaluators can immediately test the unlocked capsule animation without waiting for future calendar dates!

### ⚙️ Personalization & Accessibility
- **3 Scrapbook Themes**:
  1. *📜 Vintage Parchment* (Warm cream, kraft beige, sepia ink)
  2. *🌸 Rose Botanical* (Blush pink, sage green, petal linen)
  3. *🌙 Midnight Journal* (Vintage celestial navy/charcoal paper)
- **Typography Sizing**: Compact, Standard, and Generous reading modes.
- **High Contrast Mode**: Enhanced border weights and text contrast for low-vision accessibility.
- **Tactile Sound Effects**: Pure Web Audio paper flips, shutter clicks, and stamp thumps (with toggle).
- **LocalStorage Data Management**: Visual storage meter, JSON export backup, and JSON restore.

---

## 🧠 5. Human-Computer Interaction (HCI) Principles Applied

STITCHED was designed from the ground up to embody core HCI heuristics and accessibility standards:

| Nielsen's Heuristic | Implementation in STITCHED |
| :--- | :--- |
| **1. Visibility of System Status** | Real-time countdown timers in Time Capsules; live storage quota bar in Settings; real-time Polaroid preview while uploading photos; custom vintage toast alerts confirming every save, edit, and deletion. |
| **2. Match between System & Real World** | Tactile skeuomorphism of traditional scrapbooking: semi-transparent washi tape, tilted polaroids, brass paperclips, torn paper edges, postal marks, and realistic synthesized audio (paper rustles, stamp thumps). |
| **3. User Control & Freedom** | Every modal has clear cancel and close buttons (`&times;`, overlay click, `Esc` key); custom confirmation dialogs for destructive actions; full JSON export and restore options to ensure the user owns their data. |
| **4. Consistency & Standards** | Unified color tokens, typography scales, button styling, and layout structure across all 6 sections (Home, Journal, Calendar, Gallery, Capsules, Settings). |
| **5. Error Prevention** | Form validation on required fields; date picker constraints; client-side `<canvas>` image downsampling preventing silent `QuotaExceededError` crashes in browser LocalStorage. |
| **6. Recognition Rather than Recall** | 9 visual mood buttons with recognizable emojis; thumbnail dots on calendar dates; clickable popular tag chips; daily prompts eliminating "blank page anxiety". |
| **7. Flexibility & Efficiency of Use** | Direct calendar date-to-memory pinning; instant client-side search; keyboard accessibility (`Tab`, `Enter`, `Space`); "Surprise Me" serendipity button. |
| **8. Aesthetic & Minimalist Design** | Expressive scrapbooking aesthetic without overwhelming visual clutter; clear visual hierarchy and generous whitespace. |
| **9. Help Users Recognize & Recover from Errors** | Clear inline warnings; custom scrap-themed confirmation dialogs; safe restore from JSON backup. |
| **10. Accessibility (WCAG 2.1)** | Accessible color contrast ratios; high contrast toggle; scalable font sizes; visible focus rings; ARIA roles and labels on all interactive controls. |

---

## 🚀 6. How to Run & Test the Application

STITCHED requires **no build tools, node packages, or server-side databases**. It runs immediately in any modern web browser.

### Option A: Direct Browser Opening
1. Navigate to the project directory:  
   `C:\Users\91807\.gemini\antigravity\scratch\stitched\`
2. Double-click `index.html` or drag and drop it into Google Chrome, Microsoft Edge, Firefox, or Safari.

### Option B: Local Static Server (Recommended)
You can run any lightweight local server (e.g., Python, VS Code Live Server, or `npx serve`):
```bash
# Using Python:
cd C:\Users\91807\.gemini\antigravity\scratch\stitched
python -m http.server 8080

# Or using npx:
npx serve .
```
Then open `http://localhost:8080` in your browser.

---

## 🎓 7. Evaluator / Teacher Quick Testing Guide

To test all HCI features in under 3 minutes:
1. **Explore Sample Data**: The application automatically seeds 3 charming memories and 2 time capsules so the screen is immediately populated.
2. **Pin a New Memory**: Click **"Pin a Memory"**, type a title, pick a mood, attach a photo (observe how it compresses into a Polaroid frame), add tags, and click **"Pin to Journal"**. Notice the tactile sound and vintage paper toast notification.
3. **Test the Calendar**: Switch to **Calendar**. Notice the days highlighted with mood dots and thumbnail images. Click on a date with memories to view the Day Drawer, or click an empty date to pin a memory directly to that day.
4. **Test the Gallery**: Switch to **Memory Gallery**. Type in the search box to see real-time instant filtering. Toggle mood chips or sort order. Click any card to open the double-page scrapbook spread.
5. **Test Time Capsules**: Switch to **Time Capsules**. Look at the locked capsule with the ticking countdown. Click **"🎓 HCI Evaluator Demo Unlock"** to immediately unlock the capsule, trigger the celebratory confetti animation, and read the letter!
6. **Test Accessibility**: Go to **Settings**. Toggle the **Theme** to *Rose Botanical* or *Midnight*, change **Reading Font Size** to *Generous*, or enable **High Contrast Mode**. Notice how the whole interface adapts smoothly.
7. **Read the In-App HCI Guide**: Click the floating **"🎓 HCI Design Rubric"** badge in the bottom-left corner at any time to open the built-in evaluation rubric.

---

*Crafted with care for Human-Computer Interaction (HCI).*  
**STITCHED – Every Moment, A Piece of Your Story.**
