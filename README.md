# Vince Capin | Software Engineer Portfolio

A responsive, multi-page portfolio for a software engineer. Dark by default with a light theme, a floating pill navigation, and a teal accent drawn from circuit boards and terminals.

## Concept

The site is built around a simple idea: show the work, not just list it.

- **Home:** A short introduction, quick stats, selected projects, and a `Ctrl/Cmd + K` search palette for jumping anywhere.
- **About:** Background, working principles, education, and interests.
- **Projects:** An interactive project inspector with deep links, SVG diagrams, architecture flows, and links.
- **Experience:** Roles at Synacy and Sultan Kudarat State University, plus highlights and education.
- **Skills:** A categorized toolbox, awards, and evidence of where each technology has been used.
- **Contact:** Email with click-to-copy, GitHub, résumé, availability, and a short FAQ.

## Tech Stack

- **Structure:** HTML5, six linked pages
- **Styling:** CSS3 (custom properties, Grid, Flexbox, `clamp()` for fluid sizing)
- **Behavior:** Vanilla JavaScript, no build step
- **Typography:** *Inter* for UI and *JetBrains Mono* for technical labels

## Palette

- **Background:** Near-black (`#0a0a0c`) in dark mode, warm paper (`#f5f5f2`) in light mode
- **Text:** Warm off-white in dark mode, near-black in light mode
- **Accents:** Teal (`#5ed6c2`) and amber (`#e8b04b`) for first-place awards

## Features

- **Responsive layout:** Tested at mobile, tablet, and desktop widths.
- **Theme toggle:** Persists the chosen theme in `localStorage` under `vc-theme`.
- **Search palette:** `Ctrl/Cmd + K` on the home page, with keyboard navigation and a live result count.
- **Project deep links:** Open a specific project with `projects.html?project=citizen-platform`, `?project=fish-feeder`, or `?project=dsp-trainer`.
- **Accessible interactions:** Tabs support arrow keys, Home, and End; FAQ uses native `<details>`; copy-email includes a fallback; focus states and reduced-motion support are included.
- **Scroll reveals:** Sections appear as they enter the viewport, with a timeout fallback.

## Project Structure

- `index.html` — Home
- `about.html` — About
- `projects.html` — Projects
- `experience.html` — Experience
- `skills.html` — Skills
- `contact.html` — Contact
- `styles.css` — Design system, layout, and responsive rules
- `script.js` — Theme, search, project tabs, copy-to-clipboard, and reveal logic
- `favicon.svg` — Site icon
- `assets/RESUME - Vince Capin.pdf` — Downloadable résumé

All pages share the same header, navigation, footer, theme bootstrap script, and font imports.

## Local Setup

### Option 1: Direct Open

1. Download or clone the repository.
2. Open `index.html` in a modern browser.

### Option 2: VS Code Live Server

1. Open the project folder in VS Code.
2. Install the **Live Server** extension.
3. Click **Go Live** and open the shown URL.

### Option 3: Python HTTP Server

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Customization

- **Colors and spacing:** Update the custom properties in `:root` and `[data-theme="light"]` in `styles.css`.
- **Content:** Edit the matching HTML page. Shared navigation and footer markup is duplicated across pages by design, since there is no build step.
- **Search entries:** Update the `searchIndex` array in `script.js`.
- **Theme storage key:** Change `vc-theme` in both the inline head script and `script.js` if needed.
