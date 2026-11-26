# STITCHED -- HCI Mini-Project Academic Report 📑

This folder contains the complete, professional, academic-grade **LaTeX** project report for **STITCHED – Every Moment, A Piece of Your Story**, prepared for the **Human-Computer Interaction (HCI)** course.

---

## 📁 Directory Structure

```
project_report/
│
├── main.tex            # Complete LaTeX master document (all 16 chapters)
├── references.bib      # IEEE-formatted bibliography database (14 credible citations)
├── figures/            # 9 authentic application screenshots
│   ├── home_view.png
│   ├── journal_view.png
│   ├── calendar_view.png
│   ├── gallery_view.png
│   ├── timecapsule_view.png
│   ├── settings_view.png
│   ├── memory_modal.png
│   ├── memory_detail.png
│   └── hci_guide_modal.png
└── README.md           # Compilation guide and documentation (this file)
```

---

## 🚀 How to Compile to PDF (`main.pdf`)

The LaTeX source uses standard academic packages (`report` class, `geometry`, `booktabs`, `fancyhdr`, `listings`, `tikz`, `hyperref`, `microtype`, `IEEEtran` bibstyle) designed to compile cleanly without errors.

### Method 1: Overleaf (Recommended - Zero Installation)
1. Compress the `project_report` folder into a `.zip` file (or select all files including `figures/`).
2. Go to [Overleaf.com](https://www.overleaf.com/) and click **New Project** $\to$ **Upload Project**.
3. Upload the `.zip` file.
4. Set the compiler to **pdfLaTeX** (default in Overleaf).
5. Click **Recompile** to generate and download `main.pdf`.

---

### Method 2: Local Compilation (Command Line)

If you have a local TeX distribution installed (**MiKTeX** on Windows, **TeX Live** on Linux/macOS, or **MacTeX** on macOS):

#### Using `latexmk` (Automatic multi-pass):
```bash
cd project_report
latexmk -pdf main.tex
```

#### Using standard `pdflatex` & `bibtex`:
```bash
cd project_report

# 1. First pass to generate aux files
pdflatex main.tex

# 2. Compile IEEE bibliography
bibtex main

# 3. Second pass to resolve citations and cross-references
pdflatex main.tex

# 4. Third pass to resolve table of contents and page numbers
pdflatex main.tex
```

---

### Method 3: Visual Studio Code with LaTeX Workshop
1. Open the `project_report` folder in VS Code.
2. Install the **LaTeX Workshop** extension (`James-Yu.latex-workshop`).
3. Open `main.tex` and press `Ctrl+Alt+B` (or click **Build LaTeX project** in the sidebar).
4. Press `Ctrl+Alt+V` to preview the compiled PDF.

---

## ✍️ Customizing Student and University Details

Before your final submission, open `main.tex` and update the bracketed placeholders on the Cover Page (lines 90--125) with your actual course information:
- `[INSERT NAME]` $\to$ Your Full Name
- `[INSERT ROLL NO]` $\to$ Your Student ID or Roll Number
- `[INSERT SEMESTER]` $\to$ e.g., B.Tech Computer Science, Semester VI
- `[INSERT FACULTY NAME]` $\to$ Your Professor or Course Instructor
- `[INSERT DESIGNATION]` $\to$ e.g., Assistant Professor
- `[INSERT DEPARTMENT]` $\to$ e.g., Department of Computer Science and Engineering
- `[INSERT UNIVERSITY]` $\to$ Your Institution Name
- `[INSERT CAMPUS/LOCATION]` $\to$ Campus City/State
- `[INSERT YEAR]` $\to$ e.g., 2026--2027

---

## 📊 Summary of Chapters Included

1. **Cover Page**: Academic university layout with course details, guide, and department emblem.
2. **Abstract**: Comprehensive summary of motivation, methodology, modules, and HCI evaluation.
3. **Chapter 1: Introduction**: Background of digital journaling, problem statement, objectives, and scope.
4. **Chapter 2: Literature Review & Existing Systems**: Comparative analysis of traditional paper, early digital diaries, and modern tools (Notion, Day One, Apple Journal, Google Keep).
5. **Chapter 3: Requirement Analysis**: Detailed functional requirements (FR-01 to FR-10), non-functional requirements (NFR-01 to NFR-06), hardware/software specifications, and user personas.
6. **Chapter 4: HCI Principles & Design Methodology**: In-depth mapping to all 10 of Nielsen's Usability Heuristics, Norman's Emotional Design triad, Gaver's auditory icons, and WCAG 2.1 accessibility.
7. **Chapter 5: System Design & Architecture**: High-level decoupled architecture diagram (TikZ), interaction flowchart (TikZ), routing model, and LocalStorage data schema.
8. **Chapter 6: UI/UX Design**: Scrapbook visual identity, five-tier typography hierarchy, color palette custom properties, and skeuomorphic papercraft components.
9. **Chapter 7: Implementation**: Module-by-module breakdown including Canvas image compression algorithms, procedural Web Audio synthesis, and countdown tickers with listings.
10. **Chapter 8: Testing & Evaluation**: System test cases (TC-01 through TC-15) covering functional, UI, accessibility, and navigation checks.
11. **Chapter 9: Results & Screenshots**: 9 properly captioned and cross-referenced authentic application figures.
12. **Chapter 10: Limitations**: Analysis of browser LocalStorage 5\,MB quota, device isolation, and client-side clock dependencies.
13. **Chapter 11: Future Scope**: Cloud sync with WebCrypto, freehand digital ink canvas, photobook compilation, and voice notes.
14. **Chapter 12: Conclusion**: Synthesis of findings and human-centered design reflection.
15. **References**: 14 IEEE citations covering foundational HCI textbooks, seminal papers, and official W3C web standards.
16. **Appendix**: Project directory structure, technology stack overview, and key implementation artifacts.
