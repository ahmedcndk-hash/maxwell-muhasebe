#!/usr/bin/env bash
# Firebase ve PDF kütüphanelerini uygulamanın içine indirir (çevrimdışı açılış için).
set -euo pipefail
D="$(cd "$(dirname "$0")/.." && pwd)/app/src/main/assets/www/lib"
mkdir -p "$D"
cd "$D"
for f in firebase-app-compat firebase-auth-compat firebase-firestore-compat; do
  curl -fsSL --retry 3 -o "$f.js" "https://www.gstatic.com/firebasejs/10.12.2/$f.js"
done
curl -fsSL --retry 3 -o html2canvas.min.js https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js
curl -fsSL --retry 3 -o jspdf.umd.min.js https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js
ls -la
