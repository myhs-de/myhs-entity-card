# Änderungen – MYHS Entity Card

## 1.185.0

- Licht-Karte: Steht die Stimmung auf „Eigene“, zeigt die Karte den Namen der aktiven Hue-Szene, wenn bei `mood_entity` zusätzlich der Sensor „Aktive Szene“ steht.

## 1.184.0

- Szenen-Karte: Der Knopf kann mit `button_action` etwas Eigenes ausführen, auch mit Rückfrage.
- TV-Karte: Bei `remote_device` geht jetzt auch die Entität der Fernbedienung, zum Beispiel `remote.wohnzimmer`.

## 1.183.0

- Klima und Heizung: Ist die Modus-Auswahl ein `select` einer Integration, schalten − und + direkt diese Auswahl, auch auf „Aus“. Skripte sind dafür nicht mehr nötig.

## 1.182.0

- Neu: `name_from` setzt den Namen selbst aus Home Assistant zusammen: `device_area` (Gerät + Raum), `device` (nur Gerät), `area` (nur Raum) oder `entity`. Umbenennen in Home Assistant wirkt sofort auf allen Karten. Ein eigener `name` geht vor, bestehende Karten bleiben unverändert.
- Lautsprecher, die nur wie ihr Raum heißen, zeigen den Hersteller, zum Beispiel „Sonos Küche“ statt „Küche Küche“.

## 1.181.1

- Temperatur & Modus: Die Isttemperatur steht wieder links, der Raumname bündig darüber.

## 1.181.0

- Klima- und Heizungs-Pop-up („Temperatur & Modus“): Die große Isttemperatur steht mittig unter dem Raumnamen, alle Modus-Knöpfe sind gleich breit, Minus, Solltemperatur und Plus teilen sich die Breite zu gleichen Teilen.

## 1.180.1

- Lautstärke mit zwei Fingern drehen: In einer Gruppe ändern sich alle Lautsprecher gemeinsam, das Verhältnis zwischen den Räumen bleibt erhalten. Angezeigt wird der Durchschnitt.

## 1.180.0

- „Zuletzt gespielt“ gehört jetzt zum angemeldeten Home-Assistant-Benutzer: Jeder sieht je Lautsprecher nur, was er selbst gestartet hat, auf allen seinen Geräten. Die bisherige Liste eines Geräts übernimmt der Benutzer, der sie dort zuerst öffnet.
- Favoriten: Ein Tipp auf das Cover einer Spotify- oder Apple-Music-Playlist zeigt ihre Titel; der Play-Knopf startet weiter die ganze Playlist.
- Apple-Music-Playlists gelten für alle Benutzer. Hinzufügen und Entfernen für alle können Administratoren; was andere Benutzer hinzufügen, sehen nur sie selbst. Bestehende Playlists eines Administrators werden beim ersten Öffnen übernommen.

## 1.179.1

- Apple Music: Playlist-Cover füllen die ganze Kachel; der helle Rand aus Apples Teilen-Bildern wird abgeschnitten, auch bei bereits gespeicherten Playlists.

## 1.179.0

- Audio Player: Haptisches Feedback bei allen Knöpfen, beim Halten, Spulen, Umsortieren der Wiedergabeliste und bei der Lautstärke-Drehgeste; bei Fehlern ein eigenes Signal. Abschaltbar im Editor („Haptisches Feedback“) oder mit `haptic: false`.

## 1.178.0

- Favoriten: Unter „Playlists“ stehen zwei neue Reihen mit den eigenen Spotify-Playlists und den gespeicherten Apple-Music-Playlists. „Alle“ öffnet die vollständige Liste in der Suche. Mit `show_service_playlists: false` lassen sie sich ausblenden.
- Suche: Alle Reiter sind gleich breit, die Logos sind kleiner und passen zur Schrift.

## 1.177.1

- Suche: Die Reiter Spotify und Apple Music zeigen dieselben Logos wie in den Favoriten.

## 1.177.0

- Suche: Die Bibliothek ist nicht mehr dabei, weder als Reiter noch in „Alle“. Mit `show_library: true` im YAML lässt sie sich zurückholen.

## 1.176.0

- Ersatzbild: Ohne Cover erscheint ein schlichtes Musiksymbol passend zum Design statt des Sonos-Bilds. Es ist fest eingebaut und braucht kein Internet.

## 1.175.2

- Gruppieren: Gruppierte Lautsprecher sind wieder in der Akzentfarbe des Themes hinterlegt statt türkis; der Haken bleibt türkis.

## 1.175.1

- Audio Player: Kacheln und Knöpfe minimal kleiner (51 px, großer Play-Knopf 66 px).

## 1.175.0

- Audio Player: Kacheln und Knöpfe in Player, Favoriten, Gruppieren und Wiedergabeliste sind größer (54 px, großer Play-Knopf 68 px), ebenso Cover-Kacheln, Mini-Player und Suchfeld.

## 1.174.4

- Suche: Mehr Abstand über und unter der Leiste Titel, Alben, Playlists, Meine; Kacheln und Cover der Treffer sind größer.
- Audio Player: Knöpfe wieder etwas größer (48 px, großer Play-Knopf 64 px).

## 1.174.3

- Suche: Der Reiter „Meine Playlists“ heißt kurz „Meine“ und passt in eine Zeile.

## 1.174.2

- Gruppieren: Oben rechts führt ein quadratischer Knopf zur Wiedergabeliste, damit jede Ansicht links und rechts einen Knopf hat.
- Suche: Mehr Abstand zwischen Suchfeld und Quellen.

## 1.174.1

- Audio Player: Alle Knöpfe sind etwas kleiner (44 statt 50 px, großer Play-Knopf 60 statt 68 px), Cover und Listen bekommen den Platz.

## 1.174.0

- Audio Player: Alle Seitenwechsel sind sanft animiert. Gruppieren, Wiedergabeliste und geöffnete Playlists gleiten von rechts herein und beim Zurückgehen von links.
- Suche: Beim Wechsel der Quelle oder des Medientyps gleitet die Liste in Richtung des gewählten Reiters, nachgeladene Treffer blenden weich ein.
- Suche beim Tippen: Die bisherigen Treffer bleiben stehen, bis neue da sind. Gleiche Treffer behalten ihre Zeile samt Cover, neue blenden weich ein. Das Suchfeld verschiebt sich nicht mehr, der Ladezustand zeigt sich am Lupensymbol.
- Suchfeld: Autokorrektur, Rechtschreibprüfung und automatische Großschreibung sind aus, damit Künstlernamen nicht verändert werden.
- Scrollen: Hochziehen am Listenanfang lädt in der Home-Assistant-App nicht mehr die Seite neu (Suche, Favoriten, Gruppieren, Wiedergabeliste). Statusänderungen unterbrechen ein laufendes Scrollen nicht mehr.
- Gruppieren: Gruppierte Lautsprecher sind dezenter eingefärbt.
- Die vorhandene Option `animate_player: false` und „Bewegung reduzieren“ am Gerät schalten auch diese Animationen ab.

## 1.173.0

- TV-Ton: Läuft eine Sonos-Soundbar über den Fernseher, steht neben dem Titel das Dolby-Symbol mit dem gemeldeten Format (Atmos, Digital, Digital+, TrueHD), sonst Stereo, PCM oder DTS. Die Karte nutzt dafür den Sonos-Sensor „Audio-Eingangsformat“; optional `tv_format_sensor`.
- Gruppieren: ein Play/Pause-Knopf und eine Lautstärke-Kachel mit Zahl; gruppierte Lautsprecher sind türkis.
- Player: Favoriten und Wiedergabeliste sind quadratisch, die Suche ist breiter.
- Wiedergabeliste: „Wiedergabeliste leeren“ erscheint beim Bearbeiten; Play-Symbole wie in der Suche.
- Favoriten: „Eingänge“ statt „Inputs“ und mehr Abstand unter der oberen Leiste.

## 1.172.6

- Suche: Playlists zeigen nur noch ihren Namen, nicht mehr von wem sie sind (Spotify, Apple Music und Bibliothek).
- Suche: Play, Warteschlange und Öffnen haben einen einheitlichen Symbolstil; Play steht immer ganz rechts.
- Playlist-Ansicht: Zurück und Play sind quadratisch.

## 1.172.5

- Audio Player: Die Wellen in den Favoriten sind türkis wie der Fortschrittsbalken, solange Musik läuft.

## 1.172.4

- Audio Player: Zeilenabstand unter dem Cover liegt jetzt in der Mitte zwischen 1.172.2 und 1.172.3.

## 1.172.3

- Audio Player: Zeilenabstand unter dem Cover wieder wie in 1.172.1; Künstler und Album bzw. Sender bleiben gleich groß.

## 1.172.2

- Audio Player: Titel, Künstler und Album bzw. Sender stehen enger zusammen und wirken als ein Block, Künstler und Album sind gleich groß.

## 1.172.1

