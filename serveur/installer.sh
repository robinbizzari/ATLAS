#!/usr/bin/env bash
# Installe les articles du matin d'Atlas sur ce serveur (Linux). Fonctionne sans droits d'administrateur.
# Usage : bash installer.sh <adresse du site> <clé du serveur> <clé Gemini>
set -e
cd "$(dirname "$0")"
if [ $# -lt 3 ]; then echo "Usage : bash installer.sh <adresse du site> <clé du serveur> <clé Gemini>"; exit 1; fi
# Node.js 18+ : celui du système s'il convient, sinon une copie dans ~/.local/node (aucun besoin de sudo).
NODE="$(command -v node || true)"
if [ -z "$NODE" ] || [ "$("$NODE" -p 'process.versions.node.split(".")[0]')" -lt 18 ]; then
  NODE="$HOME/.local/node/bin/node"
  if [ ! -x "$NODE" ]; then
    case "$(uname -m)" in x86_64) ARCH=x64 ;; aarch64|arm64) ARCH=arm64 ;; *) echo "Processeur non pris en charge : $(uname -m)"; exit 1 ;; esac
    echo "Installation de Node.js dans ~/.local/node (sans sudo)…"
    mkdir -p "$HOME/.local/node"
    curl -fsSL "https://nodejs.org/dist/v22.12.0/node-v22.12.0-linux-$ARCH.tar.xz" | tar -xJ -C "$HOME/.local/node" --strip-components=1
  fi
fi
echo "Node.js : $("$NODE" --version)"
umask 077
printf 'ATLAS_URL=%s\nSERVEUR_CLE=%s\nGEMINI_API_KEY=%s\n' "$1" "$2" "$3" > .env
DOSSIER="$(cd .. && pwd)"
# Toutes les 15 min entre 4 h et 10 h (heure du serveur, UTC ou Paris) : matin.mjs --auto décide s'il faut lancer (6 h 30, ou rattrapage à 9 h 15).
LIGNE="*/15 4-9 * * * cd $DOSSIER && git pull -q; $NODE serveur/matin.mjs --auto >> serveur/matin.log 2>&1"
( crontab -l 2>/dev/null | grep -v "serveur/matin.mjs" || true; echo "CRON_TZ=Europe/Paris"; echo "$LIGNE" ) | awk '!(/^CRON_TZ=/ && seen++)' | crontab -
crontab -l | grep -q "serveur/matin.mjs" || { echo "✗ Le lancement automatique n'a pas pu être enregistré (crontab)."; exit 1; }
echo "✓ Installé : les articles seront préparés chaque matin dès 6 h 30 (heure de Paris), avec un rattrapage à 9 h 15 si rien n'a été publié."
[ "$4" = "--sans-essai" ] && exit 0
echo "Premier essai maintenant (plusieurs minutes)…"
"$NODE" matin.mjs
