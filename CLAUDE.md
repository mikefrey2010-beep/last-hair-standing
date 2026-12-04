# Last Hair Standing

Antworte dem User immer auf **Deutsch (Schweizer Schreibweise: «ss» statt «ß»)**.

## Das Spiel

Ein 2D-Plattform-Brawler (Party-Fighter) im Comic-Stil für 2–6 Spieler.

- **Held:** Harry Hairison, ein eigener Cartoon-Held mit roter eckiger Brille.
- **Gegner:** Auf jeder Map gibt es einen anderen Bösewicht mit eigener Waffe, zum Beispiel Evil Santa oder Mr. Aerosol.
- **Ziel:** Der Bösewicht will Harrys Haare. Jeder Treffer kostet Harry Haare, und wer alle verliert, ist «BALD». Harry wehrt sich mit map-spezifischen Fähigkeiten aus Orbs.
- **Bewegung:** Laufen, Springen, Walljump, Slide, Ziplines und Map-Gadgets wie Förderbänder, Friseurstühle oder Föhne.

**Modi:**
- Versus (1v1 bis 3v3)
- Boss Rush
- Survival (das ist der einzige Modus mit Timer)
- Wig Heist
- Co-op Boss (nur online)
- dazu ein interaktives Tutorial

**10 Maps:** Ski Resort (snow), Forest, House, Hell, Underwater City (sea), City, Sketch, Heaven, Hairspray Factory, Barber Shop (Final Boss).

**Ab 1 Minute pro Runde:**
- Alle 25 s kommt eine Naturkatastrophe, die zur Map passt.
- Alle 15 s bekommt ein zufälliger Spieler einen OP-Boost.

**Meta-Systeme:**
- XP, Level und Prestige
- über 140 Achievements (basic, advanced, hard, secret)
- Daily-, Weekly- und Monthly-Quests
- Saisonpass mit 30 Stufen, der jeden Monat neu startet
- Sammelalbum mit 70 Karten
- Glücksrad
- Shop mit Haaren, Haarfarben, Brillen, Outfits, Bösewicht-Skins, Emotes und Siegerposen
- Profil, Titel und Statistiken
- Replay nach dem Match (überspringbar)

## Technik

- **Eine einzige Datei:** `last-hair-standing.html`, rund 5500 Zeilen. HTML, CSS und reines JavaScript ohne Framework und ohne Build-Schritt.
- **Grafik:** Canvas 2D, intern 1280×720 Pixel und skaliert. Alles wird per Code gezeichnet, es gibt keine Bilddateien.
- **Spiel-Loop:** `frame()` läuft über `requestAnimationFrame` und ruft `tick()` mit fester Rate auf (60 Hz, über acc/STEP) und dazu `render()`.
- **Audio:** Web Audio API. Jede Map hat ihre eigene, per Code erzeugte Chiptune.
- **Online:** PeerJS 1.5.4 (WebRTC). Es wird zur Laufzeit von einem CDN geladen (unpkg, jsdelivr oder cdnjs als Fallbacks), also braucht man Internet. Der Host simuliert das Spiel, die Gäste bekommen Snapshots (`hostSendState` → `applyState`, `packObj`, Felder in `F_SKIP` werden nicht gesendet).
- **Speichern:** `localStorage` über den Wrapper `store.get/store.set` mit dem Präfix `lhs_`.
- **Eingabe:** Tastatur (bis zu 2 Spieler an einer Tastatur), Gamepads und Touch.

## Projektstruktur

| Datei | Zweck |
|---|---|
| `last-hair-standing.html` | das ganze Spiel |
| `CLAUDE.md` | diese Projekt-Doku |
| `.gitignore` | Ausschlüsse für Git |

