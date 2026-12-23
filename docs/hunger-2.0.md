# Hunger 2.0

**Ziel:** Hunger läuft ohne Vercel nur über GitHub Pages und Supabase. Bedienung und Aussehen werden aufgefrischt.

## Entscheidungen
- **Hosting:** GitHub Pages per Actions. Relative Pfade (`base: './'`) und Adressen mit `#`, dadurch läuft derselbe Build unter `/hunger/` und an der Wurzel einer Subdomain. Verworfen: `404.html`-Trick (liefert Status 404), Neubau in TypeScript/Tailwind (viel Arbeit ohne sichtbaren Nutzen).
- **Datenbank:** Rezepte und Favoriten unverändert. Neu ist nur die Tabelle `drafts` für Entwürfe (`docs/entwuerfe.sql`), jeder sieht nur die eigenen.
- **Zugriff:** Lesen ohne Anmeldung, damit geteilte Links funktionieren. Anlegen, Bearbeiten, Löschen und Favoriten nur mit Anmeldung.
- **Formkarte:** „Neu“ und „Bearbeiten“ liegen als Karte über der aktuellen Seite (`?form=neu`, `?form=bearbeiten`). Die Zurück-Taste schließt sie.
- **Entwürfe:** Ein neues Rezept speichert sich beim Tippen, beim Schließen und beim Wechsel in eine andere App selbst als Entwurf im Konto. Entwürfe stehen auf der Startseite über den Rezepten und verschwinden, sobald das Rezept gespeichert ist. Klappt das Speichern nicht, fragt die Karte vor dem Schließen nach. Beim Bearbeiten vorhandener Rezepte gibt es keinen Entwurf, nur die Rückfrage. Verworfen: Speichern nur auf dem Gerät (kein Wechsel zwischen Handy und Rechner, Safari löscht solche Daten nach einer Weile).
- **Einkaufen:** Schalter an den Zutaten. Abhaken, was da ist; der Rest geht zeilenweise in die Zwischenablage. Zwischenüberschriften werden nicht kopiert, Haken nicht gespeichert.
- **Portionsrechner:** rechnet beim Anzeigen um, am Rezept selbst ändert sich nichts. Steht „Für 4 Brötchen:“ in der ersten Zutatenzeile, erscheint ein Zähler, sonst feste Faktoren. Im Formular ist das ein eigenes Feld („Ergibt“), gespeichert wird es weiter als erste Zutatenzeile, damit die Datenbank keine neue Spalte braucht. Eine angetippte Menge lässt sich eingeben, der Rest passt sich an. Unklare Mengen bleiben stehen und werden markiert. Zeiten und Mengen im Zubereitungstext werden nicht umgerechnet.
- **Kochmodus:** `?kochen` über dem Rezept, Schritte zum Abhaken, Display bleibt an (Wake Lock). Haken und Menge bleiben zwölf Stunden auf dem Gerät gemerkt, weil Android Seiten im Hintergrund beendet. Ist alles abgehakt, beginnt das Rezept beim nächsten Mal von vorn.
- **Timer im Kochmodus:** verworfen. Web-Apps laufen im Hintergrund nicht zuverlässig weiter, die Android-Uhr lässt sich aus dem Browser nicht starten, und eine Push-Nachricht überhört man in der Küche leicht. Der Timer des Handys kann es besser.
- **Offline lesen:** Texte aller Rezepte liegen in localStorage, App und angesehene Fotos merkt sich `src/server/sw.js`. Mit Netz kommt immer der neueste Stand. Bearbeiten geht nur mit Netz.
- **Teilen:** Links heißen `/rezept/gulasch`. `src/server/teilen.php` liefert Titel und Foto für die Vorschau in WhatsApp & Co. und leitet Menschen in die App weiter. Braucht PHP, deshalb nur auf dem Webspace; auf GitHub Pages wird der normale Link geteilt.
- **Kochen-Knopf:** am Handy schwebend unten rechts, am Rechner im Kopfbild. Verworfen: neben „Zubereitung“ (klebte auf der Trennlinie und war erst nach allen Zutaten erreichbar).
- **Übergänge:** nur, wo sie etwas erklären. Das Foto der Kachel wächst zum Kopfbild und zurück (View Transitions, dafür `createHashRouter`), umgerechnete Mengen leuchten kurz auf, der nächste Schritt rückt beim Kochen nach oben. Bei „Bewegung reduzieren“ am Gerät entfallen die Bewegungen.
- **Suche:** Titel, Tags und Zutaten, in dieser Reihenfolge. Versteht Umlaute, Mehrzahl und andere Namen (Huhn/Hähnchen, Nudeln/Spaghetti; Liste `OTHER_NAMES` in `src/lib/recipe.js`). Tippfehler zählen nur, wenn es keinen genauen Treffer gibt.
- **Eingefügte Listen:** Aufzählungszeichen und Schrittnummern fallen beim Speichern weg.
- **Löschen mit „Rückgängig“:** Das Rezept verschwindet sofort aus der Ansicht, in der Datenbank wird es erst nach zehn Sekunden oder beim Wechsel in eine andere App gelöscht. Wird die Seite vorher neu geladen, läuft die restliche Zeit weiter. Wird sie geschlossen, holt die App das Löschen beim nächsten Öffnen nach (`src/lib/deletion.js`). Meldungen laufen über `showToast` in `src/lib/toast.js`.
- **Foto entfernen:** leert nur das Feld am Rezept. Die Bilddatei bleibt im Speicher, wie beim Austauschen auch.
- **Tastatur und Vorlesefunktion:** Nach einem Seitenwechsel geht der Fokus auf die Überschrift, nach dem Zurückgehen auf die geöffnete Kachel, nach dem Schließen einer Karte auf den Knopf davor (`src/lib/focus.js`). Der Browser-Tab zeigt den Namen der Seite.
- **Gestaltung:** Drei Radien (8 px Bedienelemente, 12 px Flächen, 20 px große Karten), ganz rund ist nur, was schwebt, plus Schalter. Sechs Schriftgrößen. Beides steht oben in `src/App.css` als Variable, andere Werte bitte nicht einführen (einzige Ausnahme: Kästchen zum Abhaken mit 6 px). Zwei Schatten: `--shadow` für Liegendes, `--shadow-float` für Schwebendes. Tags auf Kacheln und im Kopfbild sind Text, weil man sie dort nicht antippen kann. Die untere Leiste ist im hellen Modus hell, damit „Kochen“ als einziger goldener Knopf auffällt.
- **Große Schrift:** Die Grundschrift steht in Prozent, damit die Einstellung des Browsers gilt. Unter 19,9em Breite zeigt das Kopfbild keine Tags und einen kleineren Titel.
- **Startseite (Handy):** Rezeptkacheln über die ganze Breite, Filter in einer Zeile, Logout im Profil oben rechts. Die lange Liste ist gewollt, sie ist zum Stöbern da. Fotos laden erst beim Scrollen.
- **Dunkelmodus:** Auswahl Auto, Hell oder Dunkel, gespeichert pro Gerät. Auto folgt der Einstellung des Geräts. Alle Farben stehen oben in `App.css`.
- **Adresse eines Rezepts** bleibt beim Umbenennen gleich, damit geteilte Links gültig bleiben.

## Betrieb
- **Adresse:** `hunger.sebastianmeger.de` auf eigenem Webspace. Jeder Push auf `main` testet, baut und lädt die App per `scripts/webspace.sh` hoch (Secrets `FTP_SERVER`, `FTP_USER`, `FTP_PASSWORD`). Verworfen: CNAME auf GitHub Pages (Tarif ohne DNS-Einstellungen).
- **GitHub Pages:** bekommt denselben Stand als Ausweichadresse.
- **Vercel:** liefert die App nicht mehr aus, sondern leitet alte Links auf die neue Adresse weiter (`vercel.json`). Kann gelöscht werden, sobald niemand die alten Links mehr nutzt.
