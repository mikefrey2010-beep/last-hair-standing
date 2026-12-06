# Last Hair Standing

Antworte dem User immer auf **Deutsch (Schweizer Schreibweise: «ss» statt «ß»)**.

## Das Spiel

Ein 2D-Plattform-Brawler (Party-Fighter) im Comic-Stil für 2–6 Spieler.

- **Held:** Harry Hairison, ein eigener Cartoon-Held mit roter eckiger Brille.
- **Gegner:** Auf jeder Map gibt es einen anderen Bösewicht mit eigener Waffe, zum Beispiel Evil Santa oder Mr. Aerosol.
- **Ziel:** Der Bösewicht will Harrys Haare. Jeder Treffer kostet Harry Haare, und wer alle verliert, ist «BALD». Harry wehrt sich mit map-spezifischen Fähigkeiten aus Orbs.
- **Bewegung:** Laufen, Springen, Walljump, Slide, Ziplines und Map-Gadgets wie Förderbänder, Friseurstühle oder Föhne.

**Modi:**
- Story «The Great Hair Heist» (13 Kapitel + Bonus-Kapitel, Comic-Seiten vor und nach jedem Kampf, 1–3 Sterne pro Kapitel)
- Versus (1v1 bis 3v3)
- Boss Rush
- Survival (das ist der einzige Modus mit Timer)
- Wig Heist
- Co-op Boss (nur online)
- dazu ein interaktives Tutorial

**14 Maps:** Ski Resort (snow), Forest, House, Hell, Underwater City (sea), City, Sketch, Heaven, Hairspray Factory, Desert Tomb (desert, Treibsand), Space Station (space, wenig Schwerkraft + Startrampen), Big Top Circus (circus, Trampoline), Mirror Dimension (mirror, **geheim**: erst offen, wenn alle Geheimsterne gefunden sind, Spiegeltüren teleportieren), Barber Shop (Final Boss).

**Jede Map gibt es in 3 Varianten** (Wetter-Chips in der Map-Auswahl und in der Online-Lobby): Tag, Nacht (dunkel, Licht nur um die Kämpfer, Laternen-Plattformen) und Sturm (Regen, Blitz + Donner, Windböen, Gerüst-Plattformen).

**Weitere Spielsysteme:**
- **Zuschauer-Wetten** (nur lokales Versus): Wer schon draussen ist, setzt Coins auf das Team, das die Runde gewinnt. Die Quote ändert sich live.
- **Dynamische Musik:** Ist jemand fast «BALD» oder fast K.O., wird die Musik schneller, lauter und hat mehr Schlagzeug (`musicHeat`).
- **Comic-Kill-Cam:** Nach der Zeitlupe friert der entscheidende Treffer als Comic-Panel mit «KRAWUMM!» ein (abschaltbar in Settings → Options → Gameplay).
- **Doppelsprung-Orb** (blau, ⇈, selten: erstmals nach 20 s, `ORB_TYPES.dj`): Doppelsprung für den Rest der Runde, für alle nehmbar.
- **Kisten** (`props`): 3 pro Runde, Holzkisten mit Map-Symbol. Bösewicht-Schläge, Fähigkeiten, Lawinen und Slides zerstören sie, oft liegt ein Orb drin. Sie kommen nach 40 s wieder.
- **Bewegliche Plattformen** (`THEMES.movers`, Position aus `envT`): Aufzug in der City, Wolke im Himmel, fliegender Teppich in der Wüste. `carryMovers()` trägt die Kämpfer mit.
- **Map-Events** (`mapEv`, erstmals nach 45 s, dann alle 75–120 s): Ufo beamt jemanden kurz hoch, Schlitten (Ski Resort) oder Ballon wirft Geschenk-Orbs ab.
- **Saisonale Deko** (`seasonDeco()`, abschaltbar unter Display): Dezember Lichterketten + Schnee, 20.10.–2.11. Kürbisse + Fledermäuse, Juli/August Konfetti + Wasserbälle.
- **Kamera-Effekte:** Bei grossen Treffern (ab 25 Schaden, Knockback, Doppeltreffer) kurzer Hit-Stop (`hitStop`), Zoom-Punch (`camPunch`, nur mit Screen Shake) und ein Ring.
- **Seltene Sprüche** (`RARE_LINES`, ca. 1 von 90 Treffern): goldene Sprechblase.
- **Handicap** (lokales Versus, pro Spieler 50–150 % Haare/HP, `HC_STEPS`).
- **Trophäenschrank** (Trophies → Trophy Shelf): alle Achievements als Pokale auf Holzbrettern, anklicken = polieren.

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

