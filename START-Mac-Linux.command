#!/bin/bash
# Uruchamia grę. Gdy brakuje Node.js, pobiera go do folderu gry, bez instalowania w systemie.
cd "$(dirname "$0")" || exit 1
NODE=node; V=v22.24.0
if ! command -v node >/dev/null; then
  NODE=silnik/bin/node
  if [ ! -x "$NODE" ]; then
    case "$(uname -s)" in Darwin) OS=darwin;; *) OS=linux;; esac
    case "$(uname -m)" in arm64|aarch64) A=arm64;; *) A=x64;; esac
    echo "Pierwsze uruchomienie: pobieram silnik gry. To potrwa chwilę."
    mkdir -p silnik && curl -L --fail --progress-bar "https://nodejs.org/dist/$V/node-$V-$OS-$A.tar.gz" | tar xz -C silnik --strip-components 1 || { echo "Nie udało się pobrać. Sprawdź internet i spróbuj ponownie."; rm -rf silnik; read -r; exit 1; }
  fi
fi
"$NODE" server/server.js