- Audio Player: Reihenfolge unter dem Cover ist Titel, Künstler, Album bzw. Radiosender; der Künstler ist heller und größer als die letzte Zeile.

## 1.172.0

- Audio Player: Unter dem Cover stehen Titel, Album und Künstler in eigenen Zeilen, bei Radio der Sender statt des Albums. Lange Titel laufen in einer Zeile langsam hin und her.

## 1.171.0

- Audio Player, Favoriten: Die Taste zum großen Player zeigt pulsierende Wellen, solange Musik läuft; bei Pause stehen sie still.

## 1.170.3

- Audio Player, Favoriten: AirPlay-Logo wirklich transparent, auch auf halbdurchsichtigen Kacheln, in der Textfarbe des Themes und ohne externes Laden.
- Taste zum großen Player nutzt `local:play-button-2`.

## 1.170.2

- Audio Player, Favoriten: AirPlay-Kachel mit AirPlay-Zeichen und -Schriftzug ohne Hintergrund. Lädt das Bild nicht, bleiben Symbol und Text.

## 1.170.1

- Audio Player, Favoriten: AirPlay-Kachel so breit wie Spotify und Apple Music, mit Symbol und Schriftzug.

## 1.170.0

- Audio Player, Favoriten: statt Audible öffnet ein AirPlay-Symbol das AirPlay-Menü von iOS (iPhone, iPad, Safari; auf anderen Geräten ausgeblendet). Symbol mit `airplay_icon` änderbar.

## 1.169.1

- Audio Player, Favoriten: neue Reihenfolge oben. Links ein Quadrat, das den großen Player öffnet, in der Mitte Spotify, Apple Music und Audible, ganz rechts die Suche.

## 1.169.0

- Audio Player, Favoriten: Suche nur noch als Symbol, dazu eine dritte Kachel für Audible.
- Das kleine Audible-Logo im Player öffnet jetzt ebenfalls die App.

## 1.168.2

- Audio Player: Spotify und Apple Music lassen sich aus der iPhone-App heraus wieder öffnen, über die Kacheln in den Favoriten und über das kleine Dienstlogo im Player.

## 1.168.1

- Audio Player, Favoriten: Die Kacheln für Spotify und Apple Music öffnen den Dienst jetzt im Player statt in der App, bei Spotify direkt die eigenen Playlists. Logos etwas kleiner, Option heißt `show_service_tiles`.

## 1.168.0

- Audio Player, Favoriten: Kacheln mit Logo für Spotify und Apple Music neben der Suche öffnen die jeweilige App. Mit `show_app_links: false` ausblendbar.

## 1.167.0

- Audio Player: Die Suchleiste gleitet beim Öffnen nach oben und beim Schließen zurück an ihren Platz, der übrige Inhalt blendet weich über. Mit `animate_player: false` oder reduzierter Bewegung am Gerät entfällt die Animation.

## 1.166.6

- Audio Player, Suche: gefundene Titel, Alben, Playlists und Sender wieder in voller Größe; Suchfeld, Quellen und Titel/Alben/Playlists bleiben niedrig.

## 1.166.5

- Audio Player, Suche: Quellen (Alle, Radio, Spotify …) wieder niedrig, Titel/Alben/Playlists bleibt in voller Höhe.

## 1.166.4

- Audio Player, Suche: Quellen wieder in voller Höhe wie Titel/Alben/Playlists. Im Pop-up sitzt das Suchfeld 8 px tiefer.

## 1.166.3

- Audio Player, Suche: Suchfeld und Quellen wieder niedriger, nur Titel/Alben/Playlists bleibt in voller Höhe.

## 1.166.2

- Audio Player, Suche: Quellen, Titel/Alben/Playlists und Suchfeld wieder in voller Höhe, Treffer bleiben niedrig.
- Im MYHS-Pop-up ist die Kopfleiste ausgeblendet, solange die Suche offen ist.

## 1.166.1

- Audio Player, Suche: einheitliche Größe in allen Quellen, mit und ohne Tastatur. Kacheln, Quellen und Suchfeld sind generell niedriger.

## 1.166.0

- Audio Player, Suche auf Touchgeräten: mehr Platz für Treffer. Bei offener Tastatur sind Feld, Quellen und Zeilen kompakter; beim Scrollen und beim Wechseln der Quelle mit leerem Suchfeld schließt sich die Tastatur.
- Neue Suche „Alle“: durchsucht Radio, Bibliothek, Spotify und Apple Music gleichzeitig, nach Quelle gruppiert. Die Auswahl „Alle“ bleibt beim nächsten Öffnen erhalten.

## 1.165.1

- Audio Player: Symbol der Favoriten-Taste einstellbar (`favorites_icon`, Standard: `local:star`).
- Die Wiedergabeliste nutzt jetzt standardmäßig `local:navigation-drawer`; mit `queue_icon` weiterhin änderbar.

## 1.165.0

- Audio Player: Kopfzeile neu aufgeteilt. Links Favoriten (Stern) statt Pfeil, in der Mitte die Suche, rechts wie bisher die Wiedergabeliste.
- Das Dienst- bzw. DAB-Logo steht jetzt klein neben dem Künstler und öffnet weiterhin die jeweilige App. `show_source_bar: false` blendet es aus.

## 1.164.7

- Audio Player: Überschrift der Gruppierungsansicht heißt „Gruppieren“ statt „Lautsprecher“.

## 1.164.6

- Audio Player, Gruppieren: Der Hauptlautsprecher lässt sich nicht mehr versehentlich aus der Gruppe lösen. Getrennt werden nur die mitspielenden Lautsprecher.

## 1.164.5

- Audio Player, Gruppieren: alle gruppierten Lautsprecher sind eingefärbt, die Quelle der Gruppe heißt „Hauptlautsprecher“.

## 1.164.4

- Audio Player, Gruppieren: der Quelllautsprecher der Gruppe steht ganz oben, der ausgewählte gefärbt darunter.

## 1.164.3

- Audio Player, Gruppieren: der ausgewählte Lautsprecher oben ist leicht in der Akzentfarbe eingefärbt.

## 1.164.2

- Audio Player, Gruppieren: Bezeichnungen wieder wie zuvor („Ausgewählt“, „In Gruppe“, „Nicht gruppiert“).

## 1.164.1

- Audio Player, Gruppieren: Taste „Gruppe trennen“ entfernt. Getrennt wird über das Symbol neben dem Lautsprecher.

## 1.164.0

- Audio Player, Gruppieren: Hauptlautsprecher steht oben, darunter die festgelegten und zuletzt alle weiteren gerade gruppierten Lautsprecher.
- Gruppe lässt sich von jedem beteiligten Lautsprecher aus lösen; neue Taste „Gruppe trennen“.
- Lautstärke unten rechts wirkt bei einer Gruppe auf alle gruppierten Lautsprecher, angezeigt wird der Durchschnitt.

## 1.163.0

- Cover und Ersatzbild werden im Hintergrund vorgeladen und sind beim Öffnen von Pop-ups sofort da.
- Defekte Cover merken sich alle Karten gemeinsam; erneute Versuche laufen unsichtbar.
- Lädt ein Cover länger als 0,25 Sekunden, überbrückt das Ersatzbild die Zeit.

## 1.162.0

- Media-, Audio- und Audio-Player-Karte: Ersatzbild ist fest eingebaut, keine Datei und kein Eintrag nötig. Eine eigene Datei `/config/www/myhs/cover/fallback.png` (auch `.webp`, `.jpg`) hat weiterhin Vorrang.
- Ersatzbild auch im Ruhezustand, wenn HA ein Cover meldet, das nicht geladen werden kann.
- Ersatzbild- und Dienstbildfelder aus den Editoren entfernt; vorhandene YAML-Einträge wirken weiter.

## 1.161.0

- Media-, Audio- und Audio-Player-Karte: Ersatzbilder ohne Eintrag in der Karte. Liegt `/config/www/myhs/cover/fallback.png` bzw. ein Dienstbild wie `spotify.png` vor, wird es bei fehlendem Cover automatisch verwendet.

## 1.160.0

- Media- und Audiokarte: ohne ladbares Cover erscheint statt des Symbols das Ersatzbild (`fallback_image`, Musik und Radio). Auch `service_images`, `station_logo_lookup` und `radio_fallback_image` gelten jetzt in diesen Karten.
- Audio Player: `fallback_image` auch hier nutzbar.

## 1.159.1

- Karten mit Bild (u. a. Media Player): kein „?“ mehr, wenn ein Cover nicht geladen werden kann. Zuerst wird das zweite HA-Bild versucht, danach erscheint das Kartensymbol. Das Cover wird nach 5 und 30 Sekunden, dann alle 5 Minuten erneut versucht.

## 1.159.0

