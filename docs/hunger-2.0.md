# Hunger 2.0

**Ziel:** Hunger läuft ohne Vercel nur über GitHub Pages und Supabase. Bedienung und Aussehen werden aufgefrischt.

## Entscheidungen
- **Hosting:** GitHub Pages per Actions. Relative Pfade (`base: './'`) und Adressen mit `#`, dadurch läuft derselbe Build unter `/hunger/` und an der Wurzel einer Subdomain. Verworfen: `404.html`-Trick (liefert Status 404), Neubau in TypeScript/Tailwind (viel Arbeit ohne sichtbaren Nutzen).
- **Datenbank:** unverändert. Kein neues Schema, keine neuen Zugriffsregeln.
- **Zugriff:** Lesen ohne Anmeldung, damit geteilte Links funktionieren. Anlegen, Bearbeiten, Löschen und Favoriten nur mit Anmeldung.
- **Formkarte:** „Neu“ und „Bearbeiten“ liegen als Karte über der aktuellen Seite (`?form=neu`, `?form=bearbeiten`). Die Zurück-Taste schließt sie.
- **Einkaufen:** Schalter an den Zutaten. Abhaken, was da ist; der Rest geht zeilenweise in die Zwischenablage. Zwischenüberschriften werden nicht kopiert, Haken nicht gespeichert.
- **Portionsrechner:** rechnet beim Anzeigen um, gespeichert wird nichts. Steht „Für 4 Brötchen:“ in der ersten Zutatenzeile, erscheint ein Zähler, sonst feste Faktoren. Eine angetippte Menge lässt sich eingeben, der Rest passt sich an. Unklare Mengen bleiben stehen und werden markiert. Zeiten und Mengen im Zubereitungstext werden nicht umgerechnet.
- **Kochmodus:** `?kochen` über dem Rezept, Schritte zum Abhaken, Display bleibt an (Wake Lock).
- **Kochen-Knopf:** am Handy schwebend unten rechts, am Rechner im Kopfbild. Verworfen: neben „Zubereitung“ (klebte auf der Trennlinie und war erst nach allen Zutaten erreichbar).
- **Übergänge:** nur, wo sie etwas erklären. Das Foto der Kachel wächst zum Kopfbild und zurück (View Transitions, dafür `createHashRouter`), umgerechnete Mengen leuchten kurz auf, der nächste Schritt rückt beim Kochen nach oben. Bei „Bewegung reduzieren“ am Gerät entfallen die Bewegungen.
- **Suche:** Titel und Zutaten, Titel zuerst.
- **Startseite (Handy):** Rezeptkacheln über die ganze Breite, Filter in einer Zeile, Logout im Profil oben rechts.
- **Dunkelmodus:** folgt automatisch der Einstellung des Geräts, alle Farben stehen oben in `App.css`.
- **Adresse eines Rezepts** bleibt beim Umbenennen gleich, damit geteilte Links gültig bleiben.

## Umstellung
1. Branch `hunger-2.0` läuft auf GitHub Pages (Testadresse). Vercel baut weiter nur `main` und bleibt unverändert online.
2. Endgültige Adresse ist `hunger.sebastianmeger.de` auf eigenem Webspace: HTTPS einschalten, eigener FTP-Zugang nur für diesen Ordner, Secrets `FTP_SERVER`, `FTP_USER`, `FTP_PASSWORD` bei GitHub. Danach lädt jeder Push die App per `scripts/webspace.sh` hoch. Verworfen: CNAME auf GitHub Pages (Tarif ohne DNS-Einstellungen).
3. Zu zweit testen.
4. In Supabase die Site-URL umstellen, Vercel trennen, Branch nach `main` übernehmen.
