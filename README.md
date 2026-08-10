# Video Editor & Visual Designer — Professional Portfolio

A cinematic, responsive, and modern personal portfolio website crafted specifically for a **Video Editor & Visual Designer**.

---

## 🌟 Key Features

1. **Cinematic Aesthetic & Identity**:
   - Deep charcoal/near-black theme with Ember Amber accent (`#ff5722`) and Cyan timecode indicators.
   - Interactive hero timeline playback micro-graphic with real-time timecode ticker, 24.00 FPS, 4K UHD, and ProRes 422 badges.
   - Modern typography using **Space Grotesk** and **Inter**.

2. **Selected Work (Dynamic Filterable Grid)**:
   - Filter by **All Work**, **Video Editing**, **Reels & Vertical**, **Social Media**, **Promotional**, **Graphic Design**, and **Posters**.
   - Intelligent aspect ratios: supports **9:16 vertical reels** for mobile/shorts and **16:9 widescreen** commercial edits.
   - Hover preview effects, duration badges, and tool tags.

3. **Goret's Cafe — Featured Client Case Study**:
   - Dedicated deep-dive section for client work with role panel, deliverables breakdown (*Reels, Posters, Promotional Graphics*), video player trigger, and visual gallery.

4. **More Edits & Design Work**:
   - Horizontal scroll strip for short-form 9:16 vertical reels.
   - Masonry layout for graphic design posters and Photoshop artwork with high-res lightbox viewer.

5. **Honest Skill Badges**:
   - Categorized as **Comfortable**, **Working Knowledge**, and **Basic** (no fake percentage bars).

6. **Creative Process & Services**:
   - 5-step workflow: `01 — Understand` → `02 — Plan` → `03 — Edit` → `04 — Polish` → `05 — Deliver`.
   - Clear service cards for Video Editing, Social Media Content, Poster & Graphic Design, and Visual Content.

7. **Portfolio Management CMS (IndexedDB Persistent Storage)**:
   - Open anytime by clicking the **CMS** button in the header or pressing <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>A</kbd> / <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>E</kbd>.
   - Add, edit, or delete projects.
   - Real drag-and-drop file upload for **MP4 / MOV videos** and **JPG / PNG / WEBP images** stored directly in your browser's persistent IndexedDB.
   - Update your profile name, title, bio, location, email, phone, and social handles without editing source code.
   - Upload and replace your downloadable **Resume PDF**.
   - Export and Import JSON backups anytime.
   - Pre-configured schema ready to connect to **Supabase** or **Firebase Storage**.

---

## 🚀 How to Run Locally

Simply double-click `index.html` in your file explorer to open it in any modern browser (Chrome, Edge, Firefox, Safari), or run a lightweight local server:

```bash
# Using Python
python -m http.server 3000

# Or using Node
npx serve .
```

---

## 📁 Project Structure

```
Video Editer Portfolio/
├── index.html           # Main portfolio webpage
├── styles/
│   ├── main.css         # Design system, cinematic theme, video layout styles
│   └── admin.css        # Portfolio CMS management modal styles
├── js/
│   ├── db.js            # IndexedDB persistent client storage & JSON export/import
│   ├── data.js          # Realistic seed dataset (Gorets Cafe, selected reels, posters)
│   ├── video-player.js  # Fullscreen video modal & custom playback controls
│   ├── admin.js         # CMS logic for adding/editing projects and uploading files
│   └── app.js           # UI controller, filtering, timecode ticker, contact form
└── README.md            # Documentation & usage guide
```