- Audio Player: fehlende Senderlogos optional über Radio Browser suchen (`station_logo_lookup`, Standard: aus).
- Audio Player: eigene Bilder je Musik- und Radiodienst (`service_images`) als Ersatz für fehlende Cover.
- Audio Player: optionales Ersatzbild für Radio (`radio_fallback_image`). Es erscheint erst, wenn weder Titelcover noch Online-Cover oder Senderlogo geladen werden können.

## 1.158.3

- Heizungs- und Klimastatus: gefüllte Symbole 20 statt 16 px, Textposition unverändert.

## 1.158.2

- Heizungs- und Klimastatus: gefüllte grüne Haken und orange Flammen statt automatisch zugeordneter Kontursymbole. Eigener, vertikal zentrierter 16-px-Symbolplatz in der Statuszeile, ohne Änderung ihrer Höhe. Andere Karten, benutzerdefinierte Hauptsymbole und Navigation bleiben unverändert.

## 1.158.1

- Aktive Licht- und Szenensymbole wieder gefüllt: die lokale Outline-Zuordnung hebt den gefüllten Standard nicht mehr auf. Bestehende optionale Referenz-Symbole bleiben nutzbar; gefülltes MDI als Fallback.

## 1.158.0

- Vereinfachte visuelle Editoren ohne separate Kartendesign-Auswahl; bestehende YAML-Überschreibungen bleiben erhalten.
- Registrierte lokale Icons als Standard, individuelle Icons bleiben erhalten. Wo kein passendes lokales Symbol verfügbar ist, bleibt der bisherige Fallback.
- Optionale MYHS-Zusatzicons werden nur verwendet, wenn der Iconprovider sie bereitstellt.

## 1.157.0

- Zehn neue Gerätekarten: Fahrzeug, Haushalt, Saugroboter, System, Müllabfuhr, Paket, Verkehr, Batterie, Netzwerk und Pflanze. Visuell konfigurierbare Werte und Aktionen, klare Leerzustände, bedienbare Zusatzwerte; native Robotersteuerung nach unterstützten Funktionen.
- Luftqualität: kompakte Skala, optionale Zeilenskala, Akzent und neutrale Oberfläche. Verlauf: Raster, Min/Max und Zeitraum in beiden Größen, Scrubbing berücksichtigt Texthierarchie.
- Editor-Prüfung aller 38 Kartentypen: unpassende Felder für eigene Tasten, ausgeblendete Zustände und deaktivierte Leuchteffekte werden bedingt angezeigt. Versteckte YAML-Optionen bleiben erhalten.
- Audio (kleine/breite Kacheln und großer Player): Lauter hebt zuerst die native Stummschaltung auf, auch bei Gruppen; die Lautstärke bleibt dabei erhalten und das Symbol unverändert.
- Bestehende Kartentypen und Konfigurationen bleiben erhalten.

## 1.156.0

- Fernseherkarte: überlange Titel, Sender-/Quellennamen und kombinierte Zustandszeilen nutzen denselben automatischen Vor-/Zurücklauf wie Audiokarten. Kurze Zeilen bleiben still; Kachelmaße und Steuerung bleiben gleich.

## 1.155.0

- Audio: Das Leiser-Symbol bleibt auch bei Stummschaltung unverändert (inklusive großem Player und Gruppierung). Halten schaltet weiterhin stumm beziehungsweise wieder hörbar.

## 1.154.0

- Audio-Kacheln: überlange Namen und Zustandszeilen (auch kombinierter Titel/Künstler) laufen automatisch hin und zurück; in der breiten Mediaplayer-Karte können Künstler-/Senderzeile und Titel unabhängig voneinander laufen. Kurze Texte bleiben still; Größen und Abstände bleiben erhalten. Reduzierte Bewegung des Betriebssystems wird respektiert.
- Leiser kurz tippen: Lautstärke reduzieren wie bisher. Leiser 500 ms halten: native Stummschaltung umschalten, ohne den Lautstärkewert zu verändern. Auch in der Lautstärkeleiste des großen Audioplayers und in der Gruppierung. Bei gruppierten Steuerelementen werden ausschließlich Lautsprecher mit Mute-Unterstützung angesprochen.

## 1.153.0

- Audio: quadratische 54 × 54 px Symboltasten innerhalb von Wiedergabeliste und Gruppierung; kompakte quadratische Titel-Bearbeitungstasten. Hauptplayer und breite beschriftete Steuerungen behalten ihre Form.
- Die geöffnete Suche und ihre Playlist-Titelansicht übernehmen den gleichen oberen Einzug wie die normale Audio-Kopfleiste.
- Mittig platzierte Quellenlogos leicht verkleinert (maximal 104 × 22 px); auf Apple Music und Spotify wird beim Antippen die native App-URI ausdrücklich aufgerufen, zusätzlich zum normalen Link.
- Warteschlangen-Plus ausschließlich für einzelne abspielbare Titel aus Spotify, Apple Music oder Sonos-Bibliothek, auch in geöffneten Playlists. Alben und ganze Playlists behalten die Wiedergabeaktion, können aber nicht als Ganzes angehängt werden.

## 1.152.0

- Native Popup-Toolbar: deutlich rechteckige Außenkacheln (standardmäßig 66 × 54 px); gemeinsames Höhenmaß, Abstand, Radius und Oberflächenfarben für Licht, Klima und Audio. Die alte fast quadratische Theme-Breite überschreibt den Standard nicht mehr.
- Audioplayer: Quellen-, Warteschlangen-, Gruppierungs-, Such- und Lautstärkebedienelemente verwenden die native Toolbar-Geometrie. Auswahl des Lautsprechers und Suchbutton gleich hoch. Beim Minimieren bleibt die Medienübersicht an ihrer endgültigen Position; nur das Cover bewegt sich.
- Einfache horizontale Navigationszeilen ohne Zustand, deren Pfeil und Kachel zur gleichen Seite führen (z. B. Licht-Aktivitätsprotokoll), zeigen den Pfeil ohne eigene Füllung. Andere Aktionen und Schalter bleiben unverändert.

## 1.151.0

- Einheitliche native Popup-Toolbar für Licht, Klima/Heizung, Beschattung, Medien, Steckdosen und zentrale Bedienelemente, ohne erforderliche UIX- oder zusätzliche CSS-Regeln.
- Verbundene Leisten mit festen Positionen, gleicher Höhe und mittig ausgerichteten Symbolen. Bedingte Modustasten belegen nur sichtbaren Platz.
- Deklarative Zustandsdarstellung (inkl. HA-Templates), aktive Farbpalette, kleine Symbole und explizite Lichtfarbauswahl. Bestehende Toolbar-CSS-Konfigurationen bleiben als Legacy-Fallback kompatibel.
- Native Temperaturänderung mit Entitätsgrenzen, Absenkung/Halten, Position/Stoppen von Beschattung und visuelle Editor-Felder.

## 1.150.0

- Apple-Playlist-Importe zentral im HA-Benutzerspeicher für alle Player und Geräte desselben Kontos; lokaler Fallback und Migration bestehender Links beim Öffnen.
- Playlist-Titel und Cover aus öffentlichen Apple-Metadaten; vorhandene Links werden schrittweise nachgeladen. Import-Hinweis nur bei leerer Liste.
- Playlist-Titelansicht für SpotifyPlus, öffentlich verfügbare Apple-Musikdaten und native Sonos-Playlists, mit Einzelwiedergabe und Warteschlange.
- Suche merkt sich je Sonos-Zone die zuletzt erkannte Wiedergabequelle. Theme-gerechte Suchflächen/Filter und kompakte Medienzeilen.
- Stabile Playerhöhe: keine erneute Größenmessung durch die eigene Höhenänderung, keine Reaktion auf Pinch-Zoom oder minimale Abweichungen; feste Titelgeometrie.

## 1.149.0

- Apple-Music-Suche nach Titeln, Künstlern und Alben über öffentliche Katalog-Metadaten, ohne Developer Account oder Music Assistant. Optionaler HA-REST-Dienst bei blockiertem Browserzugriff.
- Apple-Music-Playlist-Links lokal speichern und entfernen; Abspielen und Hinzufügen ausschließlich per nativen Sonos-Sharelinks.
- Vier kompakte Suchquellen, vorhandene Spotify-, Radio- und Bibliotheksfilter bleiben erhalten.
- Optionale Lossless- und Dolby-Atmos-Kennzeichen bei nachweislich gemeldetem aktuellen Musikformat; keine aus dem Katalog oder der Quelle geratenen Qualitätsangaben.

## 1.148.0

- Audio-Suche: drei Quellen-Filter Radio, Spotify und Bibliothek. Bibliothek durchsucht ausschließlich gespeicherte Sonos-Inhalte und die native Sonos-Musikbibliothek (Titel, Alben, Playlists), mit Browse-Fallback bei älteren Integrationen.
- Separate Hinzufügen-Aktion für Spotify und geeignete Bibliotheksmedien. Gespeicherte Sonos-Playlists werden nur angehängt, wenn alle Titel sicher auflösbar sind; keine Ersetzung der Warteschlange.
- Wiedergabeliste leeren mit Bestätigung und anschließendem Abgleich der nativen Sonos-Warteschlange. Spotify-Quellenlogo öffnet nach Möglichkeit den aktuellen Spotify-Inhalt.
 
