# RAR86G Website (v2)

Statische Seite, kein Build-Schritt nötig.

## Lokal starten
- **Einfachste Variante:** `index.html` doppelklicken. Funktioniert direkt im Browser.
- **Als lokaler Server (empfohlen, wie später online):**
  - Windows: `start-windows.bat` doppelklicken
  - macOS/Linux: `./start-mac-linux.sh`
  - Dann http://localhost:8686 öffnen. Braucht Python 3.

## Struktur
- `index.html` – Intro (Logo-Outline-Animation), Über (Black-Void-Animation), Raw Launcher (Fenster zum Durchklicken), Zazastan (Bilder, interaktive Karte, Updates), Footer
- `downloads.html` – Downloads mit Filter
- `assets/css/style.css`, `assets/js/main.js` – Styles und Animationen
- `assets/css/projects.css`, `assets/js/projects.js` – Raw Launcher und Zazastan (Orte der Karte stehen in `projects.js`, x/z sind Spielkoordinaten)
- `assets/img/launcher/`, `assets/img/zazastan/` – Launcher-Screenshots und Bilder aus dem Spiel
- `assets/js/gate.js` – Download-Fenster (Vendor, Beta Tester Pass)
- `assets/js/realm.js` – Abschnitt „Welcome to RAR86G realm“: Titel mit fließender Topografie (Logo-Pfad unverändert)
- `assets/js/mascot.js` + `mascot-3d.js` – 3D-Maskottchen (Realm + More soon), Quelle in `tools/mascot/`
- `assets/js/cursor.js` – eigener Cursor (nur mit Maus, auf Touch-Geräten aus)
- `assets/img/` – Logo (1:1 aus dem Original vektorisiert, nicht neu gezeichnet)
- `assets/downloads/` – Dateien, die auf der Downloads-Seite angeboten werden

## Inhalte ändern
- Projekte: `#launcher` und `#zazastan` in `index.html`.
- Downloads: in `downloads.html` ein `<li class="dl__item">` kopieren, Datei in `assets/downloads/` legen und `href` setzen.
- Launcher-Download: Installer als Release-Datei in diesem Repo (Tag `raw-launcher-<version>`), Version und Größe in `downloads.html` anpassen, dann den Link mit dem Beta Tester Pass verschlüsseln: `BETA_PASS='…' node tools/lock-download.mjs <Link zur exe>`. Den Pass nie ins Repo schreiben, es ist öffentlich.
- Später online: Ordner einfach auf einen beliebigen Static-Host hochladen (z. B. Netlify, Cloudflare Pages, GitHub Pages).
