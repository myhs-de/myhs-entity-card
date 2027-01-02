![MYHS Entity Card](images/banner.png)

# MYHS Entity Card

28 Kartentypen für Home Assistant (einschließlich Favoriten): Licht, Klima, Audio, Beschattung, Kamera und mehr. Alle im gleichen Stil. Die Gerätekarten sind im visuellen Editor auf Deutsch einstellbar; der Audioplayer wird per YAML konfiguriert.

- **Einheitlich:** gleiche Maße, Farben und Buttons für jede Geräteart
- **Zwei Formen:** Kachel mit Buttons unten oder Zeile mit Buttons rechts
- **Farbverlauf** in der Farbe der Kategorie, solange das Gerät aktiv ist. Schräg aus der Ecke oben links; im Theme einstellbar: Stärke mit `myhs-card-glow`, leichtes Weiß bei ausgeschalteten Kacheln mit `myhs-card-light`, Füllung der Karten ohne Verlauf mit `myhs-card-flat`, Füllung der Buttons mit `myhs-card-button`
- **Hell und dunkel:** passt sich deinem Theme an und nutzt deine eigenen Farben
- **Schnell:** zeichnet nur neu, wenn sich ein beteiligtes Gerät ändert


### Neues Design: Toggle-Farben und visueller Editor

Der aktive Toggle übernimmt automatisch genau die aktive Symbolfarbe (z. B. Gelb bei Licht, Lila bei Sonnenautomatik mit `color: purple`, Orange, Blau oder Pink bei entsprechend konfigurierten Funktionen). In hellen Themes ist die Spur farbig und der Knopf weiß; in dunklen Themes leuchtet der Knopf in der Symbolfarbe. Ausgeschaltete und nicht verfügbare Entitäten bleiben neutral. Die Header-/Navbar-Akzentfarbe beeinflusst die Funktionsfarben nicht.

Das Kartendesign folgt automatisch dem Theme. Im neuen Design werden alte Regler für Button-Farbstil, Transparenz, kompakte Skalierung und dekorative Verläufe ausgeblendet. Größen sind optionale individuelle Überschreibungen; leere Felder verwenden die aktuellen Designwerte. Alte YAML-Einstellungen bleiben beim Bearbeiten erhalten. Eigene Icons aus einem vorhandenen Iconset (z. B. `local:add-1`) funktionieren weiter.


### Audiokarten: Textlauf und Stummschaltung

Seit 1.154.0 bewegen sich überlange Textzeilen der Audio- und Mediaplayer-Karten automatisch langsam vor und zurück; passend kurze Zeilen bleiben stehen. Das gilt auch für eine kombinierte Anzeige von Titel und Künstler. Ab 1.156.0 nutzt die Fernseherkarte denselben Textlauf für überlange dargestellte Titel, Quellen und Zustände. Ein kurzer Druck auf Leiser senkt die Lautstärke weiterhin, ein langer Druck (500 ms) schaltet unterstützte Lautsprecher stumm bzw. wieder hörbar. Der Lautstärkewert bleibt dabei erhalten. Das Leiser-Symbol bleibt unverändert. Auch die Lautstärketasten des großen Players und seiner Gruppierung unterstützen die Geste. Keine zusätzliche YAML-Option erforderlich.

## Alle Karten

![Alle Karten, heller Modus](images/karten-hell.png)

<details><summary>Dunkler Modus</summary>

![Alle Karten, dunkler Modus](images/karten-dunkel.png)

</details>

| Karte | Typ | Funktion |
|---|---|---|
| MYHS Licht | `custom:myhs-light-card` | Ein/Aus, Helligkeit und aktive Stimmung |
| MYHS Klima | `custom:myhs-climate-card` | Modi mit − und +, Soll-Temperatur als Symbol |
| MYHS Audio | `custom:myhs-audio-card` | Play/Pause, Lautstärke und Quellenauswahl |
| MYHS Mediaplayer | `custom:myhs-media-player-card` | Cover, Titel, Fortschritt und Lautstärke in voller Breite |
| MYHS Fernseher | `custom:myhs-tv-card` | Ein/Aus, Quellen und Kanal hoch/runter |
| MYHS Beschattung | `custom:myhs-cover-card` | Hoch und Runter, Tipp während der Fahrt stoppt |
| MYHS Türschloss | `custom:myhs-lock-card` | Verriegeln und Entriegeln |
| MYHS Schalter | `custom:myhs-switch-card` | Steckdosen, Schalter und Automationen |
| MYHS Umschalter | `custom:myhs-toggle-card` | Schieber für Ein/Aus |
| MYHS Sensor | `custom:myhs-sensor-card` | Messwerte mit Warngrenzen, Auswahlfelder und Updates |
| MYHS Verlauf | `custom:myhs-history-card` | Wert mit Kurve, von 6 Stunden bis 30 Tage |
| MYHS Favoriten | `custom:myhs-favorites-card` | Kacheln für alle Geräte mit einem Label (`label`) oder für alle Lampen einer Gruppe (`group`, z. B. `light.wohnzimmer`) |
| MYHS Logbuch | `custom:myhs-logbook-card` | Wann ein Gerät ein- und ausgeschaltet wurde und wie lange. Mit `layout: protokoll` als Aktivitätsprotokoll: Datum, Uhrzeit, wer oder welche Automation geschaltet hat; mehrere Geräte mit `entities`, `state_filter` blendet Zustände aus, `headline: true` zeigt „Gerät • Raum“ darüber (Raum wird aus dem Gerätenamen herausgenommen, beides antippbar) (oder eigener Text). `expand: true` löst Gruppen in einzelne Lampen auf (auch Hue-Räume), `domain: light` zeigt alle Lampen im Haus. Mehrere Geräte ohne `layout: protokoll` erscheinen als kompakte Liste. `max_rows: 5` macht die kompakte Liste nach 5 Zeilen scrollbar, `max_height` (z. B. `calc(100vh - 240px)`) begrenzt auf eine feste Höhe. Tippen öffnet das Pop-up des Geräts, der Benutzer das Pop-up `#anwesenheitzentral` (oder `user_path`, sonst Ansicht `favoriten-<vorname>`), die Automation ihr Aktivität-Pop-up bzw. die Ansicht `automationen` |
| MYHS Person | `custom:myhs-person-card` | Zu Hause oder unterwegs, mit Zusatzwerten |
| MYHS Lüftung | `custom:myhs-ventilation-card` | Intensität, Ein/Aus und optionale Stufensteuerung für Ventilatoren |
| MYHS Luftqualität | `custom:myhs-air-quality-card` | Bewertung mit Farbskala |
| MYHS Timer | `custom:myhs-timer-card` | Restzeit mit Start, Pause und Abbrechen |
| MYHS Kalender | `custom:myhs-calendar-card` | Nächster Termin oder Terminliste |
| MYHS Kamera | `custom:myhs-camera-card` | Kamerabild, das sich selbst erneuert |
| MYHS Alarmanlage | `custom:myhs-alarm-card` | Zustand und Scharfschalten |
| MYHS Szene | `custom:myhs-scene-card` | Szenen und Skripte starten |
| MYHS Zentral | `custom:myhs-central-card` | Fasst mehrere Geräte zusammen, z. B. „In 3 Räumen aktiv“ |
| MYHS Info-Pillen | `custom:myhs-info-pills-card` | Kompakte Wetter-, News- und Sensorinformationen mit frei wählbarem Pop-up-Ziel |
| MYHS Wetter | `custom:myhs-weather-card` | Live-Wetter mit lokalen Sensoren und stündlichen/täglichen Vorhersagen |

| MYHS Fahrzeug | `custom:myhs-vehicle-card` | Ladestand, Reichweite, Laden und Verriegelung |
| MYHS Haushaltsgerät | `custom:myhs-appliance-card` | Programm, Restlaufzeit und Fortschritt |
| MYHS Saugroboter | `custom:myhs-vacuum-card` | Reinigung, Akkustand und native Steuerung |
| MYHS System | `custom:myhs-system-card` | CPU, Speicher, Temperatur und Updates |
| MYHS Müllabfuhr | `custom:myhs-waste-card` | Nächste Abholung und Abfallart |
| MYHS Paket | `custom:myhs-parcel-card` | Sendungsstatus und Zustellung |
| MYHS Verkehr | `custom:myhs-traffic-card` | Fahrzeit, Distanz und Verzögerung |
| MYHS Batterien | `custom:myhs-battery-card` | Niedrigster ausgewählter Akkustand |
| MYHS Netzwerk | `custom:myhs-network-card` | Internet, Durchsatz und Latenz |
| MYHS Pflanze | `custom:myhs-plant-card` | Bodenfeuchte und weitere Messwerte |

## Neue Gerätekarten (1.157.0)

Alle neuen Karten sind über den visuellen Editor konfigurierbar. Wähle eine vorhandene Hauptentität aus, dann die optionalen Messwerte. Fehlende Werte werden nicht erfunden. Die beiden optionalen Schnellaktionen öffnen bzw. steuern nur ausdrücklich konfigurierte Aktionen. Der Saugroboter bietet Start/Pause, Stopp und Laden nur soweit vom Gerät unterstützt. Für gezielte Raumreinigung eine passende HA-Aktion oder ein Skript auswählen; es gibt keine universelle Raumzuordnung. In der vertikalen Karte sind sämtliche verfügbaren Zusatzwerte sichtbar; die horizontale Zeile zeigt bis zu zwei Zusatzwerte.

**Audio:** Leiser halten schaltet stumm. Lauter tippen schaltet zunächst den Ton wieder ein (bei Gruppen für die stummgeschalteten Lautsprecher), ohne die Lautstärke zu erhöhen. Danach wird wie gewohnt geregelt. Das Symbol bleibt gleich.