## 1.147.0

- Audio-Suche: nativen Suchfeldrand, Fokusrahmen und Filter-Unterstrich entfernt. Theme-gerechte Fokusflächen und ein dezenter Löschen-Button statt nativer Suchfeld-Dekoration; Aufbau, Filter, Suchdienste und direkte Sonos-Wiedergabe bleiben unverändert.

## 1.146.0

- Audio Player: frei sortierbare Quellenbereiche (Zuletzt gespielt, Radio, Playlists), Inputs bleiben zuletzt. Fester Suchbutton in der Quellenansicht, Radio-Favoritensuche und optional SpotifyPlus-Katalogsuche (Titel, Alben, öffentliche und eigene Playlists).
- Treffer werden über die native Sonos-Entität mit Spotify-Sharelinks abgespielt, ohne Audio-Stream über Home Assistant oder Music Assistant. Paginierung, Cover, lokale zuletzt gespielte Medien und visueller Editor ergänzt.

## 1.145.0

- Info-Pillen: Standardhöhe 40 statt 44 px, einstellbar ab 36 px; zusätzlicher oberer Abstand über Schieberegler 0–48 px (`top_spacing`). Gespeicherte explizite Höhen bleiben gültig.
- Breite Audiokachel: optional Raum oben rechts; echte Sonos-Gruppen über `group_members` anzeigen, Raumnamen statt vollständiger Sonos-Gerätenamen, Lautstärke bleibt sichtbar.

## 1.144.0

- MYHS Darstellung: System/Hell/Dunkel direkt als native HA-Auswahl Automatisch/Hell/Dunkel am zweimodigen System-Theme; Wallpaper-Farbschema analog. Lokale native Theme-Anwendung und Geräte-Browserspeicher statt globalem Theme-Dienst oder serverpersistierendem `settheme`-Event. Kein zusätzlicher Schalter.
- Direkte Änderungen in den nativen MYHS-Theme-Einstellungen werden in die gerätelokale Darstellungspräferenz gespiegelt. Einmaliger nativer Aufruf je expliziter Auswahl, keine Rückkopplung mit HA-State-Updates. Bei nicht verfügbarer interner HA-Methode bleibt der bisherige lokale CSS-Fallback. Wallpaper-Übergang und Serverintegration unverändert.

## 1.143.0

- Wallpaper-Seitenwechsel: Vollbild-Abdeckung und verzögertes Ausblenden entfernt, native Deckkraftanimation auf View-Containern im Wallpaper-Modus deaktiviert. Karten und Glass-Oberflächen bleiben durchgehend sichtbar; fester Wallpaper-Hintergrund bleibt ohne eigene Animation.
- Neu geladene unterstützte Karten erhalten nur eine dezente 2-px-Bewegung des Inhalts über 150 ms, keine Deckkraftänderung oder Wartezeit. Keine Animation für Navbar, Pop-ups, Wiederholungsereignisse oder bei reduzierter Bewegung. Die Suche nach neuen Karten ist auf den kurzen Navigationszeitraum begrenzt; keine Style-Observer. Native Hell-/Dunkel-Ansichtsanimationen und Serverintegration unverändert.

## 1.142.0

- MYHS Darstellung: sofortiger Wechsel von System/Hell/Dunkel/Wallpaper und Wallpaper-Farbschema. Zusätzlich zur atomaren CSS-Aktualisierung wird bei einer neuen effektiven Themeauswahl einmalig der lokale HA-Rendering-Kontext benachrichtigt. Native Profilauswahl und serverseitige Themes bleiben unverändert; keine Style-Observer, kein Reload und keine wiederholten HA-Updates.
- Stabilere Shadow-DOM-Regeln für HA-/Lovelace-Wrapper, einschließlich adoptierter Stylesheets mit Fallback. Wallpaper-Glasbindung und bisherige Übergangszeit bleiben erhalten. Serverkomponente unverändert.

## 1.141.0

- Stabilitätskorrektur für blockierende Darstellung bei Theme-Auswahl in der MYHS-Ansicht und in den HA-Profileinstellungen: entfernt den Style-MutationObserver und das erneute Beschreiben nativer Inline-Stile. Gerätelokale Theme-Variablen liegen in dedizierten CSS-Regeln auf den strukturellen HA-/Lovelace-Ebenen; UIX- und card-mod-Konfigurationsstrings werden nicht als zusätzliche CSS-Werte gespiegelt.
- Synchronisation bei Ansichtswechsel auf einen Frame und zwei begrenzte Nachprüfungen beschränkt, identische Theme-Daten werden nicht erneut angewendet. Keine Durchsuchung einzelner Karten-Shadow-DOMs.
- Bisherige Übergangszeit von 150 + 150 ms bleibt bestehen; Abdeckung ist nicht interaktiv und wird auch bei ausbleibendem Animationsevent spätestens nach 425 ms aufgeräumt. Serverintegration bleibt unverändert.

## 1.140.0

- Wallpaper-Seitenwechsel mit der bisherigen 150-ms-Verzögerung und 150-ms-Einblendung: eine zum Hintergrund passende, ausblendende Abdeckung ersetzt die Deckkraftanimation des gesamten Views, damit der Glas-/Backdrop-Filter bereits beim ersten sichtbaren Frame aktiv bleibt. Themewechsel verwenden dieselbe Übergangszeit; reduzierte Bewegung wird berücksichtigt.
- Theme-Variablen werden in der bestehenden CSS-Regel aktualisiert, ohne sie kurzzeitig zu leeren. Neue Dashboard-Ansichten und Home-Assistants Theme-Wrapper werden bei Änderungen sofort neu synchronisiert (MutationObserver), zusätzlich zur bisherigen Fallback-Prüfung. Das soll Refresh-Zwang und kurzfristig abweichende Kartenfarben beseitigen.
- Serverintegration MYHS Wallpapers bleibt unverändert (1.0.0).

## 1.139.0

- Optionale MYHS Wallpapers-Integration liest `/config/www/wallpapers/{nature,city,abstract,own}` und den bisherigen Ordner `cities` aus; Administratoren können eigene Bilder direkt in `own` hochladen und MYHS-Uploads entfernen.
- Ein Motiv für `portrait` und `landscape`, einschließlich bestehender Dateinamen mit Leerzeichen; automatischer Wechsel bei Drehung mit Einzelbild-Fallback. Auswahl und Farbmodus bleiben gerätelokal gespeichert.
- Wallpaper mit unabhängigem System-/Hell-/Dunkel-Farbschema; feste Hintergrundebene statt scrollender Bildfläche, direkte Anwendung der Theme-Variablen auch bei neu eingeblendeten Ansichten.

## 1.138.0

- Neue MYHS-Darstellungskarte mit visuellem Editor, Systemstandard, gerätelokalem Hell/Dunkel/Wallpaper, Auswahl eigener Fotos, Bildgalerie und Material-/Farbvorlagen.
- Unabhängige Theme-, Wallpaper-Automatik- oder individuelle Akzentfarbe für Suchbutton und Navbar; lokales Foto-Sampling mit Theme-Fallback. Freier HSV-/HEX-Farbwähler, einfarbige Hintergründe, neutraler/Akzent-Header, schlichte Darstellung und optionaler Schneeeffekt.
- Speicherung pro HA-Benutzer und Browser/WebView, ohne Frontend-Service zum globalen Themewechsel. Für vollständige Header-/Navbar-Anbindung MYHS Navigation Bar 1.64.0.

## 1.137.0

- Audio Player: kostenpflichtige optionale Last.fm-Suche vollständig entfernt (REST-Aufruf, Editor-Option, Quellenlink und neue Einrichtungsanleitung). Die kostenlose Sonos-/HA- und MusicBrainz-Coversuche, Fehler-Fallback und das Spielerlayout bleiben erhalten.

## 1.136.0

- Audio Player: optionale zweite Coversuche via `rest_command.myhs_cover_lastfm`, wenn MusicBrainz keinen Treffer liefert oder alle Katalogbilder nicht laden. Vorhandenes Titelcover bleibt bevorzugt, Senderbild bleibt Rückfall. Exakte Künstler-/Titelprüfung, Platzhalterfilter, Quellenlink am Last.fm-Bild und begrenzter URL-Cache. Der API-Key verbleibt in Home Assistant; Last.fm ist im visuellen Editor separat aktivierbar.

## 1.135.0

