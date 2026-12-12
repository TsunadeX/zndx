#!/bin/sh
cd "$(dirname "$0")"
echo "RAR86G laeuft auf http://localhost:8686  (Strg+C zum Beenden)"
( sleep 1; open http://localhost:8686 2>/dev/null || xdg-open http://localhost:8686 2>/dev/null ) &
python3 -m http.server 8686
