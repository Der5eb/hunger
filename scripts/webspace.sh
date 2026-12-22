#!/usr/bin/env bash
# Lädt dist/ per verschlüsseltem FTP auf den Webspace. Braucht FTP_SERVER, FTP_USER und FTP_PASSWORD.
# Der FTP-Zugang muss direkt im Ordner der Subdomain landen.
set -euo pipefail
cd "$(dirname "$0")/../dist"

# Zugangsdaten gehen über eine Konfiguration an curl, damit sie nicht in der Prozessliste stehen.
login() {
  printf 'user = "%s"\n' "$(printf '%s' "$FTP_USER:$FTP_PASSWORD" | sed 's/[\\"]/\\&/g')"
}
ftp() { curl -sS --ssl-reqd --connect-timeout 20 --max-time 300 --config <(login) "$@"; }

# Schutz vor dem falschen Ordner: Liegen hier andere Ordner, gehört der Zugang nicht nur zu Hunger.
listing=$(ftp "ftp://$FTP_SERVER/")
if echo "$listing" | tr -d '\r' | grep '^d' | grep -vE ' (\.|\.\.|assets|\.well-known)$' > /dev/null; then
  echo "Abbruch: Im Zielordner liegen fremde Ordner. Bitte den FTP-Zugang auf den Hunger-Ordner beschränken."
  exit 1
fi

# index.html fast zuletzt, damit die Seite nie auf Dateien verweist, die noch fehlen.
# sw.js danach, damit es sich für das Lesen ohne Netz nur die neue Seite merkt.
# Alte Dateien in assets/ bleiben liegen: Wer die App gerade offen hat, braucht sie noch.
args=()
while IFS= read -r file; do
  args+=(-T "$file" "ftp://$FTP_SERVER/${file#./}")
done < <(find . -type f ! -name .DS_Store ! -path ./index.html ! -path ./sw.js; echo ./index.html; echo ./sw.js)
ftp --fail-early --ftp-create-dirs "${args[@]}"
echo "$((${#args[@]} / 3)) Dateien hochgeladen."