- Audio Player: auf hohen Displays sitzen Fortschritt und Transport direkt nach Titel/Künstler; mehr Freiraum wandert zur fest unteren Lautstärke-/Gruppenleiste. Cover passt sich auf kleineren Displays weiterhin der Höhe an.
- Optionale Albumcoversuche bevorzugt einen eingerichteten Home-Assistant-REST-Befehl `rest_command.myhs_cover_search` (serverseitige MusicBrainz-Anfrage). Browser-Suche bleibt ohne diesen Befehl verfügbar. Verwertet kombinierte Radio-Titelmetadaten und nutzt Albumangaben als Ranking-Hinweis statt Ausschluss; bis zu sechs Bildkandidaten. Auch Musikwiedergabe ohne eigenes Cover kann gesucht werden.

## 1.134.0

- MYHS Audio Player: responsive, nicht scrollende Wiedergabeansicht. Cover passt sich quadratisch der tatsächlich verfügbaren Höhe an; Fortschrittsbalken, Play/Pause, Transport und Lautstärke bleiben in der festen unteren Bedienzone. Kompakte Maße bei wenig Platz; Home, Warteschlange und Gruppierungslisten scrollen weiterhin.
- Radio: vorhandenes Titelcover bevorzugen, bei fehlenden Bildern das Senderlogo bzw. die passende Sonos-Favoriten-Grafik nutzen. Optional im visuellen Editor aktivierbare Onlinesuche nach Künstler und Titel über MusicBrainz und Cover Art Archive, mit exakter Metadatenübereinstimmung, gedrosselten und zwischengespeicherten Anfragen, Bildfehler-Fallback und Schutz gegen verspätete Ergebnisse bei Titelwechsel.
- Gruppierung: Lautstärke pro Lautsprecher in einer gemeinsamen Bedienfläche wie im Hauptplayer, ohne separate Kachelflächen für Minus und Plus.

## 1.133.0

- Breite Audiokachel: Cover, drei Textzeilen und Fortschrittsanzeige behalten beim Starten, Pausieren und Stoppen ihre Position. Fehlende Metadaten kollabieren nicht mehr; der Gerätename bleibt in seiner unteren Zeile, der Zustand ersetzt bei fehlendem Titel die mittlere Zeile. Im Stillstand ist der Fortschrittsbalken neutral und nicht bedienbar. Bereits bekannte Shuffle-/Repeat-Bedienelemente behalten ihren Platz und werden bei fehlender Unterstützung deaktiviert. Kompakte Audiokacheln und Audio-Popups unverändert.

## 1.132.0

- Licht-Popup: Weiß und Farben übernehmen die gemessenen vertikalen Icon- und Textpositionen, Symbolmaße und Textformatierung der vorhandenen MYHS-Szenenkacheln. Beide Inhalte sind horizontal mittig; Farbfeld, Kachelhöhen und Automatikposition bleiben unverändert.

## 1.131.0

- Licht-Popup: Bei mehreren Szenenreihen Auswahlkacheln für Weiß und Farben mit tatsächlicher Szenenkachelhöhe, Symbolen sowie gemeinsamer Kartenfläche und Rundung. Das Farbfeld nutzt den verbleibenden Bereich als breite MYHS-Kachel; bei kurzen Abschnitten kompakte Variante. Ursprüngliche Grid-Items bleiben vollständig unverändert, nur deren Inhalte werden unsichtbar und inert. Gleichbleibende Position der Automatik, auch beim Wechsel der Farbmodi. Ohne Szenenabschnitt vor weiteren Karten bleibt More-info erhalten.

## 1.130.0

- Licht-Popup: integrierte Farbfläche im MYHS-Szenendesign, mit kompakter Darstellung für kurze Szenenabschnitte. Unsichtbar reservierte Original-Rasterpositionen verhindern, dass Automatik und folgende Karten beim Wechsel zwischen Farbe und Stimmungen ihre Position ändern.

## 1.129.0

- Licht-Popup: Farbkreis tauscht den Szenenbereich gegen eine integrierte rechteckige Farbwahl aus; Rückkehr über das Szenensymbol in derselben Taste. Warm-/Kaltweiß für unterstützte Leuchten, tatsächliche HA-Lichtdienste, Rücksetzung beim Schließen und automatische Erkennung der bestehenden MYHS-Toolbar. Visueller Editor mit optionaler Zielentität und Szenensymbol.

## 1.128.0

- Audioplayer: Gruppierungsbuttons auf quadratische MYHS-Toolbar-Flächen vereinheitlicht. Audible als erkannte Quelle mit Logo ergänzt. Zwei-Finger-Drehgeste über dem Cover steuert die Lautstärke des ausgewählten Players mit temporärem türkisem Lautstärkering, Prozentwert, gedrosselten HA-Dienstaufrufen und Editor-Option.

## 1.127.0

- Audioplayer: DAB+ für europäische bzw. gewöhnliche Radiosender, SiriusXM für US-Radio inklusive iHeartRadio. Spotify, Apple Music, AirPlay, TV und Line-in bleiben eigene Quellen. Zentrierte, kompakte Logos (max. 112 × 24 px); quadratisches Cover bündig zur gesamten oberen Bedienleiste.

## 1.126.0

- Audio: echte Sonos-Warteschlange bearbeiten: Titel löschen, kommende Titel per Ziehgriff oder Pfeilen verschieben; aktuelle Wiedergabe geschützt. Vor und nach Änderungen wird der Serverzustand abgeglichen; beim Verschieben wird jede Kopie bestätigt, bevor das Original entfernt wird. Die Karte löscht nie die gesamte Warteschlange.

## 1.125.0

- Audio: Gruppierungs- und Lautstärkebedienelemente unten auf die gemeinsame Toolbar-Geometrie (54 px Höhe, 22 px Icons, Kartenhintergrund und Radius) vereinheitlicht. Die Lautstärkepille bleibt zusammenhängend; die große Play-/Pause-Taste bleibt rund.

## 1.124.0

- Audio: Quellenleiste zwischen Minimieren und Warteschlange in MYHS-Toolbar-Größe, mit breitem Dienstlogo und direkter App-Verknüpfung für Spotify / Apple Music. Radio.de als Standard; Radioplayer, iHeartRadio und SiriusXM nach Dienstkennung, aktuellem Sender oder Länderflagge; AirPlay, TV und Line-in separat. Optional im visuellen Editor deaktivierbar.

## 1.123.0

- Visuelle Editoren: designspezifische Felder, Stimmungs- und Lüftungsoptionen, Zentral-Bedientasten und Bedingungen, Favoriten-Gruppe und erweiterte Zuordnungen. Popup-Toolbar mit eigenem Editor, Audio und Wetter mit bedingten Feldern; bestehende versteckte YAML-Werte bleiben erhalten.

## 1.120.0

- Audio: Minimieren und Wiedergabeliste an die rechteckige Licht-/Klima-Bedienleiste unterhalb des Titels angepasst (66 × 54 px). Beide Tasten gleich breit, bündig zum Kartenrand, zentriert, 10 px zusätzlicher Abstand oben im Audio-Pop-up. Entfernt die abgeschnittene linke Taste aus 1.119.0.

## 1.119.0

- Audioplayer: obere Minimieren- und Warteschlangen-Tasten an die MYHS-Popup-Kopfzeile angepasst. Gemeinsame proportionale Tasten- und Iconmaße, zentrierte Symbole sowie automatischer oberer Abstand im Pop-up. Alle Wiedergabefunktionen bleiben unverändert.

## 1.118.0

- Überschriftenkarte: Aktion „Navigieren“ mit gruppierter Dashboard- und Ansichten-Auswahl statt manueller URL-Eingabe, inklusive Unteransichten, Aktualisieren, Kompatibilität alter Ziele und sichtbarem Navigationspfeil. Aktion „Keine Aktion“ blendet den Pfeil aus.

## 1.117.0

- Überschriftenkarte: linker Einzug 5 px, untere Rasterkorrektur -6 px. Positionsauswahl für ersten Abschnitt (14 px oben) oder zwischen Kachelgruppen (0 px oben), weiterhin frei einstellbar. Vorhandene explizite Abstände bleiben erhalten.

## 1.116.0

- Kompakter Standardabstand für MYHS Überschrift im Sections-Raster: oben 0 px, unten -4 px. Unterer Slider erlaubt nun negative Korrekturen bis -6 px. Explizite bestehende Abstände bleiben erhalten.

## 1.115.0

- Neue MYHS Überschrift: transparente Abschnittsüberschrift mit Theme-Typografie und visuellem Editor. Slider für oberen und unteren Abstand, optional dezente Darstellung, Icon und Navigation.

## 1.114.0

- Abgerundete Rechtecke für Minimieren, Wiedergabeliste, Gruppierung und Lautstärke (auch in der Gruppenansicht); Play/Pause bleibt rund, ohne farbigen Rand. Gemeinsamer Radius, im Theme optional anpassbar.

## 1.113.0

