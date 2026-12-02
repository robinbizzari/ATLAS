#!/usr/bin/env bash
# Installe les articles du matin d'Atlas sur ce serveur (Linux).
# Usage : bash installer.sh <adresse du site> <clé du serveur> <clé Gemini>
set -e
cd "$(dirname "$0")"
if [ $# -lt 3 ]; then echo "Usage : bash installer.sh <adresse du site> <clé du serveur> <clé Gemini>"; exit 1; fi
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 18 ]; then
  echo "Node.js 18 ou plus est nécessaire. Installation…"
  if command -v apt-get >/dev/null; then curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt-get install -y nodejs
  else echo "Installe Node.js 22 (https://nodejs.org) puis relance ce script."; exit 1; fi
fi
umask 077
printf 'ATLAS_URL=%s\nSERVEUR_CLE=%s\nGEMINI_API_KEY=%s\n' "$1" "$2" "$3" > .env
DOSSIER="$(cd .. && pwd)"
LIGNE="30 6 * * * cd $DOSSIER && git pull -q && /usr/bin/env node serveur/matin.mjs >> serveur/matin.log 2>&1"
( crontab -l 2>/dev/null | grep -v "serveur/matin.mjs" ; echo "CRON_TZ=Europe/Paris"; echo "$LIGNE" ) | awk '!(/^CRON_TZ=/ && seen++)' | crontab -
echo "✓ Installé : les articles seront préparés chaque matin à 6 h 30 (heure de Paris)."
echo "Premier essai maintenant (plusieurs minutes)…"
node matin.mjs