Beispiel Fahrzeug (die Entitätsnamen sind Platzhalter):

```yaml
type: custom:myhs-vehicle-card
entity: sensor.auto_ladestand
battery_entity: sensor.auto_ladestand
range_entity: sensor.auto_reichweite
charging_entity: binary_sensor.auto_laedt
show_bar: true
```

Weitere Karten: Haushalt, System, Müllabfuhr, Paket, Verkehr, Batterien, Netzwerk und Pflanze verwenden dieselbe intuitive Auswahl für vorhandene Entitäten. Die neuen Karten sind optional, vorhandene YAML-Konfigurationen bleiben gültig. Luftqualität hat eine kompakte Skala (bei MYHS-Design auch in Zeilen, separat abschaltbar), Verlauf ein dezentes Raster und optional sichtbare Min/Max-Werte in beiden Größen.

## Installation

[![In HACS öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=myhs-de&repository=myhs-entity-card&category=plugin)

Oder von Hand:

1. In HACS oben rechts ⋮ → **Benutzerdefinierte Repositories** öffnen.
2. `https://github.com/myhs-de/myhs-entity-card` eintragen, Typ **Dashboard**.
3. **MYHS Entity Card** herunterladen und Home Assistant neu laden.

Danach „Karte hinzufügen“ öffnen und nach **MYHS** suchen.

## Beispiel

```yaml
type: custom:myhs-light-card
entity: light.wohnzimmer
name: Licht Wohnen
tap_action:
  action: navigate
  navigation_path: '#licht'
```

Farben kommen aus den Theme-Variablen `--custom_<farbe>` und `--custom_rgb_<farbe>`, falls vorhanden, sonst aus eingebauten Ersatzwerten.

### Name aus Home Assistant (ab 1.182.0)

Lass `name` leer und wähle `name_from`. Die Karte holt sich den Namen dann aus Gerät und Bereich:

| `name_from` | Ergebnis |
|---|---|
| `device_area` | Licht Küche |
| `device` | Licht |
| `area` | Küche |
| `entity` | Name der Entität ohne Gerät |

```yaml
type: custom:myhs-toggle-card
entity: light.kuche_licht
name_from: device_area
```

### Farbstil

`button_style` (im Editor: Aussehen → Farbstil) kennt drei Varianten:

| Wert | Wirkung |
|---|---|
| `gray` | Graue Buttons |
| `background` | Buttons in der Hintergrundfarbe des Dashboards, Standard bei horizontalen Kacheln |
| `native` | Kachel und Buttons genau in der Kachelfarbe des Themes (`ha-card-background`), Standard bei Kacheln mit Buttons unten, mit 10 % Transparenz (`button_transparency`) |

## Optionaler Referenzstil (ab 1.98.0)

Der neue Stil ist Opt-in: In einem separat angelegten MYHS-Theme `myhs-loxone-reference: "1"` setzen. Die bisherige Gestaltung bleibt ohne diese Variable erhalten. Für den hellen und dunklen Modus sowie Wallpaper kannst du die Farben und Schalterakzente unabhängig konfigurieren.

| Theme-Variable | Zweck |
|---|---|
| `myhs-card-glass` | Kartenfläche, z. B. `rgba(255,255,255,0.40)` für helles Wallpaper oder `rgba(0,0,0,0.40)` für dunkles Wallpaper |
| `ha-card-backdrop-filter` | `blur(15px)` für Wallpaper, andernfalls `none` |
| `myhs-card-button` | Buttonfläche, z. B. `rgba(0,0,0,0.05)` (hell) oder `rgba(0,0,0,0.30)` (dunkel) |
| `myhs-lx-toggle-track-on`, `myhs-lx-toggle-knob-on` | Normaler aktiver Schalter: grüner Akzent |
| `myhs-lx-toggle-yellow-track-on`, `myhs-lx-toggle-yellow-knob-on` | Aktiver Lichtschalter: gelber Akzent |
| `myhs-lx-toggle-track-off`, `myhs-lx-toggle-knob-off` | Inaktiver Schalter |
| `myhs-lx-grid-gap` | Abstand im Favoritenraster (12 px) |

Der Referenzstil nutzt 14 px Eckenradius, 44 px Buttons, 72 px horizontale Zeilen und die Typografie 18/14 px. Individuelle Größenangaben wie `button_height`, `name_size` und `icon_size` bleiben möglich. Ab 1.99.0 nutzen Detailfenster 64 px Listenzeilen, 14 px Radius, 44 px Bedienelemente, 16 px Regular für einzeilige Namen, 16/13 px für zweizeilige Zustände und kontrastreiche Slider. Navigationszeilen ohne eigene Buttons erhalten einen dezenten Pfeil. Eigene Popup-Bedienleisten sowie Bild- und Sonderlayouts bleiben erhalten.

Die Karte kann optional lokal installierte Schriftarten und Symbole unter `/local/myhs/loxone/` verwenden. Original-Assets sind **nicht** Bestandteil dieses Repositories. Fehlen die lokalen SVGs, werden die normalen Home-Assistant-Symbole angezeigt; die Schrift fällt auf die konfigurierte Schriftfamilie zurück. Eigene Wallpaper werden wie gewohnt im Theme bzw. Dashboard eingebunden.

## MYHS Zentral

Fasst mehrere Entitäten zusammen und zeigt einen Satz wie „In 3 Räumen aktiv“. Unten sind bis zu vier eigene Buttons möglich.

```yaml
type: custom:myhs-central-card
entity: light.licht_zentral
name: Licht Zentral
icon: local:lightbulb-3
color: yellow
entities:            # leer lassen = Mitglieder der Gruppe
  - light.kuche
  - light.esszimmer
text_none: Alles aus
text_one: In 1 Raum aktiv
text_many: In {n} Räumen aktiv
buttons:
  - icon: local:onnoff
    tap_action:
      action: perform-action
      perform_action: light.toggle
      target:
        entity_id: light.licht_zentral
```

- `active_states` / `inactive_states`: welche Zustände zählen, `domain`: alle Entitäten einer Art zählen
- `text_all`: Text, wenn alle aktiv sind; ohne Texte werden Beschattung („1 offen · 2 zu“) und Klima („2 Räume heizen“) automatisch beschrieben
- Der dezente Farbverlauf ist an wie bei den anderen Kacheln; `glow: false` schaltet ihn aus
- `show: active` an einem Button zeigt ihn nur, wenn etwas aktiv ist, `show: hidden` blendet ihn aus (im Editor: Schalter unter „Buttons ein- und ausblenden“)
- `buttons_when_active: true` zeigt die Buttons nur, solange etwas aktiv ist; sonst ist die Kachel ohne Buttons und 104 px hoch
- Buttons: `icon_active` und `tap_action_active` gelten, solange etwas aktiv ist; `entity` richtet den Button nach einer eigenen Entität; `dim_when: inactive` graut das Symbol aus; `locked_by` sperrt den Button, solange diese Entität an ist; `only_active: true` schickt die Aktion nur an die gerade aktiven Entitäten des Ziels und sperrt den Button, wenn nichts aktiv ist
- Auswahlliste statt Button: `options` mit `name` und `tap_action`; ohne `icon` erscheint das Stimmungs-Symbol

```yaml
buttons:
  - label: Stimmung
    options:
      - name: Alles aus
        tap_action:
          action: perform-action
          perform_action: light.turn_off
          target:
            entity_id: light.licht_zentral
```
- Kacheln ohne Buttons sind 104 px hoch, mit Buttons kommt unten eine Zeile dazu. `button_place: top` setzt die Buttons stattdessen oben rechts (dann `button_height: 36`)
- `icon_active`, `icon_when` und `color_when` (Listen aus `entity`, `state`, `icon` bzw. `color`) wechseln Symbol und Farbe, `active_when` färbt die Kachel zusätzlich, `active_color_always: true` lässt die Farbe immer an
- `second_entity` (optional mit `second_prefix`) zeigt einen Wert als zweite Zeile. Es gibt damit drei Größen: 104 px (ein Zustand), 120 px (zwei Zeilen) und 147 px mit Buttons, wie die übrigen Kachel-Karten

## Weitere MYHS-Karten

- [MYHS Control Card](https://github.com/myhs-de/myhs-control-card): große Auswahlkacheln für Szenen, Modi und Räume
- [MYHS Navigation Bar](https://github.com/myhs-de/myhs-navigation-bar): Navigationsleiste und Kopfleiste

Ältere Bezeichnungen wie `custom:kachel-licht` funktionieren weiter. Alle Änderungen stehen im [Änderungsprotokoll](CHANGELOG.md).


## MYHS Audio Player

Ab 1.120.0 passen Minimieren und Wiedergabeliste zur MYHS-Licht-/Klima-Bedienleiste: 66 × 54 px, 12 px Radius, zentrierte 22-px-Icons und 10 px zusätzlicher oberer Abstand im Pop-up.

Der Player ersetzt eine separate Sonos-Dashboard-Karte, nicht die Home-Assistant-Sonos-Integration. Die Karte startet in der Wiedergabeansicht. Der Pfeil minimiert den Player animiert; nur die Übersicht mit **Zuletzt gespielt, Radio, Playlists und Eingänge** scrollt. Mini-Player, Gruppierung und Lautstärke bleiben unten sichtbar.

    type: custom:myhs-audio-player-card
    entity: media_player.wohnzimmer
    entities:
      - media_player.kueche
    discover_sonos: true
    playlist_sources:
      - Meine Playlist
    radio_sources:
      - Lieblingssender
    volume_step: 3
    animate_player: true
    show_source_bar: true
    cover_volume_gesture: true

Radio und Playlists lesen die verschachtelten Sonos-Favoritenordner einschließlich der von Sonos gelieferten Cover. Zusätzlich werden Sonos-eigene gespeicherte Playlists direkt über den Sonos-Playlistcontainer geladen (mit include_sonos_playlists: false deaktivierbar). Keine allgemeine HA-Medienbibliothek. Die automatische Zuordnung nutzt Sonos-Metadaten; wenn nur Favoritennamen verfügbar sind, können die Namen im visuellen Editor manuell zugeordnet werden. Optional steht der Sonos-Favoritensensor (normalerweise sensor.sonos_favorites, ggf. in HA aktivieren) zur Verfügung. Inputs zeigen ausschließlich TV, sofern der Sonos-Lautsprecher TV als Quelle meldet. Der lokale Verlauf enthält über diese Karte gestartete Sonos-Favoriten, Sonos-Playlists und ab 1.146.0 direkt ausgewählte Spotify-Medien. Der große Player hat zwei Kopfschaltflächen (minimieren und Wiedergabeliste) und dazwischen die Quellenleiste. Ab 1.127.0 zeigt die Quellenleiste DAB+ für europäisches bzw. nicht näher identifiziertes Radio, SiriusXM für US-Radio (inklusive iHeartRadio), sowie die eigenen Logos für Spotify, Apple Music und AirPlay; TV und Line-in bleiben separate Quellen. Die Radiosymbole sind eine visuelle Zuordnung, kein Nachweis der tatsächlichen Empfangsart oder eines SiriusXM-Abonnements. Alle Logos sind mittig in einem maximal 104 × 22 px großen Feld platziert. Das quadratische Cover nutzt bei ausreichend verfügbarer Höhe die vollständige Breite der oberen Bedienleiste; seit 1.134.0 verkleinert es sich bei geringer Höhe, damit die festen Bedienelemente sichtbar bleiben. Die Erkennung nutzt Sonos-Dienstkennung, URI und aktuelle Metadaten; bei fehlender Kennung werden Länderflaggen im aktuellen Sender-/Favoritennamen sowie bekannte Senderbezeichnungen berücksichtigt. Spotify und Apple Music rufen beim Antippen direkt spotify:// (bzw. einen erkannten Spotify-Medien-URI) oder music:// auf; ob die installierte App geöffnet wird, hängt vom Betriebssystem und Browser bzw. HA-App ab. Der Link bleibt auch ohne JavaScript-Navigation verfügbar. Die Leiste kann im visuellen Editor oder per show_source_bar: false deaktiviert werden. Diese sowie die Gruppierungs- und Lautstärkebedienelemente sind abgerundet rechteckig (Standardradius 12px, optional über --myhs-audio-control-radius anpassbar). Ab 1.125.0 entspricht die untere Gruppierungs- und Lautstärkeleiste der oberen Toolbar: 54 px Höhe, 22 px Icons, gleiche MYHS-Hintergrundfläche und Radius; Gruppierung links, Lautstärke rechts. Play/Pause bleibt rund. Die Transport-Symbole vorheriger/nächster Titel, Shuffle und Repeat haben keinen Kreis-Hintergrund; Play/Pause behält eine neutrale runde Fläche ohne farbigen Rand; aktiver Shuffle und Repeat leuchten türkis. Der türkise Fortschrittsbalken (optional über --myhs-audio-progress-color anpassbar) ist immer sichtbar: bei Titeln mit Dauer als Seek-Regler, bei Live-Wiedergabe als pendelnder Balken mit derselben Animationsdauer wie die breite Audiokachel, bei Pause statisch und im Leerlauf ohne Füllung. Reduzierte Bewegung wird berücksichtigt. Die Warteschlange nutzt sonos.get_queue und sonos.play_queue. Ab 1.126.0 öffnet das Stift-Symbol die Bearbeitung: Titel entfernen (sonos.remove_from_queue), kommende Titel per Ziehgriff oder Pfeiltasten verschieben. Home Assistant besitzt keinen eigenen Sonos-Verschiebedienst: Die Karte fügt die Titel nacheinander mit enqueue: next/add ein und verifiziert jede neue Kopie in der echten Warteschlange, bevor das Original entfernt wird. Die Warteschlange wird niemals komplett gelöscht. Bei abgewiesenen Medien-URIs, geändertem laufenden Titel oder abweichender Reihenfolge stoppt die Bearbeitung; im Fehlerfall kann eine zusätzliche Kopie zurückbleiben. Aktuell laufende Titel sind vor Entfernen geschützt; Verschieben ist auf kommende Titel bei aktiver Sonos-Warteschlange beschränkt und auf 40 Einfügeschritte pro Zug begrenzt. Die Bedienelemente stehen nur bei verfügbaren HA-Diensten zur Verfügung. Sender-Cover werden nur angezeigt, wenn Sonos/HA gültige, erreichbare Bild-URLs liefern. Die Logos von Spotify, Apple Music und SiriusXM sind eingebettet; DAB+ verwendet die unten genannte SVG-URL (bei Ladefehler lesbare Textanzeige). AirPlay wird als Symbol mit Schriftzug dargestellt. favorites sortiert vorhandene Favoriten, erzeugt aber keine neuen Medien.

Optionaler Raumschalter: group_switch akzeptiert eine switch- oder input_boolean-Entität. Die Gruppierungsansicht zeigt dann oben zwei Kacheln zum Verbinden (turn_on) und Trennen (turn_off). Der echte Entitätszustand markiert die aktive Kachel. group_switch_invert: true kehrt die Logik um. group_entities ist eine separate Liste der in der Gruppierungsansicht dargestellten Sonos-Lautsprecher; ohne Liste gilt die bisherige automatische Auswahl, eine leere Liste zeigt keine Einzelgeräte. Die tatsächliche Sonos-Gruppe wird durch die Filterliste nicht geändert. queue_icon erlaubt die Auswahl eines vorhandenen Icons für die Wiedergabeliste (lokaler Standard: local:playlist-3, MDI-Fallback ohne lokalen Iconanbieter).

Alle Optionen sind im visuellen Editor einstellbar. Alte start_view-Angaben werden ignoriert: der Player startet immer groß. Ohne feste entity erscheint bei mehreren Geräten die Lautsprecherauswahl zusätzlich in der Quellenansicht. Die Medienübersicht hat eine feste Suchleiste; ab 1.152.0 hat die Lautsprecherauswahl dieselbe Höhe wie der Suchbutton. Kopfzeile, Quellen- und Lautstärkebedienung verwenden die gemeinsame native Toolbar-Geometrie. Ab 1.153.0 sind reine Symboltasten in Warteschlange und Gruppierung quadratisch (54 × 54 px bei Standardhöhe), während beschriftete Schaltflächen und Lautstärkegruppen breit bleiben. Suchkopf und Quellenkopf verwenden denselben oberen Abstand. Beim Minimieren animiert nur das Cover seine Position; die Übersicht überblendet ohne vertikale Bewegung. Ein Tippen auf die kleine Wiedergabekarte öffnet den großen Player. Warteschlange und Gruppierung sind eigenständige transparente Ansichten ohne sichtbare Hintergrundfläche der unteren Leiste. Die Gruppierung zeigt je Lautsprecher Mitgliedschaft, Wiedergabe und Lautstärke; gemeinsame Steuerung unten. Bei installiertem local:-Iconanbieter nutzt der Player vorhandene lokale Pfeil-, Wiedergabe-, Lautstärke-, Playlist- und Lautsprecher-Symbole. Für vorherigen/nächsten Titel, Zufall und Wiederholung stehen Icon-Felder im visuellen Editor zur Verfügung. discover_sonos ergänzt bekannte Sonos-Geräte aus dem HA-Entitätsregister. Keine generische HA-Medienbibliothek oder zusätzliche Menüansicht.

### 1.146.0 – Quellenreihenfolge und Spotify-Katalogsuche

Im visuellen Editor können die drei Quellenbereiche „Zuletzt gespielt“, „Radio“ und „Playlists“ umsortiert werden. Eingänge bleiben zuletzt. Fehlende Bereiche werden automatisch ergänzt. Die Suche links oben in der Quellenansicht ist standardmäßig sichtbar und kann deaktiviert werden.

    source_order:
      - playlist
      - recent
      - radio
    show_search: true
    spotifyplus_entity: media_player.spotifyplus_konto

**Spotify einrichten:** SpotifyPlus aus HACS installieren und ein Spotify-Premium-Konto über die Integration verbinden (siehe [SpotifyPlus-Dokumentation](https://github.com/thlucas1/homeassistantcomponent_spotifyplus)). Dasselbe Spotify-Konto in Sonos als Musikdienst einrichten. Im Karteneditor unter „SpotifyPlus-Konto für Katalogsuche“ die Entität wählen. Ist genau ein SpotifyPlus-Konto vorhanden, kann die Karte es automatisch erkennen. Bei mehreren Konten muss eines ausdrücklich gewählt werden.

Die Suchansicht unterscheidet Radio-Favoriten und Spotify. Spotify bietet Titel, Alben, öffentliche Playlists und eigene bzw. gefolgte Playlists; Suchtreffer verwenden Spotify-Metadaten und Cover, weitere Seiten können nachgeladen werden. Die öffentliche Spotify-API und das jeweilige Konto bestimmen, welche Inhalte auffindbar/abspielbar sind. Radio durchsucht ausschließlich vorhandene Sonos-Radiofavoriten. Bibliothek sucht direkt in gespeicherten Sonos-Playlists, nicht-radio Favoriten und der nativen Sonos-Musikbibliothek. Die Volltextsuche setzt Sonos-Suchunterstützung in Home Assistant voraus; andernfalls werden die verfügbaren Sonos-Browse-Container und Favoriten durchsucht. Ab 1.153.0 hängt der Plus-Button ausschließlich einzelne kompatible Titel aus Spotify, Apple Music oder der Sonos-Bibliothek über Sonos an die Warteschlange an. Das gilt auch für einzelne Titel innerhalb einer geöffneten Playlist. Alben und ganze Playlists können weiterhin abgespielt werden, erhalten aber keinen Plus-Button. Radio und Favoriten ohne sicheren Enqueue-Pfad werden nur direkt abgespielt. „Wiedergabeliste leeren“ erfordert eine Bestätigung und nutzt media_player.clear_playlist am Sonos-Koordinator.

**Direkte Sonos-Wiedergabe:** SpotifyPlus wird nur für Suche und Playlist-Metadaten verwendet. Ein gewählter Spotify-Treffer wird per `media_player.play_media` als Spotify-Sharelink an die bestehende native Sonos-Entität gesendet. `enqueue: play` fügt den gewählten Inhalt ein und startet ihn, ohne bewusst die komplette Warteschlange zu löschen. Die Sonos-App muss nicht geöffnet sein; Sonos muss mit einem berechtigten Spotify-Konto eingerichtet sein und den jeweiligen Link unterstützen. Kein Stream über Home Assistant, kein Music-Assistant-Server, kein Spotify-Zugangstoken in der Karte. Private Playlists können nur funktionieren, wenn das in Sonos hinterlegte Konto darauf Zugriff hat. Abgewiesene Links werden als Fehler angezeigt.

### 1.150.0 – Gemeinsame Playlists, Titellisten und Suche

Importierte Apple-Music-Playback-Links liegen im HA-Benutzerspeicher (über die native Frontend-WebSocket-API). Alle MYHS-Audioplayer mit demselben HA-Konto sehen dieselbe Liste, auch auf unterschiedlichen Endgeräten. Vorhandene lokale Links werden beim ersten Öffnen übernommen, sofern noch keine zentrale Liste existiert. Wenn HA die Speicherung nicht unterstützt, bleibt ein lokaler Fallback. Andere HA-Benutzer haben eigene Listen. Bei getrennten Browser-Geräten wird die zentrale Liste beim Öffnen des Playlist-Filters abgeglichen.

Die Karte zeigt den Importhinweis nur bei leerer Liste. Weitere Playlists können jederzeit durch Einfügen eines Apple-Music-Teilen-Links importiert werden. Beim Antippen einer Playlist öffnet sich die Titelliste; Eine separate Play-Taste spielt die gesamte Playlist über Sonos ab; einzelne Titel lassen sich abspielen oder per Plus-Taste anhängen. Im Playlist-Kopf kann ein importierter Apple-Link gelöscht werden.

**Apple-Cover, Originalnamen und Titel:** Die Karte liest die öffentlich zugängliche Apple-Music-Playlist-Seite aus, ohne Audio/Preview zu laden. Wenn Browser-CORS den Abruf blockiert, zusätzlich zum bisherigen Apple-Suchdienst den folgenden einmaligen REST-Befehl unter `rest_command:` in der HA-Konfiguration einrichten. Die Karte erkennt ihn automatisch. Der Host ist fest auf Apple Music beschränkt. HA anschließend neu starten.

```yaml
rest_command:
  myhs_apple_playlist_metadata:
    url: "https://music.apple.com/{{ country | urlencode }}/playlist/{{ slug }}/{{ playlist_id | urlencode }}"
    method: GET
    headers:
      Accept: text/html
```

Der Titel und das Cover werden aus den verfügbaren öffentlichen Metadaten gelesen. Bereits importierte Links ohne Metadaten werden beim Aufrufen nach und nach aktualisiert. Ist die Seite privat, nicht erreichbar oder enthält sie keine verwertbaren Daten, bleibt ein lesbarer Name aus dem URL-Slug und das Standard-Icon. Die Titelansicht zeigt nur öffentlich bereitgestellte Titel mit einer eindeutigen Apple-Music-Trackadresse; sie kann unvollständig sein. Einige Spotify-Playlists sind durch SpotifyPlus/API-Zugriffsregeln ebenfalls nicht einsehbar. In solchen Fällen bleibt die direkte Sonos-Playlist-Wiedergabe möglich, sofern der Dienst den Sharelink akzeptiert.

Die Suchansicht startet je Zone mit der zuletzt erkannten Wiedergabequelle (Radio, Spotify, Apple Music oder native Bibliothek). Wenn kein erkennbares Signal vorliegt, bleibt die zuletzt gespeicherte Quelle erhalten. Die Größenmessung des Players reagiert auf tatsächliche Änderungen der Bildschirm- bzw. Kartenbreite, nicht auf eigene Höhenänderungen.

### 1.149.0 – Apple Music und Audioformat

Die Suche bietet zusätzlich **Apple Music** (standardmäßig aktiv). Unter Titel und Alben können auch Künstlernamen gesucht werden. Die öffentliche iTunes Search API liefert ausschließlich Katalog-Metadaten und Cover; ein Apple Developer Account oder Music Assistant ist dafür nicht nötig. Das Land ist im visuellen Editor einstellbar (Standard DE). Einige iTunes-Katalogtreffer sind nicht im Streaming-Katalog verfügbar. Für die Wiedergabe muss Apple Music in Sonos bereits eingerichtet sein und der jeweilige Inhalt für das Konto verfügbar sein.

Unter Playlists einen vollständigen Apple-Music-Teilen-Link aus der Apple-Music-App in das Suchfeld einfügen und „Playlist speichern“ antippen. Ab 1.150.0 werden gespeicherte Links zentral im HA-Benutzerspeicher abgelegt (lokaler Fallback); der Papierkorb entfernt nur den lokalen Link, nicht die Playlist in Apple Music. Ohne Developer-Zugang werden keine persönlichen oder öffentlichen Apple-Music-Playlists automatisch durchsucht. Geteilte Playlists müssen mit dem Sonos-Konto zugänglich sein.

Titel, Alben und Playlist-Links werden ausschließlich als Apple-Music-Sharelinks mit `media_player.play_media` an Sonos übergeben. Abspielen verwendet `enqueue: play`, Hinzufügen `enqueue: add`. Es werden weder Vorschau-Audiodateien noch Musikstreams geladen oder über Home Assistant weitergeleitet. Sonos löst den Link selbst auf.

**Optional, falls die öffentliche Apple-Suche im Browser blockiert wird:** folgenden Eintrag in den bestehenden `rest_command:`-Block der `configuration.yaml` aufnehmen (oder den Block neu anlegen) und HA neu starten. Die Karte erkennt den Dienst automatisch; er ruft nur Metadaten ab.

```yaml
rest_command:
  myhs_apple_music_search:
    url: "https://itunes.apple.com/search?term={{ query | urlencode }}&country={{ country }}&media=music&entity={{ entity }}&limit=25"
    method: GET
    headers:
      Accept: application/json
```

**TV-Ton:** Spielt eine Sonos-Soundbar den Fernseher ab, zeigt die Karte neben dem Titel das Dolby-Symbol mit dem Format, sonst Stereo, PCM oder DTS. Grundlage ist der Sensor „Audio-Eingangsformat“ der Sonos-Integration; er wird über das Gerät automatisch gefunden. Mit `tv_format_sensor: sensor.…` lässt er sich fest vorgeben. Ohne Sensor oder Signal steht dort „TV“.

**Lossless / Dolby Atmos:** Die kleinen Formatkennzeichen unter Titel/Künstler erscheinen nur bei aktivem Medium und eindeutigen Formatangaben des Sonos-Koordinators (z. B. `audio_format`, `audio_quality`, `audio_codec` bzw. deren `media_audio_...`-Varianten). Die Standard-Sonos-Integration liefert diese Angaben für Musikstreaming normalerweise nicht. Optional kann im Editor ein eigener Musikformat-Sensor des Hauptlautsprechers ausgewählt werden. Dieser muss den tatsächlichen aktuellen Formatnamen als Zustand und die zum aktuellen Titel passende `media_content_id` als Attribut liefern; ein HDMI-Audioeingangsformat genügt nicht. Bei fehlenden, unbekannten oder nicht passenden Daten bleiben die Kennzeichen ausgeblendet. Dolby Atmos allein bedeutet nicht Lossless. Mit `show_audio_quality: false` lässt sich die Anzeige deaktivieren.

Bei Navigationszeilen im Referenzdesign: `reference_variant: overview` für einfache Raum-/Gewerke-Links und `reference_variant: detail_link` für zentrale Popup-Detailzeilen mit Navigation.


### Farbwechsel im Licht-Popup (ab 1.129.0)

Bestehende MYHS-Licht-Popups mit dem Farbkreis rechts in der Toolbar werden automatisch erkannt. Tippen öffnet eine rechteckige Farbton-/Sättigungsfläche **anstelle der Stimmungen**; die rechte Taste zeigt dann das Szenensymbol. Erneutes Tippen stellt die Stimmungen wieder her. Beim Schließen (auch bei zwischengespeicherten MYHS-Popups) wird die Auswahl zurückgesetzt. Andere Bereiche wie Automatik, Einzellichtkreise und Aktivitätsprotokoll bleiben sichtbar. Ein eigenständiges Licht ohne Szenen erhält die Farbauswahl direkt unter der Toolbar; folgen weitere Karten und ist kein Szenenbereich verfügbar, bleibt die bisherige More-info-Aktion erhalten, damit nichts verschoben wird. Die Helligkeits- und Ein/Aus-Tasten bleiben unverändert.

Der Farbwert wird beim Loslassen an `light.turn_on` übergeben. Warm-/Kaltweiß wird nur bei gemeldeter Farbtemperatur-Unterstützung angeboten und verwendet die Kelvin-Grenzen des Lichts. Ohne Farb- oder Farbtemperatur-Unterstützung bleibt die bisherige More-info-Aktion erhalten. Ab 1.131.0 übernimmt das Farbfeld die gerenderte neutrale Kartenfläche, Eckradien und Maße der MYHS-Szenen. Bei mehreren Szenenreihen erscheinen Weiß und Farben als zwei gleich große Auswahlkacheln und das Farbfeld darunter als breite passende Kachel. Ab 1.132.0 übernehmen die beiden Auswahlkacheln zusätzlich die gemessenen Icon- und Textpositionen sowie die Textformatierung der vorhandenen Szenenkacheln, mit horizontal mittiger Ausrichtung. Eine einzelne kurze Szenenreihe nutzt eine kompakte Farbfläche. Die ursprünglichen Szenen bleiben im Layout, ihre Inhalte werden nur unsichtbar und nicht bedienbar; keine Änderung ihrer Höhen, Spalten oder Rasterpositionen. Die Farbauswahl überlagert exakt den bestehenden Szenenabschnitt, sodass Automatik und nachfolgende Karten beim Umschalten nicht verschoben werden. Die Farbauswahl ist im visuellen Toolbar-Editor deaktivierbar (`light_color_picker: false`). Optional kann `light_color_entity` ein Licht ausdrücklich als Ziel der letzten Toolbar-Taste bestimmen und `light_scene_icon` das Symbol für die Rückkehr zu Stimmungen überschreiben.

### MYHS Popup Toolbar (ab 1.101.0)

Die Karte verwendet native Buttons anstelle verschachtelter Mushroom-Chips. Dadurch sitzt jede Grafik mittig in ihrer eigenen Bedienfläche. Bestehende `chips` mit `type: template` oder `type: conditional`, `icon`, `content`, `tap_action` und `hold_action` können übernommen werden. `toolbar_style` nimmt optionale CSS-Regeln auf, auch mit HA-Jinja-Templates; für verbundene Leisten stehen `toolbar_layout: joined`, `single` und `state` zur Verfügung. Beim Audioplayer scrollt nur der Mittelteil – Kopf- und Fußleiste belegen feste Bereiche. In MYHS-Popups dazu Navigation Bar ab 1.55.0 nutzen.

#### Native Toolbar ab 1.151.0

Für neue Karten ist kein `toolbar_style`, `uix` oder `card_mod` nötig. Mit `toolbar_layout: joined`
werden die fünf Positionen `start`, `decrease`, `value`, `increase`, `end`
als Außenknöpfe und eine zusammengefasste mittlere Steuerfläche dargestellt.
`state` stellt drei getrennte Flächen dar; `central` verteilt die sichtbaren
Tasten gleichmäßig. Die Karte übernimmt Höhe, Radius und Oberflächenfarben vom MYHS-Theme.
Ab 1.152.0 sind die äußeren Tasten bei 54 px Toolbar-Höhe standardmäßig 66 px breit
(Höhe + 12 px). Die neue optionale Theme-Variable `myhs-popup-toolbar-edge-width`
überschreibt dieses Maß für native Toolbars und Audio gemeinsam. Die ältere
`myhs-popup-toolbar-width` wird für diese Außenkacheln nicht mehr verwendet.
Bedingte Tasten können sich dieselbe Position teilen. Legacy-CSS bleibt für ältere Dashboards kompatibel.

Pro Taste lässt sich `appearance` auf `default`, `muted`, eine MYHS-Farbe wie `blue`
oder `active:blue` (Farbe und aktiver Hintergrund) setzen; HA-Jinja-Templates sind ebenfalls möglich.
`native_control` bietet die Entitätsbedienung `climate_down`, `climate_value`, `climate_up`,
`cover_up`, `cover_value`, `cover_down`; die mittlere Anzeige kann `more-info` öffnen.
Temperatur-Schritt und -Grenzen werden aus der Entität gelesen. Bei fahrendem Rollo stoppt ein Richtungsbutton.
`light_color_entity` benennt die Lichtentität für die letzte Farbtaste (ohne CSS).
Diese Felder sind im visuellen Editor verfügbar.

Horizontale Sensor-Navigationszeilen ohne Zustandsanzeige (z. B. Aktivitätsprotokoll),
bei denen `button_action` und `tap_action` dasselbe Ziel haben und das Pfeilsymbol
verwendet wird, zeigen in MYHS-Detailpopups automatisch einen ungefüllten Pfeil.
Die Tippfläche bleibt unverändert.

### 1.103.0

Unified MYHS palette (including foreground, grey and light blue); 44px default controls; adaptive switch outline/knob contrast; centered standard buttons. Explicit sizes and user actions retained.

### 1.104.0

Central list geometry, centered adaptive toolbars, existing local icon provider alias resolution, MDI fallback for light-off. No action changes.

### 1.105.0 – MYHS Info-Pillen

Die neue Karte ist vollständig im visuellen Editor konfigurierbar: Pille hinzufügen, entfernen,
verschieben, Entität/Attribut, Wettertemperatur (optional separater Temperatursensor), statischer
Text, Symbol, Farbe, Nachkommastellen und Aktion auswählen. Bei Nichtverfügbarkeit kann eine Pille
ausgeblendet werden. Die Karte übernimmt die Farben des bestehenden Themes; Layout scrollt horizontal
oder bricht um. Die Höhe (ab 1.145.0 standardmäßig 40 px; explizit gespeicherte Höhen bleiben bestehen), der Abstand zwischen den Pillen und die maximale Breite sind frei einstellbar. Mit dem Schieberegler „Abstand nach oben“ (`top_spacing`, 0–48 px, Standard 0) lässt sich zusätzlicher Abstand zum vorherigen Inhalt setzen. Für Pop-ups die
Aktion „Navigieren“ mit dem Hash eines im selben Dashboard-View konfigurierten MYHS-Pop-ups verwenden.

```yaml
type: custom:myhs-info-pills-card
layout: scroll
height: 40
top_spacing: 0
gap: 8
pills:
  - name: Wetter
    entity: weather.zuhause  # Eigene Wetter-Entität einsetzen
    mode: weather
    decimals: 0
    color: blue
    tap_action:
      action: navigate
      navigation_path: '#wetter'
  - name: News
    icon: mdi:newspaper-variant-outline
    mode: label
    color: accent
    tap_action:
      action: navigate
      navigation_path: '#news'
```

Die Hash-Ziele müssen in der gleichen Ansicht vorhanden sein. Für tatsächliche Nachrichten
eine vorhandene HA-Entität mit `mode: state` bzw. `mode: attribute` verwenden; die Karte
ruft selbst keine externen Nachrichtenquellen ab.

### 1.137.0 – Kostenlose Coversuche

Die zusätzliche Last.fm-Suche aus Version 1.136.0 wurde vollständig entfernt. Der Player nutzt weiter Sonos-/HA-Bilder, optional MusicBrainz / Cover Art Archive (ohne Konto oder API-Key) und als Rückfall das Senderbild. Falls du die Last.fm-Einrichtung bereits vorgenommen hast, kannst du `myhs_cover_lastfm` unter `rest_command:` und `myhs_lastfm_cover_url` in `secrets.yaml` wieder entfernen. Der MusicBrainz-Befehl bleibt unverändert. Die übrigen Audiofunktionen und das Layout bleiben erhalten.

### 1.135.0 – Albumcover über Home Assistant

Der Player nutzt vorhandene Sonos-/HA-Bilder. Wenn **Albumcover online suchen** (`radio_cover_lookup: true`) aktiviert ist, sucht er bei Radio und Musiktiteln ohne eigenes Bild anhand von Künstler und Titel. Die Suche läuft bevorzugt über HA, wenn folgender REST-Befehl unter `configuration.yaml` eingerichtet wurde:

```yaml
rest_command:
  myhs_cover_search:
    url: "https://musicbrainz.org/ws/2/recording/?fmt=json&limit=12&query={{ query | urlencode }}"
    method: GET
    headers:
      Accept: application/json
      User-Agent: "MYHS-Audio-Player/1.135.0 (https://github.com/myhs-de/myhs-entity-card)"
    timeout: 10
```

Falls `rest_command:` bereits vorhanden ist, nur `myhs_cover_search:` darunter ergänzen. HA-Konfiguration prüfen und neu laden bzw. neu starten. Die Karte erkennt die Aktion automatisch; keine zusätzliche Entität erforderlich. Ohne den Befehl erfolgt die Suche weiterhin im Browser. Nur Künstler und Titel (keine HA-Zugangsdaten) werden an MusicBrainz übermittelt; die Cover selbst lädt der Browser aus Cover Art Archive. Der Serverweg verhindert CORS-/Browserprobleme bei der Katalogabfrage, garantiert aber keine vollständige Coverabdeckung. Bei fehlenden Metadaten oder Bildern bleibt das Senderlogo bzw. das vorhandene HA-Bild. Bei hohen Displays liegen Fortschritt und Transport näher an Titel/Künstler, die Lautstärke bleibt unten.

### 1.168.0 – Spotify und Apple Music in den Favoriten

Oben links öffnen die Wellen wieder den großen Player (sie pulsieren bei Wiedergabe), ganz rechts die Suche. Dazwischen öffnen Kacheln mit Logo die App von Spotify und Apple Music; auf iPhone und iPad öffnet ein Symbol zusätzlich das AirPlay-Menü (`airplay_icon`). `show_service_tiles: false` blendet alle aus, `show_apple_music: false` nur Apple Music.

### 1.166.0 – Suche über alle Quellen

„Alle“ sucht gleichzeitig in Radio-Favoriten, Spotify (Titel und Playlists, mit SpotifyPlus) und Apple Music (Titel). Die Treffer sind nach Quelle gruppiert, „Mehr“ öffnet die jeweilige Quelle mit demselben Suchbegriff. Treffer sind in allen Quellen gleich hoch; auf Touchgeräten schließt Scrollen die Tastatur. Im MYHS-Pop-up weicht die Kopfleiste, solange die Suche offen ist.

Die Sonos-Bibliothek ist seit 1.177.0 nicht mehr Teil der Suche. Mit `show_library: true` erscheint sie wieder als Reiter und in „Alle“.

### 1.165.0 – Neue Kopfzeile im Audio Player

Links öffnet der Stern die Favoriten (Zuletzt gespielt, Radio, Playlists), in der Mitte liegt die Suche, rechts die Wiedergabeliste. Das Dienstlogo steht klein neben dem Künstler und öffnet bei Diensten mit App deren App (`show_source_bar: false` blendet es aus). Mit `show_search: false` bleibt die Mitte frei. Die Symbole lassen sich mit `favorites_icon` und `queue_icon` ändern.

### 1.164.0 – Gruppieren im Audio Player

Die Ansicht zeigt zuerst den Lautsprecher, von dem die Wiedergabe der Gruppe kommt, („Hauptlautsprecher“), darunter den ausgewählten (ohne Gruppe steht dieser oben), dann die unter `group_entities` festgelegten und zuletzt weitere, gerade gruppierte Lautsprecher. Alle Lautsprecher der Gruppe sind eingefärbt. Der Haken neben einem Lautsprecher löst ihn aus der Gruppe, auch beim ausgewählten. Beim Hauptlautsprecher ist das Symbol gesperrt, damit nicht versehentlich die Quelle getrennt wird. Ist der Player gruppiert, ändern Leiser, Lauter und Stumm unten rechts alle Lautsprecher der Gruppe. Die Zahl ist der Durchschnitt.

### 1.180.0 – „Zuletzt gespielt“ je Benutzer

Die Liste wird je Lautsprecher beim angemeldeten Home-Assistant-Benutzer gespeichert und erscheint auf allen seinen Geräten. Sie enthält, was in der Karte gestartet wurde. Melden sich mehrere Personen mit demselben Benutzer an, teilen sie sich die Liste.

Importierte Apple-Music-Playlists sind dagegen für alle Benutzer sichtbar. Home Assistant lässt den gemeinsamen Speicher nur von Administratoren ändern; Importe anderer Benutzer bleiben deshalb bei ihnen. Ältere Home-Assistant-Versionen ohne gemeinsamen Speicher verwenden weiter den des Benutzers.

### 1.178.0 – Spotify und Apple Music in den Favoriten

Unter „Playlists“ zeigen die Favoriten je eine Reihe mit den eigenen bzw. gefolgten Spotify-Playlists (über SpotifyPlus) und den in der Suche importierten Apple-Music-Playlists, jeweils höchstens 20. „Alle“ öffnet die vollständige Liste. Ohne SpotifyPlus-Konto entfällt die Spotify-Reihe, mit `show_apple_music: false` die von Apple Music, mit `show_service_playlists: false` beide.

### 1.176.0 – Eingebautes Ersatzbild

Ohne ladbares Cover zeigen Media-, Audio- und Audio-Player-Karte ein schlichtes Musiksymbol auf dunklem Grund. Es ist Teil der Karte und funktioniert ohne Internet. Für ein eigenes Bild genügt eine Datei `fallback.png`, `.webp` oder `.jpg` in `/config/www/myhs/cover/`. Die Cover laufender Player werden vorgeladen. YAML-Einträge wirken weiter.

### 1.161.0 – Ersatzbilder ohne Karteneintrag

Fehlt das Cover, suchen Media-, Audio- und Audio-Player-Karte automatisch in `/config/www/myhs/cover/`:

| Datei | Wann |
|---|---|
| `fallback.png` | immer, wenn nichts anderes passt |
| `spotify.png`, `apple_music.png`, `amazon_music.png`, `deezer.png`, `tidal.png`, `youtube_music.png`, `tunein.png`, `sonos_radio.png` | beim jeweiligen Dienst (optional) |

Fehlende Dateien werden übersprungen. Neue Dateien erkennt die Karte nach dem Neuladen der Seite. Die Optionen `fallback_image`, `radio_fallback_image` und `service_images` in der Karte haben Vorrang.

### 1.160.0 – Ersatzbild in der Media-Karte

`custom:myhs-media-player-card` und `custom:myhs-audio-card` zeigen während der Wiedergabe ein Ersatzbild, wenn kein Cover geladen werden kann:

```yaml
type: custom:myhs-media-player-card
entity: media_player.wohnzimmer
fallback_image: /local/sonos-radio.png
```

`fallback_image` gilt für Musik und Radio, `radio_fallback_image` nur für Radio. `service_images` und `station_logo_lookup` arbeiten wie im Audio Player und haben Vorrang. Bei TV, Line-In und im Ruhezustand bleibt das Symbol.

### 1.159.0 – Audio Player: Senderlogo, Dienstbild und Ersatzbild

Mit `radio_fallback_image` (visueller Editor: „Ersatzbild für Radio ohne Cover“) lässt sich ein eigenes Bild hinterlegen, als `https://…`-Adresse oder lokal als `/local/…`. Es erscheint nur bei Radio und erst, wenn kein Titelcover, Online-Cover oder Senderlogo geladen werden kann. Ein REST-Befehl ist dafür nicht nötig.

Mit `station_logo_lookup: true` sucht die Karte ein fehlendes Senderlogo bei [Radio Browser](https://www.radio-browser.info/). Übertragen wird nur der Sendername. Übernommen werden nur gleichnamige Sender und nur `https`-Bilder. Empfohlen ist der Weg über HA:

```yaml
rest_command:
  myhs_station_logo:
    url: "https://all.api.radio-browser.info/json/stations/search?name={{ name | urlencode }}&order=clickcount&reverse=true&hidebroken=true&limit=30"
    method: GET
    headers:
      Accept: application/json
      User-Agent: "MYHS-Audio-Player/1.159.0 (https://github.com/myhs-de/myhs-entity-card)"
    timeout: 10
```

`service_images` ordnet Diensten eigene Bilder zu, für Musik und Radio. Bekannte Namen: `spotify`, `apple_music`, `amazon_music`, `deezer`, `tidal`, `youtube_music`, `tunein`, `sonos_radio`. Andere Dienste lassen sich über die Sonos-Kennung (`sid=` in `media_content_id`) als Schlüssel eintragen.

```yaml
service_images:
  spotify: /local/spotify.png
  sonos_radio: /local/sonos-radio.png
  "325": /local/bbc-sounds.png
```

Reihenfolge: Titelcover, Online-Cover, HA-Bild, Senderlogo, gesuchtes Senderlogo, Dienstbild, Ersatzbild.

### 1.134.0 – Audio Player: responsive Wiedergabe und Radio-Cover

Bei `custom:myhs-audio-player-card` ist die Wiedergabeansicht fest: Das Cover bleibt quadratisch und wird bei wenig verfügbarer Höhe kleiner; die Transportsteuerung (inklusive Play/Pause), Fortschrittsanzeige und Lautstärkebedienung befinden sich dauerhaft in der unteren Bedienzone. Bei genügend Höhe bleibt das Cover so breit wie die obere Leiste. Home, Warteschlange und Gruppierungslisten bleiben scrollbar. Die Lautstärkeregelung in der Gruppierung verwendet dieselbe gemeinsame Fläche (Minus, Wert, Plus) wie der Hauptplayer.

Für Radio wird ein von Sonos/HA geliefertes Titelcover bevorzugt. Optional kann der visuelle Editor **Radio-Albumcover online suchen** aktivieren (YAML: `radio_cover_lookup: true`, standardmäßig aus). Wenn HA lediglich das Senderlogo liefert, werden Künstler und Titel an [MusicBrainz](https://musicbrainz.org/doc/MusicBrainz_API) gesendet. Nur übereinstimmende Titel/Künstler werden berücksichtigt; die Cover stammen aus dem [Cover Art Archive](https://musicbrainz.org/doc/Cover_Art_Archive/API). Anfragen werden pro Seite gedrosselt und gecacht. Ohne brauchbare Metadaten, bei fehlendem Treffer, blockiertem externem Zugriff oder Bildfehler bleibt das vorhandene Senderbild beziehungsweise das Sonos-Favoritenbild erhalten. Es wird keine Musik über diese Suche geladen. Die Darstellung hängt von den gelieferten Sonos-Metadaten, gefundenen Coverbildern und dem Browserzugriff ab.

### 1.145.0 – Raum und Sonos-Gruppen in der breiten Audiokachel

`show_room: true` (visueller Editor: „Raum oben rechts anzeigen“) blendet den HA-Raum bzw. den gekürzten Lautsprechernamen rechts neben Künstler/Sender ein. Bei tatsächlichen Lautsprechergruppen (`group_members`) stehen unter dem Titel die Raumnamen, z. B. „Küche + Esszimmer · 20 %“. Die Lautstärke bleibt der bisherige Wert des gesteuerten Players. Die manuell konfigurierten gemeinsamen Steuerungsziele ändern die Gruppenanzeige nicht.

### 1.133.0 – Stabile breite Audiokachel

Cover, Titel, Gerätename und Balken behalten auch beim Wechsel zwischen Wiedergabe, Pause und Stopp ihre Position. Die drei Textzeilen sind fest reserviert. Fehlt der Titel, wird bei aktivierter Zustandsanzeige der aktuelle Zustand angezeigt; die untere Zeile bleibt dem Gerät und der Lautstärke vorbehalten. Der Balken bleibt im Stillstand neutral sichtbar. Bereits erkannte Shuffle-/Repeat-Tasten bleiben an ihrem Platz, sind aber ohne Wiedergabe deaktiviert. Kompakte Audiokacheln und Audio-Popups bleiben unverändert.

### 1.108.0 – Medieninformationen

In der breiten Audiokachel steht der Sender bzw. Künstler klein über dem größeren Titel. Nur überlange Titel bewegen sich sanft hin und zurück, mit kurzen Pausen an beiden Enden. Bei reduzierten Bewegungen werden Titel statisch gekürzt. Kompakte Audiokacheln und Audio-Popups bleiben unverändert.

### 1.107.0 – Breite Audio-Kachel

Die breite Media-Player-Kachel erhält mehr Höhe und zusätzlichen Abstand zwischen Live-/Zeit-Anzeige und der unteren Bedienzeile. Kompakte Audio-Kacheln und Audio-Popups bleiben unverändert.

### 1.106.0 – MYHS Wetter

Eigenständige Wetterkarte in den vorhandenen MYHS-Themes, mit getrennten Bereichen
für aktuelles Wetter und Vorhersage. Die Temperatur kann von einem lokalen
Außentemperatur-Sensor übernommen werden; wenn dieser ausfällt, wird die Temperatur
der Wetter-Entität angezeigt, sofern verfügbar. Die Karte bezieht Prognosen über
die Home-Assistant-WebSocket-Verbindung (`weather/subscribe_forecast`). Je nach
Fähigkeiten der Wetter-Entität stehen die stündliche, tägliche und Tag-/Nacht-
Vorhersage zur Verfügung. Keine externe Wetterabfrage der Karte.

```yaml
type: custom:myhs-weather-card
entity: weather.zuhause
name: Zuhause
temperature_entity: sensor.aussentemperatur
feels_like_entity: sensor.gefuehlte_temperatur
forecast_type: hourly
hourly_count: 24
daily_count: 7
decimals: 0
show_current: true
show_forecast: true
show_feels_like: true
forecast_action:
  action: navigate
  navigation_path: '#wetter-verlauf'
```

Entitäten und Pop-up-Hash an die eigene Installation anpassen. Die Wetter-, Mess- und
Vorhersage-Entitäten, der Zeitraum, Farben, Icon, Dezimalstellen und Aktionen
lassen sich im visuellen Karteneditor konfigurieren. Bei fehlenden Prognosen wird
ein entsprechender Hinweis statt erfundener Daten angezeigt. Für die HA-API siehe
[Home Assistant Contributors – Weather forecast card](https://contributors.home-assistant.io/design/dashboards/weather-forecast-card/).



## MYHS Überschrift (`custom:myhs-heading-card`)

Transparente Abschnittsüberschrift für Kachelgruppen, mit MYHS-Theme-Typografie und visuellem Editor. Der obere Abstand ist per Slider von 0 bis 48 px, der untere von -6 bis 24 px einstellbar. Die Abstände werden zusätzlich zum Rasterabstand des Dashboards angewendet. Negative untere Werte verkleinern den Rasterabstand. Standard zwischen Kachelgruppen: 0 px oben, -6 px unten und 5 px linker Einzug. Im visuellen Editor lässt sich unter Position „Erster Abschnitt unter der Topbar“ auswählen (14 px oberer Abstand). Beide Slider bleiben unabhängig verstellbar.

```yaml
type: custom:myhs-heading-card
heading: Favoriten
placement: between
bottom_spacing: -6
```

Optional: `variant: muted`, `icon: local:star`, `navigation_path: /dashboard-mobil/raeume`. Keine zusätzliche Ressource erforderlich; die Karte ist Bestandteil der Entity Card.

Für die erste Überschrift unter der Topbar: `placement: first`. Ein ausdrücklich gesetztes `top_spacing` hat Vorrang.

### Navigationsaktion der Überschrift

Im visuellen Editor unter **Aktion → Navigieren** ein Dashboard oder eine Ansicht aus der gruppierten Auswahl wählen. Die verfügbaren Ziele werden direkt aus Home Assistant geladen, einschließlich zugänglicher versteckter Dashboards und Unteransichten. Ein Pfeil neben der Überschrift kennzeichnet das hinterlegte Ziel. Mit **Keine Aktion** verschwindet er. Gespeicherte `navigation_path`-Werte bleiben kompatibel; ein nicht mehr gelistetes Ziel wird weiterhin angezeigt. Fehlgeschlagene Anfragen lassen sich über **Aktualisieren** erneut versuchen.

Ab 1.128.0 sind in der Gruppierungsansicht alle Einzel- und Gruppensteuerungen quadratisch (54 × 54 px mit MYHS-Radius); die zwei optionalen Raum-Schalterkacheln bleiben breite beschriftete Kacheln. Audible wird über die Dienst-ID 239 sowie eindeutige URI- oder Provider-Metadaten erkannt und als zentriertes Dienstlogo angezeigt (SVG mit Text-Fallback). Die Zwei-Finger-Drehgeste über dem großen Cover stellt die Lautstärke des ausgewählten Lautsprechers ein: im Uhrzeigersinn lauter, gegen den Uhrzeigersinn leiser. Der türkise Ring und Prozentwert erscheinen nur während der Geste. Eine volle Drehung entspricht 100 Prozentpunkten; 0–100 % sind die Grenzen, HA-Aufrufe werden gedrosselt. Ein Finger kann weiterhin scrollen. Voraussetzung ist absolute Lautstärkeregelung des Players. Die Funktion ist standardmäßig aktiv und über cover_volume_gesture: false oder im visuellen Editor abschaltbar.

### Marken der Audio-Quellen

Die Logos kennzeichnen die Dienste; die Karte ist nicht mit ihnen verbunden. Quellen: [Spotify](https://github.com/gilbarbara/logos/blob/main/logos/spotify.svg), [Apple Music](https://github.com/DasFletchi/Orchard/blob/1e220214de96b93894789c9ad61587f5b41c89a0/qml/assets/apple-music-logo.svg), [DAB+](https://upload.wikimedia.org/wikipedia/de/f/fb/DAB%2B_Logo_2017.svg), [SiriusXM](https://d1io3yog0oux5.cloudfront.net/_aa1210075de06aa45024641fbffdd3ec/siriusxm/db/2301/21011/hover_image.png), [Audible](https://commons.wikimedia.org/wiki/File:Audible_logo.svg).


## MYHS Darstellung (ab 1.138.0, Server-Galerie ab 1.139.0)

```yaml
type: custom:myhs-appearance-card
title: Darstellung
show_title: true
grid_options:
  columns: 12
  rows: auto
```

Die Karte kann im visuellen Dashboard-Editor hinzugefügt werden. In einer eigenen Unteransicht kann die vorhandene MYHS-Kopfleiste bereits den Titel anzeigen (`show_title: false`). Verlinke die Unteransicht aus deinem Menü oder einer MYHS-Überschrift mit einer Navigationsaktion. Es wird kein zusätzlicher Helfer benötigt.

Installiere die vier vorhandenen MYHS-Themes (`MYHS LOXONE Light`, `MYHS LOXONE System`, `MYHS LOXONE Dark`, `MYHS LOXONE Wallpaper`) und lade sie in Home Assistant. Wähle als Basistheme **MYHS LOXONE System** aus, damit neue Geräte bereits vor dem ersten Öffnen der Karte automatisch dem Betriebssystem folgen. Alternativ aktiviert der erste Besuch der Darstellungsansicht die Systemdarstellung. Keine fest vorgegebenen Fremdthemes auf einzelnen Ansichten/Karten verwenden: diese können die lokalen CSS-Variablen überlagern. Die Karte spiegelt ab 1.144.0 die Auswahl in der nativen HA-Profilauswahl auf diesem Gerät; der serverseitige Standard (`frontend.set_theme`) wird nicht geändert.

- **System** ist die Standardauswahl, Hell/Dunkel folgt der Geräte-Einstellung. Im Modus Hintergrundbild ist das Kartenfarbschema separat als System, Hell oder Dunkel wählbar; das gewählte Motiv bleibt beim Umschalten erhalten.
- **Suchbutton / Navbar:** je Element Automatisch (passende Wallpaper-Farbe, sonst Theme), Theme-Farbe oder Individuell. Materialien, empfohlene Farben, frei wählbare Farbe per Farbton/Sättigung/Helligkeit und HEX. Bei einfarbigen Hintergründen und abstrakten Vorlagen ist die automatische Farbe direkt verfügbar; bei Fotos wird eine kleine lokale Bildprobe ausgewertet. Fehlender Zugriff (z. B. CORS bei fremden Bildern) fällt auf die Theme-Farbe zurück. Für geräteübergreifend konsistente manuell gesetzte UI-Kontraste ist **MYHS Navigation Bar 1.64.0** erforderlich; die gerätelokale Auswahl hat Vorrang vor den Akzentfarben der jeweiligen Karten.
- **Hintergründe:** vorhandener Theme-Hintergrund, originale CSS-Abstraktvorlagen, eigene Fotos, frei wählbare Farben und eine automatisch ausgelesene Server-Galerie (siehe unten). Ohne Integration oder für zusätzliche URLs können eigene Bild-URLs im visuellen Editor hinterlegt werden, z. B.:

```yaml
type: custom:myhs-appearance-card
show_title: false
gallery:
  - name: Urlaub am Meer
    category: nature
    url: /local/wallpapers/mein-urlaub.jpg
  - name: Stadt bei Nacht
    category: cities
    url: /local/wallpapers/meine-stadt.jpg
```

- **Eigene Bilder:** Mit installierter Server-Galerie kann ein HA-Administrator eigene Fotos über die Datei-/Fotoauswahl oder Kamera direkt in `www/wallpapers/own` speichern. Die Bilder werden auf maximal 2400 px Kantenlänge verkleinert und als WebP ohne Originalmetadaten gespeichert. Alternativ ist unter „Nur dieses Gerät“ die lokale IndexedDB-Speicherung verfügbar (1800 px). Kein externer Dienst. Über MYHS hochgeladene Serverbilder sind durch Administratoren entfernbar; manuell kopierte Dateien verwaltest du im Dateisystem.
- **Gerätelokal:** Einstellungen in localStorage pro HA-Benutzer und Browser-Origin, lokale Fotos in IndexedDB; Serverbilder bleiben im gemeinsamen Serverordner. Auch bei gleichem HA-Konto sind unterschiedliche Browser/App-WebViews getrennt. Das Löschen von Website-/App-Daten, eine Neuinstallation, unterschiedliche Server-URLs oder Speicherbereinigung können die Einstellungen bzw. Fotos zurücksetzen. Der Reset stellt System und automatische Akzentfarben wieder her, lässt die eigenen Fotos in der Galerie.
- **Geltungsbereich:** Die Anwendung der registrierten Theme-Variablen erfolgt in der aktuellen HA-WebView und bleibt über Ansichtswechsel erhalten. Nicht alle HA-internen Zustände oder zusätzlich erzwungenen Kartenthemes folgen dieser CSS-Schicht. Der Akzentflächen-Header gilt für Hauptansichten mit Menü; bei Wallpaper bleibt er neutral. Der Schneeeffekt berücksichtigt die Betriebssystemeinstellung für reduzierte Bewegungen.


### Automatische Wallpaper-Ordner (ab 1.139.0)

Einmalig die kleine Integration [MYHS Wallpapers](custom_components/myhs_wallpapers) installieren:

1. Die Dateien `__init__.py` und `manifest.json` aus diesem Ordner nach `/config/custom_components/myhs_wallpapers/` kopieren. (Frontend-HACS-Updates installieren die separate Backend-Integration nicht automatisch.)
2. In `configuration.yaml` auf oberster Ebene ergänzen:

   ```yaml
   myhs_wallpapers:
   ```
3. Home Assistant neu starten. Die Integration erstellt fehlende Ordner unter `/config/www/wallpapers/`.
4. Eigene oder lizenzierte Bilder in die Ordner kopieren; in der Darstellungsansicht unter Hintergrundbild erscheinen sie automatisch. „Aktualisieren“ liest die Galerie erneut ein.

```text
/config/www/wallpapers/
├── nature/
├── city/
│   ├── cities-01 - Los Angeles - portrait.jpg
│   └── cities-01 - Los Angeles - landscape.jpg
├── abstract/
└── own/
```

Der bereits verwendete Ordner `cities/` wird ebenfalls gelesen. Die beiden Dateien mit identischem Motivnamen und den Suffixen `portrait` bzw. `landscape` werden als **ein Motiv** angezeigt. Die Bildschirm-Ausrichtung entscheidet live über die Bildvariante. Ist nur eines der Formate vorhanden, wird dieses zugeschnitten. Alternativ sind Ordner `portrait/` und `landscape/` innerhalb einer Kategorie möglich. Hoch-/Querformat-Paare können auch manuell in `own/` abgelegt werden. Eine Aktualisierung des Dashboards ist für die Auswahl oder den Formatwechsel nicht erforderlich; nach Installation einer neuen JS-Version kann einmaliges Neuladen nötig sein.

**Privatsphäre:** Home Assistant stellt Dateien unter `www` bzw. `/local` ohne Authentifizierung bereit; nur unkritische Bilder dort speichern. Das Hochladen und Entfernen von MYHS-Uploads erfordert ein Administratorkonto. Siehe [Home Assistant Dokumentation](https://www.home-assistant.io/integrations/frontend/#hosting-files).

Die gewählte Bildserie und das Wallpaper-Farbschema bleiben pro Gerät erhalten. Die Bilder selbst sind auf dem gemeinsamen Server verfügbar. Behalte die vier Basis-Themes und optional einen Wallpaper-Fallback. Separat angelegte individuelle Wallpaper-Themes sind für die neue Galerie nicht mehr erforderlich. Die Hintergrundebene ist vom Scrollbereich getrennt; die CSS-Variablen werden auch auf neu eingeblendete Dashboard-Ansichten angewendet.

**Ab 1.140.0:** Wallpaper-Ansichten verwenden einen Übergang mit derselben Zeit wie zuvor (150 ms Verzögerung, 150 ms Ease-out). Statt die Deckkraft des ganzen Views zu animieren, blendet eine passende Hintergrundebene aus; die 15-px-Unschärfe und Glasfarbe bleiben dabei aktiv. Auch Themewechsel verwenden diesen sanften Übergang. Änderungen an Dashboard-Theme-Wrappern werden synchronisiert. Die Option zur reduzierten Bewegung des Betriebssystems wird respektiert. Die Backend-Dateien müssen nicht neu installiert werden.

**Ab 1.141.0:** Die gerätelokale Darstellung nutzt eigene CSS-Regeln an den strukturellen HA-/Lovelace-Ebenen, ohne native Inline-Styles zu überschreiben oder Style-Änderungen per MutationObserver zu beobachten. Damit wird eine mögliche Rückkopplung mit Home Assistant, UIX oder anderen Theme-Anpassungen vermieden. Der Übergang entfernt seine Abdeckung auch bei ausbleibendem Animationsevent nach spätestens 425 ms. Bei einem Frontend-Update ist einmaliges vollständiges Neuladen erforderlich; die Wallpaper-Integration 1.0.0 bleibt unverändert.

**1.142.0–1.143.0:** Ein expliziter MYHS-Themewechsel aktualisiert zusätzlich einmalig den gerätelokalen HA-Rendering-Kontext (effektive Theme- und Dark-Mode-Angabe), damit Lovelace, UIX und Karten unmittelbar reagieren. Die native Profilauswahl (`selectedTheme`) und serverseitige Theme-Einstellungen bleiben unverändert. Die HA-interne Kontextmethode wird nur verwendet, wenn vorhanden; andernfalls greifen die eigenständigen CSS-Regeln. Die CSS-Werte werden als vollständige Regel gleichzeitig aktualisiert, in unterstützten Browsern über adoptierte Shadow-DOM-Stylesheets, sonst über Style-Elemente. Keine MutationObserver auf Theme-Styles oder zyklische HA-Theme-Updates. Bei Wallpaper bleibt die transparente Kartenfarbe aktiv. Ein einmaliger Reload nach dem Update ist nötig; kein Reload bei späteren Themewechseln.

**Ab 1.143.0:** Bei Wallpaper-Seitenwechseln bleiben Hintergrund, Kartenflächen, Header und Navbar sichtbar. Die bisherige Vollbild-Abdeckung sowie die Deckkraftanimation auf den View-Wrappern entfallen im Wallpaper-Modus, um das kurzfristige Verschwinden und die veränderte Hintergrundunschärfe zu vermeiden. Neu gemountete unterstützte Karten bewegen nur ihren Inhalt minimal (2 px, 150 ms Ease-out) ohne Wartezeit und ohne Deckkraftänderung; bei reduzierter Bewegung oder nicht unterstützten Karten gibt es keine Zusatzanimation. Keine erneute Bewegung bei Pop-ups, State-Updates oder derselben Route. Normale Light-/Dark-Ansichtsanimationen, Wallpaper-Galerie und gerätelokale Theme-Auswahl bleiben unverändert.

**Ab 1.144.0:** System, Hell und Dunkel verwenden das vorhandene zweimodige System-Theme und spiegeln die Auswahl unmittelbar in Home Assistants nativem Automatisch-/Hell-/Dunkel-Schalter. Wallpaper verwendet dessen zweimodiges Wallpaper-Theme mit dem separat gewählten Farbschema. MYHS ruft die native lokale Theme-Anwendung im aktuellen Frontend auf und speichert die Auswahl lokal wie die HA-App; es sendet weder den HA-Event `settheme` (der bei neueren HA-Versionen serverseitig Benutzereinstellungen speichert) noch den globalen Theme-Dienst. Eine direkte Auswahl im nativen MYHS-Profil wird umgekehrt ohne erneuten Aufruf in die MYHS-Einstellungen übernommen. Falls die interne Theme-Methode einer HA-Version nicht verfügbar ist, bleiben der bisherige lokale CSS-Mechanismus und die gerätelokale Speicherung aktiv; dann kann ein Reload erforderlich sein. Es gibt keinen zusätzlichen Synchronisationsschalter. Die Auswahl von Hintergrundbild und Akzentfarben bleibt ebenfalls gerätelokal gespeichert.

### Standard-Icons und Kartendesign

Der visuelle Editor benötigt keine separate Kartendesign-Auswahl. Bestehende explizite YAML-Optionen (z. B. `reference_style`) bleiben erhalten. Registrierte `local:`-Icons werden als Standard bevorzugt; individuell eingestellte Icons werden nicht überschrieben. Ohne passende lokale Zuordnung bleibt der bestehende Fallback erhalten.
