#!/usr/bin/env sh
cd "$(dirname "$0")" || exit 1
if command -v xdg-open >/dev/null 2>&1; then xdg-open "$PWD/JUGAR.html"; else printf 'Abre %s/JUGAR.html en el navegador.\n' "$PWD"; fi
