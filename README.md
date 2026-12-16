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