- Aktiver Shuffle- und Repeat-Status in Türkis passend zur Zeitleiste, einschließlich Repeat One.
- Optionale Raumgruppen-Kacheln: Verbinden und Trennen über denselben konfigurierbaren HA-Schalter; echte Zustandsmarkierung, umkehrbare Logik, deaktiviert bei Nichtverfügbarkeit.
- Separate Filterliste der sichtbaren Sonos-Lautsprecher im Gruppierungsfenster, ohne Veränderung der tatsächlichen Gruppenzusammensetzung.
- Wiedergabelisten-Icon im visuellen Editor auswählbar; vorhandenes lokales Alternativsymbol playlist-3 als Standard.

## 1.112.0

- Vorheriger/nächster Titel, Shuffle und Repeat ohne sichtbare Kreisfläche; zentraler Play/Pause-Button ohne farbigen Rand.
- Durchgehend sichtbare türkise Zeitleiste mit Positionsanzeige bzw. rückwärts/vorwärts wanderndem Live-Segment wie in der breiten Audiokachel; Pause/Leerlauf statisch, respektiert reduzierte Bewegung.

## 1.111.0

- Minimierte Medienübersicht ohne zusätzliche Kopfleiste; gesamte Mini-Wiedergabekarte öffnet den großen Player (Play/Pause bleibt eine separate Aktion).
- Transparente Warteschlange und Gruppenansicht ohne dahinterliegende Player-Elemente. Feste untere Steuerung ohne zusätzliche Hintergrundleiste.
- Gruppierung: Mitgliedschaft, Einzelwiedergabe und Lautstärke je Lautsprecher sowie gemeinsame Steuerung; Lautsprecherwahl im Gruppenbereich.
- Vorhandene lokale Symbole für Playlist, Lautsprecher, Wiedergabe, Lautstärke und Pfeile; Icon-Auswahl für Navigation zwischen Titeln, Shuffle und Repeat.

## 1.110.0

- Sonos-Favoriten über typisierte Unterordner abrufen: Radio und Playlist mit echten Sonos-Thumbnails; zusätzlich explizite Sonos-Playlists (optional).
- Inputs ausschließlich TV; keine doppelt gelisteten Radiosender oder sonstigen Quellen.
- Großer Player ohne doppelten Raumtitel, zwei Kopfbuttons, größeres Cover und eigene MYHS-Player-Geometrie. Wiedergabeliste per Sonos-Warteschlange.

## 1.109.0

- Vereinfachter MYHS Audio Player: startet groß, animiert zum Mini-Player; nur die Medienübersicht scrollt, Steuerung bleibt unten.
- Radio und Playlists ausschließlich aus Sonos-Favoriten; optionaler Favoritensensor, manuelle Zuordnung, echte Sonos-Eingänge und lokaler Favoritenverlauf. Keine allgemeine HA-Medienbibliothek.
- Visueller Editor für Sonos-Geräte, Favoriten-Zuordnung, Inputs, Lautstärkeschritte, Verlauf und Animation.

## 1.108.0

- Breite Audiokachel: Sender bzw. Künstler klein oben, Titel größer darunter; überlange Titel pendeln ohne Sprung, mit Pausen an beiden Enden. Titelanimation bleibt bei Lautstärke- oder Positionsupdates stabil, reagiert auf Größenänderungen und berücksichtigt reduzierte Bewegung.

## 1.107.0

- Breite Media-Player-Kachel ca. 10 px höher; 8 px zusätzlicher Mindestabstand unter Live-/Wiedergabezeit zu den unteren Bedienelementen. Höhe kann bei längeren Inhalten wachsen. Kompakte Audio-Kacheln und Audio-Popups unverändert.

## 1.106.0

- Neue MYHS Wetter-Karte: aktuelle Wetterbedingungen, lokale Außentemperatur, gefühlte Temperatur, dynamische stündliche/tägliche Vorhersage mit Niederschlag und Tag-/Nacht-Modus sofern unterstützt. Individuell konfigurierbar; HA-WebSocket-Abonnements und sichere Daten-Fallbacks.

## 1.105.0

- Neue MYHS Info-Pillen mit Live-Wetter-/Sensorzuständen, frei wählbaren Aktionen, Themenfarben, Scroll-/Wrap-Layout und visuellem Editor.

## 1.104.0

- Central list geometry, centered adaptive toolbars, existing local icon provider alias resolution, MDI fallback for light-off. No action changes.

## 1.103.0

- Unified MYHS palette (including foreground, grey and light blue); 44px default controls; adaptive switch outline/knob contrast; centered standard buttons. Explicit sizes and user actions retained.

## 1.102.0

- Toggle-Farbe folgt der aktiven Symbolfarbe in Dashboard und Pop-up, inkl. automatischer Theme-Farbe und neutralem Nicht-verfügbar-Zustand.
- Referenzdesign-sensitiver visueller Editor: aktuelle Defaults, optionale Größen, ausgeblendete unwirksame Altregler; vorhandene YAML-Konfiguration bleibt erhalten.

## 1.101.0

- Dashboard-Kacheln: Referenz-Typografie wieder 18/14 px, Popup-Zeilen 17/14 px, ohne weitere unbeabsichtigte Schrumpfung.
- Neue `custom:myhs-popup-toolbar-card`: native, zentrierte Buttons, unveränderte HA-Aktionen und verschachtelte Bedingungen; dynamische Labels/Farben per HA-Template-Abonnement.
- Audio Player: fester Kopf- und Fußbereich, eigener vertikaler Inhalts-Scroll; horizontale Cover-Karussells bleiben scrollbar; Scrollposition bei Statusupdates erhalten.

## 1.100.0

- Breite Audiokachel: Steuerleiste nutzt die gesamte Breite; Volume-, Playback- und Quellenauswahl bleiben getrennt und zentriert.
- Referenz-Modus: ausgeglichene Raum-/Gewerke-Zeilen, konsistente Dashboard-Kacheln und zentrale Detailzeilen mit eigener Pfeilaktion.
- Neue Karte `custom:myhs-audio-player-card`: Medienquellen/Favoriten, Bibliothek, Suche (wenn unterstützt), vergrößerter Player, Gruppen und Sonos-Warteschlange über HA-Dienste. Keine proprietären Radioangebote enthalten.

## 1.99.0

- Detail-Pop-ups: niedrigere 64 px Listenzeilen mit 14 px Eckenradius, 44 px Steuerbuttons, 16 px reguläre einzeilige Namen und 16/13 px für Name/Zustand.
- Flache Detailflächen, stimmige Schaltergeometrie und gelbe Lichtakzente, schmale kontrastreiche Slider, dezente Navigationspfeile bei Zeilen ohne eigene Buttons.
- Vorhandene individuelle Temperatur- und Beschattungsleisten, Foto- und EPG-Layouts sowie alle Entitäten und Aktionen bleiben erhalten. Dashboard-Kacheln und frühere Themes bleiben kompatibel.

## 1.98.0

- Neuer optionaler Referenzstil für die MYHS Entity Cards: transparente Wallpaper-Flächen, abgestimmte Maße (14 px Ecken, 44 px Steuerbuttons, 72 px horizontale Zeilen) und gleichmäßige Rasterzeilen. Aktivierung über `myhs-loxone-reference: "1"` im Theme; bestehende Themes bleiben nutzbar.
- Einheitliche Typografie: Hauptzeile 18/24 px Semibold, Nebenzeile 14/18 px Regular. Normale Popup-Zeilen ebenfalls abgestimmt; kurze, individuell konfigurierte Temperatur- und Beschattungsleisten bleiben erhalten.
- Aktive Lichtschalter und gelb konfigurierte Nachtlichter verwenden den gelben Akzent; andere Umschalter bleiben grün. Zustandsanzeigen gemäß Kartenkonfiguration bleiben erhalten.
- MYHS Lüftung (`custom:myhs-ventilation-card`): Intensität, Ein/Aus und optionale prozentuale Stufensteuerung.
- Lokal bereitgestellte Schriften und Icons sind optional. Ohne lokale Dateien bleiben Home-Assistant-Symbole und Schrift-Fallbacks sichtbar. Keine externen Original-Assets sind Bestandteil des Repositories.

## 1.97.0
- Kacheln skalieren jetzt 1 : 1 wie die Vorlage: alle Größen und Abstände wachsen exakt im Verhältnis zur Kachelbreite (vorher rund 6 % zu groß, die Kachel wirkte zu hoch und voll).
- Breite Audio-Kachel skaliert gleich mit.

## 1.96.4

- Breite Audio-Kachel: mehr Abstand zwischen „Live“/Zeit und den Buttons; dafür Cover und Textzeilen etwas kompakter, damit auch drei Textzeilen in die Höhe einer normalen Kachel passen

## 1.96.3

- Breite Audio-Kachel: Cover beginnt genau dort, wo in den Kacheln das Symbol beginnt; Buttons unten exakt so breit wie bei einer halben Kachel mit drei Buttons

## 1.96.2

- Breite Audio-Kachel: auf den Seiten genau so hoch wie eine normale Kachel daneben (misst ihre Breite selbst), Buttons unten an exakt derselben Stelle; Cover etwas kleiner und mehr Abstand zwischen Cover/Text und Fortschrittslinie
- Kacheln mit großem Namen oben sind jetzt genau so hoch wie Kacheln mit großem Zustand unten