**Abschnitte in der HTML-Datei** (jeweils mit `// =====`-Überschriften, Zeilennummern ungefähr):
- `<style>`: Menü-CSS
- HTML-Menüs (`#scr-main`, `#scr-modes`, `#scr-shop` …)
- `<script>` ab Zeile ~570:
  - Setup, Harrys Fähigkeiten (`AB_SET`) und Audio
  - **THEMES/MAPS** (~690)
  - Hintergründe (`BG_DRAW`)
  - Welt zeichnen (`GROUND_STYLE`, `PLAT_COL`) und Map-Gadgets
  - Geheimsterne und Easter Eggs
  - Bösewicht-Sprüche (`QUOTES`) und Replay
  - **Naturkatastrophen und OP-Boosts** (`DISASTERS`, `OPS`)
  - Orbs
  - **Fighter-Klasse** (gemeinsame Physik, ~1700)
  - `Brille` (Harry) mit Frisuren und Outfits
  - **Villain-Klasse** (~2200) mit Geschossen, Fallen, Partikeln und HUD
  - Stats (`ST0`) und Slow-Motion
  - **Achievements** (`ACHS`) und Quests (`QUESTS`)
  - Bösewicht-Skins (`VSKINS`), Wig Heist und Tutorial
  - Game Flow (`startMatch`, `roundWon`, `endMatch`)
  - Bots (KI) und Musik-Sequencer
  - **Online** (PeerJS, ~4260)
  - Menüs (~4460)
  - XP und Level, Haarfarben (`DYES`), Emotes, Brillen und Posen (`GLASSES`, `POSES`)
  - Saisonpass, Album, Prestige und Glücksrad
  - Profilkarte und Trophäen-Screen
  - Ladebildschirm (`SP`)

**Eine neue Map braucht Einträge in allen nach Theme sortierten Objekten:**
- `AB_SET`, `THEMES`, `BG_DRAW`, `GROUND_STYLE`, `PLAT_COL`
- Zipline-Farbe, `ARM_COL`/`HAND_COL`
- `VILLAIN_BODY`, `WEAPON`, `THROW_DRAW`, `SHOT_DRAW`, `TRAP_DRAW`
- `HEAD_TOP`/`EYE_Y`, `SONG_DEF`, `ACCENT`
- `DISASTERS`, `QUOTES`

**Die Barber-Map muss in `THEMES` immer an LETZTER Stelle stehen**, weil der Final Boss über `BOSS_N()=THEMES.length-1` bestimmt wird.

## Starten

- **Spielen:** `last-hair-standing.html` im Browser öffnen (Edge oder Chrome) per Doppelklick. Es muss **nichts installiert** werden.
- **Online-Modus:** braucht Internet für PeerJS und den Signal-Server.
- **Geplant:** eine Windows-App mit Electron. Dafür muss **Node.js (LTS)** installiert sein (siehe nächste Schritte).

## Testen (Hinweise für Claude)

- **Kein Node.js und kein Python auf dem Arbeitslaptop.** Zuhause ist es nach der Installation vorhanden.
- **Im Claude-Browser-Pane** wird die Datei als `data:`-URL geladen, deshalb gibt es kein `localStorage` und kein Netzwerk.
  - `store` per Mock ersetzen: `const M={}; store.get=(k,d)=>k in M?JSON.parse(M[k]):d; store.set=(k,v)=>{M[k]=JSON.stringify(v)}`
  - Ladebildschirm ausblenden: `SP.on=false; document.getElementById('splash').style.display='none'`
- **Syntax prüfen:** `new Function(scriptText)`.
- **Ohne Bildschirm testen:** `startMatch(...)`, dann `hideBrief(); state='play'` und danach `tick()` und `render()` manuell aufrufen.
- **Online testen:** Iframes mit einer Mock-`Peer`-Klasse verwenden.
- **Achtung bei `sed`:** Im Ersetzungsteil steht `&` für den gefundenen Text. Danach immer mit `grep -n '^&$'` nach verirrten Zeilen suchen.

## Was fertig ist und funktioniert

