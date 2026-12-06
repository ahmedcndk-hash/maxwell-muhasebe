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
curl -fsSL --retry 3 -o pdf.min.js https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js
curl -fsSL --retry 3 -o pdf.worker.min.js https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js
curl -fsSL --retry 3 -o tesseract.min.js https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js
# Sürüm bilgisi: uygulama bunu okuyup GitHub'daki son sürümle karşılaştırır
cd ..
printf '{"version":"%s","repo":"%s","date":"%s"}\n' "${APP_VERSION:-1.0.0}" "${GITHUB_REPOSITORY:-}" "$(date -u +%Y-%m-%d)" > build.json
cat build.json
ls -la lib