## 1.96.0

- Vertikale Kacheln und breite Audio-Kachel insgesamt rund 6 % größer als die Vorlage (Bezug 162 px), Obergrenze 15 %
- Breite Audio-Kachel: Buttons unten so breit wie bei einer Kachel mit drei Buttons

## 1.95.1

- Breite Audio-Kachel: Cover oben und Buttons unten mit demselben Abstand zum Rand wie die Buttons der übrigen Kacheln (9,6 px, wächst mit), Abstand zwischen den Buttons 5,2 px, Höhe wie eine normale Kachel

## 1.95.0

- Breite Audio-Kachel (MYHS Mediaplayer) wächst im selben Verhältnis wie eine halbe Kachel daneben (Schrift, Cover, Buttons, Abstände), damit beide zusammenpassen

## 1.94.1

- Breite Audio-Kachel (MYHS Mediaplayer) skaliert nicht mehr mit, andere Kacheln über die ganze Breite höchstens 6 %

## 1.94.0

- Vertikale Kacheln: alle Abstände skalieren mit (auch Innenrand rechts, Lage der Soll-Temperatur, Symbole in den Buttons), Bezugsbreite 168 px statt 172,2 px: alles wirkt rund 2,5 % größer als die Vorlage

## 1.93.1

- Ausgleich für den Rand zum Handyrand aus 1.93.0 wieder entfernt: Inhalt skaliert wieder nur im Verhältnis zur Kachelbreite (wie 1.92.0)

## 1.93.0

- Vertikale Kacheln am Handy: Ist der Rand zum Handyrand im Theme kleiner als in der Vorlage (13,9 px), rückt der Inhalt um die Differenz nach innen. Symbol, Text und Buttons stehen damit immer an derselben Stelle wie in der Vorlage, egal wie nah die Kacheln am Rand sind

## 1.92.0

- Vertikale Kacheln auf den Seiten skalieren komplett mit der Kachelbreite (Vorlage 172,2 px): Schrift, Symbol, Buttons, Schalter, Abstände und Höhe im selben Verhältnis. Ersetzt das Mitwachsen nur der Ränder aus 1.89.0/1.91.0. Horizontale Kacheln und Pop-ups bleiben fest

## 1.91.0

- Breitere Kacheln: Rand links und rechts wächst je um 35 % der Mehrbreite gegenüber der Vorlage (172,2 px), Symbol, Text, Raumname und Buttons rücken dadurch deutlicher nach innen

## 1.90.1

- Eckenradius wieder nur aus dem Theme (`ha-card-border-radius`), ohne Theme-Wert 13 px; im Editor je Kachel änderbar

## 1.90.0

- Kacheln auf den Seiten standardmäßig mit 13 px Eckenradius

## 1.89.0

- Seiten, vertikale Kacheln: seitliche Abstände von Symbol, Text, Raumname und Buttons wachsen mit der Kachelbreite (Vorlage 172,2 px), damit bei breiteren Kacheln die Verhältnisse gleich bleiben. Höhen bleiben fest

## 1.88.0

- Farbverlauf ist jetzt optional: auf den Seiten standardmäßig aus. Wer ihn im Editor einschaltet („Farbverlauf (optional)“), bekommt den bisherigen Verlauf (12 % aktiv, 3 % hell wenn aus) oder die eigene Stärke aus den Reglern, unabhängig vom Theme. Pop-ups ohne eigene Angabe bleiben wie bisher

## 1.87.0

- Editor: im Abschnitt mit den Größen drei neue Regler je Kachel: „Farbverlauf, wenn aktiv (Stärke)“ (`glow_strength`, 0–40 %), „Heller Verlauf, wenn aus (Stärke)“ (`light_strength`, 0–10 %) und „Eckenradius“ (`border_radius`, px). Leer = Wert aus dem Theme

## 1.86.1

- Seiten: Schalter-Pille nach Vorlage verkleinert (8 × 26,1 px, Rand 1,74 px), Rand beim ausgeschalteten Schalter wie in der Vorlage

## 1.86.0

- Seiten: Schrift 12 / 15,5 px (Averta wirkt damit mindestens so groß wie die Vorlage), Lage von Name, Zustand und Raumname neu nachgemessen
- Eckenradius geprüft: 12,2 px im Theme entspricht der Vorlage

## 1.85.0

- Seiten: Schrift 11,7 / 15,1 px, damit Averta so groß wirkt wie die Schrift der Vorlage (gleiche x-Höhe und fast gleiche Breite); Lage von Name und Zustand pixelgenau nachgemessen (Abweichung höchstens 0,6 px)

## 1.84.2

- Seiten: Raumname oben rechts fest 11,4 px, auch wenn das Theme eine andere Größe vorgibt

## 1.84.1

- Seiten: kleine Zeile und Beschriftung oben rechts fest 11,4 px (unabhängig vom Theme), Buttons dunkler als die Kachel, Schalter als schmale Pille mit Rand, Szenen-Button direkt neben dem Schalter

## 1.84.0

- Kacheln auf den Seiten nach Vorlage-Screenshots vermessen (bei 115 % Zoom): vertikal 142,6 px hoch (ohne Buttons 93,9), horizontal 62,6 px; Buttons 38,3 px hoch mit 5,2 px Abstand und 9,6 px Rand; kleine Zeile 11,4 px, große 14,7 px; Symbol 26 px; Text und Symbol neu ausgerichtet. In Pop-ups bleibt alles wie bisher
- Eigene Angaben (`button_height`, `icon_size`, `name_size`, `state_size`) gehen weiterhin vor; die kleine Zeile lässt sich im Theme mit `myhs-text-small-plus` vergrößern

## 1.72.0

- Logbuch: Fenster, Türen, Bewegung, Schlösser und andere Sensoren zeigen ihren echten Zustand (z. B. „Offen“ statt „Eingeschaltet“). Eigene Texte mit `state_texts`, z. B. `{"on": "Offen"}`

## 1.71.0

- Horizontale Kacheln: Buttons ohne eigene Angabe wieder in der Hintergrundfarbe (`background`). Kacheln mit Buttons unten bleiben bei „Nativ“ mit 10 % Transparenz

## 1.70.1

- Horizontale Kacheln: Die Buttons wirken jetzt so hell wie bei den Kacheln mit Buttons unten, auch wenn die Kachel selbst heller ist (`myhs-card-flat`). Sie bleiben dabei immer minimal sichtbar

## 1.70.0

- Auch horizontale Kacheln nutzen ohne eigene Angabe den Farbstil „Nativ“ mit 10 % Transparenz. In Pop-ups ändern sich dabei nur die Buttons, nicht die Kachelfarbe

## 1.69.0

- Alle Kacheln mit Buttons unten nutzen ohne eigene Angabe den Farbstil „Nativ“ mit 10 % Transparenz, auch MYHS Zentral. `button_style` und `button_transparency` gelten weiter, wenn sie eingetragen sind. Horizontale Kacheln ändern sich nicht

## 1.68.0

- MYHS Beschattung: Der farbige Verlauf erscheint jetzt, sobald der Behang nicht ganz offen ist, genau wie bei MYHS Zentral. Vorher nur, wenn er ganz geschlossen war (`glow_when: not_open`, `closed` = wie bisher)

## 1.67.1

- Mehr Platz für den Raumnamen oben rechts, damit z. B. „Wohnbereich“ und „Pascal Zimmer“ mit der größeren Schrift nicht abgeschnitten werden

## 1.67.0

- Kleine Zeile und Text oben rechts auf den Seiten noch 1 px größer: jetzt 14 px. Die Kacheln bleiben gleich hoch, Pop-ups bleiben bei 12 px (`myhs-text-small-plus`, vorgegeben 2px)

## 1.66.0

- Kleine Zeile (Name oder Zustand) und Text oben rechts auf den Seiten etwas größer: 13 statt 12 px. Die Kacheln bleiben gleich hoch, in Pop-ups ändert sich nichts. Im Theme einstellbar: `myhs-text-small-plus` (vorgegeben 1px, `2px` = noch größer, `0px` = wie bisher)

## 1.65.0

- Die kleine Zeile (Name oder Zustand) ist etwas weniger weiß als die große, genauso wie der Raumname oben rechts. Im Theme einstellbar: `myhs-text-small` (vorgegeben 0.75, `"1"` = gleich weiß)

## 1.64.0

- Horizontale Karten ohne Zustandszeile: Name auf den Seiten wieder Semibold statt Regular, z. B. in den Listen bei Zentral, Räume und Gewerke. In Pop-ups bleibt er dünn

## 1.63.0

- Karten ohne Verlauf (`glow: false`, z. B. horizontale Listen) können im Theme eine eigene einfarbige Füllung bekommen: `myhs-card-flat`. Ohne Angabe bleibt alles wie bisher, in Pop-ups ändert sich nichts

