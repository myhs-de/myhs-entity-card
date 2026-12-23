# Kachel-Karten

Kachelkarten für Home Assistant mit visuellem Editor auf Deutsch.

| Karte | Typ |
|---|---|
| Kachel Licht | `custom:kachel-licht` |
| Kachel Klima / Heizung | `custom:kachel-klima` |
| Kachel Audio | `custom:kachel-audio` |
| Kachel Fernseher / Receiver | `custom:kachel-tv` |
| Kachel Beschattung | `custom:kachel-rollo` |
| Kachel Türschloss | `custom:kachel-schloss` |
| Kachel Schalter | `custom:kachel-schalter` |
| Kachel Szene / Skript | `custom:kachel-szene` |

## Installation über HACS

1. HACS öffnen, oben rechts ⋮ → **Benutzerdefinierte Repositories**.
2. Adresse dieses Repositorys eintragen, Typ **Dashboard**, hinzufügen.
3. **Kachel-Karten** suchen und herunterladen, danach die Seite neu laden.

Die Karten stehen dann unter „Karte hinzufügen“ (Suche: „Kachel“).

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
type: custom:kachel-licht
entity: light.wohnzimmer
name: Licht Wohnen
tap_action:
  action: navigate
  navigation_path: '#licht'
```

Farben kommen aus den Theme-Variablen `--custom_<farbe>` und `--custom_rgb_<farbe>`, falls vorhanden, sonst aus eingebauten Ersatzwerten.
