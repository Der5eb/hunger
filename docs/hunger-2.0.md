# Hunger 2.0

**Ziel:** Hunger läuft ohne Vercel nur über GitHub Pages und Supabase. Bedienung und Aussehen werden aufgefrischt.

## Entscheidungen
- **Hosting:** GitHub Pages per Actions. Relative Pfade (`base: './'`) und Adressen mit `#`, dadurch läuft derselbe Build unter `/hunger/` und an der Wurzel einer Subdomain. Verworfen: `404.html`-Trick (liefert Status 404), Neubau in TypeScript/Tailwind (viel Arbeit ohne sichtbaren Nutzen).
- **Datenbank:** Rezepte und Favoriten unverändert. Neu ist nur die Tabelle `drafts` für Entwürfe (`docs/entwuerfe.sql`), jeder sieht nur die eigenen.
- **Zugriff:** Lesen ohne Anmeldung, damit geteilte Links funktionieren. Anlegen, Bearbeiten, Löschen und Favoriten nur mit Anmeldung.
- **Formkarte:** „Neu“ und „Bearbeiten“ liegen als Karte über der aktuellen Seite (`?form=neu`, `?form=bearbeiten`). Die Zurück-Taste schließt sie.
- **Entwürfe:** Ein neues Rezept speichert sich beim Tippen, beim Schließen und beim Wechsel in eine andere App selbst als Entwurf im Konto. Entwürfe stehen auf der Startseite über den Rezepten und verschwinden, sobald das Rezept gespeichert ist. Klappt das Speichern nicht, fragt die Karte vor dem Schließen nach. Beim Bearbeiten vorhandener Rezepte gibt es keinen Entwurf, nur die Rückfrage. Verworfen: Speichern nur auf dem Gerät (kein Wechsel zwischen Handy und Rechner, Safari löscht solche Daten nach einer Weile).
- **Einkaufen:** Schalter an den Zutaten. Abhaken, was da ist; der Rest geht zeilenweise in die Zwischenablage. Zwischenüberschriften werden nicht kopiert, Haken nicht gespeichert.
- **Portionsrechner:** rechnet beim Anzeigen um, gespeichert wird nichts. Steht „Für 4 Brötchen:“ in der ersten Zutatenzeile, erscheint ein Zähler, sonst feste Faktoren. Eine angetippte Menge lässt sich eingeben, der Rest passt sich an. Unklare Mengen bleiben stehen und werden markiert. Zeiten und Mengen im Zubereitungstext werden nicht umgerechnet.
- **Kochmodus:** `?kochen` über dem Rezept, Schritte zum Abhaken, Display bleibt an (Wake Lock).
- **Kochen-Knopf:** am Handy schwebend unten rechts, am Rechner im Kopfbild. Verworfen: neben „Zubereitung“ (klebte auf der Trennlinie und war erst nach allen Zutaten erreichbar).
- **Übergänge:** nur, wo sie etwas erklären. Das Foto der Kachel wächst zum Kopfbild und zurück (View Transitions, dafür `createHashRouter`), umgerechnete Mengen leuchten kurz auf, der nächste Schritt rückt beim Kochen nach oben. Bei „Bewegung reduzieren“ am Gerät entfallen die Bewegungen.
- **Suche:** Titel und Zutaten, Titel zuerst.
- **Startseite (Handy):** Rezeptkacheln über die ganze Breite, Filter in einer Zeile, Logout im Profil oben rechts.
- **Dunkelmodus:** Auswahl Auto, Hell oder Dunkel, gespeichert pro Gerät. Auto folgt der Einstellung des Geräts. Alle Farben stehen oben in `App.css`.
- **Adresse eines Rezepts** bleibt beim Umbenennen gleich, damit geteilte Links gültig bleiben.

## Betrieb
- **Adresse:** `hunger.sebastianmeger.de` auf eigenem Webspace. Jeder Push auf `main` testet, baut und lädt die App per `scripts/webspace.sh` hoch (Secrets `FTP_SERVER`, `FTP_USER`, `FTP_PASSWORD`). Verworfen: CNAME auf GitHub Pages (Tarif ohne DNS-Einstellungen).
- **GitHub Pages:** bekommt denselben Stand als Ausweichadresse.
- **Vercel:** liefert die App nicht mehr aus, sondern leitet alte Links auf die neue Adresse weiter (`vercel.json`). Kann gelöscht werden, sobald niemand die alten Links mehr nutzt.