- **Eine einzige Datei:** `last-hair-standing.html`, rund 6400 Zeilen (~615 KB). HTML, CSS und reines JavaScript ohne Framework und ohne Build-Schritt.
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
| `package.json` | Electron + electron-builder (Skripte `start`, `icon`, `dist`) |
| `main.js` | Electron-Hülle: Fenster (Vollbild/Fenster + Grösse in `userData/window.json`), F11, Links im Browser. Lädt `Desktop\Last Hair Standing\last-hair-standing.html`, wenn diese neuer ist als die eingebaute → Änderungen ohne Neuinstallation (nur auf Mikes PC) |
| `tools/release.js` | `npm run release`: kopiert die HTML nach `release/` und schreibt `release/version.json` (Version, SHA-256) |
| `release/` | veröffentlichte Spiel-Datei für das Auto-Update (wird nach GitHub gepusht) |
| `preload.js` | Brücke `window.lhsApp` (quit, setFullscreen, isFullscreen, onFullscreen). Im Browser fehlt sie → `.app-only`-Elemente (Quit-Button) sind versteckt |
| `tools/make-icon.js` | zeichnet das App-Icon per Canvas → `assets/icon.png` |
| `assets/icon.png` | App-Icon (512×512, electron-builder macht daraus die .ico) |
| `dist/` | Build-Ausgabe (nicht in Git): `Last-Hair-Standing-Setup-<version>.exe` |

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
- `VILLAIN_BODY`, `WEAPON`, `THROW_DRAW` (nur bei `lob`), `SHOT_DRAW`, `TRAP_DRAW`, `POLE_DRAW` (nur bei `dash`)
- `HEAD_TOP`/`EYE_Y`, `SONG_DEF`, `ACCENT`
- `DISASTERS`, `QUOTES`
- schöner, aber nicht Pflicht: eigene Zweige in `drawWall`, `drawCeiling`, `drawEdges` und neue Deko-Arten in `drawDecor`
- Map-Gadgets in `THEMES` (z. B. `sand`, `pads`, `tramps`, `mirrors`, `grav`/`jumpK`) → Logik in `updateNewGadgets()`, Zeichnen in `drawNewGadgets()`

**Die Barber-Map muss in `THEMES` immer an LETZTER Stelle stehen.** Der Boss Rush nimmt alle Maps ausser denen mit `hidden:1` (`BOSS_MAPS()`, `BOSS_N()=BOSS_MAPS().length-1`). Die geheime Mirror-Map steht direkt vor Barber. Gesperrte Maps: `mapOpen(i)` / `mirrorOpen()`.

**Story-Modus:** Daten in `STORY` (Map, Wetter, Titel, Tipp, `intro`/`outro` = Comic-Seiten). Ein Panel ist `pnl(bg, cast, caption, bubbles, {night, sepia, tint, fx})`, die Figuren sind `sH()` (Harry), `sV(themeId)` (Bösewicht) und `sE()` (Emoji). Gezeichnet werden die echten Spielfiguren (`drawComicPanel`). Fortschritt in `store 'story'` (`stars` pro Kapitel). Während eines Story-Kampfs ist `storyRun` gesetzt (`gameMode` bleibt `'versus'`).

## Starten

- **Spielen:** `last-hair-standing.html` im Browser öffnen (Edge oder Chrome) per Doppelklick. Es muss **nichts installiert** werden.
- **Online-Modus:** braucht Internet für PeerJS und den Signal-Server.
- **Windows-App (Electron):** braucht Node.js LTS (zuhause installiert: v26.14.0).
  - Abhängigkeiten einmalig: `npm install`
  - Testen ohne Installer: `npm start`
  - Icon neu zeichnen: `npm run icon`
  - Setup.exe bauen: `npm run dist` → `dist/Last-Hair-Standing-Setup-<version>.exe` (~115 MB, unsigniert → SmartScreen-Warnung)
  - Vor einer neuen Setup.exe `version` in `package.json` erhöhen.
- **Auto-Update (nur die Spiel-Datei, ~0,5 MB):** Die App liest beim Start `raw.githubusercontent.com/<owner>/<repo>/main/release/version.json` (Konfig: `lhsUpdate` in `package.json`). Ist die Version höher, lädt sie die HTML, prüft SHA-256 und `GAME_VER`, speichert sie in `userData\game\` und lädt sich im Ladebildschirm neu. Offline läuft die vorhandene Version.
  - **Update veröffentlichen:** 1. `GAME_VER` oben im Script erhöhen, 2. `npm run release`, 3. `release/` committen und pushen.
  - Eine neue Setup.exe braucht es nur, wenn sich `main.js`, `preload.js` oder Electron ändern.
  - Neue `lhsApp`-Funktionen im Spiel immer mit `lhsApp.x &&` absichern (ältere Apps kennen sie nicht).
  - Test-Schalter: `LHS_NO_DEV=1`, `LHS_USERDATA=<Ordner>`, `LHS_UPDATE_URL=<url>`, `LHS_DEBUG=1`.
  - In PowerShell-Befehlen von Claude den PATH neu laden, falls `node` fehlt: `$env:Path=[Environment]::GetEnvironmentVariable('Path','Machine')+';'+[Environment]::GetEnvironmentVariable('Path','User')`

## Testen (Hinweise für Claude)

- **Kein Node.js und kein Python auf dem Arbeitslaptop.** Zuhause ist es nach der Installation vorhanden.
- **Die Datei ist grösser als 512 KB** und kann deshalb nicht mehr direkt im Claude-Browser-Pane geöffnet werden. Zuhause: einen kleinen Node-Static-Server (z. B. im Scratchpad) per `preview_start` starten und `http://localhost:<port>` öffnen (dort gibt es echtes `localStorage`), oder in Electron mit `LHS_TEST_JS` + `LHS_USERDATA=<Testordner>` testen.
- **Im Claude-Browser-Pane als `data:`-URL** (alter Weg) gibt es kein `localStorage` und kein Netzwerk.
  - `store` per Mock ersetzen: `const M={}; store.get=(k,d)=>k in M?JSON.parse(M[k]):d; store.set=(k,v)=>{M[k]=JSON.stringify(v)}`
  - Ladebildschirm ausblenden: `SP.on=false; document.getElementById('splash').style.display='none'`
