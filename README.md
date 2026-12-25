# MYHS Entity Card

Kachelkarten für Home Assistant mit visuellem Editor auf Deutsch.

| Karte | Typ |
|---|---|
| MYHS Licht | `custom:myhs-light-card` |
| MYHS Klima | `custom:myhs-climate-card` |
| MYHS Audio | `custom:myhs-audio-card` |
| MYHS Fernseher | `custom:myhs-tv-card` |
| MYHS Beschattung | `custom:myhs-cover-card` |
| MYHS Türschloss | `custom:myhs-lock-card` |
| MYHS Schalter | `custom:myhs-switch-card` |
| MYHS Szene | `custom:myhs-scene-card` |
| MYHS Stimmungen (alt, siehe MYHS Control Card) | `custom:kachel-stimmungen` |

## Installation über HACS

1. HACS öffnen, oben rechts ⋮ → **Benutzerdefinierte Repositories**.
2. Adresse dieses Repositorys eintragen, Typ **Dashboard**, hinzufügen.
3. **MYHS Entity Card** suchen und herunterladen, danach die Seite neu laden.

Die Karten stehen dann unter „Karte hinzufügen“ als **MYHS …** (Suche: „MYHS“).

## Neu in 1.42.0

- Neue Bezeichnungen im YAML-Code, z. B. `custom:myhs-light-card`. Die bisherigen (`custom:kachel-licht`) funktionieren weiter

## Neu in 1.41.0

- Vorschaubilder mit Beispieldaten in „Karte hinzufügen“

## Neu in 1.40.1

- Kürzere Namen im Editor, z. B. „MYHS Licht“

## Neu in 1.40.0

- Name in HACS: MYHS Entity Card, im Editor: „Gerätekachel …“. Die Typen (`custom:kachel-…`) bleiben gleich

## Neu in 1.39.0

- **Stimmungen:** Kachel „Adaptiv“ für Adaptive Lighting (Schalter als Eintrag in `scenes`). Sie erscheint, solange der Schalter an ist, und gibt die Lampen beim Antippen wieder an Adaptive Lighting zurück

## Neu in 1.38.0

- **Stimmungen:** neue Karte `custom:kachel-stimmungen` für Bereiche mit mehreren Räumen. Tipp startet nur diese Stimmung, das Plus mischt sie dazu; mehrere Kacheln können leuchten

## Neu in 1.25.0

- **Licht:** Hue-Auswahl „Szene“ direkt als Quelle (`mood_entity: select.kueche_szene`), Szenennamen und Liste kommen automatisch; mehrere Quellen möglich

## Neu in 1.24.0

- **Licht:** aktive Stimmung als Zustand auch auf der großen Kachel (`mood_entity`, `mood_names`)

## Neu in 1.23.0

- **Toggle (Licht):** Stimmungs-Button neben dem Schalter (`show_moods: true`)
- **Klima / Heizung:** Symbol vor dem Zustand – heizt, kühlt oder Temperatur erreicht (`show_action: true`)

## Neu in 1.22.0

- **Toggle (Licht):** aktive Stimmung als Zustand (`mood_entity`, `mood_names: { scene.kueche_hell: Hell }`)

## Neu in 1.21.0

- **Alarm:** ein Button je Modus (`show_buttons: true`, `alarm_modes`), der aktuelle Modus ist ausgegraut
- **Kamera (Zeile):** eigener Button (`button_action`, `button_icon`)

## Neu in 1.20.0

- **Sensor / Auswahl:** Update-Entitäten mit Installieren-Button, Auswahlliste für Quellen und Lichteffekte (`show_options: true`)
- **Beschattung:** Gruppen mit einzelnen Antrieben (`covers`), Tipp während der Fahrt stoppt alle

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

## Kachel Zentral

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
- Der Farbverlauf ist aus; `glow: true` schaltet ihn ein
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