## 1.62.0

- Wieder der schräge Farbverlauf aus der Ecke oben links. Das leichte Weiß auf ausgeschalteten Kacheln läuft in derselben Form
- `myhs-card-glow-popup` entfällt

## 1.61.0

- Ausgeschaltete Kacheln: leichtes Weiß oben, das nach unten ausläuft (`myhs-card-light`, vorgegeben 0.03). Wie dunkel die Kachel ist, legt allein das Theme fest (`ha-card-background`), `myhs-card-shade` entfällt
- Neu im Theme: `myhs-card-button` für die Füllung der Buttons beim Farbstil „Nativ“, damit sie auch auf dunklen Kacheln sichtbar bleiben
- In Pop-ups bleiben ausgeschaltete Kacheln ohne Verlauf

## 1.60.0

- Farbe nur noch bei eingeschalteten Kacheln, ausgeschaltete sind wieder neutral
- Alle Kacheln werden nach unten minimal dunkler statt oben heller, dadurch wirken sie nicht mehr grau
- Vorgaben im Theme: `myhs-card-glow` 0.12 (Farbe, wenn an) und neu `myhs-card-shade` 0.15 (Abdunklung unten). `myhs-card-glow-off` entfällt

## 1.59.0

- Kacheln wirken nicht mehr grau: Ausgeschaltete tragen jetzt ganz schwach ihre eigene Kategoriefarbe statt eines neutralen Lichts, eingeschaltete etwas mehr davon. Rot erscheint weiter nur bei einer Warnung
- Vorgaben im Theme: `myhs-card-glow` 0.15 (an) und `myhs-card-glow-off` 0.07 (aus)

## 1.58.0

- MYHS Zentral: derselbe dezente Verlauf wie bei den anderen Kacheln, eingeschaltet und ausgeschaltet. Mit `glow: false` bleibt eine Kachel flach

## 1.57.0

- Ausgeschaltete Kacheln haben jetzt auch einen minimalen Verlauf: oben ein Hauch heller, unten ein Hauch dunkler. Insgesamt bleiben sie gleich hell
- Im Theme einstellbar: `myhs-card-glow-off` (vorgegeben 0.02, `"0"` = ohne). Kacheln mit `glow: false` bleiben flach

## 1.56.0

- Einheitlichere Seiten: Eingeschaltete Kacheln haben nur noch einen Hauch Farbe und heben sich kaum von ausgeschalteten ab. An und aus zeigen Symbol und Schalter. Rote Warnungen bleiben kräftig
- `myhs-card-glow` ist jetzt mit 0.07 vorgegeben (vorher 0.16)

## 1.55.0

- Farbverlauf eingeschalteter Kacheln etwas zurückhaltender und mit langem, weichem Auslauf über die ganze Kachel, damit er besser zu den ausgeschalteten passt

## 1.54.0

- Das neutrale Licht auf allen Kacheln ist wieder weg, es wirkte wie ein Schleier. `myhs-card-glow-off` entfällt damit
- Ausgeschaltete Kacheln haben wieder die reine Kachelfarbe. Bei eingeschalteten läuft die Farbe früher aus, die untere Hälfte sieht dadurch bei an und aus gleich aus

## 1.53.0

- Ausgeschaltete Kacheln bekommen denselben Verlauf von oben, ganz dezent in neutralem Grau. Eingeschaltete haben dasselbe Licht mit Farbe darin, dadurch wirken an und aus wie aus einem Guss
- Im Theme einstellbar: `myhs-card-glow-off` (vorgegeben 0.045, `"0"` = ohne). Kacheln mit `glow: false` bleiben flach

## 1.52.0

- Farbverlauf aktiver Kacheln läuft gerade von oben nach unten. Der Schein in der Ecke ist weg, er wirkte auf den kleinen Kacheln schräg
- MYHS Stimmungen: aktive Kachel mit demselben geraden Verlauf

## 1.51.0

- Farbverlauf aktiver Kacheln in derselben Form wie der Verlauf der Pop-ups: Schein in der Ecke oben links, nach unten weich auslaufend
- Im Theme umstellbar: `myhs-card-glow-popup: "0"` bringt den früheren schrägen Verlauf zurück, Werte dazwischen mischen beide. Die Stärke regelt weiter `myhs-card-glow`

## 1.50.0

- Farbverlauf aktiver Kacheln halb so stark, damit die Seiten ruhiger wirken. Rote Warnungen bleiben kräftig
- Im Theme einstellbar: `myhs-card-glow` (vorgegeben 0.16) und `myhs-card-glow-alert` für Rot (vorgegeben 0.32)

## 1.49.0

- Vertikale Kacheln: Abstände innen nach Vorlage abgestimmt (umgerechnet auf 115 % Zoom). Etwas mehr Luft zwischen Name, Zustand und Buttons, Buttons 38 statt 42 px hoch, dadurch 1 px niedrigere Kacheln
- Raumname oben rechts bündig mit den Buttons

## 1.48.0

- Vertikale Kacheln: Symbol, Text und Buttons stehen links auf einer Linie. Die Buttons sitzen dafür 2 px weiter innen (auch rechts und unten), Symbol und Text 2 px weiter links

## 1.47.0

- Schrift neu abgestimmt: große Zeile überall Semibold statt Bold, kleine Zeile Regular ohne zusätzlichen Buchstabenabstand. Wem das zu dünn ist: `myhs-font-weight-strong: "700"` im Theme macht sie wieder fett
- Kleine Zeile in voller Textfarbe statt abgeschwächt, Raumname oben rechts etwas heller
- Horizontale Karten ohne Zustandszeile: Name in Regular
- MYHS Stimmungen: Beschriftung 15 px Regular statt 14 px Bold

## 1.46.0

- Neue Karte MYHS Logbuch (`custom:myhs-logbook-card`): zeigt, wann ein Gerät ein- und ausgeschaltet wurde und wie lange, im Stil der anderen Kacheln

## 1.45.0

- MYHS Zentral: Liegen zwei Kacheln direkt im Abschnitt nebeneinander, sind sie immer gleich hoch, auch wenn Buttons erscheinen oder verschwinden

## 1.44.0

- MYHS Zentral: Farbstil „Nativ“ ist jetzt der Standard. Die bisherige Optik gibt es mit `button_style: background`

## 1.43.0

- Dritter Farbstil „Nativ“ (`button_style: native`): Kachel und Buttons genau in der Kachelfarbe des Themes (`ha-card-background`), auch in Pop-ups mit eigener Kachelfarbe

## 1.42.1

- Neue Beschreibung mit Bildern, Logo und Symbol

## 1.42.0

- Neue Bezeichnungen im YAML-Code, z. B. `custom:myhs-light-card`. Die bisherigen (`custom:kachel-licht`) funktionieren weiter

## 1.41.0

- Vorschaubilder mit Beispieldaten in „Karte hinzufügen“

## 1.40.1

- Kürzere Namen im Editor, z. B. „MYHS Licht“

## 1.40.0

- Name in HACS: MYHS Entity Card, im Editor: „Gerätekachel …“. Die Typen (`custom:kachel-…`) bleiben gleich

## 1.39.0

- **Stimmungen:** Kachel „Adaptiv“ für Adaptive Lighting (Schalter als Eintrag in `scenes`). Sie erscheint, solange der Schalter an ist, und gibt die Lampen beim Antippen wieder an Adaptive Lighting zurück

## 1.38.0

- **Stimmungen:** neue Karte `custom:kachel-stimmungen` für Bereiche mit mehreren Räumen. Tipp startet nur diese Stimmung, das Plus mischt sie dazu; mehrere Kacheln können leuchten

## 1.25.0

- **Licht:** Hue-Auswahl „Szene“ direkt als Quelle (`mood_entity: select.kueche_szene`), Szenennamen und Liste kommen automatisch; mehrere Quellen möglich

## 1.24.0

- **Licht:** aktive Stimmung als Zustand auch auf der großen Kachel (`mood_entity`, `mood_names`)

## 1.23.0

- **Toggle (Licht):** Stimmungs-Button neben dem Schalter (`show_moods: true`)
- **Klima / Heizung:** Symbol vor dem Zustand – heizt, kühlt oder Temperatur erreicht (`show_action: true`)

## 1.22.0

- **Toggle (Licht):** aktive Stimmung als Zustand (`mood_entity`, `mood_names: { scene.kueche_hell: Hell }`)

## 1.21.0

- **Alarm:** ein Button je Modus (`show_buttons: true`, `alarm_modes`), der aktuelle Modus ist ausgegraut
- **Kamera (Zeile):** eigener Button (`button_action`, `button_icon`)

## 1.20.0

- **Sensor / Auswahl:** Update-Entitäten mit Installieren-Button, Auswahlliste für Quellen und Lichteffekte (`show_options: true`)
- **Beschattung:** Gruppen mit einzelnen Antrieben (`covers`), Tipp während der Fahrt stoppt alle