- **Spielinhalt:** alle 10 Maps, alle Modi, Bots, lokales Multiplayer bis 6 Spieler und Online-Lobby mit Code
- **Systeme:** Shop und Kosmetik, Achievements, Quests, Saisonpass, Album, Prestige, Glücksrad, Replay und Siegerposen
- **Einstellungen:** Performance-Modus und FPS-Anzeige (Settings → Options)
- **Hauptmenü:** Unten gibt es kleine Icon-Buttons für Wheel, Season, Album, Quests, Awards und Stats.

## Bekannte Bugs und offene Probleme

1. **Rechts laufen und springen geht manchmal nicht** (vor allem als Bösewicht auf Tastatur 2).
   - Mit echten Tastenevents getestet: Der Code verhält sich links und rechts gleich.
   - Wahrscheinlich ist es **Keyboard-Ghosting** der Laptop-Tastatur.
   - Mit anderer Tastatur oder Gamepad testen. Ausweich-Sprungtasten: rechte Shift, rechte Ctrl, Numpad 0.
   - Den Code nur ändern, wenn sich der Bug dort wirklich zeigt.
2. **Lag nach einigen Minuten** auf dem Laptop.
   - Ein 5-Minuten-Test lief stabil (tick ~0.1 ms, render ~2 ms).
   - In der Electron-App mit der FPS-Anzeige nachmessen.
3. **Noch nie mit echten Mitspielern getestet:** Co-op Boss online.

## Nächste Schritte (priorisiert)

1. **Windows-App (.exe) mit Electron und electron-builder:** Setup.exe, App-Icon, Desktop- und Startmenü-Eintrag, eigenes Fenster.
   - Node.js zuerst installieren und den User **vorher fragen**.
   - Eine unsignierte .exe löst eine SmartScreen-Warnung aus («Weitere Informationen → Trotzdem ausführen»).
2. **Speicherstand-Export und -Import** (Code oder Datei), weil die App ein eigenes `localStorage` hat.
3. **Canvas in voller HiDPI-Auflösung zeichnen** (wie der Ladebildschirm) und dann die Performance prüfen.
4. **Lag-Test in der App** mit der FPS-Anzeige.
5. **Weitere Ideen**, die der User angetönt hat:
   - Ideen 6 und 17 bis 20 aus der Ideenliste kommen eventuell später oder gar nicht (Fotomodus: nein).
   - Eigene oder CC0-Musikdateien einbauen, falls der User welche liefert.

## Wichtige Entscheidungen

- **Kein Login und keine Accounts:** Der User will das nicht. Alles bleibt lokal gespeichert.
- **Keine Timer** ausser der Survival-Uhr.
- **Harry ist ein eigener Cartoon:** Früher sah er einer realen Person ähnlich. Jetzt ist er eine eigene Figur, damit man das Spiel teilen darf. Nie wieder Foto-basierte Features einbauen.
- **GUI-Farben nur ruhig:** Honiggold `#e8c27a`, Teal `#7cc4bf` und Slate auf Navy (im JS: `UIC`). Keine knalligen RGB-Buttons. Map-Grafik und Teamfarben sind davon ausgenommen.
- **Zu jedem neuen Feature eigene Achievements** (mittel, schwer und geheim), auch ohne dass der User danach fragt. Quests immer abwechslungsreich (verschiedene Kategorien, nie dreimal dasselbe).
- **Neue Kosmetik nie gratis:** nur kaufen (Coins) oder über Achievements, Saisonpass oder Sets freischalten. Wer ein komplettes Set besitzt, bekommt ein Spezial-Item.
- **Keine echten Songs** (Urheberrecht). Die Musik wird per Code erzeugt; eigene oder CC0-Dateien sind erlaubt.
- **Ein-Datei-Ansatz:** Das Spiel soll per Doppelklick laufen und sich einfach teilen lassen.
- **Online:** Der Host ist die Autorität, Gäste bekommen nur Snapshots. Neue Fighter-Felder entweder ins Snapshot aufnehmen oder in `F_SKIP` eintragen.
- **«nur frage, nicht ausführen»:** Wenn der User das schreibt, nur antworten und nichts ändern.