- **Syntax prüfen:** `new Function(scriptText)`.
- **Ohne Bildschirm testen:** `startMatch(...)`, dann `hideBrief(); state='play'` und danach `tick()` und `render()` manuell aufrufen.
- **Online testen:** Iframes mit einer Mock-`Peer`-Klasse verwenden.
- **Achtung bei `sed`:** Im Ersetzungsteil steht `&` für den gefundenen Text. Danach immer mit `grep -n '^&$'` nach verirrten Zeilen suchen.

## Was fertig ist und funktioniert

- **Spielinhalt:** alle 14 Maps in je 3 Wettervarianten, alle Modi inkl. Story, Bots, lokales Multiplayer bis 6 Spieler und Online-Lobby mit Code
- **v1.4.0** (Story, 4 neue Maps, Varianten, Wetten, dynamische Musik, Kill-Cam, ~30 neue Achievements, neue Quests): getestet mit Bots auf allen Maps × Varianten, Story-Kämpfe, Wetten und Freischaltung. Veröffentlicht am 5.12.2026.
- **v1.5.0 (veröffentlicht 6.12.2026):** Doppelsprung-Orb, Kisten, bewegliche Plattformen, Map-Events, saisonale Deko, Kamera-Effekte, seltene Sprüche, Handicap, Trophäenschrank, 16 neue Achievements, 6 neue Quests.
- **v1.4.1 (veröffentlicht 6.12.2026):** Hauptmenü-Knöpfe gleich breit (Grid, Badges als Ecken-Bubbles), Regen aus zufälligen Einzeltropfen mit Spritzern (`drawRain`).
- **Systeme:** Shop und Kosmetik, Achievements, Quests, Saisonpass, Album, Prestige, Glücksrad, Replay und Siegerposen
- **Einstellungen (Settings → Options):** Display (Vollbild/Fenster, Auflösung `renderQ`: native/mid/low), Audio (Musik an/aus, Lautstärke `volMusic`/`volSfx`), Gameplay (`shakeOn`, `replayOn`), Performance-Modus, FPS-Anzeige
- **HiDPI:** `fitCanvas()` setzt die Canvas auf echte Pixelgrösse (`RS`, max. 3×), `render()` beginnt mit `setTransform(RS…)`. Welt-Cache `WC` in `WC_S` (max. 2×), Hintergrund hochaufgelöst über `bgImg()`. `render()` läuft nur, wenn ein `tick()` lief.
- **Ladebildschirm:** läuft in festen 60-Hz-Schritten (`SP.n`), ~9 s bis «Press any key» (`SP_LOAD=450` + 90)
- **Replay:** interpoliert zwischen den Snapshots (`lerpSnap`), deshalb flüssig
- **Speicherstand-Export/-Import** (Settings → Options → Save game): alle `lhs_`-Keys als Code (`LHS2:` = deflate+base64, `LHS1:` = base64) oder als `.lhs`-Datei mit demselben Code. Import ersetzt alles und lädt die Seite neu; Achievements danach über `pendUnl`/`runPendUnl()`.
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

1. **Windows-App vom User testen lassen:** v1.1.0 ist installiert. Noch offen: Spielstand-Import, Gamepad, Online-Modus in der App, HiDPI-Performance auf dem echten Bildschirm.
2. **Auto-Update für Freunde** (optional): z. B. GitHub Releases + electron-updater oder die HTML von einer eigenen URL nachladen. Braucht ein GitHub-Konto des Users.
3. **Lag-Test in der App** mit der FPS-Anzeige.
4. **Weitere Ideen**, die der User angetönt hat:
   - Aus der dritten Ideenliste umgesetzt: 1, 6, 7, 8, 9, 19, 21, 25, 26 (6 und 8 bewusst sparsam). Die übrigen nicht gewünscht.
   - Aus der zweiten Ideenliste umgesetzt: 6, 7, 9, 12, 15, 23, 24. **Nicht gewünscht:** 8 (Bösewicht-Phasen auf allen Maps) und alle übrigen Ideen der Liste.
   - Ideen 6 und 17 bis 20 aus der ersten Ideenliste kommen eventuell später oder gar nicht (Fotomodus: nein).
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
