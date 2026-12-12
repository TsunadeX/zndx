# RAR86G Website (v2)

Statische Seite, kein Build-Schritt nötig.

## Lokal starten
- **Einfachste Variante:** `index.html` doppelklicken. Funktioniert direkt im Browser.
- **Als lokaler Server (empfohlen, wie später online):**
  - Windows: `start-windows.bat` doppelklicken
  - macOS/Linux: `./start-mac-linux.sh`
  - Dann http://localhost:8686 öffnen. Braucht Python 3.

## Struktur
- `index.html` – Intro (Logo-Outline-Animation), Über (Black-Void-Animation), Projekt ROOT86 mit interaktiver Konsolen-Demo, Footer
- `downloads.html` – Downloads mit Filter
- `assets/css/style.css`, `assets/js/main.js` – Styles und Animationen
- `assets/css/root86.css`, `assets/js/root86.js` – ROOT86-Showcase (simulierte Daten, 5 Fenster)
- `assets/js/realm.js` – Abschnitt „Welcome to RAR86G realm“: Titel mit fließender Topografie (Logo-Pfad unverändert)
- `assets/js/mascot.js` + `mascot-3d.js` – 3D-Maskottchen (Realm + More soon), Quelle in `tools/mascot/`
- `assets/js/cursor.js` – eigener Cursor (nur mit Maus, auf Touch-Geräten aus)
- `assets/img/` – Logo (1:1 aus dem Original vektorisiert, nicht neu gezeichnet)
- `assets/downloads/` – Dateien, die auf der Downloads-Seite angeboten werden

## Inhalte ändern
- Projekte: aktuell nur ROOT86 (`<section class="work">` in `index.html`). Demo-Daten stehen oben in `assets/js/root86.js`.
- Downloads: in `downloads.html` ein `<li class="dl__item">` kopieren, Datei in `assets/downloads/` legen und `href` setzen.
- Später online: Ordner einfach auf einen beliebigen Static-Host hochladen (z. B. Netlify, Cloudflare Pages, GitHub Pages).
