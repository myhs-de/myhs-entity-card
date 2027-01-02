/*
 * Kachel-Karten für Home Assistant – mit visuellem Editor
 * Ersetzt Tile-Karte + UIX-Style + custom:service-call durch fertige Karten:
 *   custom:myhs-light-card     custom:myhs-climate-card     custom:myhs-audio-card
 *   custom:myhs-tv-card        custom:myhs-cover-card     custom:myhs-lock-card
 *   custom:myhs-switch-card  custom:myhs-scene-card     custom:myhs-media-player-card (breit)
 *   custom:myhs-toggle-card    custom:myhs-sensor-card    custom:myhs-history-card
 *   custom:myhs-person-card    custom:myhs-air-quality-card      custom:myhs-calendar-card
 *   custom:myhs-camera-card    custom:myhs-alarm-card     custom:myhs-timer-card
 *   custom:myhs-logbook-card (Schaltzeiten als Liste)
 *   custom:myhs-central-card   custom:kachel-stimmungen (mit Plus zum Dazumischen)
 */
const VERSION = "1.185.0";
const LX_ASSET_ROOT = (typeof window.MYHS_LOXONE_ASSET_ROOT === "string" ? window.MYHS_LOXONE_ASSET_ROOT : "/local/myhs/loxone").replace(/\/$/,"");
const LX_ICON_FILES = {"local:add-1": "aurora-add-1.svg", "local:arrow-down-2": "config-arrow-down-2.svg", "local:arrow-down-small": "aurora-arrow-down-small.svg", "local:arrow-up-2": "config-arrow-up-2.svg", "local:arrow-up-small": "aurora-arrow-up-small.svg", "local:automatic": "aurora-automatic.svg", "local:away-mode": "config-away-mode.svg", "local:blinds-shading-2": "config-blinds-shading-2.svg", "local:blinds5-1": "aurora-blinds5-1.svg", "local:blinds5-3": "aurora-blinds5-3.svg", "local:blinds5-5": "aurora-blinds5-5.svg", "local:brightness": "config-brightness.svg", "local:check-circle-filled": "auroraSolid-check-circle-filled.svg", "local:control-pause": "config-control-pause.svg", "local:control-play": "config-control-play.svg", "local:door-lock": "config-door-lock.svg", "local:fan-1": "aurora-fan-1.svg", "local:home": "aurora-home.svg", "local:home-2": "aurora-home-2.svg", "local:home-3": "aurora-home-3.svg", "local:lightbulb-3": "auroraSolid-lightbulb-3.svg", "local:lightbulb-3-off": "aurora-lightbulb-3-off.svg", "local:lightbulb-3-on": "aurora-lightbulb-3-on.svg", "local:lock-close-1": "aurora-lock-close-1.svg", "local:lock-open-1": "aurora-lock-open-1.svg", "local:music-note": "aurora-music-note.svg", "local:night-mode": "aurora-night-mode.svg", "local:onnoff": "config-onnoff.svg", "local:presence": "aurora-presence.svg", "local:shield-frost": "config-shield-frost.svg", "local:shield-storm": "config-shield-storm.svg", "local:substract-1": "config-substract-1.svg", "local:trigger": "config-trigger.svg", "local:tv-screen-1": "aurora-tv-screen-1.svg", "local:volume-down": "aurora-volume-down.svg", "local:volume-up": "aurora-volume-up.svg", "mdi:arrow-down": "config-arrow-down-2.svg", "mdi:arrow-up": "config-arrow-up-2.svg", "mdi:brightness-6": "config-brightness.svg", "mdi:check-circle": "auroraSolid-check-circle-filled.svg", "mdi:chevron-down": "aurora-arrow-down-small.svg", "mdi:chevron-up": "aurora-arrow-up-small.svg", "mdi:fan": "aurora-fan-1.svg", "mdi:home": "aurora-home.svg", "mdi:home-outline": "aurora-home.svg", "mdi:lightbulb": "auroraSolid-lightbulb-3.svg", "mdi:lightbulb-outline": "aurora-lightbulb-3-off.svg", "mdi:lock": "aurora-lock-close-1.svg", "mdi:lock-open": "aurora-lock-open-1.svg", "mdi:minus": "config-substract-1.svg", "mdi:motion-sensor": "aurora-presence.svg", "mdi:music": "aurora-music-note.svg", "mdi:music-note": "aurora-music-note.svg", "mdi:pause": "aurora-button-pause.svg", "mdi:play": "aurora-button-play.svg", "mdi:plus": "aurora-add-1.svg", "mdi:power": "config-onnoff.svg", "mdi:shield-snowflake": "config-shield-frost.svg", "mdi:shield-wind": "config-shield-storm.svg", "mdi:television": "aurora-tv-screen-1.svg", "mdi:volume-high": "aurora-volume-up.svg", "mdi:volume-low": "aurora-volume-down.svg", "mdi:weather-night": "aurora-night-mode.svg", "mdi:window-shutter": "aurora-blinds5-5.svg", "mdi:window-shutter-open": "aurora-blinds5-1.svg"};
const LX_ASSET_STATUS = new Map();
function lxIconAvailable(file, notify) {
  let status = LX_ASSET_STATUS.get(file);
  if (status === true) return true;
  if (status === false || typeof Image !== "function") return false;
  if (!status) {
    const image = new Image();
    status = { image, callbacks: new Set([notify]) };
    LX_ASSET_STATUS.set(file, status);
    image.onload = () => {
      LX_ASSET_STATUS.set(file, true);
      for (const callback of status.callbacks) callback();
    };
    image.onerror = () => { LX_ASSET_STATUS.set(file, false); status.callbacks.clear(); };
    image.src = LX_ASSET_ROOT + "/icons/" + file;
  } else {
    status.callbacks.add(notify);
  }
  return LX_ASSET_STATUS.get(file) === true;
}
if (typeof document !== "undefined" && document.head && !document.getElementById("myhs-loxone-reference-fonts")) {
  const stylesheet = document.createElement("style");
  stylesheet.id = "myhs-loxone-reference-fonts";
  stylesheet.textContent = [400,500,600,700].map((w) => '@font-face{font-family:"MYHS Loxone Reference";font-style:normal;font-weight:'+w+';font-display:swap;src:url("'+LX_ASSET_ROOT+'/fonts/loxone-'+(w===400?'regular':'semibold')+'.woff") format("woff")}').join("\n");
  document.head.append(stylesheet);
}

/* MYHS: optionales Referenzdesign, Theme-gesteuerte Glasflächen & Lüftung. */

/* ---------- Farben: zuerst die eigene Palette aus dem Theme, sonst Ersatzwert ---------- */
const COLORS = {
  yellow: ["Gelb", "255,230,71"],
  amber: ["Amber", "255,184,74"],
  orange: ["Orange", "255,125,48"],
  red: ["Rot", "255,0,84"],
  pink: ["Pink", "255,92,221"],
  purple: ["Lila", "164,112,255"],
  blue: ["Blau", "15,164,255"],
  cyan: ["Türkis", "0,224,255"],
  green: ["Grün", "141,255,112"],
  light_green: ["Hellgrün", "185,245,66"],
  brown: ["Braun", "141,110,99"],
  light_blue: ["Hellblau", "93,220,245"],
  grey: ["Grau", "160,162,168"],
  neutral: ["Neutral", "142,142,142"],
  lime: ["Limette", "141,255,112"],
  white: ["Vordergrund (hell/dunkel)", "255,255,255"],
};
const rgbOf = (c) => `var(--custom_rgb_${c}, ${COLORS[c][1]})`;
const colorOf = (c) => c === "white" ? "var(--custom_white,var(--primary-text-color,#fff))" : `var(--custom_${c}, rgb(${rgbOf(c)}))`;

// WCAG relative luminance, with the rendered theme surface as a practical contrast estimate.
function myhsRGBA(value) {
  const x = String(value || "").trim();
  if (/^#[0-9a-f]{6}$/i.test(x)) return [1,3,5].map(i=>parseInt(x.slice(i,i+2),16)).concat(1);
  if (!/^(?:rgba?\(|color\(srgb )/i.test(x)) return null;
  const n = (x.match(/-?\d*\.?\d+(?:e[+-]?\d+)?/gi)||[]).map(Number);
  if (n.length < 3 || n.slice(0,3).some(q=>!Number.isFinite(q))) return null;
  const mult=x.startsWith("color(")?255:1;
  return n.slice(0,3).map(q=>Math.min(255,Math.max(0,q*mult))).concat(Math.min(1,Math.max(0,n[3]??1)));
}
function myhsOver(top,bottom) {
  return top.slice(0,3).map((v,i)=>v*top[3]+bottom[i]*(1-top[3])).concat(1);
}
function myhsContrast(a,b) {
  const luminance=c=>c.slice(0,3).map(q=>q/255).map(q=>q<=.04045?q/12.92:((q+.055)/1.055)**2.4).reduce((r,q,i)=>r+q*[.2126,.7152,.0722][i],0);
  const x=luminance(a),y=luminance(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}
function myhsToggleTone(accent,track,light) {
  // Light reference theme: colored track with a white inner bar and white rim.
  // Never substitute black for bright accents such as yellow or green.
  if(light) return {ink:"#FFFFFF",ring:"rgba(255,255,255,.50)"};
  if (!accent || !track) return null;
  const visible=myhsOver(accent,track);
  // Dark theme retains its existing state-colored knob and contrast outline.
  return {ink:null, ring:myhsContrast(visible,track)<4.5?"rgba(255,255,255,.60)":null};
}

const GONE = ["unavailable", "unknown"];
// A media line moves only if its actual text is wider than its viewport.
const myhsCanMute = st => !!st && !GONE.includes(st.state) &&
  (!!(Number(st.attributes?.supported_features || 0) & 8) ||
    (st.attributes?.supported_features == null && typeof st.attributes?.is_volume_muted === "boolean"));
function myhsPanText(box, text, value) {
  if (!box || !text) return;
  value = String(value ?? "");
  if (text.textContent === value) return;
  box.classList?.remove("scroll-title");
  box._myhsPanDistance = undefined;
  text.textContent = value;
  box.title = value;
}
function myhsMeasurePan(box, text) {
  if (!box?.classList || !text) return;
  const distance = box.hidden || !box.clientWidth ? 0 : Math.max(0, text.scrollWidth - box.clientWidth) || 0;
  if (box._myhsPanDistance === distance) return;
  box._myhsPanDistance = distance;
  box.classList.toggle("scroll-title", distance > 1);
  if (distance > 1) {
    box.style.setProperty("--title-offset", `-${distance}px`);
    box.style.setProperty("--title-duration", `${Math.max(6, distance / 12 + 3).toFixed(2)}s`);
  } else {
    box.style.removeProperty("--title-offset");
    box.style.removeProperty("--title-duration");
  }
}
/* Hauptschalter von Adaptive Lighting (nicht die Schlafmodus-/Farbe-/Helligkeit-Schalter) */
const isAdaptive = (id) => /^switch\.adaptive_lighting_(?!(sleep_mode|adapt_color|adapt_brightness)_)/.test(id);
const PCT = ["brightness", "volume_level", "current_position", "current_tilt_position", "percentage"];
const PCT_TIME = 3000;                       // so lange bleibt der Prozentwert nach einer Änderung sichtbar
const TV_OFF = ["off", "standby", ...GONE];
const domainOf = (id) => (id || "").split(".")[0];
const slug = (s) =>
  String(s).toLowerCase().replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const fire = (node, type, detail) =>
  node.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }));

/* Wie Home Assistant entscheidet, ob eine Entität "aktiv" (farbig) ist */
function isActive(st) {
  const s = st.state, d = domainOf(st.entity_id);
  if (["button", "input_button", "scene"].includes(d)) return s !== "unavailable";
  if (GONE.includes(s)) return false;
  if (d === "cover") return s !== "closed";
  if (d === "lock") return s !== "locked";
  if (d === "media_player") return s !== "standby" && s !== "off";
  if (d === "alarm_control_panel") return s !== "disarmed";
  if (d === "person" || d === "device_tracker") return s !== "not_home";
  return s !== "off";
}

function themeColor(st, fallback = "var(--primary-color,#03a9f4)") {
  if (st.state === "unavailable") return "var(--state-unavailable-color)";
  const d = domainOf(st.entity_id), a = isActive(st) ? "active" : "inactive";
  return `var(--state-${d}-${slug(st.state)}-color, var(--state-${d}-${a}-color, var(--state-${a}-color, ${fallback})))`;
}

/* Fokus-Rahmen nur bei Tastaturbedienung, nicht nach Tippen oder wenn ein Pop-up den Fokus zurückgibt */
let byKeyboard = false;
window.addEventListener?.("keydown", (ev) => { if (ev.key === "Tab" || ev.key.startsWith("Arrow")) byKeyboard = true; }, true);
for (const t of ["pointerdown", "touchstart"]) window.addEventListener?.(t, () => { byKeyboard = false; }, { capture: true, passive: true });

/* ---------- Standardwerte ---------- */
const LOOK = {
  layout: "vertical", headline: "name", show_area: false, corner: "none", compact: true, button_style: "native",
  show_picture: true, show_name: true, show_state: true, glow: false, haptic: true, percent_on_change: false,
  icon_size: 28, name_size: 16, state_size: 12, button_height: 42,
};

/* Vorgabe: Buttons unten im Farbstil „Nativ“ mit 10 % Transparenz, auf horizontalen Kacheln in der Hintergrundfarbe */
const styleFor = (config) => (config?.layout === "horizontal" ? { button_style: "background" } : {});
const NATIVE_CLEAR = 10;

const CSS = `
:host{display:block;-webkit-tap-highlight-color:transparent}
ha-card{position:relative;display:block;height:fit-content;padding:0;overflow:hidden;border:none;box-shadow:none;outline:none;transition:none;
  background:var(--k-page-surface,var(--card-background-color,var(--ha-card-background,#fff)))}
/* Eigene Glass-Oberfläche nur auf Dashboard-Seiten. Pop-ups behalten ihr Menü-Design. */
ha-card:not(.popup){--k-page-surface:var(--myhs-card-glass,var(--card-background-color,var(--ha-card-background,#fff)));
  -webkit-backdrop-filter:var(--ha-card-backdrop-filter,none);backdrop-filter:var(--ha-card-backdrop-filter,none)}
/* Schräger Verlauf aus der Ecke oben links. An: in der Farbe der Kategorie. Aus: ein leichtes Weiß in derselben Form, nur auf den Seiten und nicht in Pop-ups.
   Wie dunkel die Kachel selbst ist, legt das Theme fest (ha-card-background) */
ha-card.rest:not(.popup){--k-gw:linear-gradient(135deg,rgba(255,255,255,var(--myhs-card-light,.03)) 0%,rgba(255,255,255,var(--myhs-card-light,.03)) 14%,rgba(255,255,255,0) 68%);
  background:var(--k-gw),var(--k-page-surface,var(--card-background-color,var(--ha-card-background,#fff)))}
ha-card.glow{--k-gv:linear-gradient(135deg,rgba(var(--k-rgb),var(--k-gl)) 0%,rgba(var(--k-rgb),var(--k-gl)) 14%,rgba(var(--k-rgb),0) 68%)}
ha-card.glow{background:var(--k-gv),
  var(--k-page-surface,var(--card-background-color,var(--ha-card-background,#fff)))}
.tap{position:absolute;inset:0;outline:none}
.tap.on{cursor:pointer}
.keys .tap:focus-visible{box-shadow:inset 0 0 0 2px var(--k-color)}
.content{position:relative;pointer-events:none;display:flex;flex-direction:column;align-items:flex-start;padding:10px 8px}
.icon{display:flex;align-items:center;justify-content:center;width:max(36px,var(--k-icon));height:max(36px,var(--k-icon));
  margin:0 0 0 7px;color:var(--k-color);--mdc-icon-size:var(--k-icon);transition:color .18s ease-in-out;flex:none}
.icon img{width:36px;height:36px;object-fit:cover;border-radius:min(8px,var(--ha-border-radius-sm,4px))}
/* Soll-Temperatur als Symbol: große Zahl, ° oben, Nachkommastelle unten und blasser */
ha-icon[data-myhs-fixture-filled]{background-color:currentColor;-webkit-mask:var(--myhs-fixture-mask) center/var(--mdc-icon-size,24px) var(--mdc-icon-size,24px) no-repeat;mask:var(--myhs-fixture-mask) center/var(--mdc-icon-size,24px) var(--mdc-icon-size,24px) no-repeat;}
.temp{display:flex;align-items:stretch;font-weight:400;font-size:30px;line-height:.78;white-space:nowrap;letter-spacing:-1px;padding-top:2px}
.temp .f{display:flex;flex-direction:column;justify-content:space-between;margin-left:1px;font-size:.5em;letter-spacing:0}
.temp .f b{font-weight:400;font-size:1.35em;line-height:.6}
.temp .f small{font-size:1em;line-height:.78;opacity:.6;position:relative;top:-.14em}   /* Unterkante auf Höhe der Zahl */
.info{width:100%;box-sizing:border-box;padding:0 8px;margin-top:7px;text-align:left}
.info div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--primary-text-color)}
/* Schrift: große Zeile Semibold (Averta 500; 600 würde als Bold gezeichnet), kleine Zeile Regular. Dicker: myhs-font-weight-strong: 700 im Theme */
.name{font-size:var(--k-name);font-weight:var(--myhs-font-weight-strong,500);line-height:var(--ha-line-height-normal,1.6);letter-spacing:0}
.state{font-size:var(--k-state);font-weight:var(--ha-font-weight-normal,400);line-height:var(--ha-line-height-condensed,1.2);letter-spacing:0;opacity:var(--myhs-text-small,.75)}   /* kleine Zeile etwas zurückhaltender als die große */
.buttons{position:relative;display:flex;gap:12px;padding:0 12px 12px;pointer-events:none}
.buttons:empty{display:none}
button,.source{position:relative;flex:1 1 0;min-width:0;height:var(--k-btn);margin:0;padding:0;border:none;background:none;box-sizing:border-box;
  border-radius:calc(var(--ha-card-features-border-radius,var(--ha-border-radius-lg,12px)) - 2px);overflow:hidden;color:var(--primary-text-color);
  display:flex;align-items:center;justify-content:center;font:inherit;font-size:14px;font-weight:500;cursor:pointer;pointer-events:auto;
  touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;--mdc-icon-size:20px;outline:none}
button::before,.source::before{content:"";position:absolute;inset:0;background:var(--disabled-color,#888);opacity:var(--k-bo,.2);transition:opacity .15s}
button:active::before{opacity:calc(var(--k-bo,.2) + .18)}
.keys button:focus-visible,.keys .source:focus-within{box-shadow:inset 0 0 0 2px var(--k-color)}
button>*{position:relative;pointer-events:none}
button>span:not(.knob){max-width:100%;box-sizing:border-box;padding:0 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
button.dim>*{opacity:.35}
button[disabled]{pointer-events:none}
.source{justify-content:space-between;padding:0 10px 0 14px}
.source span{position:relative;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.source ha-icon{position:relative;flex:none;opacity:.7}
.source select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px;border:none}
.source option{color:#111;background:#fff}
/* Rahmenbreite des Themes abziehen, genau wie die Original-Kachel */
ha-card:not(.row){--k-b:calc(-1 * var(--ha-card-border-width,1px))}
ha-card:not(.row) .content{margin:var(--k-b) var(--k-b) 0}
ha-card:not(.row) .buttons{margin:0 var(--k-b) var(--k-b)}
/* Kompakt: weniger Höhe, Buttons bleiben gleich groß */
/* Symbol, Name, Zustand, Raumname und Buttons 12 px vom Rand (links wie rechts, Symbol auch oben) */
/* Senkrechte Abstände abgestimmt und umgerechnet auf 115 % Zoom: Symbol 12, große/kleine Zeile 10,7 auseinander, Buttons ab 97, Rand rundum 12 px */
.tight .content{padding-top:8px;padding-bottom:9.8px}
.tight.flip .content{padding-bottom:8.6px}
.tight.flip .state{margin-top:1.2px}
.tight .icon{margin-left:0}
.player.tight .icon{margin-left:2px}
.tight .info{margin-top:3px;padding:0 6px 0 3px}
.tight .buttons{padding:0 9px 9px;gap:10px}   /* Buttons 3 px näher am Rand als Symbol und Text (8 px) */
.tight .buttons>button>:is(ha-icon,ha-state-icon){top:-.6px}   /* Symbole saßen in den Buttons knapp zu tief: jetzt senkrecht mittig */
.tight{--k-tx:4px}
.tight .temp{position:relative;top:1.8px;left:-1px}   /* Soll-Temperatur auf Höhe und in der Flucht der Symbole */
.tight .corner{top:12px;right:11px}   /* rechts bündig mit den Buttons */
.tight .icon img{width:calc(var(--k-icon) + 2px);height:calc(var(--k-icon) + 2px);margin:2px 0 0 2px}   /* Bild (z. B. Cover) genau so groß und so weit vom Rand wie die Symbole */   /* oberster Buchstabenpunkt auf Höhe der Oberkante deiner Symbole */
/* Beschriftung oben rechts (Raum oder eigener Text) */
.corner{position:absolute;top:14px;right:14px;max-width:calc(100% - 84px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-size:12px;line-height:1.2;letter-spacing:normal;color:var(--primary-text-color);opacity:var(--myhs-text-small,.75);pointer-events:none}
.corner[hidden],.row .corner,.player .corner{display:none}
/* Schalter Ein/Aus: quadratisch, farbiger Balken links = aus, rechts = ein */
button.toggle,.row button.toggle{--sw:var(--state-inactive-color,#9e9e9e);flex:none;width:var(--k-btn);justify-content:flex-start}
button.toggle.on,.row button.toggle.on{--sw:rgb(var(--k-rgb))}
button.toggle::before{background:var(--sw);opacity:var(--k-bo,.2);transition:background .18s}
button.toggle .knob{position:absolute;left:4px;top:4px;width:calc(var(--k-btn) * .27);height:calc(100% - 8px);border-radius:6px;background:var(--sw);transition:transform .18s ease-in-out,background .18s ease-in-out}
button.toggle.on .knob{transform:translateX(calc(var(--k-btn) * .73 - 8px))}
/* Button-Flächen in der Hintergrundfarbe des Dashboards; im Theme änderbar über kachel-button-color und kachel-button-opacity */
.bgbtn{--k-bb:var(--kachel-button-color,var(--primary-background-color,#111))}
/* helles Design: Hintergrund und Karte sind fast gleich hell, daher Buttons etwas dunkler */
.bgbtn.bright{--k-bb:var(--kachel-button-color,linear-gradient(rgba(0,0,0,.11),rgba(0,0,0,.11)),linear-gradient(var(--primary-background-color,#fafafa),var(--primary-background-color,#fafafa)))}
.bgbtn button::before,.bgbtn .source::before,.bgbtn button.toggle::before{background:var(--k-bb);opacity:var(--k-bo,var(--kachel-button-opacity,.4))}
.bgbtn.bright button::before,.bgbtn.bright .source::before,.bgbtn.bright button.toggle::before{opacity:var(--k-bl,var(--kachel-button-opacity,.72))}
.bgbtn button.toggle.on::before{background:linear-gradient(rgba(var(--k-rgb),.2),rgba(var(--k-rgb),.2)),var(--k-bb)}
.bgbtn button:not(.toggle):active::before,.bgbtn.bright button:not(.toggle):active::before{opacity:calc(var(--k-bo,var(--kachel-button-opacity,.4)) * .6)}
.bgbtn .extra button.on::before{background:rgb(var(--k-rgb));opacity:.45}
/* Nativ: Kachel genau in der Kachelfarbe des Themes (ha-card-background), Buttons noch einmal dieselbe Farbe darüber.
   Ist die Kachelfarbe deckend oder das Design hell, wären die Buttons unsichtbar: dann 5 % heller bzw. dunkler */
.native{--k-nc:var(--ha-card-background,var(--card-background-color,#fff));--k-nb:var(--k-nc);background:var(--k-nc)}
/* Ohne Verlauf (glow: false, z. B. Listen), nur auf den Seiten: eigene einfarbige Füllung, damit sie sich vom Hintergrund abheben */
ha-card.flat:not(.popup){background:var(--myhs-card-flat,var(--k-page-surface,var(--card-background-color,var(--ha-card-background,#fff))))}
ha-card.native.flat:not(.popup){background:var(--myhs-card-flat,var(--k-nc))}
.native:not(.popup){--k-nc:var(--myhs-card-glass,var(--ha-card-background,var(--card-background-color,#fff)));--k-nb:var(--myhs-card-button,var(--k-nc))}
.native.solid{--k-nb:rgba(255,255,255,.05)}
.native.bright{--k-nb:rgba(0,0,0,.05)}
ha-card.native.rest:not(.popup){background:var(--k-gw),var(--k-nc)}
ha-card.native.glow{background:var(--k-gv),var(--k-nc)}
/* Horizontale Kacheln in Pop-ups: Nativ färbt nur die Buttons, die Kachel selbst bleibt wie bei den anderen Farbstilen */
ha-card.native.row.popup{background:var(--card-background-color,var(--ha-card-background,#fff))}
ha-card.native.row.popup.glow{background:var(--k-gv),var(--card-background-color,var(--ha-card-background,#fff))}

.native button::before,.native .source::before,.native button.toggle::before{background:var(--k-nb);opacity:var(--k-bo,1)}
.native button.toggle.on::before{background:linear-gradient(rgba(var(--k-rgb),.2),rgba(var(--k-rgb),.2)),var(--k-nb)}
.native button:active::before{opacity:1;box-shadow:inset 0 0 0 99px rgba(128,128,128,.18)}
.native .extra button.on::before{background:rgb(var(--k-rgb));opacity:.45}
/* Auswahl-Button nur mit Symbol (Stimmungen) */
.source.mini{justify-content:center;gap:4px;padding:0 8px}
/* Breite Player-Karte */
.player .content{flex-direction:row;align-items:center;gap:14px;padding:14px 16px 12px}
.player .icon{margin:0;width:64px;height:64px;border-radius:12px;overflow:hidden;--mdc-icon-size:34px;background:rgba(var(--k-rgb),.16)}
.player .icon img{width:100%;height:100%;border-radius:0}
.player .info{flex:1;min-width:0;width:auto;margin:0;padding:0}
.player .sub{font-size:12px;letter-spacing:0;opacity:.65;line-height:1.5}
.player.tight .content{padding:12px 14px 10px}
.player.tight .info{margin-top:0}
.player.tight .icon{width:56px;height:56px}
.player.tight .sub{line-height:1.35}
.player.tight .time{padding-bottom:2px}
.player.tight .foot,.player.tight .extra{padding-bottom:12px}
.bar{position:relative;height:3px;margin:0 16px 14px;border-radius:2px;overflow:hidden;pointer-events:none}
.bar::before{content:"";position:absolute;inset:0;background:var(--disabled-color,#888);opacity:.3}
.bar i{position:absolute;inset:0;background:rgb(var(--k-rgb));transform-origin:left;transform:scaleX(0)}
.seek{position:relative;margin:-10px 0 4px;padding:10px 0 0;pointer-events:none}
.seek .bar{margin-bottom:0}
.seek.can{pointer-events:auto;cursor:pointer;touch-action:pan-y}
.seek.can .bar{height:5px;border-radius:3px}
.time{display:flex;justify-content:space-between;padding:5px 16px 6px;font-size:11px;line-height:1.2;opacity:.65;color:var(--primary-text-color);font-variant-numeric:tabular-nums;pointer-events:none}
.extra{position:relative;display:flex;align-items:center;gap:8px;padding:0 14px 14px;pointer-events:none}
.chips{flex:1;min-width:0;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;pointer-events:auto}
.chips::-webkit-scrollbar{display:none}
.extra button{flex:none;height:34px;border-radius:17px;padding:0 14px;font-size:13px;white-space:nowrap}
.extra button.sq{width:34px;padding:0}
.extra button.on::before{background:rgb(var(--k-rgb));opacity:.45}
.seek[hidden],.vol[hidden],.extra[hidden]{display:none}
/* Radio/Live: kein Ende bekannt, daher wandernder Balken statt Fortschritt */
.seek.live:not(.run) .bar i{transform:none!important;opacity:.45}
.seek.live.run .bar i{opacity:1;width:35%;right:auto;border-radius:2px;animation:k-live 3.2s ease-in-out infinite alternate}
@keyframes k-live{from{transform:translateX(0)}to{transform:translateX(186%)}}
@media (prefers-reduced-motion:reduce){.seek.live.run .bar i{animation:none;width:auto;right:0}}
/* Karten ohne Buttons: so hoch wie die Nachbarkarte im Raster */
:host(.fill){height:100%}
:host(.fill) ha-card:not(.row){height:100%}
/* Licht mit Schalter: schmaler Szenen-Button (wie Zentral) rechts */
.buttons button.toggle~.source.narrow{margin-left:auto}
/* Zentral: gleicher Aufbau wie alle Kacheln; ohne Buttons mindestens 104 px, mit zweiter Zeile 120 px, füllt die Rasterzeile */
:host(.central){height:100%}
:host(.central) ha-card:not(.row){height:100%;min-height:104px;box-sizing:border-box}
:host(.central) ha-card.two:not(.row){min-height:120px}
:host(.central) ha-card.tight:not(.row){min-height:0;height:auto}   /* kompakt: Höhe nur nach Inhalt */
/* Direkt im Abschnitt: Kacheln einer Zeile sind immer gleich hoch, Buttons sitzen unten */
:host(.central.fill) ha-card:not(.row){height:100%;display:flex;flex-direction:column}
:host(.central.fill) ha-card:not(.row):not(.top) .buttons{margin-top:auto}
/* ohne Buttons unten: tiefster Buchstabe (g, p) so weit vom unteren Rand wie das Symbol vom oberen */
:host(.central) ha-card.tight:not(.row):is(.top,:has(.buttons:empty)) .content{padding-bottom:9px}
:host(.central) ha-card.tight:not(.row):not(.flip):is(.top,:has(.buttons:empty)) .content{padding-bottom:10.2px}
:host(.central) ha-card.two:not(.row) .name,:host(.central) ha-card.two:not(.row) .state{white-space:pre}
:host(.central) ha-card.two:not(.row):not(.flip) .state{line-height:18px;margin-top:-1.8px}
.buttons .source.narrow{flex:0 0 68px;gap:7px;padding:0}
:host(.central) .buttons .source.narrow ha-icon:first-child:not(:last-child){--mdc-icon-size:20px}
:host(.central) ha-card.top:not(.row) .buttons{position:absolute;top:9px;right:9px;margin:0;padding:0;gap:6px}
:host(.central) ha-card.top:not(.row) .buttons>*{flex:none;width:var(--k-btn)}
:host(.central) ha-card.top:not(.row) .buttons .source.narrow{width:calc(var(--k-btn) * 1.45);gap:3px}
.source.narrow ha-icon{--mdc-icon-size:16px;opacity:1}
.source .moods{position:relative;flex:none;width:22px;height:21px;fill:none;stroke:currentColor;stroke-width:1.5}
.source .moods{overflow:visible}
.tight .buttons .source.narrow:has(.moods){padding-left:3.8px}   /* Pfeil hat innen Leerraum: Kreise und Pfeil zusammen mittig */
.tight .buttons .source.narrow .moods{top:.4px}
.tight .buttons .source.narrow .moods+ha-icon{top:-.6px}
.row .source.mini{flex:none;width:var(--k-btn);height:var(--k-btn);padding:0}
.row .source.mini:not(.mood) ha-icon:last-of-type{display:none}
.row .source.mini.mood{width:calc(var(--k-btn) * 1.45)}   /* wie Quelle der breiten Audio-Karte */
/* Feld mit Symbol und Text */
button.both{gap:7px;padding:0 10px;--mdc-icon-size:18px}
button.both>span{padding:0}
button.both>:first-child{flex:none;opacity:.75}
/* mehrere Felder nebeneinander: enger, Breite nach Inhalt */
button.both:not(:only-child){flex:1 1 auto;gap:4px;padding:0 6px;font-size:13px;--mdc-icon-size:16px}
.buttons:has(.both:not(:only-child)){gap:8px}
.scale~button.both:not(:only-child){flex:0 1 auto;padding:0 9px}
/* Farbskala der Luftqualität */
.scale{flex:1 1 0;min-width:0;height:var(--k-btn);display:flex;align-items:center;padding:0 4px;box-sizing:border-box}
.scale div{position:relative;flex:1;height:8px;display:flex;gap:3px}
.scale i{flex:1;border-radius:4px;opacity:.35;transition:opacity .3s}
.scale i.on{opacity:1}
.scale b{position:absolute;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#fff;border:3px solid rgb(var(--k-rgb));box-sizing:border-box;
  box-shadow:0 1px 4px rgba(0,0,0,.45);transition:left .5s ease}
.info .note{margin-top:3px;font-size:12px;line-height:1.2;letter-spacing:0;opacity:.65}
.info .note[hidden]{display:none}
/* Fortschritt: als Balken im Feld oder als Linie am unteren Kartenrand */
.meter{flex:1 1 0;min-width:0;height:var(--k-btn);display:flex;align-items:center;padding:0 4px;box-sizing:border-box}
.meter div{position:relative;flex:1;height:8px;border-radius:4px;overflow:hidden;background:rgba(128,128,128,.28)}
.meter i{position:absolute;inset:0;border-radius:4px;background:linear-gradient(90deg,rgba(var(--k-rgb),.55),rgb(var(--k-rgb)));transition:transform .5s ease}
.left{position:absolute;left:0;right:0;bottom:0;height:5px;overflow:hidden;background:rgba(128,128,128,.3);pointer-events:none}
.left i{position:absolute;inset:0;background:rgb(var(--k-rgb));border-radius:0 3px 3px 0;transition:transform .5s ease}
.left[hidden]{display:none}
button.both::before{display:none}
button.both:active{opacity:.6}
button.both{justify-content:flex-start;padding:0 4px!important}
button.both>span{flex:none;max-width:100%}
button.both .fill{order:2;position:relative;flex:1;min-width:0;height:8px;margin-left:4px;border-radius:4px;overflow:hidden;background:rgba(128,128,128,.28);opacity:1}
button.both .fill u{position:absolute;inset:0;border-radius:4px;transition:transform .5s ease}
button.both .fill[hidden],button.both:not(:only-child) .fill{display:none}
/* Device cards: compact labels, readable values and separate touch targets. */
.myhs-summary .summary-details{position:relative;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,104px),1fr));gap:5px 9px;margin:0 12px 9px;min-width:0}
.myhs-summary .summary-details[hidden]{display:none}
.myhs-summary .summary-detail{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;min-width:0;min-height:42px;width:100%;height:auto;gap:2px;padding:5px 8px;border:0;border-radius:9px;background:var(--myhs-card-button,rgba(128,128,128,.09));color:var(--primary-text-color);font:inherit;text-align:left;overflow:hidden}
.myhs-summary .summary-detail::before{display:none}
.myhs-summary .summary-detail span{display:block;width:100%;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.myhs-summary .summary-detail span:first-child{font-size:11px;font-weight:400;opacity:.72}
.myhs-summary .summary-detail span:last-child{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
.myhs-summary .summary-detail:focus-visible{outline:2px solid var(--primary-color);outline-offset:-2px}
.myhs-summary .left{height:3px}
.myhs-summary:not(.row):has(.summary-details:not([hidden])){height:auto;min-height:0}
.myhs-summary .buttons{flex-wrap:wrap}
.myhs-summary .buttons>button{min-width:36px}
.myhs-summary.row .buttons{flex-wrap:nowrap}
ha-card.myhs-summary.row:has(.buttons>button:nth-child(4)){flex-wrap:wrap;height:auto!important;min-height:var(--myhs-row-height,64px)}
ha-card.myhs-summary.row:has(.buttons>button:nth-child(4)) .buttons{flex:1 0 100%;justify-content:space-between;flex-wrap:wrap;margin:0;padding:0 12px 10px}
ha-card.myhs-summary.row:has(.buttons>button:nth-child(4)) .buttons>button{flex:1;min-width:36px}
.myhs-air .scale{padding:0 6px}
.myhs-air .scale div{height:6px;gap:3px}
.myhs-air .scale i{border-radius:3px;opacity:.45}
.myhs-air .scale i.on{opacity:1}
.myhs-air .scale b{width:12px;height:12px;margin:-6px 0 0 -6px;border:2px solid var(--primary-text-color);background:rgb(var(--k-rgb));box-shadow:none}
.myhs-air.row .scale{flex:0 0 62px;width:62px;min-width:48px}
.myhs-history .chart{margin:0 12px 10px;border-radius:6px;height:74px;background:repeating-linear-gradient(to bottom,transparent 0,transparent calc(33.333% - 1px),color-mix(in srgb,var(--primary-text-color) 10%,transparent) 33.333%)}
.myhs-history .chart.big{height:126px}
.myhs-history .chart .line{stroke-width:2}
.myhs-history .chart .area{opacity:.55}
.myhs-history .axis{font-size:11px;opacity:.82;padding:2px 12px 7px;gap:5px;flex-wrap:wrap}
.myhs-history .axis span{min-width:0;overflow-wrap:anywhere}
.myhs-history .chart .dot{width:9px;height:9px;margin:-4.5px 0 0 -4.5px;box-shadow:0 0 0 2px var(--primary-text-color)}
.myhs-history .chart .none{background:var(--ha-card-background,var(--card-background-color));opacity:.85}
@media(prefers-reduced-motion:reduce){.myhs-air .scale b,.myhs-summary .left i{transition:none}}
/* Kalenderliste und Kamerabild */
.list{position:relative;margin:0 calc(16px + var(--k-b,0px)) calc(8px + var(--k-b,0px));pointer-events:none;overflow:hidden;font-size:13px;color:var(--primary-text-color)}
.list div{position:relative;display:flex;gap:12px;padding:7px 0;line-height:1.3}
.list div+div{border-top:1px solid rgba(128,128,128,.25)}
.list span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.list span:first-child{flex:0 0 112px;opacity:.7;font-variant-numeric:tabular-nums}
.list span:last-child{flex:1;min-width:0;font-weight:500}
.cam{position:relative;aspect-ratio:16/9;margin:0 calc(12px + var(--k-b,0px)) calc(12px + var(--k-b,0px));overflow:hidden;pointer-events:none;
  border-radius:calc(var(--ha-card-features-border-radius,var(--ha-border-radius-lg,12px)) - 2px);background:rgba(128,128,128,.2)}
.cam img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.cam .none{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12px;opacity:.6;color:var(--primary-text-color)}
.list[hidden],.cam [hidden]{display:none}
/* kleine Kamera: Bild füllt die Kachel, Text unten darauf */
ha-card.photo{min-height:147px}
.photo .cam{position:absolute;inset:0;margin:0;aspect-ratio:auto;border-radius:0}
.photo .content{position:absolute;left:0;right:0;bottom:0;z-index:1;margin:0;padding:28px 8px 10px;background:linear-gradient(transparent,rgba(0,0,0,.65))}
.photo .content .icon,.row .cam,.row .list{display:none}
.photo .content .info{margin:0}
.photo .content .info div{color:#fff}
.photo .corner{z-index:1;color:#fff;opacity:.9;text-shadow:0 1px 3px rgba(0,0,0,.8)}
.round .icon img{border-radius:50%}
/* Kurvenverlauf */
.chart{position:relative;height:calc(var(--k-btn) + 12px);margin:0 var(--k-b,0px) var(--k-b,0px);touch-action:pan-y;cursor:pointer;overflow:hidden}
.chart.big{height:110px}
.chart svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.chart .line{fill:none;stroke:rgb(var(--k-rgb));stroke-width:2.5;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
.chart .area{fill:url(#k-fill);stroke:none}
.chart stop{stop-color:rgb(var(--k-rgb))}
.chart .mark{position:absolute;top:0;bottom:0;width:1px;background:var(--primary-text-color);opacity:.5;pointer-events:none}
.chart .dot{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:rgb(var(--k-rgb));box-shadow:0 0 0 2px #fff;pointer-events:none}
.chart .none{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12px;opacity:.6;color:var(--primary-text-color)}
.axis{position:relative;display:flex;justify-content:space-between;gap:12px;padding:0 16px 6px;font-size:11px;line-height:1.3;opacity:.65;color:var(--primary-text-color);font-variant-numeric:tabular-nums;pointer-events:none}
.chart [hidden],.axis[hidden]{display:none}
.foot{position:relative;display:flex;align-items:center;gap:16px;padding:0 14px 14px;pointer-events:none}
.foot .buttons{flex:1 1 50%;gap:8px;padding:0;margin:0!important}
/* Lautstärke links, Wiedergabe und Quelle rechts */
.player.vb .foot button{flex:0 0 var(--k-btn)}
.player.vb .foot .source{flex:0 1 calc(var(--k-btn) * 1.45)}
.vol{flex:1 1 50%;min-width:0;display:flex;align-items:center;gap:10px;pointer-events:auto;color:var(--primary-text-color);--mdc-icon-size:20px}
.vol span{font-size:13px;min-width:26px;text-align:right;font-variant-numeric:tabular-nums}
.vol input{-webkit-appearance:none;appearance:none;flex:1;min-width:0;height:var(--k-btn);margin:0;background:none;cursor:pointer;touch-action:pan-y;outline:none}
.vol input::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(to right,rgb(var(--k-rgb)) var(--v,0%),rgba(128,128,128,.35) var(--v,0%))}
.vol input::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;margin-top:-6px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.4)}
.vol input::-moz-range-track{height:6px;border-radius:3px;background:rgba(128,128,128,.35)}
.vol input::-moz-range-progress{height:6px;border-radius:3px;background:rgb(var(--k-rgb))}
.keys .vol input:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 3px rgba(var(--k-rgb),.6)}
/* Horizontal: Symbol + Text links, quadratische Buttons rechts */
.row{display:flex;align-items:center;box-sizing:border-box;height:max(60px,calc(var(--k-btn) + 12px))!important}
.state ha-icon{--mdc-icon-size:1.2em;display:inline-flex;vertical-align:-.22em;margin-right:5px}
/* Status symbols have their own fixed slot, independent of the glyph's baseline.
   Keep the text line height and card geometry unchanged. */
.state.myhs-marked{display:flex;align-items:center;gap:2px;min-width:0}
.state.myhs-marked[hidden]{display:none!important}
.state.myhs-marked > .myhs-state-text{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:inherit}
.state.myhs-marked > ha-icon.myhs-state-mark{--mdc-icon-size:20px!important;display:inline-flex!important;align-items:center;justify-content:center;flex:0 0 20px;width:20px!important;height:20px!important;margin:0!important;line-height:0!important;vertical-align:middle!important}

.row .content{flex:1;min-width:0;flex-direction:row;align-items:center;padding:0 0 0 10px}
.row .icon{margin:0}
ha-card.popup.row.solo .name{font-weight:var(--ha-font-weight-normal,400)}   /* nur der Name, kein Zustand: in Pop-ups dünner als die Szenen darüber, auf den Seiten Semibold */
/* Textaufbau „Zustand unten groß“: Name oben klein und dünn, Zustand darunter groß und fett */
/* Zeilenhöhen so verteilt, dass der Text genau mittig sitzt */
ha-card.flip .name{font-size:var(--k-state);font-weight:var(--ha-font-weight-normal,400);line-height:calc(var(--k-state) + 7.6px);letter-spacing:0;opacity:var(--myhs-text-small,.75)}
ha-card.flip .state{font-size:var(--k-name);font-weight:var(--myhs-font-weight-strong,500);line-height:calc(var(--k-name) + 4.4px);letter-spacing:0;opacity:1}
/* Kleine Zeile auf den Seiten 2 px größer als in Pop-ups. Die Zeilenhöhe gleicht das aus, die Kacheln bleiben gleich hoch */
ha-card{--k-klein:var(--ha-tile-info-secondary-font-size,var(--ha-font-size-s,12px));--k-mehr:0px}
ha-card:not(.popup){--k-klein:calc(var(--ha-tile-info-secondary-font-size,var(--ha-font-size-s,12px)) + var(--k-mehr));--k-mehr:var(--myhs-text-small-plus,-.6px)}
ha-card:not(.popup):not(.flip) .state{line-height:calc((var(--k-state) - var(--k-aus)) * 1.2);padding:2px 0;margin:-2px 0}   /* Rand nach innen: g, j und y werden nicht abgeschnitten */
ha-card.flip:not(.popup) .name{line-height:calc(var(--k-state) - var(--k-aus) + 7.6px)}
ha-card:not(.popup) .corner{font-size:calc(12px + var(--k-mehr));line-height:14.4px;padding:2px 0;margin:-2px 0}
ha-card.tight:not(.popup) .corner{max-width:calc(100% - 68px)}
ha-card.tight:not(.popup):not(.row):not(.player) .corner{max-width:calc(100% - 68 * var(--k-s))}   /* bis knapp neben Symbol oder Soll-Temperatur, damit z. B. „Pascal Zimmer“ ganz passt */
ha-card:not(.popup).player .sub{font-size:calc(12px + var(--k-mehr));line-height:18px}
ha-card:not(.popup).player.tight .sub{line-height:16.2px}
.row .temp{font-size:21px;letter-spacing:-.8px;overflow:visible}
.row .info{flex:1;min-width:0;width:auto;margin:0;padding:0 10px}
.row .buttons{flex:none;gap:8px;padding:0 12px 0 0}
.row button{flex:none;width:var(--k-btn)}
/* Standardgrößen: Pop-ups wie bisher; auf den Seiten nach Vorlage-Screenshots gemessen, umgerechnet auf 115 % Zoom
   (Kachel 142,6 px hoch, ohne Buttons 93,9; horizontal 62,6; Buttons 38,3 px, 5,2 px Abstand; Schrift 12 / 15,5 px: Averta wirkt so gleich groß wie die Schrift der Vorlage) */
ha-card{--k-icon-d:28px;--k-name-d:16px;--k-btn-d:42px}
ha-card.row{--k-icon-d:24px;--k-btn-d:36px}
ha-card{border-radius:var(--k-rad,var(--ha-card-border-radius,13px))}   /* Eckenradius nur aus dem Theme (ha-card-border-radius), ohne Theme-Wert 13 px; im Editor je Kachel änderbar */
ha-card:not(.popup){--k-icon-d:calc(var(--myhs-entity-icon-size,26) * 1px);--k-name-d:calc(var(--myhs-entity-name-size,15.5) * 1px);--k-btn-d:calc(var(--myhs-entity-button-height,38.3) * 1px);--k-klein:calc(var(--myhs-entity-state-size,12) * 1px);--k-mehr:0px}   /* kleine Zeile fest wie die Vorlage, unabhängig vom Theme */
ha-card.flip:not(.popup) .name{line-height:17.03px}
ha-card.flip:not(.popup) .state{line-height:20.4px;margin-top:0}
ha-card:not(.popup):not(.flip) .name{line-height:20.4px}
ha-card:not(.popup):not(.flip) .state{line-height:16px;padding:0;margin:0}
/* Vertikale Kacheln auf den Seiten: alles wächst im selben Verhältnis mit der Kachelbreite:
   Schrift, Symbol, Buttons, Abstände und damit auch die Höhe. Bezug 162 px (Vorlage ist 172,2 px breit, so wirkt alles rund 6 % größer) */
ha-card.tight:not(.popup):not(.row):not(.player){container-type:inline-size;--k-s:min(calc(100cqw / 172), 1.15px);   /* höchstens 15 % größer: breite Kacheln (ganze Zeile) wachsen nicht übermäßig mit */
  --k-icon-d:calc(var(--myhs-entity-icon-size,26) * var(--k-s));--k-name-d:calc(var(--myhs-entity-name-size,15.5) * var(--k-s));--k-btn-d:calc(var(--myhs-entity-button-height,38.3) * var(--k-s));--k-klein:calc(var(--myhs-entity-state-size,12) * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .icon{width:calc(36 * var(--k-s));height:calc(36 * var(--k-s));margin-left:calc(-2.5 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .temp{font-size:calc(30 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .content{padding-top:calc(8 * var(--k-s));padding-bottom:calc(8.82 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player):has(.buttons:empty) .content{padding-bottom:calc(7.92 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .info{margin-top:calc(4.55 * var(--k-s));padding:0 calc(6 * var(--k-s)) 0 calc(1.5 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .content{padding-left:calc(8 * var(--k-s));padding-right:calc(8 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .temp{top:calc(1.8 * var(--k-s));left:calc(-1 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .buttons>button>:is(ha-icon,ha-state-icon){top:calc(-.6 * var(--k-s))}
ha-card.tight.flip:not(.popup):not(.row):not(.player) .name{line-height:calc(17.03 * var(--k-s))}
ha-card.tight.flip:not(.popup):not(.row):not(.player) .state{line-height:calc(20.4 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player):not(.flip) .name{line-height:calc(21.03 * var(--k-s))}   /* zusammen genauso hoch wie Name klein / Zustand groß */
ha-card.tight:not(.popup):not(.row):not(.player):not(.flip) .state{line-height:calc(16.4 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .buttons{padding:0 calc(9.6 * var(--k-s)) calc(9.6 * var(--k-s));gap:calc(5.2 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .buttons :is(button,.source){--mdc-icon-size:calc(20 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .source .moods{width:calc(22 * var(--k-s));height:calc(21 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) .corner{top:calc(12.7 * var(--k-s));right:calc(10.6 * var(--k-s));font-size:calc(12 * var(--k-s))!important;line-height:calc(14.4 * var(--k-s))!important;padding:0;margin:0}   /* auch gegen eine Größe aus dem Theme */
ha-card.row:not(.popup){height:var(--myhs-entity-row-height,62.6px)!important}
ha-card.row:not(.popup) .info{padding:2.61px 10px 0 13px}
ha-card.row.flip:not(.popup) .name{line-height:15.18px}
ha-card.row:not(.popup) .buttons{gap:5.2px;padding-right:10.4px}
ha-card:not(.popup) .source.mini.mood{flex:none;width:calc(var(--k-btn) * 1.543)}
/* Buttons auf den Seiten wie die Vorlage: dunkler als die Kachel (Schwarz 30 %), Szenen-Button direkt neben dem Schalter */
ha-card:not(.popup) .buttons :is(button,.source)::before,ha-card:not(.popup) .buttons button.toggle::before,ha-card:not(.popup) .buttons button.toggle.on::before{background:var(--myhs-dashboard-button-fill,rgba(0,0,0,.3));opacity:1}
ha-card.bright:not(.popup) .buttons :is(button,.source)::before,ha-card.bright:not(.popup) .buttons button.toggle::before,ha-card.bright:not(.popup) .buttons button.toggle.on::before{background:var(--myhs-dashboard-button-fill,rgba(0,0,0,.07));opacity:1}
ha-card:not(.popup) .buttons button:active::before{background:var(--myhs-dashboard-button-pressed,rgba(0,0,0,.45));opacity:1}
ha-card:not(.popup) .buttons button.toggle~.source.narrow{margin-left:0}
/* Schalter: schmale Pille mit Rand, ein = Farbe rechts, aus = weiß links */
/* Maße nach Vorlage: Füllung 8 × 26,1 px, Rand 1,74 px, 6,3 px vom Button-Rand */
ha-card:not(.popup) button.toggle .knob{left:6.3px;top:6.1px;width:8.0px;height:calc(100% - 12.2px);border-radius:3.95px;background:#fff;box-shadow:0 0 0 1.74px rgba(255,255,255,.4)}
ha-card:not(.popup) button.toggle.on .knob{background:rgb(var(--k-rgb));box-shadow:0 0 0 1.74px rgba(var(--k-rgb),.4);transform:translateX(calc(var(--k-btn) - 20.6px))}
ha-card.bright:not(.popup) button.toggle:not(.on) .knob{background:#9e9e9e}
/* Breite Audio-Kachel (ganze Zeile): wächst im selben Verhältnis wie eine halbe Kachel daneben, damit beide zusammenpassen */
/* Breite Audio-Kachel: etwas höher, mit eigenem Abstand zwischen Zeit und Bedienung. */
ha-card.player.tight:not(.popup){display:flex;flex-direction:column;overflow:hidden;height:auto}
ha-card.player.tight:not(.popup) .content{flex:none}
ha-card.player.tight:not(.popup) .seek{margin:0;padding-top:calc(6 * var(--k-s))}
ha-card.player.tight:not(.popup) .foot{margin-top:auto}   /* übriger Platz zwischen „Live“/Zeit und den Buttons */
ha-card.player.tight:not(.popup){container-type:inline-size;--k-s:min(calc((100cqw - var(--ha-section-grid-column-gap,8px)) / 344), 1.15px);
  --k-name-d:calc(var(--myhs-entity-name-size,15.5) * var(--k-s));--k-btn-d:calc(var(--myhs-entity-button-height,38.3) * var(--k-s));--k-klein:calc(var(--myhs-entity-state-size,12) * var(--k-s))}
ha-card.player.tight:not(.popup) .content{padding:calc(13 * var(--k-s)) calc(9.6 * var(--k-s)) calc(4 * var(--k-s)) calc(10.5 * var(--k-s));gap:calc(12 * var(--k-s))}   /* Cover genau dort, wo in den Kacheln das Symbol beginnt */
ha-card.player.tight:not(.popup) .icon{margin-left:0;width:calc(44 * var(--k-s));height:calc(44 * var(--k-s));border-radius:calc(12 * var(--k-s));--mdc-icon-size:calc(34 * var(--k-s))}
ha-card.player.tight:not(.popup) .name{line-height:calc(18 * var(--k-s))}
ha-card.player.tight:not(.popup) .sub{font-size:calc(12 * var(--k-s));line-height:calc(14 * var(--k-s))}
ha-card.player.tight:not(.popup) .bar{margin:0 calc(9.6 * var(--k-s)) calc(10 * var(--k-s));height:calc(3 * var(--k-s))}
ha-card.player.tight:not(.popup) .seek .bar{margin-bottom:0}
ha-card.player.tight:not(.popup) .time{padding:calc(3 * var(--k-s)) calc(9.6 * var(--k-s)) 0;font-size:calc(11 * var(--k-s))}
ha-card.player.tight:not(.popup) :is(.foot,.extra){padding:0 calc(9.6 * var(--k-s)) calc(9.6 * var(--k-s));gap:calc(16 * var(--k-s))}
ha-card.player.tight:not(.popup) .foot .buttons{gap:calc(5.2 * var(--k-s))}
ha-card.player.tight:not(.popup).vb .foot button{flex:0 0 calc(44.13 * var(--k-s))}   /* genau so breit wie die Buttons einer halben Kachel mit drei Buttons: (162 − 2 × 9,6 − 2 × 5,2) / 3 */
ha-card.player.tight:not(.popup) .icon img{width:100%;height:100%;margin:0}
ha-card.player.tight:not(.popup) :is(.foot,.extra) :is(button,.source),ha-card.player.tight:not(.popup) .vol{--mdc-icon-size:calc(20 * var(--k-s))}
ha-card.tight:not(.popup):not(.row):not(.player) button.toggle .knob{left:calc(6.3 * var(--k-s));top:calc(6.1 * var(--k-s));width:calc(8 * var(--k-s));height:calc(100% - 12.2 * var(--k-s));border-radius:calc(3.95 * var(--k-s));box-shadow:0 0 0 calc(1.74 * var(--k-s)) rgba(255,255,255,.4)}
ha-card.tight:not(.popup):not(.row):not(.player) button.toggle.on .knob{box-shadow:0 0 0 calc(1.74 * var(--k-s)) rgba(var(--k-rgb),.4);transform:translateX(calc(var(--k-btn) - 20.6 * var(--k-s)))}
/* Reference layout, CSS px at 100% browser zoom. Only active in reference themes. */
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup){
  --k-icon-d:var(--myhs-card-icon-size,32px)!important;--k-name-d:var(--myhs-card-title-size,18px)!important;--k-btn-d:var(--myhs-card-control-size,44px)!important;--k-klein:var(--myhs-card-secondary-size,14px)!important;
  --k-mehr:0px;--k-b:0px;--k-tx:0px;--k-s:1px;
  font-family:"MYHS Loxone Reference","LOXONE Sans",var(--primary-font-family,sans-serif);font-weight:400;
  box-sizing:border-box;border:0!important;border-radius:var(--k-rad,14px);
  background:var(--myhs-card-glass,var(--ha-card-background,var(--card-background-color,#fff)))!important;box-shadow:var(--myhs-lx-shadow,none);
  -webkit-backdrop-filter:var(--ha-card-backdrop-filter,none);backdrop-filter:var(--ha-card-backdrop-filter,none);
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.row):not(.player):not(.photo){
  display:flex;flex-direction:column;container-type:normal;min-height:0;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.row):not(.player):not(.photo) .content{
  margin:0;padding:13px 11px 0;flex:none;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.row):not(.player):not(.photo):has(.buttons:empty) .content,
:host(.central) ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.row).top .content{padding-bottom:11px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.row):not(.player) .icon{
  width:var(--k-icon);height:var(--k-icon);margin:0;--mdc-icon-size:var(--k-icon);
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.row):not(.player) .icon img{width:calc(var(--k-icon) + var(--myhs-card-cover-extra,2px));height:calc(var(--k-icon) + var(--myhs-card-cover-extra,2px));max-width:none;flex:none;display:block;margin:0}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.row):not(.player):not(.round) .icon img{border-radius:var(--myhs-card-cover-radius,7px)}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.row):not(.player) .info{margin:10px 0 0;padding:0}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .info :is(.name,.state){letter-spacing:0;padding:0;margin:0;color:var(--myhs-lx-on-surface,var(--primary-text-color))}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.flip) .name,
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.flip:not(.popup) .state{font-size:var(--k-name);line-height:24px;font-weight:600;opacity:1}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.flip) .state,
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.flip:not(.popup) .name{font-size:var(--k-state);line-height:18px;font-weight:400;opacity:.8}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .state ha-icon{--mdc-icon-size:16px;margin-right:6px;vertical-align:-2px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.row):not(.player) .buttons{margin:0;padding:12px 11px 11px;gap:6px;margin-top:auto}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .buttons:empty{display:none}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) :is(.buttons,.foot,.extra) :is(button,.source){
  border-radius:8px;--mdc-icon-size:21px;height:var(--k-btn);font-weight:400;color:var(--myhs-lx-on-surface,var(--primary-text-color))
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .buttons>button>:is(ha-icon,ha-state-icon){top:0}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) :is(.buttons,.foot,.extra) :is(button,.source)::before{
  background:var(--myhs-card-button)!important;opacity:1!important;box-shadow:none!important
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) :is(.buttons,.foot,.extra) button:active::before{background:var(--myhs-dashboard-button-pressed,var(--myhs-card-button))!important}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) :is(.buttons,.foot,.extra) button.toggle{
  flex:0 0 var(--k-btn);width:var(--k-btn);border-radius:10px!important;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) :is(.buttons,.foot,.extra) button.toggle::before{background:var(--myhs-lx-toggle-track-off)!important}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) :is(.buttons,.foot,.extra) button.toggle.on::before{background:var(--myhs-lx-toggle-track-off,var(--myhs-card-button))!important}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) :is(.buttons,.foot,.extra) button.toggle .knob{
  left:7px;top:7px;width:9px;height:calc(100% - 14px);border-radius:8px!important;
  background:var(--myhs-lx-toggle-knob-off);box-shadow:0 0 0 2px var(--myhs-lx-toggle-frame-off);
  opacity:var(--myhs-lx-toggle-off-opacity,1);transform:none;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) :is(.buttons,.foot,.extra) button.toggle.on .knob{
  background:var(--myhs-toggle-active-color,var(--k-color))!important;box-shadow:0 0 0 2px var(--myhs-toggle-active-ring,color-mix(in srgb,var(--myhs-toggle-active-color,var(--k-color)) 50%,transparent))!important;
  opacity:1;transform:translateX(calc(var(--k-btn) - 23px));
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .buttons .source.mood,
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .buttons .source.narrow{flex:0 0 var(--myhs-card-mood-width,68px);width:var(--myhs-card-mood-width,68px);margin-left:0!important;gap:6px;padding:0}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .source .moods{width:25px;height:24px}
@media (min-width:768px){ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup){--myhs-card-mood-width:var(--myhs-card-mood-width-desktop,72px)}}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .source.moods+ha-icon,
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .source ha-icon:last-of-type{--mdc-icon-size:16px;opacity:1}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .temp{font-weight:400;font-size:30px;letter-spacing:-.7px;top:0;left:0;padding:0;position:relative}
/* Italian Loxone reference: all standard horizontal dashboard cards use 72pt rows. */
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.row:not(.popup){height:var(--myhs-card-row-height,72px)!important;min-height:var(--myhs-card-row-height,72px)}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.row:not(.popup) .content{padding:12px 0 12px 12px;gap:0;min-width:0}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.row:not(.popup) .icon{width:40px;height:48px;margin:0;--mdc-icon-size:32px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.row:not(.popup) .temp{font-size:var(--myhs-card-temperature-size,30px)}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.row:not(.popup) .info{margin:0;padding:0 16px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.row:not(.popup) .buttons{margin:0;padding:0 12px 0 0;gap:6px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.row:not(.popup) .buttons button{width:var(--k-btn);flex:none}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .corner{top:13px;right:11px;font-size:14px!important;line-height:18px!important;margin:0;padding:0}
:host(.central.fill) ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.row){height:100%;min-height:0}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) :is(ha-icon,ha-state-icon)[data-lx-icon]{
  background-color:currentColor;-webkit-mask:var(--lx-icon-src) center/contain no-repeat;mask:var(--lx-icon-src) center/contain no-repeat;
  width:var(--mdc-icon-size,32px);height:var(--mdc-icon-size,32px);flex-shrink:0;
}
/* Do not paint the entire mask with the visual representation of a previous HA icon. */
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup).player .info{margin:0;padding:0}

ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .temp{color:var(--k-color)}

:host(.central) ha-card.lx-reference.lx-reference.lx-reference.lx-reference.top:not(.row):not(.popup) .buttons{position:absolute;top:11px;right:11px;bottom:auto;padding:0;margin:0;gap:6px}


/* r2: uniform dimensions and actual font weights, including mixed grid rows. */
:host(.lx-fill-host){display:flex;flex-direction:column;align-self:stretch;height:100%;min-height:0}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.row):not(.popup):not(.player):not(.photo):not(:has(>.chart,>.list,>.cam)){
  height:auto;flex:1 0 auto;min-height:calc(22px + var(--k-icon) + 10px + var(--lx-text-height,44px) + var(--lx-action-height,calc(12px + var(--k-btn))));
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.solo:not(.row):not(.popup){--lx-text-height:26px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.row):not(.popup):is(:has(>.buttons:empty),.lx-controls-hidden,.top){--lx-action-height:0px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.row):not(.popup).lx-controls-hidden .content{padding-bottom:11px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.row):not(.popup) .buttons{flex:none}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.row):not(.popup) .content{box-sizing:border-box}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .info :is(.name,.state),
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar) .info :is(.name,.state){
  font-family:"MYHS Loxone Reference","LOXONE Sans",var(--primary-font-family,sans-serif)!important;font-synthesis:none;letter-spacing:0!important;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.flip) .name,
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.flip:not(.popup) .state,
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar):not(.flip) .name,
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar).flip .state{
  font-weight:600!important;line-height:24px!important;font-size:var(--k-name)!important;opacity:1;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup):not(.flip) .state,
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.flip:not(.popup) .name,
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar):not(.flip) .state,
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar).flip .name{
  font-weight:400!important;line-height:18px!important;font-size:var(--k-state)!important;opacity:.8;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference .info .state[hidden],
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup .info .state[hidden]{display:none!important}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .corner{font-family:"MYHS Loxone Reference","LOXONE Sans",var(--primary-font-family,sans-serif)!important;font-weight:400!important;font-synthesis:none}
/* Tall temperatures and state marks must not enlarge the text line. */
ha-card.lx-reference.lx-reference.lx-reference.lx-reference .state ha-icon{display:inline-block;vertical-align:-2px;line-height:1;width:16px;height:16px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup).photo .content .info :is(.name,.state){color:#fff!important}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.photo:not(.popup){min-height:var(--myhs-lx-compact-photo-height,108px);height:100%}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup){min-height:170px;height:auto;flex:1 0 auto}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) .content{padding:13px 11px 8px;gap:12px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) .icon{width:44px;height:44px;margin:0}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) .sub{font-family:"MYHS Loxone Reference","LOXONE Sans",var(--primary-font-family,sans-serif);font-size:14px;line-height:18px;font-weight:400}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) :is(.foot,.extra){padding:0 11px 11px;gap:6px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) .foot .buttons{gap:6px;padding:0;margin:0!important}
/* Wide audio footer: full available width, left volume pair, right playback and source. */
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) .foot {
  display:flex;align-items:center;width:100%;box-sizing:border-box;min-width:0;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) .foot .buttons {
  flex:1 1 0;min-width:0;width:100%;justify-content:flex-start;align-items:center;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player.vb:not(.popup) .foot .buttons>button {
  flex:0 0 min(var(--k-btn),13.5%);width:var(--k-btn);min-width:30px;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player.vb:not(.popup) .foot .buttons>.source {
  flex:0 0 clamp(56px,17%,70px);min-width:56px;width:auto;justify-content:center;gap:5px;padding:0 6px;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) .foot .buttons>.source ha-icon {
  flex:none;--mdc-icon-size:20px;opacity:1;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) .foot .buttons>.source ha-icon:last-of-type {--mdc-icon-size:16px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) .foot:has(.vol:not([hidden])) .buttons { flex:1 1 50%;width:auto; }
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.player:not(.popup) .foot:has(.vol:not([hidden])) .vol { flex:1 1 50%; }
/* The wide dashboard player keeps the complete header/timeline geometry in every playback state. */
ha-card.player:not(.popup) :is(.content,.seek,.foot,.extra){flex:none}
ha-card.player:not(.popup) .seek .time{padding-bottom:8px;min-height:1.2em;box-sizing:content-box}
ha-card.player:not(.popup):not(.tight) .seek .bar{height:3px}
ha-card.player:not(.popup) .seek.inactive .bar i{transform:scaleX(0)!important;animation:none!important}
ha-card.player:not(.popup) .extra button:disabled{cursor:default}
/* Wide player metadata uses independent rows so regular HA state updates do not restart a long title. */
ha-card.player:not(.popup).media-meta .info :is(.name,.state){display:none!important}
ha-card.player .info :is(.media-artist,.media-track)[hidden]{display:none!important}
ha-card.player:not(.popup) .media-artist{font-size:var(--k-state);font-weight:400;line-height:18px;opacity:.8}
ha-card.player:not(.popup) .media-track{font-size:var(--k-name);font-weight:600;line-height:24px;min-width:0;max-width:100%;overflow:hidden;white-space:nowrap}
ha-card.player:not(.popup).lx-reference .info :is(.media-artist,.media-track){font-family:"MYHS Loxone Reference","LOXONE Sans",var(--primary-font-family,sans-serif);font-synthesis:none;color:var(--myhs-lx-on-surface,var(--primary-text-color))}
/* Blank artist/title lines still occupy exactly the same height as during playback. */
ha-card.player:not(.popup).media-meta .info :is(.media-artist,.media-track)[hidden]{display:block!important;visibility:hidden}
ha-card.player:not(.popup).media-meta .media-artist{height:18px}
.player .media-topline{display:none}
ha-card.player:not(.popup).media-meta .media-topline{display:flex;align-items:center;gap:8px;min-width:0;height:18px}
.player .media-topline .media-artist{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.player .media-room{flex:0 1 auto;min-width:0;max-width:48%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right;font-size:var(--k-state);font-weight:400;line-height:18px;opacity:.8}
.player .media-room[hidden]{display:none!important}
ha-card.player:not(.popup).lx-reference .media-room{font-family:"MYHS Loxone Reference","LOXONE Sans",var(--primary-font-family,sans-serif);font-synthesis:none;color:var(--myhs-lx-on-surface,var(--primary-text-color))}
.player .sub{display:flex;min-width:0}
.player .sub-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.player .sub-volume{flex:none;white-space:pre}
ha-card.player:not(.popup).media-meta .media-track{height:24px}
ha-card.player:not(.popup).media-meta .sub{min-height:1lh}
/* Shared motion without changing the existing row heights or typography. */
.audio-pan-line{min-width:0;max-width:100%;overflow:hidden;white-space:nowrap}
:is(.audio-pan-line,.media-track,.media-artist) > :is(.audio-pan-text,.media-track-text){display:inline-block;width:max-content;white-space:nowrap;vertical-align:top;flex:none}
:is(.audio-pan-line,.media-track,.media-artist).scroll-title > :is(.audio-pan-text,.media-track-text){animation:myhs-title-pan var(--title-duration,8s) linear infinite}
@keyframes myhs-title-pan{0%,14%,100%{transform:translateX(0)}50%,64%{transform:translateX(var(--title-offset,0px))}}
@media(prefers-reduced-motion:reduce){
  :is(.audio-pan-line,.media-track,.media-artist) > :is(.audio-pan-text,.media-track-text){animation:none!important;transform:none!important;max-width:100%;overflow:hidden;text-overflow:ellipsis}
}
/* Room/category overview list: configurable row geometry and regular title. */
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.lx-overview-row.row:not(.popup){
  height:var(--myhs-overview-row-height,64px)!important;min-height:var(--myhs-overview-row-height,64px);
  border-radius:var(--myhs-card-radius,14px)!important;--k-icon-d:32px!important;--k-name-d:18px!important;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.lx-overview-row.row:not(.popup) .content{padding:10px 0 10px 20px;gap:0}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.lx-overview-row.row:not(.popup) .icon{width:32px;height:40px;--mdc-icon-size:32px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.lx-overview-row.row:not(.popup) .info{padding:0 20px}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.lx-overview-row.row:not(.popup) .name{
  font-family:"MYHS Loxone Reference","LOXONE Sans",var(--primary-font-family,sans-serif),sans-serif!important;
  font-weight:400!important;font-size:18px!important;color:var(--myhs-lx-on-surface,var(--primary-text-color))!important;line-height:22px!important;
}
/* Reference detail cards: low list rows, normal single-line labels, and compact controls.
   Keep the custom temperature/shading toolbar and user-supplied photo/EPG layouts separate. */
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup{
  font-family:"MYHS Loxone Reference","LOXONE Sans",var(--primary-font-family,sans-serif);font-synthesis:none;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar){
  --k-icon-d:24px!important;--k-name-d:var(--myhs-popup-title-size,17px)!important;--k-klein:var(--myhs-card-secondary-size,14px)!important;--k-mehr:0px;--k-btn-d:var(--myhs-popup-action-size,var(--myhs-card-control-size,44px))!important;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar):not(.lx-custom-surface):not(.photo){
  background:var(--myhs-lx-popup-card-surface,var(--myhs-menu-card,var(--ha-card-background)))!important;
  border:0!important;box-shadow:none!important;border-radius:var(--myhs-popup-row-radius,14px)!important;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.row:not(.lx-custom-toolbar):not(.lx-custom-surface){
  height:max(var(--myhs-popup-row-height,64px),calc(var(--k-btn) + 16px))!important;min-height:var(--myhs-popup-row-height,64px);
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.row:not(.lx-custom-toolbar) .content{padding:8px 0 8px 16px;gap:0;min-width:0}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.row:not(.lx-custom-toolbar) .icon{width:26px;height:40px;margin:0;--mdc-icon-size:var(--k-icon)}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.row:not(.lx-custom-toolbar) .info{margin:0;padding:0 12px 0 var(--myhs-popup-row-text-inset,12px);min-width:0}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.row.solo:not(.lx-custom-toolbar) .name{
  font-weight:400!important;line-height:22px!important;font-size:var(--k-name)!important;opacity:1;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.row:not(.lx-custom-toolbar) .buttons{margin:0;padding:0 16px 0 0;gap:6px}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar) :is(.buttons,.foot,.extra) :is(button,.source){
  height:var(--k-btn);border-radius:11px;--mdc-icon-size:22px;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar) :is(.buttons,.foot,.extra) :is(button,.source)::before{
  background:var(--myhs-popup-button-fill,rgba(0,0,0,.26))!important;opacity:1!important;transition:none;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar) button.toggle{
  width:var(--k-btn);flex:none;border-radius:10px!important;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar) button.toggle::before{
  background:var(--myhs-lx-toggle-track-off,var(--myhs-popup-button-fill))!important;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar) button.toggle .knob{
  left:7px;top:7px;width:9px;height:calc(var(--k-btn) - 14px);border-radius:8px!important;
  background:var(--myhs-lx-toggle-knob-off,#fff)!important;box-shadow:0 0 0 2px var(--myhs-lx-toggle-frame-off,rgba(255,255,255,.3));
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar) button.toggle.on .knob{transform:translateX(calc(var(--k-btn) - 23px))}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar) :is(ha-icon,ha-state-icon)[data-lx-icon]{
  background-color:currentColor;-webkit-mask:var(--lx-icon-src) center/contain no-repeat;mask:var(--lx-icon-src) center/contain no-repeat;
  width:var(--mdc-icon-size,24px);height:var(--mdc-icon-size,24px);flex-shrink:0;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-detail-link.row:not(.lx-custom-toolbar):not(:has(.buttons>*))::after{
  content:"";width:8px;height:8px;border-right:1.5px solid currentColor;border-top:1.5px solid currentColor;
  transform:rotate(45deg);margin:0 22px 0 0;opacity:.7;flex:none;pointer-events:none;
}
/* Native reference layout replaces per-dashboard UIX. */
ha-card.lx-match-photo:not(.row),ha-card.lx-reference.lx-reference.lx-reference.lx-reference.lx-match-photo:not(.row):not(.popup){height:var(--myhs-lx-compact-photo-height,108px)!important;min-height:var(--myhs-lx-compact-photo-height,108px)!important}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.lx-program-card.row .name{font-weight:400!important}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-native-program.row {
  height:190px!important;min-height:190px!important;align-items:flex-end!important;
  --primary-text-color:#fff;--myhs-lx-on-surface:#fff;--text-color:#fff;
  background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.82) 100%),var(--myhs-program-picture,linear-gradient(160deg,rgba(33,150,243,.22),transparent 55%)) center/cover no-repeat,#14171c!important;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-native-program.row .icon{display:none!important}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-native-program.row .content{padding:0 0 12px 8px!important;align-self:flex-end}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-native-program.row .state{color:#fff!important;white-space:normal!important;display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:16px!important;line-height:20px!important}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-native-program.row .name{color:#fff!important}
/* EPG/program art: stable controls at the same 44px geometry as all detail actions.
   No image-dependent blur on the control itself; preserve contrast in light and dark themes. */
ha-card.lx-reference-popup.lx-media-artwork.row .buttons {display:flex!important;align-self:flex-end!important;padding:0 16px 16px 0!important;gap:6px!important;flex:0 0 auto!important;}
ha-card.lx-reference-popup.lx-media-artwork.row .buttons>button {width:44px!important;height:44px!important;min-width:44px!important;max-width:44px!important;border-radius:12px!important;color:#fff!important;background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;}
ha-card.lx-reference-popup.lx-media-artwork.row .buttons>button::before {background:rgba(0,0,0,.62)!important;opacity:1!important;border-radius:12px!important;}
ha-card.lx-reference-popup.lx-media-artwork.row .buttons>button:active::before {background:rgba(0,0,0,.78)!important;}
ha-card.lx-reference-popup.lx-media-artwork.row .buttons>button>:is(ha-icon,ha-state-icon) {margin:0!important;top:0!important;--mdc-icon-size:24px;}
ha-card.lx-reference-popup.lx-media-artwork.row .content {min-width:0!important;flex:1 1 0!important;}
/* A duplicated navigation action is a plain disclosure arrow in a detail row. */
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.row .buttons button.plain-link{
  background:transparent!important;box-shadow:none!important;border:0!important;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.row .buttons button.plain-link::before{
  background:transparent!important;opacity:0!important;
}
/* Central lists share the MYHS detail surface, with consistent touch targets and text hierarchy. */
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.myhs-central-row.row:not(.lx-custom-toolbar):not(.lx-custom-surface) {
  height:max(var(--myhs-central-row-height,70px),calc(var(--k-btn) + 18px))!important;
  min-height:max(var(--myhs-central-row-height,70px),calc(var(--k-btn) + 18px));
  --k-icon-d:var(--myhs-central-icon-size,32px)!important;
  --k-name-d:var(--myhs-central-title-size,17px)!important;
  --k-klein:var(--myhs-central-secondary-size,14px)!important;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.myhs-central-row.row:not(.lx-custom-toolbar):not(.lx-custom-surface) .content {padding:9px 0 9px 14px;min-width:0}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.myhs-central-row.row:not(.lx-custom-toolbar):not(.lx-custom-surface) .icon {width:var(--k-icon);height:40px;--mdc-icon-size:var(--k-icon)}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.myhs-central-row.row:not(.lx-custom-toolbar):not(.lx-custom-surface) .info {padding:0 12px;min-width:0}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.myhs-central-row.row:not(.lx-custom-toolbar):not(.lx-custom-surface) .buttons {padding-right:12px;gap:6px;flex-shrink:0}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.myhs-central-row.row:not(.lx-custom-toolbar):not(.lx-custom-surface) .buttons button {height:var(--k-btn);border-radius:11px}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.myhs-central-row.row:not(.lx-custom-toolbar):not(.lx-custom-surface) .buttons button:not(.both):not(.toggle) {min-width:var(--k-btn);flex:none}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.myhs-central-row.row:not(.lx-custom-toolbar):not(.lx-custom-surface).lx-central-detail .name {font-weight:500!important;font-size:var(--myhs-central-title-size,17px)!important;line-height:22px!important;opacity:1}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.myhs-central-row.row:not(.lx-custom-toolbar):not(.lx-custom-surface).lx-central-detail .state {font-weight:400!important;font-size:var(--myhs-central-secondary-size,14px)!important;line-height:19px!important}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-custom-toolbar .buttons button {
  display:flex;align-items:center;justify-content:center;margin:0;--mdc-icon-size:22px;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-custom-toolbar .buttons button>:is(ha-icon,ha-state-icon) {
  margin:0!important;position:static!important;inset:auto!important;transform:none!important;align-self:center;justify-self:center;
}
ha-card.lx-reference-popup .vol input::-webkit-slider-runnable-track{
  height:4px;border-radius:4px;background:linear-gradient(to right,var(--myhs-popup-slider-fill,var(--primary-text-color)) var(--v,0%),var(--myhs-popup-slider-track,rgba(128,128,128,.25)) var(--v,0%));
}
ha-card.lx-reference-popup .vol input::-webkit-slider-thumb{width:17px;height:17px;margin-top:-6.5px;background:var(--myhs-popup-slider-fill,var(--primary-text-color))}
ha-card.lx-reference-popup .vol input::-moz-range-track{height:4px;border-radius:4px;background:var(--myhs-popup-slider-track,rgba(128,128,128,.25))}
ha-card.lx-reference-popup .vol input::-moz-range-progress{height:4px;background:var(--myhs-popup-slider-fill,var(--primary-text-color))}
ha-card.lx-reference-popup .vol input::-moz-range-thumb{width:17px;height:17px;border:none;border-radius:50%;background:var(--myhs-popup-slider-fill,var(--primary-text-color))}

/* The on-state uses the active icon color, not the navigation accent. */
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup button.toggle.on::before {
  background:var(--myhs-lx-toggle-track-off,var(--myhs-popup-button-fill))!important;
}
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup button.toggle.on .knob {
  background:var(--myhs-toggle-active-color,var(--k-color))!important;
  box-shadow:0 0 0 2px var(--myhs-toggle-active-ring,color-mix(in srgb,var(--myhs-toggle-active-color,var(--k-color)) 50%,transparent))!important;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.bright:not(.popup) :is(.buttons,.foot,.extra) button.toggle.on::before,
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.bright button.toggle.on::before {
  background:var(--myhs-toggle-active-color,var(--k-color))!important;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference.bright:not(.popup) :is(.buttons,.foot,.extra) button.toggle.on .knob,
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup.bright button.toggle.on .knob {
  background:var(--myhs-toggle-knob-ink,#fff)!important;box-shadow:0 0 0 2px var(--myhs-toggle-active-ring,rgba(255,255,255,.45))!important;
}
/* Old themes also use the icon color; other legacy controls are unchanged. */
ha-card:not(.lx-reference):not(.lx-reference-popup) button.toggle.on .knob {
  background:var(--myhs-toggle-active-color,var(--k-color))!important;
}

/* Standard MYHS controls: predictable hit area, symmetric icon centering. */
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .buttons > button:not(.toggle):not(.both),
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar) .buttons > button:not(.toggle):not(.both) {
  display:grid;place-items:center;place-content:center;padding:0;
}
ha-card.lx-reference.lx-reference.lx-reference.lx-reference:not(.popup) .buttons > button:not(.toggle):not(.both) > :is(ha-icon,ha-state-icon),
ha-card.lx-reference-popup.lx-reference-popup.lx-reference-popup.lx-reference-popup:not(.lx-custom-toolbar) .buttons > button:not(.toggle):not(.both) > :is(ha-icon,ha-state-icon) {
  position:static;inset:auto;margin:0;transform:none;align-self:center;justify-self:center;
}


`;

/* ======================================================================= */
/*  Grundkarte                                                             */
/* ======================================================================= */
/* Liegt die Karte in einem Pop-up (MYHS oder Bubble)? */
const inPopup = (el) => {
  for (let n = el; n; n = n.parentNode || n.host) if (n.localName === "myhs-popup-flaeche" || n.classList?.contains("bubble-pop-up")) return true;
  return false;
};

// Inspect the nearest overlay rather than the dashboard or an unrelated outer popup.
const inCentralPopup = (el) => {
  for (let n = el; n; n = n.parentNode || n.host) {
    if (n.localName === "myhs-popup-flaeche") return n.getAttribute?.("data-myhs-popup-layout") === "central";
  }
  return false;
};
// Use existing Home Assistant user-installed local icons for matching controls.
// A standard MDI icon remains available when the local provider is not installed.
// Local aliases are restricted to actual names in the supplied icon pack.
const MYHS_LOCAL_ALIASES=Object.freeze({"mdi:plus":"local:add-1","mdi:plus-circle-outline":"local:add-1","mdi:minus":"local:substract-1","mdi:power":"local:onnoff","mdi:power-off":"local:off","mdi:power-on":"local:on","mdi:play":"local:control-play","mdi:play-circle-outline":"local:play-button-2","mdi:pause":"local:control-pause","mdi:stop":"local:control-stop","mdi:stop-circle-outline":"local:control-stop","mdi:skip-previous":"local:control-previous","mdi:skip-next":"local:control-next","mdi:volume-minus":"local:volume-down","mdi:volume-plus":"local:volume-up","mdi:volume-high":"local:volume-max","mdi:volume-low":"local:volume-min","mdi:chevron-right":"local:arrow-right-2","mdi:arrow-right":"local:arrow-right-2","mdi:chevron-left":"local:arrow-left-2","mdi:arrow-left":"local:arrow-left-2","mdi:arrow-down":"local:arrow-down-2","mdi:chevron-down":"local:arrow-down-2","mdi:arrow-up":"local:arrow-up-2","mdi:chevron-up":"local:arrow-up-2","mdi:lightbulb-outline":"local:lightbulb-3","mdi:lightbulb-on-outline":"local:lightbulb-3","mdi:brightness-6":"local:brightness","mdi:brightness-5":"local:brightness-decrease","mdi:weather-sunny":"local:sun","mdi:white-balance-sunny":"local:sun","mdi:fan":"local:fan-1","mdi:snowflake":"local:snowflake","mdi:weather-snowy":"local:snowflake","mdi:thermometer":"local:thermometer","mdi:thermostat":"local:temperature-increase-decrease","mdi:thermometer-plus":"local:temperature-increase","mdi:air-conditioner":"local:air-conditioner","mdi:fire":"local:flame-2","mdi:water-percent":"local:humidity","mdi:water":"local:water-drop","mdi:water-outline":"local:water-drop","mdi:music":"local:music-note","mdi:music-note":"local:music-note","mdi:television":"local:tv-screen-1","mdi:speaker":"local:speakers","mdi:speaker-multiple":"local:speakers","mdi:playlist-play":"local:playlist-3","mdi:playlist-music":"local:playlist-4","mdi:equalizer":"local:audio-equalizer","mdi:remote-tv":"local:remote-television","mdi:video":"local:video-camera","mdi:video-outline":"local:video-camera","mdi:cctv":"local:video-camera","mdi:lock":"local:lock-close-1","mdi:lock-outline":"local:lock-close-1","mdi:lock-open":"local:lock-open-1","mdi:lock-open-variant":"local:lock-open-1","mdi:shield":"local:shield","mdi:shield-outline":"local:shield","mdi:shield-check":"local:shield-ok","mdi:shield-check-outline":"local:shield-ok","mdi:shield-off":"local:shield-cancel","mdi:shield-lock":"local:door-lock","mdi:check-circle":"local:check-circle-2","mdi:check-circle-outline":"local:check-circle-2","mdi:alert-outline":"local:report-problem-triangle","mdi:home":"local:home-3","mdi:home-outline":"local:home-3","mdi:window-shutter":"local:blinds-half-closed","mdi:window-shutter-settings":"local:blinds-half-closed","mdi:window-shutter-open":"local:blinds-opened","mdi:weather-night":"local:night-mode","mdi:weather-sunset-up":"local:sunrise","mdi:weather-sunset":"local:sunrise-sunset","mdi:clock":"local:clock-3","mdi:clock-outline":"local:clock-3","mdi:timer":"local:timer","mdi:timer-outline":"local:timer","mdi:alarm":"local:alarm-clock","mdi:refresh":"local:refresh","mdi:autorenew":"local:automatic","mdi:gesture-tap-button":"local:trigger","mdi:sofa":"local:sofa-1","mdi:sofa-outline":"local:sofa-1","mdi:silverware-fork-knife":"local:knife-fork","mdi:chef-hat":"local:chef-hat","mdi:bed":"local:bed-single","mdi:bed-outline":"local:bed-single","mdi:account":"local:person-2","mdi:account-outline":"local:person-2","mdi:motion-sensor":"local:presence","mdi:lightning-bolt":"local:flash-1","mdi:flash":"local:flash-1","mdi:battery":"local:battery-charge","mdi:battery-70":"local:battery-charge","mdi:battery-low":"local:battery-low","mdi:car-electric":"local:electric-car","mdi:car":"local:car","mdi:washing-machine":"local:washing-machine","mdi:robot-vacuum":"local:vacuum-cleaner","mdi:server":"local:server","mdi:trash-can-outline":"local:bin-1","mdi:router-wireless":"local:wifi-modem-2","mdi:sprout-outline":"local:plant","mdi:leaf":"local:plant","mdi:flower-outline":"local:flower","mdi:water-pump":"local:circulation-pump","mdi:power-socket-de":"local:plug-1","mdi:cog":"local:cog","mdi:cog-outline":"local:cog","mdi:star":"local:star","mdi:star-outline":"local:star","mdi:chart-line":"local:graph-line-3","mdi:magnify":"local:search","mdi:search-web":"local:search","mdi:close":"local:delete-1","mdi:weather-cloudy":"local:day-cloud","mdi:weather-partly-cloudy":"local:day-cloud","mdi:weather-rainy":"local:umbrella-open","mdi:weather-pouring":"local:umbrella-open","mdi:weather-lightning":"local:thunderstorm","mdi:weather-lightning-rainy":"local:thunderstorm","mdi:truck-delivery":"local:truck-2","mdi:package-variant-closed":"local:truck-2","mdi:traffic-light":"local:car","mdi:mailbox-outline":"local:mailbox-1","mdi:menu":"local:navigation-drawer"});
const myhsHasLocal=()=>!!(window.customIcons?.local||window.customIconsets?.local);
const MYHS_MDI_FALLBACK=Object.freeze(Object.fromEntries(Object.entries(MYHS_LOCAL_ALIASES).map(([m,l])=>[l,m])));
const MYHS_EXTRA_ICONS=Object.freeze({"mdi:shuffle":"local:myhs-shuffle","mdi:shuffle-variant":"local:myhs-shuffle","mdi:repeat":"local:myhs-repeat","mdi:repeat-once":"local:myhs-repeat-one","mdi:radio":"local:myhs-radio","mdi:radio-tower":"local:myhs-radio","mdi:package-variant-closed":"local:myhs-package","mdi:package-variant":"local:myhs-package","mdi:traffic-light":"local:myhs-traffic","mdi:traffic-light-outline":"local:myhs-traffic","mdi:lightbulb-off-outline":"local:myhs-lightbulb-off","mdi:lightbulb-off":"local:myhs-lightbulb-off","mdi:calendar":"local:myhs-calendar","mdi:calendar-outline":"local:myhs-calendar","mdi:history":"local:myhs-history","mdi:weather-fog":"local:myhs-weather-fog","mdi:weather-rainy":"local:myhs-weather-rain","mdi:weather-pouring":"local:myhs-weather-rain","mdi:weather-windy":"local:myhs-weather-wind","mdi:weather-windy-variant":"local:myhs-weather-wind","mdi:weather-hail":"local:myhs-weather-hail","mdi:weather-snowy-rainy":"local:myhs-weather-sleet"});
const myhsExtraCache=new WeakMap();
function preferredMyhsIcon(icon,enabled=true,onReady){
  if(!enabled||!icon)return icon;
  const provider=window.customIcons?.local||window.customIconsets?.local;
  const extra=MYHS_EXTRA_ICONS[icon];
  if(extra&&provider&&typeof provider.getIcon==="function"){
    let cache=myhsExtraCache.get(provider);
    if(!cache){cache=new Map();myhsExtraCache.set(provider,cache);}
    let entry=cache.get(extra);
    if(!entry){
      entry={ready:false,promise:null};cache.set(extra,entry);
      entry.promise=Promise.resolve().then(()=>provider.getIcon(extra.slice(6))).then(data=>entry.ready=Boolean(data?.path)).catch(()=>false);
    }
    if(entry.ready)return extra;
    if(onReady)entry.promise.then(ok=>{if(ok)onReady(extra);});
  }
  return myhsHasLocal()?(MYHS_LOCAL_ALIASES[icon]||icon):(MYHS_MDI_FALLBACK[icon]||icon);
}
function myhsIconDefaults(config={}){
  return Object.fromEntries(Object.entries(config).map(([k,v])=>[k,(k==="icon"||k.endsWith("_icon"))&&!["heat_icon","cool_icon","ok_icon"].includes(k)&&typeof v==="string"?preferredMyhsIcon(v):v]));
}
function myhsExplicitIcons(config){
  const result=new Set();
  const visit=v=>{if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v==="object")Object.entries(v).forEach(([k,x])=>{if((k==="icon"||k.startsWith("icon_")||k.endsWith("_icon"))&&typeof x==="string")result.add(x);else if(x&&typeof x==="object")visit(x);});};
  visit(config);return result;
}
const MYHS_LOCAL_DEVICE_CLASSES=Object.freeze({temperature:"thermometer",humidity:"humidity",moisture:"water-drop",battery:"battery-charge",power:"flash-1",energy:"flash-1",voltage:"flash-1",current:"flash-1",carbon_dioxide:"plant",pm25:"plant",pm10:"plant",aqi:"plant",carbon_monoxide:"plant",volatile_organic_compounds_parts:"plant",illuminance:"brightness",motion:"presence",occupancy:"presence",presence:"presence",door:"door-open",window:"window-state-open-3",garage_door:"garage-closed",water:"water-drop",gas:"flame-2",heat:"temperature-increase",cold:"snowflake",smoke:"alarm-fire",connectivity:"wifi-modem-2",running:"automatic"});
const MYHS_LOCAL_DOMAINS=Object.freeze({light:"lightbulb-3",switch:"onnoff",input_boolean:"onnoff",button:"trigger",input_button:"trigger",fan:"fan-1",climate:"air-conditioner",media_player:"music-note",lock:"door-lock",cover:"blinds-half-closed",person:"person-2",device_tracker:"house-location-pin",camera:"video-camera",vacuum:"vacuum-cleaner",alarm_control_panel:"shield-ok",timer:"timer",automation:"automatic",scene:"lightbulb-3",script:"trigger",update:"server-refresh-1",humidifier:"humidity",water_heater:"temperature-increase",plant:"plant"});
const MYHS_STD_BULB="local:lightbulb-3";
// Keep the standard bulb and matching MDI-family variants; never replace another local fixture with a different glyph.
const MYHS_FILLED_LIGHT_ICONS=Object.freeze({
  "local:lightbulb-3":"mdi:lightbulb","local:lightbulb-3-off":"mdi:lightbulb","local:lightbulb-3-on":"mdi:lightbulb",
  "mdi:lightbulb-outline":"mdi:lightbulb","mdi:lightbulb-on-outline":"mdi:lightbulb-on",
  "mdi:lightbulb-group-outline":"mdi:lightbulb-group","mdi:lightbulb-multiple-outline":"mdi:lightbulb-multiple",
  "mdi:lamp-outline":"mdi:lamp","mdi:floor-lamp-outline":"mdi:floor-lamp","mdi:ceiling-light-outline":"mdi:ceiling-light",
  "mdi:ceiling-light-multiple-outline":"mdi:ceiling-light-multiple","mdi:wall-sconce-outline":"mdi:wall-sconce",
  "mdi:wall-sconce-flat-outline":"mdi:wall-sconce-flat","mdi:wall-sconce-round-outline":"mdi:wall-sconce-round",
  "mdi:light-recessed-outline":"mdi:light-recessed","mdi:led-strip-variant-off":"mdi:led-strip-variant"
});
function myhsBulbForState(icon,on){
  return on && Object.hasOwn(MYHS_FILLED_LIGHT_ICONS,icon) ? MYHS_FILLED_LIGHT_ICONS[icon] : icon;
}
// Fill the original local fixture outline, rather than substituting an MDI shape.
const MYHS_FIXTURE_NAME=/^local:(?:lightbulb-[12]|eco-lightbulb|(?:[a-z0-9]+-)*lamp(?:-[a-z0-9]+)*|chandeliers?|led-strip(?:-\d+)?|light-recessed(?:-\d+)?|wall-sconce(?:-[a-z0-9]+)*)$/i;
const myhsFixtureCache=new WeakMap(),myhsFixtureRequests=new WeakMap();
function myhsFixtureMask(data){
  const path=data?.path;
  if(typeof path!=="string"||!path.trim()||!/^[MmZzLlHhVvCcSsQqTtAa0-9eE+.,\s-]+$/.test(path))return null;
  const parts=path.match(/[Mm][^Mm]*/g);
  if(!parts?.length||!parts.every(p=>/[zZ]\s*$/.test(p)))return null;
  let x=0,y=0;
  const paths=[];
  for(const part of parts){
    const pair=part.slice(1).match(/^\s*([+-]?(?:\d*\.\d+|\d+\.?)(?:e[+-]?\d+)?)[\s,]*([+-]?(?:\d*\.\d+|\d+\.?)(?:e[+-]?\d+)?)/i);
    if(!pair)return null;
    const dx=Number(pair[1]),dy=Number(pair[2]);
    if(!Number.isFinite(dx)||!Number.isFinite(dy))return null;
    const relative=part[0]==="m";
    // Each contour is closed, so its ending point is its initial move.
    // Keeping the original relative path after an absolute empty move preserves implicit line commands.
    paths.push(relative?`M${x} ${y} ${part}`:part);
    x=relative?x+dx:dx;y=relative?y+dy:dy;
  }
  const supplied=String(data.viewBox??"0 0 24 24").trim().split(/[\s,]+/).map(Number);
  const vb=supplied.length===4&&supplied.every(Number.isFinite)&&supplied[2]>0&&supplied[3]>0?supplied.join(" "):"0 0 24 24";
  // Draw each closed contour independently; the outline's interior is filled without moving its outer edge.
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${paths.map(d=>`<path fill="white" d="${d}"/>`).join("")}</svg>`;
  return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}
function myhsApplyFixtureFill(el,icon,on){
  if(!el)return;
  const provider=window.customIcons?.local||window.customIconsets?.local;
  const eligible=on&&MYHS_FIXTURE_NAME.test(icon||"")&&typeof provider?.getIcon==="function";
  const previous=myhsFixtureRequests.get(el);
  if(eligible&&previous?.icon===icon&&previous.provider===provider)return;
  if(previous){myhsFixtureRequests.delete(el);el.removeAttribute("data-myhs-fixture-filled");el.style.removeProperty("--myhs-fixture-mask");}
  if(!eligible)return;
  const token={icon,provider};myhsFixtureRequests.set(el,token);
  let cache=myhsFixtureCache.get(provider);
  if(!cache){cache=new Map();myhsFixtureCache.set(provider,cache);}
  if(!cache.has(icon))cache.set(icon,Promise.resolve().then(()=>provider.getIcon(icon.slice(6))).then(myhsFixtureMask).catch(()=>null));
  cache.get(icon).then(mask=>{
    if(!mask||myhsFixtureRequests.get(el)!==token||el.icon!==icon)return;
    el.style.setProperty("--myhs-fixture-mask",mask);
    el.setAttribute("data-myhs-fixture-filled","");
  });
}
function myhsStateDefault(st,K){
  if(!st||!myhsHasLocal())return undefined;
  if(st.attributes?.icon)return domainOf(st.entity_id)==="light"?myhsBulbForState(st.attributes.icon,st.state==="on"):st.attributes.icon;
  if(domainOf(st.entity_id)==="light")return myhsBulbForState(K?.icons?.icon||MYHS_STD_BULB,st.state==="on");
  if(K?.icons?.icon)return K.icons.icon;
  const d=domainOf(st.entity_id),dc=st.attributes?.device_class;
  let name=MYHS_LOCAL_DEVICE_CLASSES[dc]||MYHS_LOCAL_DOMAINS[d];
  if(d==="lock")name=st.state==="locked"?"lock-close-1":"lock-open-1";
  if(d==="cover"&&!dc)name=st.state==="open"?"blinds-opened":"blinds-half-closed";
  if(dc==="window")name=st.state==="on"?"window-state-open-3":"window-state-closed";
  return name?"local:"+name:undefined;
}

/* Gemeinsamer Bildlader: lädt unsichtbar vor und merkt sich das Ergebnis für alle Karten und Pop-ups.
   Ein defektes Cover wird dadurch nur im Hintergrund erneut versucht, nie sichtbar. */
const MYHS_PICS = new Map(), MYHS_PIC_GRACE = 250;
function myhsPic(url, ready) {
  let e = MYHS_PICS.get(url);
  const start = () => {
    if (typeof Image !== "function") { e.state = "ok"; return; }
    const img = new Image();
    e.img = img; e.busy = true;
    const fire = () => { const list = [...e.ready]; e.ready.clear(); for (const f of list) f(); };
    const end = (ok) => {
      if (e.img !== img || !e.busy) return;
      e.busy = false;
      e.state = ok ? "ok" : "fail";
      if (ok) e.count = 0;
      else {
        const wait = [5000, 30000][e.count++] || 300000;
        e.img = null; e.until = Date.now() + wait;
        setTimeout(() => { if (e.state === "fail" && !e.busy) fire(); }, wait + 20);   // nur noch sichtbare Karten melden sich wieder an
      }
      fire();
    };
    e.fail = () => end(false);
    img.referrerPolicy = "no-referrer";
    img.onload = () => end(true);
    img.onerror = () => end(false);
    img.src = url;
    if (e.state === "load") setTimeout(() => { if (e.state === "load") fire(); }, MYHS_PIC_GRACE);
  };
  if (!e) {
    e = { state: "load", since: Date.now(), until: 0, count: 0, busy: false, img: null, ready: new Set() };
    MYHS_PICS.set(url, e);
    start();
    for (const [k, v] of MYHS_PICS) { if (MYHS_PICS.size <= 80) break; if (!v.busy && v !== e) MYHS_PICS.delete(k); }
  } else {
    MYHS_PICS.delete(url); MYHS_PICS.set(url, e);      // zuletzt benutzte behalten
    if (e.state === "fail" && !e.busy && e.until <= Date.now()) start();
  }
  if (e.state !== "ok" && ready) e.ready.add(ready);
  return e;
}
/* Bestes sofort zeigbares Bild: fertige zuerst; lädt das Cover länger, überbrückt das nächste fertige Bild */
function myhsPickPic(urls, shown, ready) {
  let waiting, since = 0, done;
  for (const url of urls) {
    const e = myhsPic(url, ready);
    if (e.state === "ok") { done = url; break; }
    if (e.state === "load" && !waiting) { waiting = url; since = e.since; }
  }
  if (!waiting) return done;
  if (Date.now() - since < MYHS_PIC_GRACE) return shown && MYHS_PICS.get(shown)?.state === "ok" ? shown : waiting;
  return done || waiting;
}
const myhsPicUrls = (list, h) => [...new Set(list.filter((v) => typeof v === "string" && v.trim()).map((v) => (v.startsWith("/") && h?.hassUrl ? h.hassUrl(v) : v)))];
/* Cover laufender Player schon laden, bevor ein Pop-up geöffnet wird */
let myhsPreloadNext = 0;
function myhsPreloadCovers(h) {
  const now = Date.now();
  if (typeof Image !== "function" || !h?.states || now < myhsPreloadNext || document.visibilityState === "hidden") return;
  myhsPreloadNext = now + 1000;
  let n = 0, any = false;
  for (const id in h.states) {
    if (!id.startsWith("media_player.")) continue;
    any = true;
    const st = h.states[id], pic = st?.attributes?.entity_picture_local || st?.attributes?.entity_picture;
    if (!pic || !["playing", "paused", "buffering"].includes(st.state)) continue;
    myhsPic(myhsPicUrls([pic], h)[0]);
    if (++n >= 16) break;
  }
  const again = () => { myhsPreloadNext = 0; myhsPreloadCovers(h); };   // sobald feststeht, ob eine eigene Datei existiert
  if (any) for (const url of myhsSharedCovers({}, {}, false, h, again)) myhsPic(myhsPicUrls([url], h)[0]);
}

/* Name aus Home Assistant (name_from): Gerät, Raum oder beides. Umbenennen in Home Assistant wirkt dadurch sofort auf jeder Karte. */
const NAME_FROM = [["device_area", "Gerät + Raum"], ["device", "Nur Gerät"], ["area", "Nur Raum"], ["entity", "Name der Entität"]];
const words = (s) => String(s || "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
function autoName(h, st, how) {
  const id = st.entity_id, reg = h?.entities?.[id], dev = h?.devices?.[reg?.device_id];
  const area = h?.areas?.[reg?.area_id || dev?.area_id]?.name || "";
  const friendly = st.attributes.friendly_name || "";
  const own = reg?.name || (dev ? "" : friendly);                                   // eigener Name der Entität, ohne Gerät
  let device = String(dev ? dev.name_by_user || dev.name || "" : own || friendly).trim();
  // Das Gerät heißt nur wie sein Raum (Sonos „Küche“): dann zählt der Hersteller, sonst stünde der Raum doppelt da
  const room = words(area), left = words(device).filter((w) => !room.includes(w) && w !== "zimmer");
  if (dev && area && !left.length) device = dev.manufacturer || own || device;
  if (how === "entity") return own || device || friendly;
  if (how === "area") return area || device || friendly;
  if (how === "device") return device || friendly;
  if (how !== "device_area") return "";
  const has = words(device);
  return !area || (room.length && room.every((w) => has.includes(w))) ? device || friendly : `${device} ${area}`.trim();
}

class KachelBase extends HTMLElement {
  static defaults = {};
  static domains = [];
  static color = "blue";
  static schema() { return []; }

  connectedCallback() {
    this._card?.classList.toggle("popup", inPopup(this));
    if (this._c && this._syncReferenceStyle()) this._update(true);
    requestAnimationFrame(() => { if (this.isConnected && this._c && this._syncReferenceStyle()) this._update(true); });
  }

  _syncReferenceStyle() {
    if (!this._card || !this._c) return false;
    const themeEnabled = !!(this._raw.reference_style ?? (getComputedStyle(this).getPropertyValue("--myhs-loxone-reference").trim() === "1"));
    const popup = inPopup(this), enabled = themeEnabled && !popup;
    const central = themeEnabled && popup && this.wide && (inCentralPopup(this) || ["detail_link","central_row"].includes(this._raw.reference_variant));
    const changed = this._reference !== enabled || this._referenceTheme !== themeEnabled || this._centralPopup !== central;
    this._centralPopup = central;
    this._card.classList.toggle("myhs-central-row", central);
    this._reference = enabled;
    this._referenceTheme = themeEnabled;
    this._card.classList.toggle("popup", popup);
    this._card.classList.toggle("lx-reference", enabled);
    this._card.classList.toggle("lx-reference-popup", themeEnabled && popup);
    this.classList?.toggle("lx-fill-host", enabled && !this.wide);
    // The configuration contains some particularly compact temperature/shutter toolbars.
    const ownStyle = typeof this._raw.uix?.style === "string" ? this._raw.uix.style : "";
    this._card.classList.toggle("lx-custom-toolbar", popup && /myhs-menu-bar/.test(ownStyle));
    this._card.classList.toggle("lx-custom-surface", popup && /(?:background(?:-color|-image)?|height)\s*:/i.test(ownStyle));
    this._card.classList.toggle("lx-detail-link", popup && ["navigate","more-info"].includes(this._c.tap_action?.action));
    this._card.classList.toggle("lx-overview-row", enabled && this.wide && (this._raw.reference_variant === "overview" || (this._c.show_state === false && this._c.tap_action?.action === "navigate" && !String(this._c.tap_action.navigation_path || "").startsWith("#"))));
    this._card.classList.toggle("lx-central-detail", themeEnabled && popup && this._raw.reference_variant === "detail_link");
    this._card.classList.toggle("lx-controls-hidden", this._raw.show_controls===false || /\.buttons\s*\{[^}]*display\s*:\s*none/i.test(ownStyle));
    if (this instanceof KachelLuft && this._raw.show_scale_in_row == null) this._c.show_scale_in_row=themeEnabled;
    if (this._raw.headline == null) this._c.headline = this._referenceTheme ? "below" : (this.constructor.defaults.headline || LOOK.headline);
    if (this instanceof KachelLicht && this._raw.use_toggle == null) this._c.use_toggle = this._reference || KachelLicht.defaults.use_toggle;
    if (this instanceof KachelKlima && this._raw.temperature_as_icon == null) this._c.temperature_as_icon = this._reference || KachelKlima.defaults.temperature_as_icon;
    if (this instanceof KachelKlima && this._raw.show_action == null) this._c.show_action = this._reference || KachelKlima.defaults.show_action;
    if (this instanceof KachelToggle && this._raw.show_state == null) this._c.show_state = LOOK.show_state;
    return changed;
  }

  _applyReferenceIcons() {
    for (const el of this.shadowRoot.querySelectorAll("ha-icon,ha-state-icon")) {
      if(el.classList?.contains("myhs-state-mark"))continue;
      let icon = el.icon || el.getAttribute("icon");
      if (!icon && el.stateObj) {
        const st = el.stateObj;
        icon = st.attributes?.icon || ({
          light: st.state === "on" ? "mdi:lightbulb" : "mdi:lightbulb-outline",
          fan:"mdi:fan",cover:st.state==="closed"?"mdi:window-shutter":"mdi:window-shutter-open",
          media_player:"mdi:music",switch:"mdi:power",input_boolean:"mdi:power",
          lock:st.state==="locked"?"mdi:lock":"mdi:lock-open"
        })[domainOf(st.entity_id)];
      }
      // Resolve generated ha-icon controls through the existing local icon provider.
      // Explicit user-selected icons retain their original namespace.
      if (el.localName === "ha-icon") {
        this._localIconOrigins ??= new WeakMap();
        const previous = this._localIconOrigins.get(el);
        const original = previous?.resolved === icon ? previous.original : icon;
        const explicit = this._explicitIcons?.has(original) || original===this._hass?.states?.[this._c?.entity]?.attributes?.icon;
        let resolved;
        resolved = explicit ? original : preferredMyhsIcon(original,true,extra=>{
          if(el.isConnected&&el.icon===resolved){el.icon=extra;this._localIconOrigins.set(el,{original,resolved:extra});}
        });
        if (resolved !== icon) el.icon = resolved;
        if (resolved !== original) this._localIconOrigins.set(el,{original,resolved});
        else this._localIconOrigins.delete(el);
        icon = resolved;
      }
      const filledBulb=icon==="mdi:lightbulb"||icon==="mdi:lightbulb-on";
      const file = this._referenceTheme && (filledBulb ? LX_ICON_FILES["mdi:lightbulb"] : (!myhsHasLocal() && (!this._explicitIcons?.has(icon)||icon?.startsWith("local:")) && LX_ICON_FILES[icon]));
      this._onRefAssetReady ??= () => { if (this.isConnected && this._referenceTheme) this._applyReferenceIcons(); };
      const available = !!file && lxIconAvailable(file, this._onRefAssetReady);
      el.toggleAttribute("data-lx-icon", available);
      if (available) el.style.setProperty("--lx-icon-src", 'url("'+LX_ASSET_ROOT+'/icons/'+file+'")');
      else el.style.removeProperty("--lx-icon-src");
    }
  }

  static getConfigElement() {
    const el = document.createElement("kachel-karten-editor");
    el.card = this;
    return el;
  }
  static getStubConfig(hass, entities = [], fallback = []) {
    const ok = (id) => this.domains.includes(domainOf(id));
    return this.preset(hass, entities.find(ok) || fallback.find(ok) || Object.keys(hass?.states || {}).find(ok) || "");
  }
  /* Startwerte für neue Karten; eigene local:-Symbole nur, wenn das Symbolpaket geladen ist */
  static icons = {};
  static preset(hass, entity) {
    const local = window.customIcons?.local || window.customIconsets?.local;
    return { entity, ...(local ? this.icons : {}) };
  }
  static suits(hass, id) { return this.domains.includes(domainOf(id)); }
  get wide() { return this._c?.layout === "horizontal"; }
  getCardSize() { return this.wide ? 1 : 3; }
  getGridOptions() { return this.wide ? { columns: 12, rows: "auto", min_columns: 6 } : { columns: 6, rows: "auto", min_columns: 3 }; }

  setConfig(config) {
    if (!config) throw new Error("Ungültige Konfiguration");
    this._raw = config;
    this._explicitIcons=myhsExplicitIcons(config);
    this._c = { ...LOOK, ...myhsIconDefaults(this.constructor.defaults), ...styleFor(config), ...config };
    for (const k of LISTS) {
      if (k in config && !Array.isArray(config[k])) this._c[k] = config[k] ? [config[k]] : [];
    }
    this._key = null;
    if (!this._card) this._build();
    this._update(true);
  }
  set hass(hass) { this._hass = hass; this._update(false); }
  get hass() { return this._hass; }

  /* --- von den Karten überschrieben --- */
  watched() { return []; }              // weitere Entitäten, auf die reagiert wird
  glowing(st) { return st.state === "on"; }
  buttons() { return []; }
  stateText(st) { return this.contentText(st, this._c.state_content); }
  activeColor() { return undefined; }   // feste Farbe abhängig vom Zustand
  _iconColorKey(st) {
    return this.activeColor(st) || (COLORS[this._c.color] ? this._c.color :
      this._referenceTheme && domainOf(st.entity_id) === "light" ? "yellow" :
      this._reference && this instanceof KachelLueftung && this._raw.color == null ? "orange" : this._c.color);
  }
  _activeIconColor(st) {
    const active = { ...st, state: "on" };
    const key = this._iconColorKey(active);
    return COLORS[key] ? colorOf(key) : themeColor(active, colorOf(this.constructor.color));
  }
  iconText() { return undefined; }
  stateIcon() { return undefined; }
  iconName() { return undefined; }      // Symbol abhängig vom Zustand
  active(st) { return isActive(st); }
  level() { return undefined; }         // Füllstand 0–100 für den Fortschrittsbalken
  get edge() { return this.wide; }      // Balken als Linie am Rand statt im Feld
  meter(st) {
    const p = this._c.show_bar && !this.edge ? this.level(st) : undefined;
    return p === undefined ? undefined : { id: "mt", meter: p, label: `${Math.round(p)} %` };
  }
  _line(st) {
    const p = st && this._c.show_bar && this.edge ? this.level(st) : undefined;
    this._e.left.hidden = p === undefined;
    if (p !== undefined) this._e.left.firstChild.style.transform = `translateX(${(p - 100).toFixed(2)}%)`;
  }

  /* --- Hilfen --- */
  st(id) { return id ? this._hass.states[id] : undefined; }
  is(id) { return this.st(id)?.state; }
  attr(id, a) { return this.st(id)?.attributes[a]; }
  call(service, data = {}, target) {
    const [d, s] = service.split(".");
    Promise.resolve(this._hass.callService(d, s, data, target)).catch(() => this.haptic("failure"));
  }
  action(cfg, which = "tap") { fire(this, "hass-action", { config: cfg, action: which }); }
  haptic(type) {
    if (!this._c.haptic) return;
    const ev = new Event("haptic", { bubbles: true, composed: true });
    ev.detail = type;
    window.dispatchEvent(ev);
  }

  /* Aktive Lichtstimmung: Hue-Auswahl (select) liefert den Namen direkt, andere Entitäten über mood_names; die erste Quelle mit Namen zählt */
  moodName(st) {
    if (st.state !== "on") return "";
    let own = "";                                             // „Eigene“ nur, wenn keine weitere Quelle die Szene kennt
    for (const id of [].concat(this._c.mood_entity || [])) {
      const v = this.is(id);
      if (!v || GONE.includes(v)) continue;
      if (domainOf(id) === "sensor") {                        // Sensor mit dem Namen der aktiven Szene
        if (v !== "Keine") return String(this._c.mood_names?.[v] || v);
        continue;
      }
      if (isAdaptive(id)) {                                   // Adaptive Lighting: an und dieses Licht nicht manuell übersteuert → „Adaptiv“
        const manual = [].concat(this.attr(id, "manual_control") || []);
        const mine = [st.entity_id, ...[].concat(st.attributes.entity_id || [])];
        if (v === "on" && !manual.some((x) => mine.includes(x))) return String(this._c.mood_names?.adaptive || "Adaptiv");
        continue;
      }
      const name = this._c.mood_names?.[v] || (["select", "input_select"].includes(domainOf(id)) ? v : "");
      if (name === "Eigene") own = name;
      else if (name) return String(name);
    }
    return own;
  }

  /* Stimmungs-Button: Hue-Szenenauswahl (select), Szenen/Skripte (moods, mood_names) und Schalter (on/off) */
  moodButton(st, extra = []) {
    const c = this._c, names = { ...c.mood_names }, src = [].concat(c.mood_entity || []);
    const sel = src.find((id) => ["select", "input_select"].includes(domainOf(id)) && this.st(id));   // Hue: Szenen des Raums
    const sw = src.find((id) => ["switch", "input_boolean"].includes(domainOf(id)) && !isAdaptive(id)); // Stimmung über einen Schalter (on/off)
    const picks = (sel && this.attr(sel, "options")) || [];
    for (const id of extra) if (!names[id]) names[id] = this.attr(id, "friendly_name") || id;
    const list = st.state === "unavailable" ? [] : [...new Set([...picks,
      ...Object.keys(names).filter((k) => (["on", "off"].includes(k) ? sw : ["scene", "script"].includes(domainOf(k)) && this.st(k)))])];
    if (!list.length) return false;
    const now = this.moodName(st);
    return { id: "m", icon: c.mood_icon, keep: true, mood: true, label: "Stimmung", options: list, names,
      value: now ? list.find((k) => (names[k] || k) === now) || "" : "",
      choose: (k) => {
        if (picks.includes(k)) return this.call(`${domainOf(sel)}.select_option`, { option: k }, { entity_id: sel });
        if (!["on", "off"].includes(k)) return this.call(`${domainOf(k)}.turn_on`, {}, { entity_id: k });
        this.call(`${domainOf(sw)}.turn_${k}`, {}, { entity_id: sw });
        if (st.state !== "on") this.call("light.turn_on", {}, { entity_id: st.entity_id });
      } };
  }

  /* Szenen-Button wie bei Kachel Zentral: schmal, Kreise-Symbol (außer eigenes Symbol gesetzt), Pfeil */
  _zentralMood(m) {
    if (!m) return m;
    const own = !!this._raw?.mood_icon;
    return { ...m, icon: own ? m.icon : undefined, moods: !own, narrow: true };
  }

  /* Eigener Text je Zustand (state_texts: { on: "Läuft" }) */
  ownState(st) { const t = this._c.state_texts?.[st?.state]; return t ? String(t) : undefined; }
  ownStateOf() { return undefined; }
  extraText() { return ""; }                // z. B. aktive Stimmung beim Licht
  contentText(st, content, fallback = true) {
    const h = this._hass, reg = h.entities?.[st.entity_id], dev = h.devices?.[reg?.device_id];
    const area = this.area(st);
    const parts = [].concat(content ?? "state").map((k) => {
      if (k === "state") return this.ownState(st) ?? h.formatEntityState(st);
      if (k === "name") return this._name(st);
      if (k === "area_name") return area?.name;
      if (k === "floor_name") return h.floors?.[area?.floor_id]?.name;
      if (k === "device_name") return dev?.name_by_user || dev?.name;
      const time = { last_changed: st.last_changed, "last-changed": st.last_changed,
        last_updated: st.last_updated, "last-updated": st.last_updated }[k]
        ?? (k === "last_triggered" ? st.attributes.last_triggered : undefined);
      if (time) return new Date(time).toLocaleString(h.locale?.language, { dateStyle: "short", timeStyle: "short" });
      const v = st.attributes[k];
      if (v === undefined || v === null || v === "") return undefined;
      if (v === 0 && ["current_position", "brightness", "percentage"].includes(k)) return undefined;   // "Geschlossen" statt "Geschlossen · 0 %"
      if (this._c.percent_on_change && PCT.includes(k) && !this._recent(st.entity_id + k, v)) return undefined;
      return h.formatEntityAttributeValue(st, k);
    }).filter(Boolean);
    return parts.length ? parts.join(" · ") : fallback ? h.formatEntityState(st) : "";
  }
  /* Prozentwert nur kurz nach einer Änderung zeigen */
  _recent(key, v) {
    const m = (this._pv ||= {}), now = Date.now(), old = m[key];
    if (!old) { m[key] = { v, t: 0 }; return false; }       // erster Wert nach dem Laden: nicht zeigen
    if (old.v !== v) {
      m[key] = { v, t: now };
      clearTimeout(this._pvT);
      this._pvT = setTimeout(() => this._update(true), PCT_TIME + 50);
    }
    return now - m[key].t < PCT_TIME;
  }
  area(st) {
    const h = this._hass, reg = h.entities?.[st.entity_id];
    return h.areas?.[reg?.area_id || h.devices?.[reg?.device_id]?.area_id];
  }
  /* Große und kleine Textzeile */
  lines(st) {
    const c = this._c, name = this._name(st), own = this.ownState(st);
    let state = c.show_state ? this.stateText(st) : "";
    if (state && own && !state.includes(own)) state = own;   // Karten mit eigenem Zustandstext
    if (c.show_state) {                                       // weitere Werte hinten anhängen
      const more = [this.extraText(st), ...(c.state_entities || []).map((id) => this.st(id))
        .filter((x) => x && !GONE.includes(x.state)).map((x) => this.ownStateOf(x) ?? this._hass.formatEntityState(x))].filter(Boolean);
      if (more.length) state = [state, ...more].filter(Boolean).join(" · ");
    }
    const room = c.show_area ? this.area(st)?.name : "";
    if (c.show_name === false) return [state, room && room !== state ? room : ""];   // ohne Name: Zustand groß, Kachel wird niedriger
    if (c.headline === "below" && state) return [[name, room && !name.includes(room) ? room : ""].filter(Boolean).join(" · "), state];
    const [big, small] = c.headline === "state" && state ? [state, name] : [name, state];
    return [big, [small, room && !name.includes(room) && room !== small ? room : ""].filter(Boolean).join(" · ")];
  }
  _name(st) { return this._c.name || (this._c.name_from && autoName(this._hass, st, this._c.name_from)) || st.attributes.friendly_name || st.entity_id; }

  /* --- Aufbau (einmalig) --- */
  _build() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${CSS}</style><ha-card><div class="tap"><ha-ripple></ha-ripple></div>
      <div class="content"><div class="icon"></div><div class="info"><div class="name"></div><div class="state"></div></div></div><div class="corner" hidden></div>
      <div class="buttons"></div><div class="left" hidden><i></i></div></ha-card>`;
    const $ = (s) => root.querySelector(s);
    this._card = $("ha-card");
    this._e = { tap: $(".tap"), icon: $(".icon"), name: $(".name"), state: $(".state"), buttons: $(".buttons"), ripple: $("ha-ripple"), corner: $(".corner"), left: $(".left") };
    this._card.addEventListener("focusin", () => this._card.classList.toggle("keys", byKeyboard));
    this._press(this._e.tap, () => this._cardAction("tap"), () => this._cardAction("hold"),
      () => this._has("hold_action"));
    this._e.tap.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); this._cardAction("tap"); }
    });
  }
  /* Hell oder dunkel? Entscheidend ist die Schriftfarbe, damit es auch bei eigenen Themes stimmt */
  _tone() {
    if (!this.isConnected) return;
    const m = getComputedStyle(this._e.name).color.match(/[\d.]+/g);
    if (m) this._card.classList.toggle("bright", m[0] * 0.299 + m[1] * 0.587 + m[2] * 0.114 < 128);
    if (this._referenceTheme) this._toggleTone();
    if (this._c.button_style !== "native") return;
    const b = getComputedStyle(this._card).backgroundColor.match(/[\d.]+/g) || [];
    this._card.classList.toggle("solid", b.length === 3);   // Kachelfarbe ohne Transparenz
    this._even();
  }

  _toggleTone() {
    const card=this._card, light=card.classList.contains("bright");
    const page=myhsRGBA(getComputedStyle(card).getPropertyValue("--primary-background-color")) || (light?[245,245,245,1]:[18,18,18,1]);
    const surface=myhsOver(myhsRGBA(getComputedStyle(card).backgroundColor)||[0,0,0,0],page);
    for(const button of card.querySelectorAll("button.toggle")) {
      button.style.removeProperty("--myhs-toggle-active-ring");
      button.style.removeProperty("--myhs-toggle-knob-ink");
      if(!button.classList.contains("on"))continue;
      const track=myhsRGBA(getComputedStyle(button,"::before").backgroundColor);
      const knob=button.querySelector(".knob");
      const accent=light?track:myhsRGBA(knob && getComputedStyle(knob).backgroundColor);
      const tone=myhsToggleTone(accent,light?surface:myhsOver(track||[0,0,0,0],surface),light);
      if(tone?.ring)button.style.setProperty("--myhs-toggle-active-ring",tone.ring);
      if(tone?.ink)button.style.setProperty("--myhs-toggle-knob-ink",tone.ink);
    }
  }

  /* Horizontale Kacheln haben auf den Seiten eine eigene, meist hellere Füllung (myhs-card-flat). Damit die Buttons trotzdem
     so hell wirken wie auf den Kacheln mit Buttons unten, wird deren sichtbare Farbe ausgerechnet und hier übernommen */
  _even() {
    const k = this._card, s = k.style;
    s.removeProperty("--k-nb");
    if (!this.wide || !k.classList.contains("flat") || k.classList.contains("popup")) return;
    if (getComputedStyle(k).getPropertyValue("--myhs-card-glass").trim()) return; // Glas über einem Bild wird nicht deckend verrechnet.
    const read = (css) => {
      const p = document.createElement("i");
      p.style.cssText = `display:none;background:${css}`;
      k.append(p);
      const c = getComputedStyle(p), t = c.backgroundColor, m = (t.match(/-?[\d.]+(e-?\d+)?/g) || []).map(Number), image = c.backgroundImage !== "none";
      p.remove();
      if (image || m.length < 3) return null;
      const f = t.startsWith("color(") ? 255 : 1;
      return [m[0] * f, m[1] * f, m[2] * f, m[3] ?? 1];
    };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3]));
    const page = read("var(--primary-background-color,#111)"), tile = read("var(--k-nc)"), own = read("var(--myhs-card-flat,var(--k-nc))");
    const bright = k.classList.contains("bright"), v = bright ? 0 : 255, soft = `rgba(${v},${v},${v},.03)`;
    if (!page || !tile || !own) { s.setProperty("--k-nb", soft); return; }
    const button = (bright || tile[3] === 1 ? null : read("var(--myhs-card-button,var(--k-nc))")) || [v, v, v, .05];
    const want = over(button, over(tile, page)), have = over(own, page);
    const mean = (c) => (c[0] + c[1] + c[2]) / 3, gap = (mean(want) - mean(have)) * (bright ? -1 : 1);
    // Wären Button und Kachel fast gleich hell, bliebe nur das Symbol übrig: dann ein Hauch heller als die Kachel
    s.setProperty("--k-nb", gap >= 5 ? `rgb(${want.map((x) => Math.round(x)).join(",")})` : soft);
  }
  _has(a) { const x = this._c[a]; return !!x && x.action !== "none"; }
  _cardAction(which) {
    if (!this._has(`${which}_action`)) return;
    if (which === "hold") this.haptic("medium");
    this.action({ entity: this._c.entity, tap_action: this._c.tap_action, hold_action: this._c.hold_action }, which);
  }

  /* Tippen + optional Halten (500 ms) */
  _press(el, tap, hold, canHold) {
    let timer, held = false, x = 0, y = 0;
    const stop = () => { clearTimeout(timer); timer = undefined; };
    el.addEventListener("pointerdown", (ev) => {
      held = false; x = ev.clientX; y = ev.clientY; stop();
      if (ev.button === 0 && canHold()) timer = setTimeout(() => { held = true; hold(); }, 500);
    });
    el.addEventListener("pointermove", (ev) => { if (timer && Math.hypot(ev.clientX - x, ev.clientY - y) > 10) stop(); });
    for (const t of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(t, stop);
    el.addEventListener("contextmenu", (ev) => { if (canHold()) ev.preventDefault(); });
    el.addEventListener("click", (ev) => { ev.stopPropagation(); if (held) { held = false; return; } tap(); });
  }

  /* --- Aktualisieren: nur wenn sich eine beteiligte Entität geändert hat --- */
  _update(force) {
    const h = this._hass, c = this._c;
    if (!h || !c) return;
    myhsPreloadCovers(h);
    if(this._syncReferenceStyle()) force = true;
    const now = [myhsHasLocal(), h.formatEntityState, h.entities, this._c.name_from && h.devices, h.areas, h.themes, ...[c.entity, ...this.watched(), ...(c.state_entities || [])].map((id) => this.st(id))];
    if (!force && this._last && now.length === this._last.length && now.every((v, i) => v === this._last[i])) return;
    this._last = now;

    const st = this.st(c.entity), e = this._e, s = this._card.style;
    // Ohne eigene Angabe: Standardgrößen aus dem CSS (auf den Seiten andere als in Pop-ups)
    s.setProperty("--k-icon", this._raw.icon_size ? `${this._raw.icon_size}px` : "var(--k-icon-d)");
    s.setProperty("--k-name", this._raw.name_size ? `${c.name_size}px` : "var(--k-name-d)");
    s.setProperty("--k-state", this._raw.state_size ? `${c.state_size}px` : "var(--k-klein)");
    s.setProperty("--k-aus", this._raw.state_size ? "0px" : "var(--k-mehr)");
    s.setProperty("--k-btn", this._raw.button_height ? `${this._raw.button_height}px` : !this._reference && !(this._referenceTheme && this.wide && !this._card.classList.contains("lx-custom-toolbar")) && (this.constructor.defaults.button_height || 42) !== 42 ? `${this.constructor.defaults.button_height}px` : "var(--k-btn-d)");
    this._card.classList.toggle("bgbtn", c.button_style === "background");
    this._card.classList.toggle("native", c.button_style === "native");
    requestAnimationFrame(() => this._tone());
    const clear = c.button_transparency ?? (c.button_style === "background" ? this.constructor.backgroundClear : c.button_style === "native" ? NATIVE_CLEAR : undefined);      // 0 = deckend, 100 = unsichtbar
    if (clear === undefined || clear === null || clear === "" || !Number.isFinite(+clear)) { s.removeProperty("--k-bo"); s.removeProperty("--k-bl"); }
    else {
      const t = Math.min(100, Math.max(0, +clear)) / 100;
      s.setProperty("--k-bo", String(1 - t));
      s.setProperty("--k-bl", (1 - t ** 2.5).toFixed(3));   // hell: schwächer ausblenden, sonst verschwinden die Buttons
    }
    this._card.classList.toggle("row", this.wide);
    const program=!!c.program_artwork&&this.wide&&domainOf(c.entity)==="media_player";
    const programActive=program&&!!st&&!["off","standby","unknown","unavailable"].includes(st.state);
    const programPic=programActive&&st.attributes.entity_picture&&(st.attributes.epg_bild_url||String(st.attributes.media_bild_typ||"").includes("Serienbild"))?String(st.attributes.entity_picture):"";
    this._card.classList.toggle("lx-program-card",program);
    this._card.classList.toggle("lx-native-program",programActive);
    if(programPic&&/^(?:\/(?!\/)|https?:\/\/)/i.test(programPic)&&!/[\u0000-\u001f]/.test(programPic))s.setProperty("--myhs-program-picture","url("+JSON.stringify(programPic)+")");
    else s.removeProperty("--myhs-program-picture");
    this._card.classList.toggle("lx-match-photo",c.match_photo_height===true&&!this.wide);
    this._card.classList.toggle("lx-media-artwork", this._referenceTheme && inPopup(this) && this.wide && !!c.show_picture && domainOf(c.entity)==="media_player" && (/height\s*:\s*190px/i.test(String(this._raw.uix?.style||""))||program) && !!st && !["off","standby","unknown","unavailable"].includes(st.state));
    this._card.classList.toggle("round", ["person", "device_tracker"].includes(domainOf(c.entity)));
    this._card.classList.toggle("tight", !!c.compact && !this.wide);
    const tappable = this._has("tap_action") || this._has("hold_action");
    e.tap.classList.toggle("on", tappable);
    e.ripple.disabled = !tappable;
    if (tappable) { e.tap.tabIndex = 0; e.tap.setAttribute("role", "button"); }
    else { e.tap.removeAttribute("tabindex"); e.tap.removeAttribute("role"); }

    const corner = c.corner === "text" ? c.corner_text : c.corner === "area" && st ? this.area(st)?.name : "";
    e.corner.textContent = corner || "";
    e.corner.hidden = !corner;

    this._line(st);
    if (!st) {
      this._card.classList.remove("glow", "rest");
      s.setProperty("--k-color", "var(--state-unavailable-color, #999)");
      this._icon("ha-icon", { icon: c.icon || "mdi:help-circle-outline" });
      this._renderLabels(c.name || "Keine Entität", c.entity ? `${c.entity} nicht gefunden` : "Bitte im Editor auswählen");
      e.state.hidden = false;
      this._card.classList.remove("solo","flip");
      this._drawButtons([]);
      this._applyReferenceIcons();
      return;
    }

    const name = this._name(st), glow = this.glowing(st);
    const key = this._iconColorKey(st);
    const base = COLORS[key] ? key : this.constructor.color;
    s.setProperty("--k-rgb", rgbOf(base));
    s.setProperty("--k-gl", base === "red" ? "var(--myhs-card-glow-alert,.32)" : "var(--myhs-card-glow,.12)");   // Warnungen kräftig, alles andere ruhig
    // Eigene Werte aus dem Editor gehen vor dem Theme: Verlauf aktiv/aus und Eckenradius
    // Verlauf ist optional: auf den Seiten nur, wenn „Farbverlauf“ eingeschaltet ist (dann eigene Stärke oder 12 % / 3 %),
    // in Pop-ups ohne eigene Angabe wie bisher nach Theme
    const rw = this._raw, popup = this._card.classList.contains("popup"), own = rw.glow !== undefined;
    const glowOn = own ? !!c.glow : popup;
    const setv = (v) => v != null && v !== "";
    if (setv(rw.glow_strength) && base !== "red") s.setProperty("--k-gl", String(Number(rw.glow_strength) / 100));
    else if (own && c.glow && base !== "red") s.setProperty("--k-gl", ".12");
    if (setv(rw.light_strength)) s.setProperty("--myhs-card-light", String(Number(rw.light_strength) / 100));
    else if (own && c.glow) s.setProperty("--myhs-card-light", ".03");
    else s.removeProperty("--myhs-card-light");
    if (rw.border_radius != null && rw.border_radius !== "") { s.setProperty("--ha-card-border-radius", `${rw.border_radius}px`); s.setProperty("--k-rad", `${rw.border_radius}px`); }
    else { s.removeProperty("--ha-card-border-radius"); s.removeProperty("--k-rad"); }
    const coverRadius = Number(rw.cover_radius);
    if (rw.cover_radius != null && rw.cover_radius !== "" && Number.isFinite(coverRadius)) s.setProperty("--myhs-card-cover-radius", `${Math.max(0, Math.min(20, coverRadius))}px`);
    else s.removeProperty("--myhs-card-cover-radius");
    s.setProperty("--k-color", COLORS[key]
      ? (this.active(st) || glow || c.always_icon_color===true ? colorOf(key) : "var(--state-inactive-color)") : themeColor(st, colorOf(this.constructor.color)));
    this._card.classList.toggle("glow", glowOn && !!glow);
    this._card.classList.toggle("rest", glowOn && !glow);
    this._card.classList.toggle("flat", !glowOn);
    e.tap.setAttribute("aria-label", name);
    const [big, small] = this.lines(st);
    this._renderLabels(big, small, small ? this.stateIcon(st) : undefined);
    e.state.hidden = !small;
    this._card.classList.toggle("solo", !small);
    this._card.classList.toggle("flip", c.headline === "below" && c.show_name !== false && !!small);

    const pic = c.show_picture && this._cardPicture(st, h);
    const txt = this.iconText(st);
    if (txt) this._icon("temp", txt);
    else if (pic) this._icon("img", { src: pic });
    else {
      const symbol=this.iconName(st)||c.icon||st.attributes?.icon||myhsStateDefault(st,this.constructor);
      // A fixture represented by a switch or a central group can also be lit.
      const lightOn=(["light","switch","input_boolean"].includes(domainOf(st.entity_id))&&st.state==="on") ||
        (this instanceof KachelZentral && glow);
      if(symbol){
        const rendered=myhsBulbForState(symbol,lightOn);
        this._icon("ha-icon",{icon:rendered});
        myhsApplyFixtureFill(this._e.icon.firstChild,rendered,lightOn);
      }
      else this._icon("ha-state-icon", { hass: h, stateObj: st });
    }
    this._drawButtons((this._card.classList.contains("lx-central-detail") && this._has("tap_action") ? [{id:"lx-link",icon:"mdi:chevron-right",label:"Öffnen",tap:()=>this._cardAction("tap")}] : this.buttons(st)).filter(Boolean));
    this._applyReferenceIcons();
  }

  _renderLabels(big, small, mark) {
    const e = this._e;
    e.name.textContent = big;
    e.state.classList.toggle("myhs-marked",!!mark);
    if (mark) {
      const el = document.createElement("ha-icon");
      el.className="myhs-state-mark";
      el.icon=mark.icon;
      el.style.color=colorOf(mark.color);
      el.setAttribute("aria-hidden","true");
      const label=document.createElement("span");
      label.className="myhs-state-text";
      label.textContent=small;
      e.state.replaceChildren(el,label);
    } else e.state.textContent = small;
  }

  _cardPicture(st, h) { return this._pickPicture(myhsPicUrls([st.attributes.entity_picture_local, st.attributes.entity_picture], h)); }

  get _pictureReady() { return this._picReady ||= () => { if (this.isConnected && this._c && this._hass) this._update(true); }; }

  _pickPicture(urls) {
    const el = this._e?.icon?.firstChild;
    return myhsPickPic(urls, el?.localName === "img" ? el.getAttribute("src") : "", this._pictureReady);
  }

  /* Sichtbares Bild lädt nicht: sofort ersetzen, damit kein „?“ stehen bleibt */
  _pictureFailed(el) {
    const url = el.getAttribute("src");
    if (!url || this._e?.icon.firstChild !== el) return;
    const e = MYHS_PICS.get(url);
    if (e?.busy) e.fail(); else if (e) { e.state = "fail"; e.until = Math.max(e.until, Date.now() + 5000); }
    this._iconKind = undefined;
    this._update(true);
  }

  _icon(kind, props) {
    const box = this._e.icon;
    const sig = kind + this.wide;
    if (this._iconKind !== sig) {
      this._iconKind = sig;
      const el = document.createElement(kind === "temp" ? "div" : kind);
      if (kind === "temp") el.className = "temp";
      if (kind === "img") { el.alt = ""; el.addEventListener("error", () => this._pictureFailed(el)); }
      box.style.justifyContent = kind === "temp" && !this.wide ? "flex-start" : "";   // horizontal: mittig im Symbolfeld
      box.style.width = kind === "temp" && !this.wide ? "auto" : "";   // horizontal: normale Symbolbreite, Name bleibt an seinem Platz
      box.style.marginLeft = kind === "temp" && !this.wide ? "var(--k-tx,8px)" : "";   // Temperatur bündig mit dem Text
      box.replaceChildren(el);
    }
    const el = box.firstChild;
    if (kind === "temp") {
      const f = document.createElement("span"), deg = document.createElement("b"), small = document.createElement("small");
      f.className = "f"; deg.textContent = "°"; small.textContent = props[1];
      f.append(deg, small);
      el.replaceChildren(props[0], f);
    } else if (kind === "img") {
      if (el.getAttribute("src") !== props.src) el.src = props.src;
    } else Object.assign(el, props);
  }

  /* Schalter (Toggle): auch für andere Karten nutzbar */
  switchButton(st) {
    const gone = GONE.includes(st.state), real = st.state === "on";
    if (this._want === real) { clearTimeout(this._wait); this._want = undefined; }
    const on = !gone && (this._want ?? real);
    return { id: "tg", toggle: true, toggleColor: this._activeIconColor(st), on, label: `${this._name(st)} ein/aus`, dim: gone, disabled: gone, tap: () => {
      this._want = !on;                 // sofort umschalten; ohne Rückmeldung nach 4 s zurück
      clearTimeout(this._wait);
      this._wait = setTimeout(() => { this._want = undefined; this._update(true); }, 4000);
      this.call(`${domainOf(st.entity_id)}.turn_${on ? "off" : "on"}`, {}, { entity_id: st.entity_id });
      this._update(true);
    } };
  }

  /* Buttons bleiben im DOM stehen, solange sich ihre Anordnung nicht ändert (kein Flackern) */
  _drawButtons(list) {
    const key = list.map((b) => b.id).join("|");
    if (key !== this._key) {
      this._key = key;
      this._e.buttons.replaceChildren(...list.map((b, i) => (b.scale ? this._makeScale() : b.meter !== undefined ? this._makeMeter() : b.options ? this._makeSource(i, b) : this._makeButton(i, b))));
    }
    this._defs = list;
    list.forEach((b, i) => {
      const el = this._e.buttons.children[i];
      el.style.marginLeft = b.push ? "auto" : "";
      if (b.meter !== undefined) {
        el.setAttribute("aria-label", b.label);
        el.title = b.label;
        el.querySelector("i").style.transform = `translateX(${(b.meter - 100).toFixed(2)}%)`;
        return undefined;
      }
      if (b.scale) {
        el.setAttribute("aria-label", b.label);
        el.title = b.label;
        el.firstChild.lastChild.style.left = `${b.scale.at}%`;
        [...el.querySelectorAll("i")].forEach((x, k) => x.classList.toggle("on", k === b.scale.level));
        return undefined;
      }
      if (b.options) return this._fillSource(el, b);
      if (b.toggle) {
        el.classList.toggle("on", b.on);
        el.style.setProperty("--myhs-toggle-active-color", b.toggleColor);
        el.setAttribute("aria-checked", String(b.on));
      }
      else if (b.field) {
        const icon = el.firstChild, fill = el.querySelector(".fill");
        fill.hidden = b.fill === undefined;
        if (b.fill !== undefined) { const u = fill.firstChild; u.style.transform = `translateX(${(b.fill - 100).toFixed(2)}%)`; u.style.background = `linear-gradient(90deg,rgba(${rgbOf(b.tone)},.55),rgb(${rgbOf(b.tone)}))`; }
        if (b.stateObj) Object.assign(icon, { hass: this._hass, stateObj: b.stateObj }); else if (icon.icon !== b.icon) icon.icon = b.icon;
        if (el.lastChild.textContent !== b.text) el.lastChild.textContent = b.text;
      } else if (b.icon) { if (el.firstChild.icon !== b.icon) el.firstChild.icon = b.icon; }
      else if (el.firstChild.textContent !== b.text) el.firstChild.textContent = b.text;
      el.classList.toggle("dim", !!b.dim);
      el.classList.toggle("plain-link", !!b.plain);
      el.disabled = !!b.disabled;
      el.title = b.label;
      el.setAttribute("aria-label", b.label);
    });
  }
  _makeButton(i, b) {
    const el = document.createElement("button");
    el.type = "button";
    el.append(document.createElement(b.stateObj ? "ha-state-icon" : b.icon ? "ha-icon" : "span"));
    if (b.field) {
      el.className = "both";
      const fill = document.createElement("i");
      fill.className = "fill";
      fill.append(document.createElement("u"));
      el.firstChild.after(fill);
      el.append(document.createElement("span"));
    }
    if (b.toggle) { el.className = "toggle"; el.setAttribute("role", "switch"); el.firstChild.className = "knob"; }
    this._press(el,
      () => { this.haptic("light"); this._defs[i].tap(); },
      () => { if (!el.disabled && el.isConnected !== false && this._defs[i]?.hold) { this.haptic("medium"); this._defs[i].hold(); } },
      () => !el.disabled && !!this._defs[i]?.hold);
    return el;
  }
  _makeMeter() {
    const el = document.createElement("div");
    el.className = "meter";
    el.setAttribute("role", "img");
    el.innerHTML = "<div><i></i></div>";
    return el;
  }
  _makeScale() {
    const el = document.createElement("div");
    el.className = "scale";
    el.setAttribute("role", "img");
    el.innerHTML = `<div>${["light_green", "amber", "red"].map((c) => `<i style="background:rgb(${rgbOf(c)})"></i>`).join("")}<b></b></div>`;
    return el;
  }
  _makeSource(i, b) {
    const el = document.createElement("div");
    el.className = (b.icon || b.moods ? "source mini" : "source") + (b.narrow ? " narrow" : "") + (b.mood ? " mood" : "") + (b.half ? " half" : "");
    el.innerHTML = `${b.moods ? '<svg class="moods" viewBox="0 0 25 24"><circle cx="7.5" cy="15.5" r="6" opacity=".3"/><circle cx="17.5" cy="15.5" r="6" opacity=".55"/><circle cx="12.5" cy="8" r="6"/></svg>' : b.icon ? "<ha-icon></ha-icon>" : "<span></span>"}<ha-icon icon="mdi:chevron-down"></ha-icon><select></select>`;
    const sel = el.querySelector("select");
    sel.addEventListener("change", () => { if (sel.value) { this.haptic("light"); this._defs[i].choose(sel.value); if ((b.icon || b.moods) && !b.keep) sel.value = ""; } });
    return el;
  }
  _fillSource(el, b) {
    const sel = el.querySelector("select"), sig = JSON.stringify(b.options);
    if (b.moods) { /* festes Symbol */ }
    else if (b.icon) el.firstChild.icon = b.icon;
    else el.querySelector("span").textContent = b.show || b.value || b.label;
    sel.setAttribute("aria-label", b.label);
    if (el._sig !== sig) {
      el._sig = sig;
      const head = new Option(b.label, "");
      head.disabled = true;
      sel.replaceChildren(head, ...b.options.map((o) => new Option(b.names?.[o] || o, o)));
    }
    sel.value = b.options.includes(b.value) ? b.value : "";
  }
}

/* ======================================================================= */
/*  Karten                                                                 */
/* ======================================================================= */
class KachelLicht extends KachelBase {
  static icons = { icon: "local:lightbulb-3", button_icon: "local:brightness" };
  static domains = ["light"];
  static color = "yellow";
  static defaults = { show_controls:true,state_content: ["state", "brightness"], button_icon: "mdi:brightness-6", count_on: false, mood_icon: "mdi:palette-outline", show_mood: false, use_toggle: false };
  static schema(c) {
    return [
      {name:"show_controls",selector:{boolean:{}}},
      ...(c.show_controls!==false?[{ name: "use_toggle", selector: { boolean: {} } }]:[]),
      ...(c.use_toggle ? [] : [{ name: "button_icon", selector: { icon: {} } }]),
      { name: "count_on", selector: { boolean: {} } },
      { name: "mood_entity", selector: { entity: { multiple: true } } },
      { name: "moods", selector: { entity: { domain: ["scene", "script"], multiple: true } } },
      ...((c.moods?.length || c.mood_entity?.length || c.mood_names) ? [{name:"mood_names",selector:{object:{}}},{ name: "mood_icon", selector: { icon: {} } }] : []),
      ...(c.moods?.length ? [{name:"show_mood",selector:{boolean:{}}}] : [])];
  }
  watched() { return [...[].concat(this._c.mood_entity || []), ...this._members(), ...(this._c.moods || [])]; }
  /* Zuletzt gestartete Stimmung, solange das Licht seitdem nicht aus- und wieder eingeschaltet wurde */
  extraText(st) {
    if (!this._c.show_mood || st.state !== "on") return "";
    const when = (id) => { const m = this.st(id); const t = domainOf(id) === "scene" ? m?.state : m?.attributes.last_triggered; const v = Date.parse(t); return isNaN(v) ? 0 : v; };
    const best = (this._c.moods || []).filter((id) => this.st(id)).sort((a, b) => when(b) - when(a))[0];
    return best && when(best) >= Date.parse(st.last_changed) - 5000 ? this.attr(best, "friendly_name") || best : "";
  }
  _members() {
    const ids = this._c.count_on ? this.attr(this._c.entity, "entity_id") : undefined;
    return Array.isArray(ids) ? ids : [];
  }
  stateText(st) {
    const mood = this.moodName(st);
    if (mood) return mood;                // aktive Stimmung statt „An · 60 %“
    const ids = this._members();
    if (ids.length && st.state === "on") return `${ids.filter((id) => this.is(id) === "on").length} an`;
    return super.stateText(st);
  }
  buttons(st) {
    if(this._c.show_controls===false)return [];
    const moods = (this._c.moods || []).filter((id) => this.st(id));
    return [
      this._c.use_toggle ? this.switchButton(st)          // Schalter wie bei der Toggle-Karte
        : { id: "t", icon: this._c.button_icon, label: "Ein/Aus", tap: () => this.call("light.toggle", {}, { entity_id: st.entity_id }) },
      this._zentralMood(this.moodButton(st, moods))];
  }

}

class KachelSchalter extends KachelBase {
  static icons = { button_icon: "local:trigger" };
  static domains = ["switch", "input_boolean", "automation", "fan", "siren", "humidifier"];
  static color = "green";
  static defaults = { state_content: ["state"], button_icon: "mdi:power" };
  static schema() { return [{ name: "button_icon", selector: { icon: {} } }]; }
  buttons(st) {
    return [{ id: "t", icon: this._c.button_icon, label: "Ein/Aus",
      tap: () => this.call(`${domainOf(st.entity_id)}.toggle`, {}, { entity_id: st.entity_id }) }];
  }
}

class KachelToggle extends KachelBase {
  static domains = ["input_boolean", "switch", "light", "automation", "fan", "siren", "humidifier"];
  static color = "green";
  static defaults = { state_content: ["state"], show_moods: false, mood_icon: "mdi:palette-outline" };
  static schema(c) { return domainOf(c.entity) === "light" ? [{ name: "mood_entity", selector: { entity: { multiple: true } } },
    {name:"mood_names",selector:{object:{}}},
    ...(c.mood_names || c.mood_entity?.length ? [{ name: "show_moods", selector: { boolean: {} } }] : []), ...(c.show_moods ? [{ name: "mood_icon", selector: { icon: {} } }] : [])] : []; }
  static suits(hass, id) { return super.suits(hass, id) && domainOf(id) !== "light"; }
  watched() { return [].concat(this._c.mood_entity || []); }
  /* Licht an und Stimmung bekannt: Name der Stimmung statt „An · 60 %“ */
  stateText(st) {
    return this.moodName(st) || super.stateText(st);
  }
  disconnectedCallback() { clearTimeout(this._wait); this._want = undefined; }
  buttons(st) { return [this.switchButton(st), this._c.show_moods && this._zentralMood(this.moodButton(st))]; }
}

/* MYHS Lüftung: eigene Ventilator-Karte mit tatsächlicher Intensität und Stufenwahl. */
class KachelLueftung extends KachelBase {
  static domains = ["fan"];
  static color = "cyan";
  static defaults = { headline: "below", icon: "mdi:fan", state_content: ["state"], show_bar: false,
    speed_controls: true, speed_step: 0, minus_icon: "mdi:minus", plus_icon: "mdi:plus",
    tap_action: { action: "more-info" } };
  static schema(c = {}) {
    return [ { name: "speed_controls", selector: { boolean: {} } },
      ...(c.speed_controls === false ? [] : [{ name: "speed_step", selector: { number: { min: 0, max: 100, step: 1, mode: "box", unit_of_measurement: "%" } } },{name:"minus_icon",selector:{icon:{}}},{name:"plus_icon",selector:{icon:{}}}]) ];
  }
  _speed(st) {
    if (st.state === "off") return 0;
    const n = numOf(st.attributes.percentage);
    return n === undefined ? undefined : Math.max(0, Math.min(100, n));
  }
  stateText(st) {
    if (GONE.includes(st.state)) return super.stateText(st);
    if (this.ownState(st)) return this.ownState(st);
    const p = this._speed(st);
    return st.state !== "on" || p === undefined ? super.stateText(st) : `${Math.round(p)} % · Lüftung`;
  }
  level(st) { return this._speed(st); }
  buttons(st) {
    const disabled = GONE.includes(st.state), p = this._speed(st), c = this._c;
    const target = { entity_id: st.entity_id };
    const buttons = [{ id: "power", icon: "mdi:power", label: `${this._name(st)} ein/aus`, disabled, dim: disabled,
      tap: () => this.call("fan.toggle", {}, target) }];
    const supported = (Number(st.attributes.supported_features) & 1) !== 0 || (st.attributes.supported_features == null && numOf(st.attributes.percentage) !== undefined);
    if (!c.speed_controls || !supported || p === undefined) return buttons;
    const configured = numOf(c.speed_step), device = numOf(st.attributes.percentage_step);
    const step = Math.max(1, Math.min(100, configured > 0 ? configured : device > 0 ? device : 10));
    const adjust = (dir) => {
      const current = this.st(st.entity_id);
      if (!current || GONE.includes(current.state)) return;
      const now = this._speed(current);
      if (now === undefined) return;
      // Nächste/letzte Stufe; Rundung für Ventilatoren mit z.B. 33,33-%-Stufen.
      const index = dir > 0 ? Math.floor((now + 0.51) / step) + 1 : Math.ceil((now - 0.51) / step) - 1;
      const percentage = Math.round(Math.max(0, Math.min(100, index * step)));
      this.call(percentage === 0 ? "fan.turn_off" : "fan.set_percentage", percentage === 0 ? {} : { percentage }, target);
    };
    buttons.push({ id: "slower", icon: c.minus_icon, label: "Lüftung reduzieren", disabled: disabled || p <= 0, dim: disabled || p <= 0, tap: () => adjust(-1) },
      { id: "faster", icon: c.plus_icon, label: "Lüftung erhöhen", disabled: disabled || p >= 100, dim: disabled || p >= 100, tap: () => adjust(1) });
    return buttons;
  }
}

/* --- Sensoren und Auswahlfelder --- */
const CLASS_COLORS = { temperature: "orange", humidity: "blue", moisture: "blue", power: "green", energy: "green", battery: "green", current: "green",
  voltage: "green", carbon_dioxide: "light_green", aqi: "light_green", pm25: "light_green", volatile_organic_compounds: "light_green", illuminance: "yellow",
  motion: "pink", occupancy: "pink", presence: "pink", door: "amber", window: "amber", opening: "amber", smoke: "red", gas: "red", problem: "red", safety: "red" };
const numOf = (v) => (v === null || v === "" || v === undefined || !Number.isFinite(+v) ? undefined : +v);

/* Auswahlliste aus Attributen: Domain → [Liste, aktueller Wert, Dienst, Feld] */
const PICKS = { media_player: ["source_list", "source", "media_player.select_source", "source"], light: ["effect_list", "effect", "light.turn_on", "effect"] };

class KachelSensor extends KachelBase {
  static domains = ["sensor", "binary_sensor", "input_select", "select", "input_number", "number", "counter", "update"];
  static anyEntity = true;
  static suits(hass, id) { return super.suits(hass, id) && !["input_number", "number", "counter"].includes(domainOf(id)); }
  static defaults = { state_content: ["state"], select_icon: "mdi:format-list-bulleted", glow_always: false, show_bar: true, button_icon: "mdi:chevron-right", show_options: false };
  static schema(c, hass) {
    if (["input_select", "select"].includes(domainOf(c.entity))) {
      const options = hass?.states[c.entity]?.attributes.options || [];
      return [{ name: "options", selector: { select: { multiple: true, mode: "dropdown", options } } },
        ...(c.layout === "horizontal" ? [{ name: "select_icon", selector: { icon: {} } }] : []), { name: "glow_always", selector: { boolean: {} } }];
    }
    if (PICKS[domainOf(c.entity)]) return [{ name: "show_options", selector: { boolean: {} } }, ...(c.show_options ? [{ name: "select_icon", selector: { icon: {} } }] : [])];
    if (domainOf(c.entity) === "update") return [{ name: "button_icon", selector: { icon: {} } }];
    const extra = this.noRow ? [] : [{ type: "expandable", name: "", flatten: true, title: "Eigener Button", icon: "mdi:gesture-tap-button", schema: [
      { name: "button_action", selector: { ui_action: { default_action: "none" } } }, ...(c.button_action?.action&&c.button_action.action!=="none"?[{ name: "button_icon", selector: { icon: {} } }]:[])] }];
    if (domainOf(c.entity) === "binary_sensor") return extra;
    const box = { number: { mode: "box", step: "any" } };
    return [{ type: "grid", name: "", schema: [{ name: "warn_below", selector: box }, { name: "warn_above", selector: box }] }, { name: "glow_always", selector: { boolean: {} } },
      ...(this.noRow ? [] : [{ name: "show_bar", selector: { boolean: {} } }, ...(c.show_bar !== false && hass?.states[c.entity]?.attributes.unit_of_measurement !== "%"
        ? [{ type: "grid", name: "", schema: [{ name: "bar_min", selector: box }, { name: "bar_max", selector: box }] }] : [])]), ...extra];
  }
  connectedCallback() { super.connectedCallback(); this.classList.add("fill"); }
  /* Prozentwerte von selbst, andere Werte mit Leer/Voll aus dem Editor */
  level(st) {
    const v = numOf(st.state), pct = st.attributes.unit_of_measurement === "%", lo = numOf(this._c.bar_min) ?? 0, hi = numOf(this._c.bar_max) ?? (pct ? 100 : undefined);
    if (v === undefined || domainOf(st.entity_id) === "binary_sensor" || hi === undefined || hi <= lo) return undefined;
    return Math.min(100, Math.max(0, ((v - lo) / (hi - lo)) * 100));
  }
  _warn(st) {
    const v = numOf(st.state), lo = numOf(this._c.warn_below), hi = numOf(this._c.warn_above);
    return v !== undefined && ((lo !== undefined && v < lo) || (hi !== undefined && v > hi));
  }
  glowing(st) { return (this._c.glow_always && !GONE.includes(st.state)) || (["binary_sensor", "update"].includes(domainOf(st.entity_id)) ? st.state === "on" : this._warn(st)); }
  activeColor(st) {
    if (this._warn(st)) return "red";
    if (!COLORS[this._c.color] && st.attributes.device_class === "battery" && numOf(st.state) <= 20) return "red";
    return COLORS[this._c.color] ? undefined : CLASS_COLORS[st.attributes.device_class] || this.constructor.color;
  }
  buttons(st) {
    const d = domainOf(st.entity_id), pick = this._c.show_options && PICKS[d];
    if (pick) {
      const [list, value, service, field] = pick, options = st.attributes[list] || [];
      return [options.length > 0 && { id: this.wide ? "pz" : "p", ...(this.wide ? { icon: this._c.select_icon, keep: true } : {}), options, label: "Auswählen", show: "Auswählen",
        value: st.attributes[value], choose: (x) => this.call(service, { [field]: x }, { entity_id: st.entity_id }) }];
    }
    if (d === "update") {
      const off = st.state !== "on" || !!st.attributes.in_progress;
      return [{ id: "up", icon: this._c.button_icon, label: "Installieren", dim: off, disabled: off,
        tap: () => this.action({ entity: st.entity_id, tap_action: { action: "perform-action", perform_action: "update.install", target: { entity_id: st.entity_id },
          confirmation: { text: `${this._name(st)} jetzt installieren?` } } }) }];
    }
    if (d !== "input_select" && d !== "select") {
      const action=this._c.button_action, cardAction=this._c.tap_action;
      // A navigation-only row already opens the same destination when tapped.
      // Keep the arrow touch target, but omit the redundant button surface in popups.
      const plain=this.wide && this._c.show_state===false && action?.action==="navigate" &&
        cardAction?.action==="navigate" && !!action.navigation_path && action.navigation_path===cardAction.navigation_path &&
        ["mdi:chevron-right","local:arrow-right-2"].includes(this._c.button_icon);
      const act = this._has("button_action") && { id: "own", icon: this._c.button_icon, label: "Ausführen", plain,
        tap: () => this.action({ entity: st.entity_id, tap_action: this._c.button_action }) };
      return [this.meter(st), act];
    }
    if (GONE.includes(st.state) && st.state === "unavailable") return [];
    const all = st.attributes.options || [], own = [].concat(this._c.options || []).filter((o) => all.includes(o));
    const list = own.length ? own : all;
    return [{ id: this.wide ? "oz" : "o", ...(this.wide ? { icon: this._c.select_icon, keep: true } : {}), options: list, label: "Auswählen", show: "Auswählen",
      value: st.state, names: Object.fromEntries(list.map((o) => [o, this._hass.formatEntityState(st, o)])),
      choose: (option) => this.call(`${d}.select_option`, { option }, { entity_id: st.entity_id }) }];
  }
}

/* --- Kurvenverlauf --- */
const HISTORY = new Map();              // kurzer Zwischenspeicher, damit die Kurve beim Ansichtswechsel sofort da ist
class KachelVerlauf extends KachelSensor {
  static domains = ["sensor", "input_number", "number", "counter"];
  static noRow = true;
  static anyEntity = false;
  static defaults = { state_content: ["state"], hours: 24, size: "small", glow_always: false, show_bar: false, show_axis:true };
  static suits(hass, id) {
    const st = hass?.states[id];
    return KachelBase.suits.call(this, hass, id) && numOf(st?.state) !== undefined && (!!st.attributes.unit_of_measurement || domainOf(id) !== "sensor");
  }
  static getStubConfig(hass) {
    const ids = Object.keys(hass?.states || {}).filter((id) => this.suits(hass, id));
    return this.preset(hass, ids.find((id) => hass.states[id].attributes.device_class === "temperature") || ids[0] || "");
  }
  static schema(c, hass) {
    return [
      { name: "size", selector: { select: { mode: "box", options: [
        { value: "small", label: "Kachel (halbe Breite)" }, { value: "wide", label: "Breit (volle Breite)" }] } } },
      { name: "hours", selector: { select: { mode: "dropdown", options: [[6, "6 Stunden"], [12, "12 Stunden"], [24, "24 Stunden"], [48, "2 Tage"], [168, "7 Tage"], [720, "30 Tage"]]
        .map(([v, label]) => ({ value: String(v), label })) } } },
      {name:"show_axis",selector:{boolean:{}}}, ...super.schema({ ...c, layout: undefined }, hass).filter(f=>!["show_bar","bar_min","bar_max"].includes(f.name))];
  }
  get wide() { return false; }
  get _big() { return this._c?.size === "wide"; }
  get _hours() { return Math.min(8760, Math.max(1, numOf(this._c.hours) || 24)); }
  getGridOptions() { return this._big ? { columns: 12, rows: "auto", min_columns: 6 } : super.getGridOptions(); }

  setConfig(config) {
    if(config.entity!==this._c?.entity||Number(config.hours||24)!==this._hours_safe()){this._raws=undefined;this._points=undefined;this._key2=undefined;this._busy=undefined;this._failed=false;}
    super.setConfig(config); this._span(); if (this.isConnected) this._load();
  }
  connectedCallback() {
    super.connectedCallback();
    this._span();
    this._load();
    clearInterval(this._every);
    this._every = setInterval(() => { if (!document.hidden) this._load(); }, 300000);
  }
  disconnectedCallback() { clearInterval(this._every); }
  _span() {
    const box = this.parentElement;
    if (this._c && box?.localName === "hui-card") box.style.gridColumn = this._big ? "1 / -1" : "";
  }
  _build() {
    super._build();
    this._card.classList.add("myhs-history");
    const chart = document.createElement("div"), axis = document.createElement("div");
    chart.className = "chart"; axis.className = "axis";
    chart.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="k-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-opacity=".45"/><stop offset="1" stop-opacity=".04"/></linearGradient></defs><path class="area"/><path class="line"/></svg>
      <div class="mark" hidden></div><div class="dot" hidden></div><div class="none" hidden></div>`;
    axis.innerHTML = "<span></span><span></span>";
    this._e.buttons.after(axis, chart);
    const $ = (q) => chart.querySelector(q);
    Object.assign(this._e, { chart, axis, line: $(".line"), area: $(".area"), mark: $(".mark"), dot: $(".dot"), none: $(".none") });
    let x0 = 0, moved = false;
    chart.addEventListener("pointerdown", (ev) => { x0 = ev.clientX; moved = false; this._scrub(ev); });
    chart.addEventListener("pointermove", (ev) => { if (Math.abs(ev.clientX - x0) > 8) moved = true; this._scrub(ev); });
    for (const t of ["pointerleave", "pointercancel"]) chart.addEventListener(t, () => this._scrub());
    chart.addEventListener("pointerup", (ev) => { if (ev.pointerType !== "mouse") this._scrub(); });
    chart.addEventListener("click", (ev) => { ev.stopPropagation(); if (!moved) this._cardAction("tap"); });
  }
  _update(force) {
    const before = this._last;
    super._update(force);
    if (!this._hass || !this._c || (!force && before === this._last)) return;
    const st = this.st(this._c.entity), v = st && numOf(st.state);
    if (this._raws) this._raws.push([Date.now(), v ?? null]);
    if (this.isConnected && !this._raws && !this._busy) this._load();
    this._draw();
  }

  /* Bis 2 Tage: genauer Verlauf. Länger: Stundenmittel aus der Langzeitstatistik, falls vorhanden */
  async _load() {
    const id = this._c?.entity, hours = this._hours_safe(), h = this._hass;
    if (!h?.callWS || !id || !h.states[id]) return;
    const key = `${id}|${hours}`, old = HISTORY.get(key);
    if (this._key2 !== key) { this._key2 = key; this._raws = old?.rows.slice(); this._draw(); }
    if (old && Date.now() - old.at < 60000) return;
    if (this._busy === key) return;
    this._busy = key;
    const start = new Date(Date.now() - hours * 3600000).toISOString();
    let rows = [];
    try {
      if (hours > 48) {
        const r = await h.callWS({ type: "recorder/statistics_during_period", start_time: start, statistic_ids: [id], period: "hour", types: ["mean", "state"] });
        rows = (r[id] || []).map((x) => [+new Date(x.start), numOf(x.mean ?? x.state) ?? null]);
      }
      if (!rows.length) {
        const r = await h.callWS({ type: "history/history_during_period", start_time: start, entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false });
        rows = (r[id] || []).map((x) => [(x.lc ?? x.lu) * 1000, numOf(x.s) ?? null]);
      }
      HISTORY.set(key, { at: Date.now(), rows });
      if (this._key2 === key) { this._raws = rows.slice(); this._failed = false; }
    } catch (e) {
      console.warn("Kachel Verlauf: Verlauf konnte nicht geladen werden", id, e);
      if (this._key2 === key) { this._raws = this._raws || []; this._failed = true; }
    }
    if (this._busy === key) this._busy = undefined;
    this._draw();
  }
  _hours_safe() { return this._c ? this._hours : 24; }

  /* Zeitabschnitte mit zeitgewichtetem Mittel; null = Lücke */
  _bins() {
    const n = this._big ? 120 : 60, end = Date.now(), from = end - this._hours * 3600000, w = (end - from) / n;
    const rows = this._raws || [], out = [];
    let i = 0, cur = null;
    while (i < rows.length && rows[i][0] <= from) cur = rows[i++][1];
    for (let b = 0; b < n; b++) {
      const stop = from + (b + 1) * w;
      let t = from + b * w, sum = 0, dur = 0;
      const add = (to) => { if (cur !== null) { sum += cur * (to - t); dur += to - t; } t = to; };
      while (i < rows.length && rows[i][0] < stop) { add(Math.max(t, rows[i][0])); cur = rows[i++][1]; }
      add(stop);
      out.push({ t: from + (b + 0.5) * w, v: dur > 0 ? sum / dur : null });
    }
    return out;
  }
  _fmt(st, v) {
    const p = this._hass.entities?.[st.entity_id]?.display_precision ?? Math.min(2, (String(st.state).split(".")[1] || "").length);
    return this._hass.formatEntityState(st, v.toFixed(p));
  }
  _draw() {
    const e = this._e, st = this._hass && this._c && this.st(this._c.entity);
    if (!e?.chart) return;
    e.chart.classList.toggle("big", this._big);
    const bins = st && this._raws ? this._bins() : [], vals = bins.filter((b) => b.v !== null).map((b) => b.v);
    this._points = vals.length > 1 ? bins : undefined;
    e.none.hidden = vals.length > 1;
    e.none.textContent = this._failed ? "Verlauf nicht verfügbar" : !st ? "Keine Entität" : !this._raws ? "Verlauf wird geladen …" : "Noch kein Verlauf";
    e.axis.hidden = this._c.show_axis===false || vals.length < 2;
    if (vals.length < 2) { e.line.setAttribute("d", ""); e.area.setAttribute("d", ""); this._scrub(); return; }
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const least = Math.max(Math.abs(hi) * 0.02, 0.2), pad = Math.max(0, (least - (hi - lo)) / 2);   // ruhige Werte nicht aufblasen
    lo -= pad; hi += pad;
    const step = 100 / (bins.length - 1), f = (x) => +x.toFixed(2);
    bins.forEach((b, i) => { b.x = i * step; b.y = b.v === null ? null : 88 - ((b.v - lo) / (hi - lo)) * 78; });
    let line = "", area = "", seg = [];
    const flush = () => {
      if (seg.length > 1) {
        let d = `M${f(seg[0].x)} ${f(seg[0].y)}`;
        for (let i = 1; i < seg.length - 1; i++) d += `Q${f(seg[i].x)} ${f(seg[i].y)} ${f((seg[i].x + seg[i + 1].x) / 2)} ${f((seg[i].y + seg[i + 1].y) / 2)}`;
        const z = seg[seg.length - 1];
        d += `L${f(z.x)} ${f(z.y)}`;
        line += d;
        area += `${d}L${f(z.x)} 100L${f(seg[0].x)} 100Z`;
      }
      seg = [];
    };
    for (const b of bins) if (b.v === null) flush(); else seg.push(b);
    flush();
    e.line.setAttribute("d", line);
    e.area.setAttribute("d", area);
    const h = this._hours;
    e.axis.firstChild.textContent = `Min ${this._fmt(st, Math.min(...vals))} · Max ${this._fmt(st, Math.max(...vals))}`;
    e.axis.lastChild.textContent = h > 48 ? `${Math.round(h / 24)} Tage` : `${h} Std.`;
  }
  /* Finger oder Maus auf der Kurve: Wert und Uhrzeit oben anzeigen */
  _scrub(ev) {
    const e = this._e, st = this.st(this._c.entity), pts = this._points;
    let p;
    if (ev && pts) {
      const box = e.chart.getBoundingClientRect();
      if(box.width>0) p = pts[Math.min(pts.length - 1, Math.max(0, Math.round(((ev.clientX - box.left) / box.width) * (pts.length - 1))))];
      if (p?.v === null) p = undefined;
    }
    e.mark.hidden = e.dot.hidden = !p;
    if (p) {
      e.mark.style.left = e.dot.style.left = `${p.x}%`;
      e.dot.style.top = `${p.y}%`;
      const when = new Date(p.t).toLocaleString(this._hass.locale?.language, this._hours > 24
        ? { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" } : { hour: "2-digit", minute: "2-digit" });
      const value=this._fmt(st,p.v);
      const flip=this._card.classList.contains("flip");
      e.name.textContent=flip?when:value;
      e.state.textContent=flip?value:when;
      e.state.hidden = false;
      this._over = true;
    } else if (this._over && st) {
      this._over = false;
      const [big, small] = this.lines(st);
      e.name.textContent = big;
      e.state.textContent = small;
      e.state.hidden = !small;
    }
  }
}

/* ======================================================================= */
/*  Weitere Karten: Person, Luftqualität, Alarm, Timer, Kalender, Kamera   */
/* ======================================================================= */
const clockOf = (d, lang) => d.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit" });
const dayNo = (d) => Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12).getTime() / 86400000);
const dayOf = (d, lang) => {
  const n = dayNo(d) - dayNo(new Date());
  return n === 0 ? "Heute" : n === 1 ? "Morgen" : n === -1 ? "Gestern" : d.toLocaleDateString(lang, { weekday: "short", day: "numeric", month: "numeric" });
};
const INFO_FIELD = { name: "info_entities", selector: { entity: { multiple: true } } };

/* Karten ohne feste Buttons: unten können Zusatzwerte stehen */
class KachelInfo extends KachelBase {
  static preset(hass, entity) { return { ...super.preset(hass, entity), tap_action: { action: "more-info" } }; }
  connectedCallback() { super.connectedCallback(); this.classList.add("fill"); }
  watched() { return this._c.info_entities || []; }
  get lang() { return this._hass.locale?.language; }
  infos() {
    if (this.wide) return [];
    return (this._c.info_entities || []).filter((id) => this.st(id)).slice(0, 3).map((id) => {
      const text = this._hass.formatEntityState(this.st(id));
      const p = this._c.show_bar && this.attr(id, "unit_of_measurement") === "%" ? numOf(this.is(id)) : undefined, dc = this.attr(id, "device_class");
      return { id: `i${id}`, field: true, stateObj: this.st(id), text, fill: p === undefined ? undefined : Math.min(100, Math.max(0, p)),
        tone: dc === "battery" ? (p <= 20 ? "red" : p <= 40 ? "amber" : "green") : CLASS_COLORS[dc] || "blue", label: `${this.attr(id, "friendly_name") || id}: ${text}`, tap: () => fire(this, "hass-more-info", { entityId: id }) };
    });
  }
  buttons() { return this.infos(); }
}

class KachelPerson extends KachelInfo {
  static domains = ["person", "device_tracker"];
  static color = "pink";
  static defaults = { show_since: true, show_bar: true };
  static schema() { return [INFO_FIELD, { name: "show_since", selector: { boolean: {} } }, { name: "show_bar", selector: { boolean: {} } }]; }
  glowing(st) { return st.state === "home"; }
  activeColor() { return COLORS[this._c.color] ? undefined : "pink"; }
  stateText(st) {
    if (this._c.state_content) return this.contentText(st, this._c.state_content);
    const d = new Date(st.last_changed), text = this._hass.formatEntityState(st);
    if (!this._c.show_since || GONE.includes(st.state) || Number.isNaN(+d)) return text;
    return `${text} · seit ${dayNo(d) === dayNo(new Date()) ? clockOf(d, this.lang) : dayOf(d, this.lang)}`;
  }
}

/* Richtwerte: [ab hier mäßig, ab hier schlecht] – im Editor änderbar */
const AIR_LIMITS = { carbon_dioxide: [1000, 2000], pm25: [15, 50], pm10: [45, 100], aqi: [50, 100], volatile_organic_compounds_parts: [300, 1000], carbon_monoxide: [9, 30] };
const AIR_WORDS = [/^(good|very[ _]good|excellent|ok|gut|sehr gut|ausgezeichnet|optimal|ausgewogen|angenehm|komfortabel|zu warm)$/i, /^(fair|moderate|medium|inferior|acceptable|mittel|mäßig|maessig|ausreichend|zu .*)$/i,
  /^(bad|poor|very[ _]poor|unhealthy.*|hazardous|extremely[ _]poor|schlecht|sehr schlecht)$/i];
class KachelLuft extends KachelInfo {
  _build(){super._build();this._card.classList.add("myhs-air");}
  static domains = ["sensor", "air_quality"];
  static color = "light_green";
  static defaults = { state_content: ["state"], show_scale: true, show_scale_in_row: false, show_bar: true };
  static suits(hass, id) { return domainOf(id) === "air_quality" || hass?.states[id]?.attributes.device_class in AIR_LIMITS; }
  static getStubConfig(hass) { return this.preset(hass, Object.keys(hass?.states || {}).find((id) => this.suits(hass, id)) || ""); }
  static schema(c={}) {
    const box = { number: { mode: "box", step: "any" } };
    return [{ name: "info_entities", selector: { entity: { domain: "sensor", multiple: true } } },
      { type: "grid", name: "", schema: [{ name: "medium_above", selector: box }, { name: "bad_above", selector: box }] },
      { name: "show_scale", selector: { boolean: {} } }, ...(c.layout==="horizontal" && c.show_scale!==false?[{name:"show_scale_in_row",selector:{boolean:{}}}]:[])];
  }
  /* 0 = gut, 1 = mäßig, 2 = schlecht, undefined = nicht bewertbar */
  _rate(id) {
    const st = this.st(id);
    if (!st || GONE.includes(st.state)) return undefined;
    const v = numOf(st.state);
    if (v === undefined) { const i = AIR_WORDS.findIndex((r) => r.test(st.state)); return i < 0 ? undefined : i; }
    const std = AIR_LIMITS[domainOf(id) === "air_quality" ? "pm25" : st.attributes.device_class] || [], own = id === this._c.entity;
    const mid = (own ? numOf(this._c.medium_above) : undefined) ?? std[0], bad = (own ? numOf(this._c.bad_above) : undefined) ?? std[1];
    if (mid === undefined && bad === undefined) return undefined;
    return bad !== undefined && v > bad ? 2 : mid !== undefined && v > mid ? 1 : 0;
  }
  _level() {
    const own = this._rate(this._c.entity);
    const all = [own, ...(this._c.info_entities || []).map((id) => this._rate(id))].filter((x) => x !== undefined);
    const worst = all.length ? Math.max(...all) : undefined;
    return worst === 0 && own === undefined ? undefined : worst;   // Hauptwert fehlt: nicht "gut" behaupten
  }
  glowing() { return this._level() !== undefined; }
  activeColor() { const l = this._level(); return l === 2 ? "red" : l === 1 ? "amber" : COLORS[this._c.color] ? undefined : "light_green"; }
  /* Punkt auf der Skala: jedes Drittel steht für gut, mäßig, schlecht */
  _at(st) {
    const own = this._rate(st.entity_id), v = numOf(st.state);
    if (v === undefined) return [16.7, 50, 83.3][own];
    const std = AIR_LIMITS[domainOf(st.entity_id) === "air_quality" ? "pm25" : st.attributes.device_class] || [];
    const bad = numOf(this._c.bad_above) ?? std[1] ?? (numOf(this._c.medium_above) ?? std[0]) * 2, mid = numOf(this._c.medium_above) ?? std[0] ?? bad / 2;
    const part = own === 0 ? v / mid : own === 1 ? (v - mid) / (bad - mid) : (v - bad) / bad;
    return Math.min(97, Math.max(3, (own + Math.min(1, Math.max(0, part || 0))) * 33.33));
  }
  buttons(st) {
    const own = this._rate(st.entity_id), more = this.infos();
    if ((this.wide && !this._c.show_scale_in_row) || !this._c.show_scale || own === undefined) return more;
    return [{ id: "sc", scale: { level: own, at: this._at(st) }, label: `Luftqualität: ${["gut", "mäßig", "schlecht"][own]}` }, ...more.slice(0, 1)];
  }
  stateText(st) {
    const l = this._level(), text = this.contentText(st, this._c.state_content);
    return l === undefined || numOf(st.state) === undefined ? text.charAt(0).toUpperCase() + text.slice(1) : `${["Gut", "Mäßig", "Schlecht"][l]} · ${text}`;
  }
}

/* Device summaries: all data come from explicitly selected HA entities. No guessed
 * integration-specific commands, names, credentials or background device actions. */
const summaryEntity = (name, domain) => ({name, selector:{entity:domain?{domain}: {}}});
const summaryFields = (fields) => fields.map(([name, label])=>summaryEntity(name));
const summaryAction = (name) => ({name, selector:{ui_action:{default_action:"none"}}});
const SUMMARY_COMMON = [{name:"show_bar",selector:{boolean:{}}}, INFO_FIELD, summaryAction("primary_action"),summaryAction("secondary_action")];
const summaryAvailable = st => !!st && !GONE.includes(st.state);
class KachelDeviceSummary extends KachelInfo {
  static anyEntity = true;
  static domains = ["sensor","binary_sensor","switch","input_boolean","select","input_select","update"];
  static defaults = {show_bar:true, headline:"below",tap_action:{action:"more-info"}};
  static fields = [];
  static symbol = "mdi:information-outline";
  static schema(c={}) { return [...summaryFields(this.fields),...SUMMARY_COMMON.filter(f=>f.name!=="show_bar"||this.prototype.level!==KachelBase.prototype.level),
    ...(c.primary_action?.action && c.primary_action.action!=="none"?[{name:"primary_icon",selector:{icon:{}}}]:[]),
    ...(c.secondary_action?.action && c.secondary_action.action!=="none"?[{name:"secondary_icon",selector:{icon:{}}}]:[])]; }
  // Do not suggest these specialized multi-entity cards for unrelated sensors.
  static suits(){return false;}
  static getStubConfig(hass,entities=[],fallback=[]) {
    const ids=[...entities,...fallback,...Object.keys(hass?.states||{})];
    return this.preset(hass,ids.find(id=>this.suits(hass,id))||"");
  }
  static preset(hass,entity){return {...super.preset(hass,entity),icon:preferredMyhsIcon(this.symbol)};}
  watched(){return [...new Set([...super.watched(),...this.constructor.fields.map(([k])=>this._c[k]),this._c.progress_entity,this._c.battery_entity,this._c.room_entity].filter(Boolean))];}
  iconName(){return this._c.icon||this.constructor.symbol;}
  _valid(id){const st=this.st(id);return summaryAvailable(st)?st:undefined;}
  _metric(key){const st=this._valid(this._c[key]);return st?this._hass.formatEntityState(st):"";}
  _number(key){const st=this._valid(this._c[key]);return st&&numOf(st.state);}
  _percent(key){const n=this._number(key);return n===undefined?undefined:Math.max(0,Math.min(100,n));}
  _attributePercent(st,key){const n=summaryAvailable(st)?numOf(st.attributes?.[key]):undefined;return n===undefined?undefined:Math.max(0,Math.min(100,n));}
  _state(st){return this._c.state_content ? this.contentText(st,this._c.state_content) : this._hass.formatEntityState(st);}
  stateText(st){return this._state(st);}
  active(st){return summaryAvailable(st);}
  glowing(st){return summaryAvailable(st);}
  get edge(){return true;}
  _build(){
    super._build();
    this._card.classList.add("myhs-summary");
    const detail=document.createElement("div");detail.className="summary-details";
    this._e.buttons.before(detail);this._e.summary=detail;
  }
  _details(st){
    const used=new Set([st.entity_id]);
    return this.constructor.fields.flatMap(([key,label])=>{
      const id=this._c[key],v=this._valid(id);if(!v||used.has(id))return [];
      used.add(id);return [{label,value:this._hass.formatEntityState(v),id}];
    }).concat((this._c.info_entities||[]).flatMap(id=>{
      const v=this._valid(id);if(!v||used.has(id))return [];
      used.add(id);return [{label:v.attributes.friendly_name||id,value:this._hass.formatEntityState(v),id}];
    }));
  }
  _update(force){
    const before=this._last;super._update(force);
    if(!this._hass||!this._c||!this._e?.summary||(!force&&before===this._last))return;
    const st=this.st(this._c.entity), details=st&&summaryAvailable(st)?this._details(st):[];
    const key=JSON.stringify(details);
    if(key!==this._summaryKey){this._summaryKey=key;this._e.summary.replaceChildren(...details.map(d=>{
      const b=document.createElement("button"),label=document.createElement("span"),value=document.createElement("span");
      b.type="button";b.className="summary-detail";label.textContent=d.label;value.textContent=d.value;
      b.append(label,value);b.title=d.label+": "+d.value;b.addEventListener("click",ev=>{ev.stopPropagation();fire(this,"hass-more-info",{entityId:d.id});});return b;
    }));}
    this._e.summary.hidden=this.wide||!details.length;
  }
  extraText(st){
    if(!this.wide||!summaryAvailable(st))return "";
    return this._details(st).slice(0,2).map(d=>d.value).join(" · ");
  }
  _actions(st){
    return ["primary","secondary"].flatMap((key,i)=>{
      const action=this._c[key+"_action"];
      if(!action?.action||action.action==="none")return [];
      return [{id:"summary-"+key,icon:this._c[key+"_icon"]|| (i?"mdi:dots-horizontal":"mdi:play"),label:i?"Zweite Aktion":"Aktion",disabled:!summaryAvailable(st),
        tap:()=>{if(summaryAvailable(this.st(st.entity_id)))this.action({entity:st.entity_id,tap_action:action});}}];
    });
  }
  buttons(st){return this._actions(st);}
}
class KachelFahrzeug extends KachelDeviceSummary {
  static color="blue";static symbol="mdi:car-electric";
  static fields=[["battery_entity","Akku"],["range_entity","Reichweite"],["charging_entity","Ladestatus"],["charging_power_entity","Ladeleistung"],["lock_status_entity","Verriegelung"],["remaining_entity","Restzeit"]];
  static suits(h,id){return ["sensor","binary_sensor","device_tracker"].includes(domainOf(id))&&/vehicle|car_|auto_|fahrzeug|reichweite|soc_/.test(id);}
  level(st){return summaryAvailable(st)?(this._percent("battery_entity")??(st.attributes.unit_of_measurement==="%"?(numOf(st.state)===undefined?undefined:Math.max(0,Math.min(100,numOf(st.state)))):this._attributePercent(st,"battery_level"))):undefined;}
  stateText(st){if(!summaryAvailable(st)||this._c.state_content)return this._state(st);const p=this.level(st);return Number.isFinite(p)?Math.round(p)+" %":this._state(st);}
  activeColor(st){const p=this.level(st);return Number.isFinite(p)&&p<=20?"amber":undefined;}
}
class KachelHaushaltsgeraet extends KachelDeviceSummary {
  static color="cyan";static symbol="mdi:washing-machine";
  static fields=[["program_entity","Programm"],["remaining_entity","Restlaufzeit"],["finish_entity","Fertig um"],["progress_entity","Fortschritt"],["power_entity","Leistung"]];
  static suits(h,id){return /waschmaschine|washing_machine|dryer|trockner|dishwasher|geschirrspueler/.test(id)&&["sensor","binary_sensor","switch"].includes(domainOf(id));}
  level(st){return summaryAvailable(st)?this._percent("progress_entity")??this._attributePercent(st,"progress"):undefined;}
  stateText(st){return summaryAvailable(st)&&!this._c.state_content?(this._metric("remaining_entity")||this._state(st)):this._state(st);}
}
class KachelRoboter extends KachelDeviceSummary {
  static anyEntity=false;static domains=["vacuum"];static color="cyan";static symbol="mdi:robot-vacuum";
  static fields=[["battery_entity","Akku"],["progress_entity","Fortschritt"],["room_entity","Aktueller Raum"],["area_entity","Gereinigte Fläche"],["remaining_entity","Restzeit"]];
  static suits(h,id){return domainOf(id)==="vacuum";}
  static defaults={...KachelDeviceSummary.defaults,show_vacuum_controls:true};
  static schema(c){return [...super.schema(c),{name:"show_vacuum_controls",selector:{boolean:{}}}];}
  level(st){return summaryAvailable(st)?this._percent("progress_entity")??this._attributePercent(st,"progress")??this._percent("battery_entity")??this._attributePercent(st,"battery_level"):undefined;}
  stateText(st){if(!summaryAvailable(st)||this._c.state_content)return this._state(st);const charge=this._percent("battery_entity")??this._attributePercent(st,"battery_level");return [this._state(st),charge===undefined?"":Math.round(charge)+" %"].filter(Boolean).join(" · ");}
  activeColor(st){return st.state==="error"?"red":undefined;}
  buttons(st){
    if(!this._c.show_vacuum_controls)return this._actions(st);
    const ready=summaryAvailable(st),f=Number(st.attributes.supported_features)||0,clean=st.state==="cleaning";
    const blocked=(action,state)=>action==="pause"?state!=="cleaning":action==="start"?state==="cleaning":action==="stop"?["docked","idle"].includes(state):["docked","returning"].includes(state);
    const mk=(key,icon,label,flag,off)=>({id:"vacuum-"+key,icon,label,disabled:!ready||!!off||!(f&flag),tap:()=>{
      const now=this.st(st.entity_id);if(summaryAvailable(now)&&!blocked(key,now.state)&&(Number(now.attributes.supported_features)&flag))this.call("vacuum."+key,{}, {entity_id:st.entity_id});
    }});
    const result=[];
    if(f&(8192|4))result.push(clean&&f&4?mk("pause","mdi:pause","Pausieren",4):mk("start","mdi:play","Starten / Fortsetzen",8192,clean));
    if(f&8)result.push(mk("stop","mdi:stop","Stoppen",8,["docked","idle"].includes(st.state)));
    if(f&16)result.push(mk("return_to_base","mdi:home","Zur Ladestation",16,["docked","returning"].includes(st.state)));
    // Keep room-cleaning workflows as explicitly configured HA actions.
    return [...result,...this._actions(st)];
  }
}
class KachelSystem extends KachelDeviceSummary {
  static color="blue";static symbol="mdi:server";
  static fields=[["cpu_entity","CPU"],["memory_entity","Arbeitsspeicher"],["disk_entity","Speicher"],["temperature_entity","Temperatur"],["uptime_entity","Laufzeit"]];
  static suits(h,id){return domainOf(id)==="update"||(/processor_use|memory_use|disk_use|system_monitor|uptime/.test(id)&&domainOf(id)==="sensor");}
  level(st){return summaryAvailable(st)?this._percent("cpu_entity"):undefined;}
  stateText(st){return summaryAvailable(st)&&!this._c.state_content&&domainOf(st.entity_id)==="update"?(st.state==="on"?"Update verfügbar":"Aktuell"):this._state(st);}
  activeColor(st){return domainOf(st.entity_id)==="update"&&st.state==="on"?"amber":undefined;}
}
class KachelMuell extends KachelDeviceSummary {static color="green";static symbol="mdi:trash-can-outline";static fields=[["next_date_entity","Abholung"],["days_entity","Tage bis Abholung"],["waste_type_entity","Abfallart"]];static suits(h,id){return /muell|müll|abfall|waste|trash/.test(id)&&["sensor","calendar"].includes(domainOf(id));}}
class KachelPaket extends KachelDeviceSummary {static color="blue";static symbol="mdi:package-variant-closed";static fields=[["delivery_entity","Zustellung"],["carrier_entity","Dienstleister"],["tracking_entity","Sendungsnummer"],["progress_entity","Fortschritt"]];static suits(h,id){return /parcel|package|paket|shipment/.test(id)&&domainOf(id)==="sensor";}level(st){return summaryAvailable(st)?this._percent("progress_entity"):undefined;}}
class KachelVerkehr extends KachelDeviceSummary {static color="orange";static symbol="mdi:traffic-light";static fields=[["travel_time_entity","Fahrzeit"],["distance_entity","Entfernung"],["delay_entity","Verzögerung"],["destination_entity","Ziel"]];static suits(h,id){return /travel_time|fahrzeit|commute|traffic/.test(id)&&domainOf(id)==="sensor";}}
class KachelBatterie extends KachelDeviceSummary {static color="green";static symbol="mdi:battery";static fields=[];static suits(h,id){return domainOf(id)==="sensor"&&h?.states[id]?.attributes?.device_class==="battery";}level(st){if(!summaryAvailable(st))return;const vals=[st,...(this._c.info_entities||[]).map(id=>this._valid(id))].filter(v=>v&&v.attributes?.unit_of_measurement==="%").map(v=>numOf(v.state)).filter(n=>n!==undefined);return vals.length?Math.max(0,Math.min(100,...vals)):undefined;}stateText(st){const p=this.level(st);return summaryAvailable(st)&&!this._c.state_content&&p!==undefined?(this._c.info_entities?.length?"Niedrigster: ":"")+Math.round(p)+" %":this._state(st);}activeColor(st){const p=this.level(st);return p!==undefined&&p<=20?"amber":undefined;}}
class KachelNetzwerk extends KachelDeviceSummary {static color="blue";static symbol="mdi:router-wireless";static fields=[["download_entity","Download"],["upload_entity","Upload"],["latency_entity","Latenz"],["clients_entity","Geräte"]];static suits(h,id){return /speedtest|router|network|internet/.test(id)&&["sensor","binary_sensor"].includes(domainOf(id));}}
class KachelPflanze extends KachelDeviceSummary {static color="green";static symbol="mdi:sprout-outline";static fields=[["moisture_entity","Bodenfeuchte"],["temperature_entity","Temperatur"],["light_entity","Licht"],["battery_entity","Akku"]];static suits(h,id){return /plant|pflanze|soil_moisture/.test(id)&&["sensor","plant"].includes(domainOf(id));}level(st){return summaryAvailable(st)?this._percent("moisture_entity"):undefined;}}

const ALARM_MODES = { armed_home: ["Zuhause", "arm_home", "mdi:home"], armed_away: ["Abwesend", "arm_away", "mdi:shield-lock"],
  armed_night: ["Nacht", "arm_night", "mdi:weather-night"], armed_vacation: ["Urlaub", "arm_vacation", "mdi:airplane"], disarmed: ["Unscharf", "disarm", "mdi:shield-off"] };
class KachelAlarm extends KachelInfo {
  static domains = ["alarm_control_panel"];
  static color = "green";
  static icons = {};
  static defaults = { state_content: ["state"], show_bar: true, show_buttons: false, arm_mode: "arm_away", arm_icon: "mdi:shield-lock", disarm_icon: "mdi:shield-off" };
  iconName() { return this._c.icon || "mdi:shield"; }
  static schema(c) {
    return [{ name: "show_buttons", selector: { boolean: {} } },
      ...(c.show_buttons ? [{ name: "alarm_modes", selector: { select: { multiple: true, mode: "dropdown", options: Object.entries(ALARM_MODES).map(([value, [label]]) => ({ value, label })) } } }] : []),
      ...(c.show_buttons && c.alarm_modes?.length ? c.alarm_modes.filter((m) => ALARM_MODES[m]).map((m) => ({ name: `${m}_icon`, selector: { icon: {} } })) : c.show_buttons ? [{ name: "arm_mode", selector: { select: { mode: "dropdown", options: [
        { value: "arm_away", label: "Abwesend" }, { value: "arm_home", label: "Zu Hause" }, { value: "arm_night", label: "Nacht" }, { value: "arm_vacation", label: "Urlaub" }] } } },
      { type: "grid", name: "", schema: [{ name: "arm_icon", selector: { icon: {} } }, { name: "disarm_icon", selector: { icon: {} } }] }] : [INFO_FIELD])];
  }
  glowing(st) { return st.state !== "disarmed" && !GONE.includes(st.state); }
  activeColor(st) {
    if (st.state === "triggered") return "red";
    if (["arming", "pending", "disarming"].includes(st.state)) return "amber";
    return COLORS[this._c.color] ? undefined : "green";
  }
  buttons(st) {
    const c = this._c, off = st.state === "disarmed", gone = GONE.includes(st.state), id = st.entity_id;
    if (!c.show_buttons) return this.infos();
    const more = () => fire(this, "hass-more-info", { entityId: id });   // Code-Eingabe übernimmt Home Assistant
    const go = (service, code, ask) => () => (code ? more() : this.action({ entity: id, tap_action: { action: "perform-action",
      perform_action: `alarm_control_panel.${service}`, target: { entity_id: id }, ...(ask ? { confirmation: { text: ask } } : {}) } }));
    if (c.alarm_modes?.length) return c.alarm_modes.filter((m) => ALARM_MODES[m]).map((m) => {   // ein Button je Modus, der aktuelle ist ausgegraut
      const [label, service, icon] = ALARM_MODES[m], now = st.state === m, dis = m === "disarmed";
      return { id: m, icon: c[`${m}_icon`] || icon, label, dim: now, disabled: gone || now,
        tap: go(`alarm_${service}`, st.attributes.code_format && (dis || st.attributes.code_arm_required !== false), dis && `${this._name(st)} wirklich unscharf schalten?`) };
    });
    return [
      { id: "a", icon: c.arm_icon, label: "Scharf schalten", dim: !off, disabled: gone || !off,
        tap: go(`alarm_${c.arm_mode}`, st.attributes.code_format && st.attributes.code_arm_required !== false) },
      { id: "d", icon: c.disarm_icon, label: "Unscharf schalten", dim: off, disabled: gone || off,
        tap: go("alarm_disarm", st.attributes.code_format, `${this._name(st)} wirklich unscharf schalten?`) }];
  }
}

/* --- Timer, auch Sensoren mit Fertig-Zeitpunkt (z. B. Waschmaschine) --- */
const secondsOf = (x) => String(x || "").split(":").reduce((a, v) => a * 60 + (+v || 0), 0);
const spanOf = (x) => {
  const t = Math.max(0, Math.round(x)), h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, p = (v) => String(v).padStart(2, "0");
  return h ? `${h}:${p(m)}:${p(t % 60)}` : `${m}:${p(t % 60)}`;
};
class KachelTimer extends KachelInfo {
  static domains = ["timer", "sensor"];
  static color = "amber";
  static icons = { start_icon: "local:control-play", pause_icon: "local:control-pause" };
  static defaults = { start_icon: "mdi:play", pause_icon: "mdi:pause", cancel_icon: "mdi:stop", show_bar: true };
  static suits(hass, id) { return domainOf(id) === "timer" || (domainOf(id) === "sensor" && hass?.states[id]?.attributes.device_class === "timestamp"); }
  static getStubConfig(hass) { return this.preset(hass, Object.keys(hass?.states || {}).find((id) => domainOf(id) === "timer") || ""); }
  static schema(c) {
    return domainOf(c.entity) === "sensor" ? [{ name: "show_bar", selector: { boolean: {} } },
      ...(c.show_bar === false ? [] : [{ name: "progress_entity", selector: { entity: { domain: "sensor" } } },
        ...(c.progress_entity ? [] : [{ name: "total_minutes", selector: { number: { min: 1, mode: "box", unit_of_measurement: "min" } } }])]), INFO_FIELD]
      : [{ name: "show_bar", selector: { boolean: {} } }, { type: "grid", name: "", schema: ["start_icon", "pause_icon", "cancel_icon"].map((name) => ({ name, selector: { icon: {} } })) }];
  }
  connectedCallback() { super.connectedCallback(); this._tick(); }
  disconnectedCallback() { clearInterval(this._every); this._every = undefined; }
  watched() { return [...super.watched(), this._c.progress_entity]; }
  get edge() { return this.wide || domainOf(this._c.entity) === "timer"; }
  /* Anteil der abgelaufenen Zeit */
  level(st) {
    const a = st.attributes, t = this._end(st);
    if (domainOf(st.entity_id) === "sensor") {
      if (!this._runs(st)) return undefined;
      const p = numOf(this.is(this._c.progress_entity)), total = (numOf(this._c.total_minutes) || 0) * 60;
      return p !== undefined ? Math.min(100, Math.max(0, p)) : total ? Math.min(100, Math.max(0, 100 - (t - Date.now()) / 10 / total)) : undefined;
    }
    const total = secondsOf(a.duration), rest = st.state === "paused" ? secondsOf(a.remaining) : st.state === "active" && t ? Math.max(0, (t - Date.now()) / 1000) : undefined;
    return rest === undefined || !total ? undefined : Math.min(100, Math.max(0, 100 - (rest / total) * 100));
  }
  _end(st) {
    const e = domainOf(st.entity_id) === "timer" ? (st.state === "active" ? st.attributes.finishes_at : undefined) : st.state;
    const t = e ? +new Date(e) : NaN;
    return Number.isNaN(t) ? undefined : t;
  }
  _runs(st) { const t = this._end(st); return t !== undefined && t > Date.now(); }
  active(st) { return st.state === "paused" || this._runs(st); }
  glowing(st) { return domainOf(st.entity_id) === "timer" ? st.state === "active" : this._runs(st); }
  activeColor() { return COLORS[this._c.color] ? undefined : "amber"; }
  stateText(st) {
    if (this._c.state_content) return this.contentText(st, this._c.state_content);
    const t = this._end(st), a = st.attributes;
    if (st.state === "unavailable") return this._hass.formatEntityState(st);
    if (domainOf(st.entity_id) === "sensor") {
      if (t === undefined) return "Nicht aktiv";
      return t > Date.now() ? `Noch ${spanOf((t - Date.now()) / 1000)} · ${this._until(t)}` : `Fertig seit ${dayNo(new Date(t)) === dayNo(new Date()) ? clockOf(new Date(t), this.lang) : dayOf(new Date(t), this.lang)}`;
    }
    if (st.state === "active") return t === undefined ? "Läuft" : `Noch ${spanOf((t - Date.now()) / 1000)} · ${this._until(t)}`;
    if (st.state === "paused") return `Pausiert · ${spanOf(secondsOf(a.remaining))}`;
    return `Bereit · ${spanOf(secondsOf(a.duration))}`;
  }
  _until(t) { const d = new Date(t); return dayNo(d) === dayNo(new Date()) ? `bis ${clockOf(d, this.lang)}` : `bis ${dayOf(d, this.lang)}, ${clockOf(d, this.lang)}`; }
  buttons(st) {
    if (domainOf(st.entity_id) !== "timer") return [this.meter(st), ...this.infos()];
    const c = this._c, on = st.state === "active", idle = st.state === "idle", gone = GONE.includes(st.state), id = { entity_id: st.entity_id };
    return [
      { id: "s", icon: on ? c.pause_icon : c.start_icon, label: on ? "Pause" : "Starten", dim: gone, disabled: gone, tap: () => this.call(`timer.${on ? "pause" : "start"}`, {}, id) },
      { id: "x", icon: c.cancel_icon, label: "Abbrechen", dim: gone || idle, disabled: gone || idle, tap: () => this.call("timer.cancel", {}, id) }];
  }
  _update(force) {
    const before = this._last;
    super._update(force);
    if (this._hass && this._c && (force || before !== this._last)) this._tick();
  }
  /* Sekundentakt nur, solange wirklich etwas läuft */
  _tick() {
    clearInterval(this._every);
    this._every = undefined;
    const st = this._hass && this._c && this.st(this._c.entity);
    if (!this._e) return;
    const draw = () => {
      this._line(st);
      const m = this.meter(st), el = m && this._e.buttons.querySelector(".meter i");
      if (el) el.style.transform = `translateX(${(m.meter - 100).toFixed(2)}%)`;
      const [big, small] = this.lines(st);
      this._e.name.textContent = big;
      this._e.state.textContent = small;
    };
    if (!st) return;
    draw();
    if (this.isConnected && this._runs(st)) this._every = setInterval(() => { if (this._runs(st)) draw(); else this._update(true); }, 1000);
  }
}

/* --- Kalender --- */
const SIZE_FIELD = { name: "size", selector: { select: { mode: "box", options: [
  { value: "small", label: "Kachel (halbe Breite)" }, { value: "wide", label: "Breit (volle Breite)" }] } } };
/* gemeinsame Basis für Karten, die klein oder breit sein können */
class KachelFlex extends KachelInfo {
  get _big() { return this._c?.size === "wide" && !this.wide; }
  getGridOptions() { return this._big ? { columns: 12, rows: "auto", min_columns: 6 } : super.getGridOptions(); }
  setConfig(config) { super.setConfig(config); this._span(); if (this.isConnected) this._start(); }
  connectedCallback() { super.connectedCallback(); this._span(); this._start(); }
  _span() {
    const box = this.parentElement;
    if (this._c && box?.localName === "hui-card") box.style.gridColumn = this._big ? "1 / -1" : "";
  }
  _start() {}
}

class KachelKalender extends KachelFlex {
  static domains = ["calendar"];
  static color = "blue";
  static defaults = { size: "small", count: 4, days: 14 };
  static schema(c) {
    return [...(c.layout === "horizontal" ? [] : [SIZE_FIELD]), { name: "extra_calendars", selector: { entity: { domain: "calendar", multiple: true } } },
      { type: "grid", name: "", schema: [...(c.size === "wide" && c.layout !== "horizontal" ? [{ name: "count", selector: { number: { min: 1, max: 15, mode: "box" } } }] : []),
        { name: "days", selector: { number: { min: 1, max: 365, mode: "box", unit_of_measurement: "Tage" } } }] }];
  }
  _ids() { return [...new Set([this._c.entity, ...(this._c.extra_calendars || [])])].filter((id) => this.st(id)); }
  watched() { return this._c.extra_calendars || []; }
  glowing() { const n = this._next()[0]; return !!n && n.from <= Date.now(); }
  active() { return this._next().length > 0; }
  activeColor() { return COLORS[this._c.color] ? undefined : "blue"; }
  _build() {
    super._build();
    this._e.list = document.createElement("div");
    this._e.list.className = "list";
    this._e.list.hidden = true;
    this._e.buttons.after(this._e.list);
    this._e.note = document.createElement("div");
    this._e.note.className = "note";
    this._e.state.after(this._e.note);
  }
  _start() {
    clearInterval(this._every);
    this._every = setInterval(() => { if (!document.hidden) this._load(); }, 600000);
    this._load();
  }
  disconnectedCallback() { clearInterval(this._every); }
  async _load() {
    if (!this._hass?.callApi || !this._c) return;
    const ids = this._ids(), key = `${ids}|${this._c.days}`, from = new Date(), to = new Date(+from + (numOf(this._c.days) || 14) * 86400000);
    const q = `start=${encodeURIComponent(from.toISOString())}&end=${encodeURIComponent(to.toISOString())}`;
    this._loadKey = key;
    const got = await Promise.all(ids.map((id) => this._hass.callApi("GET", `calendars/${id}?${q}`).catch(() => null)));
    if (this._loadKey !== key) return;
    this._error = ids.length > 0 && got.every((x) => x === null);
    const at = (x, all) => (all ? new Date(`${x}T00:00:00`) : new Date(x));
    this._events = got.flatMap((x) => x || []).map((ev) => {
      const a = ev.start?.dateTime || ev.start?.date || ev.start, b = ev.end?.dateTime || ev.end?.date || ev.end, all = /^\d{4}-\d\d-\d\d$/.test(a);
      return { text: ev.summary || "Ohne Titel", all, from: +at(a, all), to: +at(b, all) };
    }).filter((ev) => !Number.isNaN(ev.from)).sort((a, b) => a.from - b.from);
    this._update(true);
  }
  _next() { return (this._events || []).filter((ev) => ev.to > Date.now()); }
  _when(ev) {
    const d = new Date(ev.from);
    if (ev.from <= Date.now()) return ev.all ? "Heute" : `Bis ${clockOf(new Date(ev.to), this.lang)}`;
    return ev.all ? dayOf(d, this.lang) : `${dayOf(d, this.lang)}, ${clockOf(d, this.lang)}`;
  }
  stateText(st) {
    if (this._error || st.state === "unavailable") return "Nicht erreichbar";
    if (!this._events) return "Wird geladen …";
    const n = this._next();
    if (!n.length) return `Keine Termine in ${numOf(this._c.days) || 14} Tagen`;
    return this._big ? (n.length === 1 ? "1 Termin" : `${n.length} Termine`) : this.wide ? `${this._when(n[0])} · ${n[0].text}` : n[0].text;
  }
  buttons() { return []; }
  _update(force) {
    const ids = this._hass && this._c ? this._ids().map((id) => this.st(id)) : [];
    const changed = this._seen && ids.some((x, i) => x !== this._seen[i]);
    this._seen = ids;
    super._update(force);
    if (!this._e?.list) return;
    const first = !this._big && !this.wide && this._hass && this._c ? this._next()[0] : undefined;
    this._e.note.textContent = first ? this._when(first) : "";
    this._e.note.hidden = !first;
    const n = this._big ? this._next().slice(0, Math.max(1, numOf(this._c.count) || 4)) : [], sig = JSON.stringify(n.map((ev) => [this._when(ev), ev.text]));
    this._e.list.hidden = !n.length;
    if (sig !== this._listSig) {
      this._listSig = sig;
      this._e.list.replaceChildren(...n.map((ev) => {
        const row = document.createElement("div"), a = document.createElement("span"), b = document.createElement("span");
        a.textContent = this._when(ev); b.textContent = ev.text;
        row.append(a, b);
        return row;
      }));
    }
    if (changed || (ids.length && !this._events && !this._loadKey && this.isConnected)) this._load();
  }
}

/* --- Kamera: Standbild, das sich regelmäßig erneuert; Livebild beim Antippen --- */
class KachelKamera extends KachelFlex {
  setConfig(config) { super.setConfig(config?.layout === "horizontal" ? { show_picture: true, ...config } : config); }
  static domains = ["camera"];
  static color = "blue";
  static defaults = { state_content: ["state"], size: "wide", refresh: 10, show_picture: false, button_icon: "mdi:video" };
  static schema(c) { return c.layout === "horizontal" ? [{ name: "button_action", selector: { ui_action: { default_action: "none" } } }, ...(c.button_action?.action&&c.button_action.action!=="none"?[{ name: "button_icon", selector: { icon: {} } }]:[])] : [SIZE_FIELD, { name: "refresh", selector: { number: { min: 2, max: 300, mode: "box", unit_of_measurement: "s" } } }]; }
  activeColor() { return COLORS[this._c.color] ? undefined : "blue"; }
  glowing(st) { return st.state === "recording"; }
  buttons(st) {
    return [this.wide && this._has("button_action") && { id: "own", icon: this._c.button_icon, label: "Ausführen",
      tap: () => this.action({ entity: st.entity_id, tap_action: this._c.button_action }) }];
  }
  _build() {
    super._build();
    const cam = document.createElement("div");
    cam.className = "cam";
    cam.innerHTML = `<img alt="" hidden><div class="none">Bild wird geladen …</div>`;
    this._e.buttons.after(cam);
    Object.assign(this._e, { cam, shot: cam.firstChild, none: cam.lastChild });
  }
  _start() {
    this._card?.classList.toggle("photo", !this._big && !this.wide);
    clearInterval(this._every);
    if (this.wide) return;               // Zeile: kleines Bild statt Symbol genügt
    if (!this._watch && "IntersectionObserver" in window) {
      this._watch = new IntersectionObserver((list) => { const on = list[list.length - 1].isIntersecting, was = this._seen; this._seen = on; if (on && !was) this._shoot(); });
      this._watch.observe(this);
    }
    this._every = setInterval(() => { if (!document.hidden && this._seen !== false) this._shoot(); }, Math.max(2, numOf(this._c?.refresh) || 10) * 1000);
    this._shoot();
  }
  disconnectedCallback() { clearInterval(this._every); this._watch?.disconnect(); this._watch = undefined; this._seen = undefined; }
  _update(force) {
    const before = this._last;
    super._update(force);
    if (this._hass && this._c && this.isConnected && (!before || force)) this._shoot();
  }
  _shoot() {
    const st = this._hass && this._c && this.st(this._c.entity), e = this._e, url = st?.attributes.entity_picture;
    if (!e?.cam || this.wide) return;
    if (!url || st.state === "unavailable") { e.shot.hidden = true; e.none.hidden = false; e.none.textContent = "Kamera nicht erreichbar"; return; }
    if (this._loading && Date.now() - this._loading < 15000) return;
    this._loading = Date.now();
    const img = new Image(), src = `${this._hass.hassUrl ? this._hass.hassUrl(url) : url}${url.includes("?") ? "&" : "?"}k=${Date.now()}`;
    img.onload = () => { this._loading = 0; e.shot.src = src; e.shot.hidden = false; e.none.hidden = true; };
    img.onerror = () => { this._loading = 0; if (e.shot.hidden) { e.none.hidden = false; e.none.textContent = "Kein Bild"; } };
    img.src = src;
  }
}

class KachelSzene extends KachelBase {
  static domains = ["script", "scene", "button", "input_button", "automation"];
  static suits(hass, id) { return super.suits(hass, id) && domainOf(id) !== "automation"; }
  static color = "amber";
  static defaults = { state_content: ["area_name"], button_text: "Starten", button_icon: "mdi:play-circle-outline", allow_stop: false };
  static icons = { button_icon: "local:trigger" };
  static schema(c) {
    return c.layout === "horizontal" ? [{ name: "button_icon", selector: { icon: {} } }] : [{ type: "grid", name: "", schema: [
      { name: "button_text", selector: { text: {} } },
      { name: "allow_stop", selector: { boolean: {} } }] }];
  }
  buttons(st) {
    const id = { entity_id: st.entity_id }, d = domainOf(st.entity_id);
    const stop = (this._c.allow_stop || this.wide) && d === "script" && st.state === "on";
    const svc = d === "automation" ? "automation.trigger" : d.endsWith("button") ? `${d}.press` : `${d}.turn_on`;
    const text = stop ? "Stoppen" : this._c.button_text;
    return [{ ...(this.wide ? { id: "si", icon: this._c.button_icon } : { id: "s", text }), label: text, disabled: st.state === "unavailable", dim: st.state === "unavailable",
      tap: () => !stop && this._c.button_action ? this.action({ entity: st.entity_id, tap_action: this._c.button_action }) : this.call(stop ? "script.turn_off" : svc, {}, id) }];
  }
}

class KachelRollo extends KachelBase {
  static icons = { up_icon: "local:arrow-up-2", down_icon: "local:arrow-down-2" };
  static domains = ["cover"];
  static color = "purple";
  static defaults = { state_content: ["state", "current_position"], glow_when: "not_open", up_icon: "mdi:arrow-up", down_icon: "mdi:arrow-down" };
  static schema() {
    return [
      { name: "glow_when", selector: { select: { mode: "dropdown", options: [
        { value: "not_open", label: "Nicht ganz offen" }, { value: "closed", label: "Ganz geschlossen" }, { value: "open", label: "Offen" }] } } },
      { type: "grid", name: "", schema: [
        { name: "up_icon", selector: { icon: {} } }, { name: "down_icon", selector: { icon: {} } }] },
      { name: "covers", selector: { entity: { multiple: true, domain: "cover" } } }];
  }
  watched() { return this._c.covers || []; }
  /* „not_open“: sobald etwas geschlossen ist, wie bei MYHS Zentral */
  glowing(st) {
    if (this._c.glow_when !== "not_open") return st.state === this._c.glow_when;
    if (GONE.includes(st.state)) return false;
    const p = st.attributes.current_position;
    return p != null ? p < 100 : st.state !== "open";
  }
  buttons(st) {
    const own = (this._c.covers || []).map((x) => this.st(x)).filter(Boolean), all = own.length ? own : [st];   // Gruppe: einzelne Antriebe beachten
    const id = { entity_id: st.entity_id }, ids = { entity_id: all.map((x) => x.entity_id) };
    const moving = all.some((x) => ["opening", "closing"].includes(x.state));
    const top = all.every((x) => x.state === "open" && (x.attributes.current_position == null || x.attributes.current_position >= 100)), bottom = all.every((x) => x.state === "closed");
    const go = (s) => () => this.call(`cover.${moving ? "stop_cover" : s}`, {}, moving ? ids : id);
    return [
      { id: "u", icon: this._c.up_icon, label: moving ? "Stopp" : "Hoch", dim: top, disabled: top, tap: go("open_cover") },
      { id: "d", icon: this._c.down_icon, label: moving ? "Stopp" : "Runter", dim: bottom, disabled: bottom, tap: go("close_cover") }];
  }
}

class KachelSchloss extends KachelBase {
  setConfig(config) { super.setConfig(config?.button_icon && !config.unlock_icon ? { ...config, unlock_icon: config.button_icon } : config); }
  static icons = { icon: "local:door-lock", lock_icon: "local:lock-close-1", unlock_icon: "local:lock-open-1" };
  static domains = ["lock"];
  static color = "green";
  static defaults = { state_content: ["state"], lock_icon: "mdi:lock", unlock_icon: "mdi:lock-open-variant", confirm_lock: false, confirm_unlock: true };
  static schema() {
    return [{ type: "grid", name: "", schema: [
      { name: "lock_icon", selector: { icon: {} } }, { name: "unlock_icon", selector: { icon: {} } },
      { name: "confirm_lock", selector: { boolean: {} } }, { name: "confirm_unlock", selector: { boolean: {} } }] }];
  }
  glowing(st) { return ["locked", "locking", "unlocking"].includes(st.state); }
  buttons(st) {
    const id = { entity_id: st.entity_id }, name = this._name(st);
    const go = (s, ask, word) => () => (ask
      ? this.action({ entity: st.entity_id, tap_action: { action: "perform-action", perform_action: `lock.${s}`, target: id,
        confirmation: { text: `${name} wirklich ${word}?` } } })
      : this.call(`lock.${s}`, {}, id));
    return [
      { id: "l", icon: this._c.lock_icon, label: "Verriegeln", dim: st.state === "locked", tap: go("lock", this._c.confirm_lock, "verriegeln") },
      { id: "u", icon: this._c.unlock_icon, label: "Entriegeln", dim: st.state === "unlocked", tap: go("unlock", this._c.confirm_unlock, "entriegeln") }];
  }
}

// Keep label overflow/animation identical on audio and TV cards.
class KachelScrollingMedia extends KachelBase {
  _build() {
    super._build();
    const e = this._e;
    for (const key of ["name", "state"]) {
      const box = e[key], text = document.createElement("span");
      box.classList.add("audio-pan-line");
      text.className = "audio-pan-text";
      box.replaceChildren(text);
      e[key + "PanText"] = text;
    }
    this._observeAudioLabels();
  }
  connectedCallback() {
    super.connectedCallback();
    this._observeAudioLabels();
  }
  disconnectedCallback() { this._audioPanObserver?.disconnect(); }
  _observeAudioLabels() {
    if (!this.isConnected || !this._e || typeof ResizeObserver !== "function") return;
    this._audioPanObserver ||= new ResizeObserver(() => this._measureAudioLabels());
    for (const key of ["name", "state", "mediaTrack", "mediaTitle", "mediaArtist", "mediaArtistText"]) {
      const el = this._e[key];
      if (el) this._audioPanObserver.observe(el);
    }
    for (const key of ["namePanText", "statePanText"]) if (this._e[key]) this._audioPanObserver.observe(this._e[key]);
  }
  _renderLabels(big, small, mark) {
    const e = this._e;
    if (!e.namePanText || !e.statePanText) return super._renderLabels(big, small, mark);
    myhsPanText(e.name, e.namePanText, big);
    myhsPanText(e.state, e.statePanText, small);
    // Defer until hidden/visible and layout have been updated, including when a card reconnects.
    if (!this._audioPanPending) {
      this._audioPanPending = true;
      requestAnimationFrame(() => { this._audioPanPending = false; this._measureAudioLabels(); });
    }
  }
  _measureAudioLabels() {
    const e = this._e;
    if (!e) return;
    myhsMeasurePan(e.name, e.namePanText);
    myhsMeasurePan(e.state, e.statePanText);
    myhsMeasurePan(e.mediaArtist, e.mediaArtistText);
    myhsMeasurePan(e.mediaTrack, e.mediaTitle);
  }
}

class KachelAudio extends KachelScrollingMedia {
  static icons = { icon: "local:music-note", play_icon: "local:control-play", pause_icon: "local:control-pause", down_icon: "local:volume-down", up_icon: "local:volume-up" };
  static domains = ["media_player"];
  static color = "cyan";
  static defaults = { state_content: ["state", "volume_level"], source_when_idle: true, show_volume: true, show_title: true,
    play_icon: "mdi:play", pause_icon: "mdi:pause", down_icon: "mdi:volume-minus", up_icon: "mdi:volume-plus" };
  _muteTargets(ids) { return [...new Set(ids)].filter(id => myhsCanMute(this.st(id))); }
  _toggleMute(ids) {
    const targets = this._muteTargets(ids);
    if (!targets.length) return;
    const is_volume_muted = !targets.every(id => this.attr(id, "is_volume_muted") === true);
    this.call("media_player.volume_mute", { is_volume_muted }, { entity_id: targets.length === 1 ? targets[0] : targets });
  }
  _louder(ids) {
    const ready=[...new Set(ids)].filter(id=>this.st(id)&&!GONE.includes(this.st(id).state));
    const muted=this._muteTargets(ready).filter(id=>this.attr(id,"is_volume_muted")===true);
    if(muted.length)return this.call("media_player.volume_mute",{is_volume_muted:false},{entity_id:muted.length===1?muted[0]:muted});
    if(ready.length)return this.call("media_player.volume_up",{},{entity_id:ready.length===1?ready[0]:ready});
  }
  _muteButton(ids) {
    const targets = this._muteTargets(ids), muted = targets.length > 0 && targets.every(id => this.attr(id, "is_volume_muted") === true);
    return { icon: this._c.down_icon,
      label: targets.length ? (muted ? "Leiser (halten: Ton einschalten)" : "Leiser (halten: stummschalten)") : "Leiser",
      hold: targets.length ? () => this._toggleMute(ids) : undefined };
  }
  /* Ohne ladbares Cover: Senderlogo (optional online), Dienstbild, Ersatzbild – erst danach das Symbol */
  _cardPicture(st, h) {
    const c = this._c, a = st.attributes, own = myhsPicUrls([a.entity_picture_local, a.entity_picture], h);
    // Ohne gemeldetes Bild gilt das Ersatzbild nur bei Wiedergabe und nicht für TV/Line-In.
    if (!own.length && (!["playing", "paused", "buffering", "on"].includes(st.state) ||
      /^x-(?:sonos-htastream|rincon-stream):/i.test(myhsArtText(a.media_content_id)) || /^(?:tv|hdmi|line[ -]?in)$/i.test(myhsArtText(a.source)))) return undefined;
    const states = own.map((url) => myhsPic(url).state);
    if (states.includes("ok")) return this._pickPicture(own);
    const radio = !!myhsRadioTrack(a)?.radio, name = myhsArtText(a.media_channel) || (radio ? myhsArtText(a.source) : "");
    let logos = [];
    if (radio && name && c.station_logo_lookup === true && !states.includes("load")) {
      const entry = myhsStationLogoEntry(name, h);
      logos = entry?.urls || [];
      if (entry?.pending && this._logoPending !== entry.pending) {
        this._logoPending = entry.pending;
        entry.pending.then(() => this._pictureReady());
      }
    }
    return this._pickPicture([...own, ...myhsPicUrls([...logos, ...myhsSharedCovers(a, c, radio, h, this._pictureReady)], h)]);
  }
  /* Bei Wiedergabe Sender (Radio) bzw. Titel statt „Wiedergabe“ */
  stateText(st) {
    const a = st.attributes, t = this._c.show_title && st.state === "playing" ? a.media_channel || a.media_title : "";
    if (!t) return super.stateText(st);
    return [].concat(this._c.state_content ?? "state").map((k) => (k === "state" ? t : this.contentText(st, [k], false))).filter(Boolean).join(" · ");
  }
  static schema(c, hass) {
    const list = hass?.states[c.entity]?.attributes.source_list || [];
    return [
      { name: "show_volume", selector: { boolean: {} } },
      { name: "show_title", selector: { boolean: {} } },
      ...(c.layout === "horizontal" ? [] : [{ name: "source_when_idle", selector: { boolean: {} } }]),
      ...(c.layout !== "horizontal" && c.source_when_idle !== false
        ? [{ name: "sources", selector: { select: { multiple: true, mode: "dropdown", custom_value: true, options: list } } }] : []),
      ...(c.show_picture === false ? [] : [{ name: "station_logo_lookup", selector: { boolean: {} } }]),
      { type: "expandable", name: "", flatten: true, title: "Gruppe (gemeinsam steuern)", icon: "mdi:speaker-multiple", schema: [
        { name: "control_entity", selector: { entity: { domain: "media_player" } } },
        { name: "extra_entities", selector: { entity: { domain: "media_player", multiple: true } } }] },
      { type: "expandable", name: "", flatten: true, title: "Button-Symbole", icon: "mdi:gesture-tap-button", schema: [
        { type: "grid", name: "", schema: ["play_icon", "pause_icon", ...(c.show_volume!==false?["down_icon","up_icon"]:[])].map((name) => ({ name, selector: { icon: {} } })) }] }];
  }
  watched() { return [this._c.control_entity, ...(this._c.extra_entities || [])]; }
  glowing(st) { return st.state === "playing"; }
  buttons(st) {
    const c = this._c, lead = c.control_entity || c.entity;
    const all = st.attributes.source_list || [];
    if (!this.wide && st.state === "idle" && c.source_when_idle && all.length) {
      return [{ id: "src", options: c.sources?.length ? c.sources : all, value: st.attributes.source, label: "Quelle",
        choose: (source) => this.call("media_player.select_source", { source }, { entity_id: c.entity }) }];
    }
    const ids = [...new Set([lead, ...(c.extra_entities || [])])];
    const id = { entity_id: ids.length > 1 ? ids : ids[0] };
    const play = this.is(lead) === "playing", vol = this.attr(lead, "volume_level");
    return [
      { id: "p", icon: play ? c.pause_icon : c.play_icon, label: play ? "Pause" : "Wiedergabe", tap: () => this.call("media_player.media_play_pause", {}, id) },
      ...(!c.show_volume || (this.wide && !play) ? [] : [   // horizontal: leiser/lauter nur bei Wiedergabe
      { id: "-", ...this._muteButton(ids), dim: !play || vol === 0, tap: () => this.call("media_player.volume_down", {}, id) },
      { id: "+", icon: c.up_icon, label: "Lauter", dim: !ids.some(id=>this.attr(id,"is_volume_muted")===true) && (!play || vol === 1), tap: () => this._louder(ids) }])];
  }
}

/* --- Breite Media-Karte: Cover, Titel, Fortschritt, Titelsprung, Lautstärkeregler --- */
class KachelPlayer extends KachelAudio {
  static fixed = true;                  // immer volle Breite, keine Wahl Kachel/Zeile
  static icons = KachelAudio.icons;
  static defaults = { ...KachelAudio.defaults, icon: "mdi:music", show_area: true, show_room: false, previous_icon: "mdi:skip-previous", next_icon: "mdi:skip-next",
    show_shuffle: true, show_repeat: true, show_album: true,
    volume_style: "buttons", show_skip: false, show_source: true, source_icon: "mdi:radio" };
  static schema(c, hass) {
    const list = hass?.states[c.entity]?.attributes.source_list || [];
    return [
      { name: "favorites", selector: { select: { multiple: true, reorder: true, mode: "dropdown", custom_value: true, options: list } } },
      { type: "grid", name: "", schema: [{ name: "show_shuffle", selector: { boolean: {} } }, { name: "show_repeat", selector: { boolean: {} } }, { name: "show_album", selector: { boolean: {} } }] },
      { name: "volume_style", selector: { select: { mode: "box", options: [
        { value: "buttons", label: "Leiser/Lauter-Buttons" }, { value: "slider", label: "Schieberegler" }] } } },
      { type: "grid", name: "", schema: [{ name: "show_source", selector: { boolean: {} } }, { name: "show_skip", selector: { boolean: {} } }, { name: "show_room", selector: { boolean: {} } }] },
      ...super.schema({ ...c, layout: undefined, source_when_idle: c.show_source }, hass).filter((x) => !["source_when_idle", "show_title"].includes(x.name)).map((x) => (x.title !== "Button-Symbole" ? x : { ...x, schema: [
      { type: "grid", name: "", schema: ["play_icon", "pause_icon", ...(c.show_volume!==false&&c.volume_style!=="slider"?["down_icon","up_icon"]:[]), ...(c.show_source!==false?["source_icon"]:[]), ...(c.show_skip ? ["previous_icon", "next_icon"] : [])].map((name) => ({ name, selector: { icon: {} } })) }] }))];
  }
  get wide() { return false; }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
  connectedCallback() {                 // in einer Raster-Karte über alle Spalten gehen
    super.connectedCallback?.();
    const box = this.parentElement;
    if (box?.localName === "hui-card") box.style.gridColumn = "1 / -1";
    this._tick();
    // Mindesthöhe der breiten Karte: mehr Platz unter der Wiedergabezeit, ohne Inhalte abzuschneiden.
    if (!this._ro && window.ResizeObserver) this._ro = new ResizeObserver(() => { this._hoehe(); this._measureMediaTitle(); });
    if (this._ro && this._card) {
      this._ro.observe(this._card);
      if (this._e?.mediaTrack) this._ro.observe(this._e.mediaTrack);
      if (this._e?.mediaTitle) this._ro.observe(this._e.mediaTitle);
    }
    this._measureMediaTitle();
  }
  _hoehe() {
    const c = this._card;
    if (!c) return;
    if (c.classList.contains("popup") || !c.classList.contains("tight") || this._raw?.layout === "horizontal") { c.style.minHeight = ""; return; }
    const gap = parseFloat(getComputedStyle(c).getPropertyValue("--ha-section-grid-column-gap")) || 8;
    const k = Math.min((c.clientWidth - gap) / 344, 1.15);
    const h = this._reference ? "170px" : `${(152.7 * k).toFixed(2)}px`;
    if (c.style.minHeight !== h) c.style.minHeight = h;
  }
  disconnectedCallback() { super.disconnectedCallback(); clearInterval(this._timer); this._timer = undefined; this._ro?.disconnect(); }
  _build() {
    super._build();
    this._card.classList.add("player");
    const foot = document.createElement("div"), vol = document.createElement("label"), bar = document.createElement("div"), sub = document.createElement("div");
    foot.className = "foot"; vol.className = "vol"; bar.className = "bar"; sub.className = "sub";
    bar.innerHTML = "<i></i>";
    const seek = document.createElement("div"), time = document.createElement("div"), extra = document.createElement("div");
    seek.className = "seek"; time.className = "time"; extra.className = "extra";
    time.innerHTML = "<span></span><span></span>";
    extra.innerHTML = `<div class="chips"></div>`;
    seek.append(bar, time);
    vol.innerHTML = `<ha-icon icon="mdi:volume-high"></ha-icon><input type="range" min="0" max="100" step="1" aria-label="Lautstärke"><span></span>`;
    this._e.buttons.replaceWith(foot);
    foot.append(this._e.buttons, vol);
    foot.before(seek);
    foot.after(extra);
    seek.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const box = bar.getBoundingClientRect(), dur = this.attr(this._c.entity, "media_duration");
      if (!dur || !seek.classList.contains("can")) return;
      const part = Math.min(1, Math.max(0, (ev.clientX - box.left) / box.width));
      this.haptic("light");
      bar.firstChild.style.transform = `scaleX(${part})`;
      this.call("media_player.media_seek", { seek_position: Math.round(part * dur) }, { entity_id: this._ids()[0] });
    });
    const mediaArtist = document.createElement("div"), mediaArtistText = document.createElement("span"), mediaTrack = document.createElement("div"), mediaTitle = document.createElement("span");
    mediaArtist.className = "media-artist"; mediaArtist.hidden = true;
    mediaArtistText.className = "media-track-text"; mediaArtist.append(mediaArtistText);
    mediaTrack.className = "media-track"; mediaTrack.hidden = true;
    mediaTitle.className = "media-track-text"; mediaTrack.append(mediaTitle);
    const mediaTopline = document.createElement("div"), mediaRoom = document.createElement("div");
    mediaTopline.className = "media-topline"; mediaRoom.className = "media-room"; mediaRoom.hidden = true;
    mediaTopline.append(mediaArtist, mediaRoom);
    const subName = document.createElement("span"), subVolume = document.createElement("span");
    subName.className = "sub-name"; subVolume.className = "sub-volume"; sub.append(subName, subVolume);
    this._e.state.after(mediaTopline, mediaTrack, sub);
    const inp = vol.querySelector("input");
    Object.assign(this._e, { seek, time, extra, bar, sub, subName, subVolume, vol, inp, mediaArtist, mediaArtistText, mediaRoom, mediaTrack, mediaTitle, num: vol.querySelector("span") });
    this._observeAudioLabels();
    inp.addEventListener("input", () => { this._drag = true; this._showVol(+inp.value); });
    inp.addEventListener("change", () => {
      this._hold = Date.now() + 1500;   // Regler springt nicht zurück, bis der neue Wert gemeldet ist
      this._drag = false;
      this.haptic("light");
      this._setVol(+inp.value / 100);
    });
  }
  _ids() { return [...new Set([this._c.control_entity || this._c.entity, ...(this._c.extra_entities || [])])]; }
  // Actual HA speaker membership is independent of the configured joint-control targets.
  _groupIds(st) {
    const group = st?.attributes?.group_members;
    if (!Array.isArray(group)) return [];
    const ids = [...new Set([st.entity_id, ...group].filter(id => typeof id === "string" && id.startsWith("media_player.")))];
    return ids.length > 1 ? ids : [];
  }
  _roomName(id) {
    if (!id) return "";
    const st = this.st(id), area = this.area(st || {entity_id:id})?.name;
    if (area) return area;
    const reg = this._hass?.entities?.[id];
    const label = st?.attributes?.friendly_name || reg?.name || reg?.original_name;
    if (label) return label.replace(/^sonos(?:[\s:_-]+|$)/i, "").trim() || label;
    const short = id.replace(/^media_player\./, "").replace(/^sonos_/, "").replace(/_/g, " ");
    return short.charAt(0).toUpperCase() + short.slice(1);
  }
  _groupRoomLabel(st) {
    return [...new Set(this._groupIds(st).map(id => this._roomName(id)).filter(Boolean))].join(" + ");
  }
  watched() { return [...new Set([...this._ids(), ...this._groupIds(this.st(this._c.entity))])]; }
  /* Gruppe: alle um denselben Betrag ändern, das Verhältnis der Lautsprecher bleibt */
  _setVol(v) {
    const ids = this._ids(), delta = v - (this.attr(ids[0], "volume_level") ?? v);
    for (const id of ids) {
      const now = id === ids[0] ? v : this.attr(id, "volume_level");
      if (now === undefined) continue;
      const volume_level = id === ids[0] ? v : Math.min(1, Math.max(0, Math.round((now + delta) * 100) / 100));
      this.call("media_player.volume_set", { volume_level }, { entity_id: id });
    }
  }
  _showVol(p) { this._e.num.textContent = p; this._e.inp.style.setProperty("--v", `${p}%`); }
  lines(st) {
    const a = st.attributes, live = !["idle", "off", "standby", ...GONE].includes(st.state);
    if (live && a.media_title) {
      const who = a.media_artist || a.media_channel || "", album = this._c.show_album && a.media_album_name !== a.media_title ? a.media_album_name : "";
      return [a.media_title, [who, album].filter(Boolean).join(" · ") || a.source || ""];
    }
    return [this._name(st), this._c.show_state ? this._hass.formatEntityState(st) : ""];
  }
  _mediaMetadata(st) {
    if (!st || this._card.classList.contains("popup") || ["idle", "off", "standby", ...GONE].includes(st.state)) return null;
    const a = st.attributes || {};
    const clean = value => typeof value === "string" ? value.trim() : "";
    const title = clean(a.media_title) || clean(a.media_channel);
    if (!title) return null;
    const artist = [a.media_channel, a.media_artist, a.source].map(clean).find(value => value && value !== title) || "";
    const album = this._c.show_album ? clean(a.media_album_name) : "";
    return { title, artist: [artist, album && album !== title && album !== artist ? album : ""].filter(Boolean).join(" · ") };
  }
  _syncMediaHeader(st) {
    const e = this._e, meta = this._mediaMetadata(st);
    // Keep the dashboard's three line slots, even if Sonos clears its metadata on stop.
    // Never present a stale song as currently playing: the middle slot falls back to HA's state.
    const stableHeader = !!st && !this._card.classList.contains("popup");
    this._card.classList.toggle("media-meta", stableHeader);
    const artist = meta?.artist || "", title = meta?.title || (stableHeader && this._c.show_state !== false ? this._hass?.formatEntityState?.(st) || st.state : "");
    e.mediaArtist.hidden = !artist;
    if (e.mediaRoom) {
      const room = stableHeader && this._c.show_room ? this._roomName(st.entity_id) : "";
      e.mediaRoom.hidden = !room;
      if (e.mediaRoom.textContent !== room) { e.mediaRoom.textContent = room; e.mediaRoom.title = room; }
    }
    e.mediaTrack.hidden = !title;
    myhsPanText(e.mediaArtist, e.mediaArtistText || e.mediaArtist, artist);
    myhsPanText(e.mediaTrack, e.mediaTitle, title);
    this._measureMediaTitle();
  }
  _measureMediaTitle() {
    const e = this._e;
    if (!e) return;
    myhsMeasurePan(e.mediaTrack, e.mediaTitle);
    myhsMeasurePan(e.mediaArtist, e.mediaArtistText);
  }
  buttons(st) {
    const c = this._c, ids = this._ids(), lead = this.st(ids[0]), a = lead?.attributes || {}, feat = a.supported_features || 0;
    const all = { entity_id: ids.length > 1 ? ids : ids[0] }, one = { entity_id: ids[0] };
    const play = lead?.state === "playing", gone = !lead || GONE.includes(lead.state), no = (bit) => !(feat & bit);
    const run = (s, target = one) => () => this.call(`media_player.${s}`, {}, target);
    const list = c.sources?.length ? c.sources : a.source_list || st.attributes.source_list || [];
    const keys = c.show_volume && c.volume_style !== "slider";
    return [
      keys && { id: "-", ...this._muteButton(ids), dim: !play || a.volume_level === 0, disabled: gone, tap: run("volume_down", all) },
      keys && { id: "+", icon: c.up_icon, label: "Lauter", dim: !ids.some(id=>this.attr(id,"is_volume_muted")===true) && (!play || a.volume_level === 1), disabled: gone, tap: () => this._louder(ids) },
      c.show_skip && { id: "b", icon: c.previous_icon, label: "Zurück", push: keys, dim: no(16), disabled: no(16), tap: run("media_previous_track") },
      { id: "p", icon: play ? c.pause_icon : c.play_icon, label: play ? "Pause" : "Wiedergabe", push: keys && !c.show_skip, dim: gone, disabled: gone,
        tap: run("media_play_pause", all) },
      c.show_skip && { id: "n", icon: c.next_icon, label: "Weiter", dim: no(32), disabled: no(32), tap: run("media_next_track") },
      c.show_source && !gone && list.length > 0 && { id: "src", icon: c.source_icon, label: "Quelle", options: list, value: a.source, keep: true,
        choose: (source) => this.call("media_player.select_source", { source }, one) }];
  }
  _update(force) {
    const before = this._last;
    super._update(force);
    if (!this._hass || !this._c || (!force && before === this._last)) return;
    const st = this.st(this._c.entity), e = this._e;
    this._syncMediaHeader(st);
    const title = st && (this._card.classList.contains("media-meta") || e.name.textContent !== this._name(st));
    const vol = this.attr(this._ids()[0], "volume_level"), keys = this._c.show_volume && this._c.volume_style !== "slider";
    const room = st && this._c.show_area ? this.area(st)?.name : "", own = title ? this._name(st) : "";
    const group = !this._card.classList.contains("popup") ? this._groupRoomLabel(st) : "";
    const label = group || [own, room && !(st && this._name(st).includes(room)) ? room : ""].filter(Boolean).join(" · ");
    const percentage = keys && typeof vol === "number" ? `${Math.round(vol * 100)} %` : "";
    e.subName.textContent = label;
    e.subVolume.textContent = percentage ? (label ? " · " : "") + percentage : "";
    e.sub.title = [label, percentage].filter(Boolean).join(" · ");
    this._card.classList.toggle("vb", !!keys);
    e.vol.hidden = keys || !this._c.show_volume || vol === undefined || vol === null;
    if (!e.vol.hidden && !this._drag) {
      clearTimeout(this._later);
      const set = () => { const v = Math.round((this.attr(this._ids()[0], "volume_level") ?? 0) * 100); if (!this._drag) { e.inp.value = v; this._showVol(v); } };
      const wait = (this._hold || 0) - Date.now();
      if (wait > 0) this._later = setTimeout(set, wait); else set();
    }
    this._extras(st);
    this._tick();
  }
  /* Lieblingssender, Zufall und Wiederholen: nur zeigen, was der Lautsprecher kann */
  _extras(st) {
    const c = this._c, id = this._ids()[0], lead = this.st(id), a = lead?.attributes || {}, feat = a.supported_features || 0;
    const live = ["playing", "paused", "buffering"].includes(lead?.state), list = [];
    const stable = !this._card.classList.contains("popup");
    // Capability flags can disappear when a player stops. Reserve known control slots
    // for this entity; unsupported/inactive controls are non-interactive.
    if (stable) {
      if (this._extraEntity !== id) { this._extraEntity = id; this._extraFeatureMask = 0; }
      this._extraFeatureMask |= feat & (32768 | 262144);
    }
    const available = stable ? this._extraFeatureMask : feat;
    if (st && !GONE.includes(st.state)) for (const source of c.favorites || []) {
      list.push({ text: source, label: source, on: live && st.attributes.source === source,
        tap: () => this.call("media_player.select_source", { source }, { entity_id: id }) });
    }
    if ((live || stable) && c.show_shuffle && (available & 32768)) list.push({ icon: "mdi:shuffle-variant", label: "Zufallswiedergabe", on: live && !!a.shuffle,
      disabled: !live || !(feat & 32768), tap: () => this.call("media_player.shuffle_set", { shuffle: !a.shuffle }, { entity_id: id }) });
    if ((live || stable) && c.show_repeat && (available & 262144)) {
      const next = { off: "all", all: "one", one: "off" }[a.repeat] || "all";
      list.push({ icon: a.repeat === "one" ? "mdi:repeat-once" : "mdi:repeat", label: "Wiederholen", on: live && !!a.repeat && a.repeat !== "off",
        disabled: !live || !(feat & 262144), tap: () => this.call("media_player.repeat_set", { repeat: next }, { entity_id: id }) });
    }
    const box = this._e.extra, chips = box.firstChild, key = list.map((x) => x.text || x.label).join("|");
    this._more = list;
    box.hidden = !list.length;
    if (box._key !== key) {
      box._key = key;
      const els = list.map((x, i) => {
        const el = document.createElement("button"), inner = document.createElement(x.icon ? "ha-icon" : "span");
        el.type = "button";
        if (x.icon) el.className = "sq"; else inner.textContent = x.text;
        el.append(inner);
        el.addEventListener("click", (ev) => { ev.stopPropagation(); if (this._more[i]?.disabled) return; this.haptic("light"); this._more[i].tap(); });
        return el;
      });
      chips.replaceChildren(...els.filter((_, i) => !list[i].icon));
      box.replaceChildren(chips, ...els.filter((_, i) => list[i].icon));
      box._els = els;
    }
    list.forEach((x, i) => {
      const el = box._els[i];
      if (x.icon) el.firstChild.icon = x.icon;
      el.classList.toggle("on", !!x.on);
      el.classList.toggle("dim", !!x.disabled);
      el.disabled = !!x.disabled;
      el.title = x.label;
      el.setAttribute("aria-label", x.label);
      el.setAttribute("aria-pressed", String(!!x.on));
    });
  }
  /* Fortschritt: Timer läuft nur während der Wiedergabe und nur, wenn die Karte sichtbar eingebaut ist */
  _tick() {
    clearInterval(this._timer);
    this._timer = undefined;
    const st = this._hass && this._c && this.st(this._c.entity), a = st?.attributes;
    if (!this._e) return;
    const on = !!a && ["playing", "paused", "buffering"].includes(st.state);
    const ok = on && a.media_duration > 0 && a.media_position != null, live = on && !ok;
    const stable = !this._card.classList.contains("popup");
    this._e.seek.hidden = !stable && !ok && !live;
    this._e.seek.classList.toggle("inactive", !on);
    this._e.seek.classList.toggle("live", live);
    this._e.seek.classList.toggle("run", live && st.state !== "paused");
    if (live) {
      this._e.seek.classList.remove("can");
      this._e.time.firstChild.textContent = "Live";
      this._e.time.lastChild.textContent = "";
    }
    if (!ok) {
      if (!live) {
        this._e.seek.classList.remove("can");
        this._e.time.firstChild.textContent = "";
        this._e.time.lastChild.textContent = "";
        this._e.bar.firstChild.style.transform = "scaleX(0)";
      }
      return;
    }
    this._e.seek.classList.toggle("can", !!((this.attr(this._ids()[0], "supported_features") || 0) & 2));
    const clock = (t) => { const x = Math.floor(t), h = Math.floor(x / 3600), m = Math.floor(x / 60) % 60, p = (v) => String(v).padStart(2, "0");
      return h ? `${h}:${p(m)}:${p(x % 60)}` : `${m}:${p(x % 60)}`; };
    this._e.time.lastChild.textContent = clock(a.media_duration);
    const draw = () => {
      const run = st.state === "playing" ? (Date.now() - new Date(a.media_position_updated_at || Date.now())) / 1000 : 0;
      const part = Math.min(1, Math.max(0, (a.media_position + run) / a.media_duration));
      this._e.bar.firstChild.style.transform = `scaleX(${part.toFixed(4)})`;
      this._e.time.firstChild.textContent = clock(part * a.media_duration);
    };
    draw();
    if (st.state === "playing" && this.isConnected) this._timer = setInterval(draw, 1000);
  }
}

class KachelTv extends KachelScrollingMedia {
  setConfig(config) {                   // frühere Schreibweise hdmi_icon / youtube_icon weiter verstehen
    if (config && (config.hdmi_icon || config.youtube_icon) && !config.source_1 && !config.source_2) {
      config = { ...config, ...(config.hdmi_icon ? { source_1: "HDMI", source_1_icon: config.hdmi_icon } : {}),
        ...(config.youtube_icon ? { source_2: "YouTube", source_2_icon: config.youtube_icon } : {}) };
    }
    super.setConfig(config);
  }
  static icons = { icon: "local:tv-screen-1", power_icon: "local:onnoff", channel_up_icon: "local:arrow-up-2", channel_down_icon: "local:arrow-down-2" };
  static domains = ["media_player"];
  static color = "blue";
  static defaults = { state_content: ["state", "source"], power_icon: "mdi:power",
    channel_up_icon: "mdi:arrow-up", channel_down_icon: "mdi:arrow-down",
    channel_up_command: "MEDIA_NEXT", channel_down_command: "MEDIA_PREVIOUS", show_source: false, source_icon: "mdi:playlist-play" };
  static schema(c, hass) {
    const list = [...(hass?.states[c.entity]?.attributes.source_list || [])];
    return [
      { name: "power_icon", selector: { icon: {} } },
      { type: "expandable", name: "", flatten: true, title: "Quellen-Buttons (wenn eingeschaltet)", icon: "mdi:import", schema: [
        ...[1, 2, 3].map((n) => ({ type: "grid", name: "", schema: [
          { name: `source_${n}`, selector: { select: { mode: "dropdown", custom_value: true, options: list } } },
          { name: `source_${n}_icon`, selector: { icon: {} } }] }))] },
      { name: "show_source", selector: { boolean: {} } },
      ...(c.show_source ? [{ name: "source_icon", selector: { icon: {} } }] : []),
      { type: "expandable", name: "", flatten: true, title: "Kanal hoch/runter (wenn eingeschaltet)", icon: "mdi:remote-tv", schema: [
        { name: "remote_device", selector: { device: { entity: { domain: "remote" } } } },
        { type: "grid", name: "", schema: [
          { name: "channel_up_command", selector: { text: {} } }, { name: "channel_down_command", selector: { text: {} } },
          { name: "channel_up_icon", selector: { icon: {} } }, { name: "channel_down_icon", selector: { icon: {} } }] }] }];
  }
  buttons(st) {
    const c = this._c, id = { entity_id: st.entity_id }, off = TV_OFF.includes(st.state), gone = st.state === "unavailable";
    const cmd = (command) => () => this.call("remote.send_command", { command }, String(c.remote_device).startsWith("remote.") ? { entity_id: c.remote_device } : { device_id: [].concat(c.remote_device) });
    return [
      { id: "p", icon: c.power_icon, label: off ? "Einschalten" : "Ausschalten", dim: gone, disabled: gone,
        tap: () => this.call(`media_player.${off ? "turn_on" : "turn_off"}`, {}, id) },
      ...(off ? [] : [1, 2, 3].filter((n) => c[`source_${n}`]).map((n) => ({
        id: `s${n}`, icon: c[`source_${n}_icon`] || "mdi:video-input-hdmi", label: c[`source_${n}`],
        tap: () => this.call("media_player.select_source", { source: c[`source_${n}`] }, id) }))),
      !off && c.show_source && st.attributes.source_list?.length > 0 && { id: "src", icon: c.source_icon, label: "Quelle", options: st.attributes.source_list,
        value: st.attributes.source, keep: true, choose: (source) => this.call("media_player.select_source", { source }, id) },
      !off && c.remote_device && { id: "cu", icon: c.channel_up_icon, label: "Kanal hoch", tap: cmd(c.channel_up_command) },
      !off && c.remote_device && { id: "cd", icon: c.channel_down_icon, label: "Kanal runter", tap: cmd(c.channel_down_command) }];
  }
}

/* --- Klima / Heizung: Stufen über input_select + Skripte --- */
const OFF_MODES = ["Aus", "Off"];
const CLEAN_MODES = ["Reinigen"];
const DEFAULT_ORDER = ["Nacht", "Essen", "Fernsehen", "Eco", "Komfort"];

function climateStages(c, hass) {
  const own = (c.stages || []).filter((o) => o !== (c.off_mode || "Aus"));   // "Aus" ist das untere Ende, keine Stufe
  if (own.length) return own;
  const opts = (hass?.states[c.mode_entity]?.attributes.options || []).filter((o) => !OFF_MODES.includes(o) && !CLEAN_MODES.includes(o));
  const rank = (o) => (DEFAULT_ORDER.indexOf(o) + 1) || 99;
  return [...opts].sort((a, b) => rank(a) - rank(b));
}
function climateScript(c, hass, mode) {
  if (c.scripts?.[mode]) return c.scripts[mode];
  const guess = `script.${(c.entity || "").split(".")[1]}_${slug(mode)}`;
  return hass?.states[guess] ? guess : undefined;
}

class KachelKlima extends KachelBase {
  static icons = { minus_icon: "local:substract-1", plus_icon: "local:add-1" };
  static domains = ["climate"];
  /* climate.klima_wohnbereich -> input_select.klima_modus_wohnbereich automatisch finden */
  static preset(hass, entity) {
    const [first, ...rest] = (entity.split(".")[1] || "").split("_");
    const id = [`input_select.${first}_modus_${rest.join("_")}`, `input_select.${first}_${rest.join("_")}_modus`].find((x) => hass?.states[x]);
    const clean = id && hass.states[id].attributes.options?.find((o) => CLEAN_MODES.includes(o));
    return { ...super.preset(hass, entity), ...(id ? { mode_entity: id } : {}), ...(clean ? { hold_plus_mode: clean } : {}) };
  }
  static color = "blue";
  static defaults = { minus_icon: "mdi:minus", plus_icon: "mdi:plus", off_mode: "Aus", temperature_as_icon: false, show_action: false,
    heat_icon: "mdi:fire", cool_icon: "mdi:snowflake", ok_icon: "mdi:check-circle" };
  static schema(c, hass) {
    const opts = hass?.states[c.mode_entity]?.attributes.options || [];
    const modes = c.mode_entity
      ? [...new Set([c.off_mode || "Aus", ...climateStages(c, hass), ...(c.hold_plus_mode ? [c.hold_plus_mode] : [])])] : [];
    return [
      { name: "mode_entity", selector: { entity: { domain: ["input_select", "select"] } } },
      ...(c.mode_entity ? [
        { name: "stages", selector: { select: { multiple: true, reorder: true, custom_value: true, mode: "dropdown", options: opts } } },
        { type: "grid", name: "", schema: [
          { name: "off_mode", selector: { select: { mode: "dropdown", custom_value: true, options: opts } } },
          { name: "hold_plus_mode", selector: { select: { mode: "dropdown", custom_value: true, options: opts } } }] },
        { type: "expandable", name: "scripts", title: "Skripte je Modus", icon: "mdi:script-text-play", schema:
          modes.map((m) => ({ name: m, selector: { entity: { domain: "script" } } })) }] : []),
      { name: "temperature_as_icon", selector: { boolean: {} } },
      { name: "show_action", selector: { boolean: {} } },
      ...(c.show_action ? [{ type: "grid", name: "", schema: ["heat_icon", "cool_icon", "ok_icon"].map((name) => ({ name, selector: { icon: {} } })) }] : []),
      { type: "grid", name: "", schema: [{ name: "minus_icon", selector: { icon: {} } }, { name: "plus_icon", selector: { icon: {} } }] }];
  }
  static editorData(c, hass) {          // automatisch gefundene Skripte und Stufen im Editor anzeigen
    if (!c.mode_entity) return {};
    const stages = climateStages(c, hass), scripts = {};
    for (const m of [c.off_mode || "Aus", ...stages, c.hold_plus_mode].filter(Boolean)) {
      const s = climateScript(c, hass, m);
      if (s) scripts[m] = s;
    }
    return { stages, scripts: { ...scripts, ...c.scripts } };
  }
  watched() { return [this._c.mode_entity]; }
  glowing(st) { return ["cool", "heat", "heating", "fan_only"].includes(st.state); }
  activeColor(st) {
    return { cool: this._c.color || "blue", heat: "orange", heating: "orange", fan_only: "light_green" }[st.state];
  }
  _mode() { const m = this.is(this._c.mode_entity); return GONE.includes(m) ? "" : m || ""; }
  _isOff(st) { return st.state === "off" || (!!this._c.mode_entity && this._mode() === this._c.off_mode); }
  stateText(st) {
    if (this._c.state_content) return this.contentText(st, this._c.state_content);
    if (GONE.includes(st.state)) return this._hass.formatEntityState(st);
    if (this._isOff(st)) return "Aus";
    const t = st.attributes.temperature;
    const parts = [this._c.mode_entity ? this._mode() : this._hass.formatEntityState(st),   // erst Modus, dann Temperatur
      typeof t === "number" && !this.iconText(st) ? this._hass.formatEntityAttributeValue(st, "temperature") : ""];
    return parts.filter(Boolean).join(" · ") || this._hass.formatEntityState(st);
  }
  iconText(st) {
    const t = st.attributes.temperature;
    if (!this._c.temperature_as_icon || typeof t !== "number" || GONE.includes(st.state) || this._isOff(st)) return undefined;
    const [a, b] = t.toFixed(1).split(".");
    return [a, b === "0" && !this._reference ? "" : `.${b}`];
  }
  /* Heizt / kühlt gerade oder Solltemperatur erreicht */
  stateIcon(st) {
    const c = this._c, a = st.attributes, now = a.current_temperature, want = a.temperature;
    if (!c.show_action || GONE.includes(st.state) || this._isOff(st)) return undefined;
    const known = a.hvac_action, both = typeof now === "number" && typeof want === "number";
    if (known ? ["heating", "preheating"].includes(known) : st.state === "heat" && both && now < want) return { icon: ["local:flame","local:flame-2"].includes(c.heat_icon)?"mdi:fire":c.heat_icon, color: "orange" };
    if (known ? known === "cooling" : st.state === "cool" && both && now > want) return { icon: c.cool_icon, color: "blue" };
    return known || both ? { icon: c.ok_icon==="local:check-circle-2"?"mdi:check-circle":c.ok_icon, color: "green" } : undefined;
  }
  _run(mode) {
    const id = { entity_id: this._c.entity }, own = this._c.scripts?.[mode], pick = this._c.mode_entity;
    // Eine Auswahl der Integration (select) kennt auch „Aus“ und geht vor geratenen Skripten
    if (!own && domainOf(pick || "") === "select" && [].concat(this.attr(pick, "options") || []).includes(mode))
      return this.call("select.select_option", { option: mode }, { entity_id: pick });
    const script = climateScript(this._c, this._hass, mode);
    if (script) return this.call(script, {}, id);
    if (mode === this._c.off_mode) return this.call("climate.turn_off", {}, id);
    return this.call(`${domainOf(this._c.mode_entity)}.select_option`, { option: mode }, { entity_id: this._c.mode_entity });
  }
  buttons(st) {
    const c = this._c, off = this._isOff(st), id = { entity_id: st.entity_id };
    if (!c.mode_entity) {               // ohne Modus-Auswahl: Temperatur verstellen
      const t = st.attributes.temperature, step = st.attributes.target_temp_step || 0.5;
      const no = off || typeof t !== "number";
      const go = (d) => () => this.call("climate.set_temperature", { temperature: Math.round((t + d) * 10) / 10 }, id);
      return [
        { id: "-", icon: c.minus_icon, label: "Kälter", dim: no, disabled: no, tap: go(-step), hold: () => this.call("climate.turn_off", {}, id) },
        { id: "+", icon: c.plus_icon, label: "Wärmer", dim: no, disabled: no, tap: go(step) }];
    }
    const stages = climateStages(c, this._hass), i = off ? -1 : stages.indexOf(this._mode());
    const down = i > 0 ? stages[i - 1] : c.off_mode;
    const up = stages[Math.min(i + 1, stages.length - 1)];
    return [
      { id: "-", icon: c.minus_icon, label: `Stufe runter: ${down}`, dim: st.state === "off", tap: () => this._run(down), hold: () => this._run(c.off_mode) },
      { id: "+", icon: c.plus_icon, label: `Stufe hoch: ${up || "–"}`, dim: !off && i === stages.length - 1,
        tap: () => up && this._run(up), hold: c.hold_plus_mode ? () => this._run(c.hold_plus_mode) : undefined }];
  }
}

/* Wann ein Button der Kachel Zentral erscheint: show am Button, sonst buttons_when_active der Kachel */
const buttonShow = (c, b) => (["always", "active", "hidden"].includes(b?.show) ? b.show : c.buttons_when_active ? "active" : "always");

/* --- Zentral: fasst mehrere Entitäten zusammen („In 3 Räumen aktiv“), eigene Buttons unten --- */
class KachelZentral extends KachelBase {
  static domains = [];
  static anyEntity = true;
  static color = "blue";
  static defaults = { headline: "below", active_color_always: false, glow: false, buttons_when_active: false, button_style: "native" };
  static backgroundClear = 50;          // Transparenz der Buttons bei „Hintergrundfarbe“, solange nichts eingestellt ist
  _build() { this.classList.add("central"); super._build(); }
  // Home Assistant meldet hier, wo die Karte liegt: „grid“ = direkt im Abschnitt
  set layout(v) { this._layout = v; this.classList.toggle("fill", v === "grid"); }
  get layout() { return this._layout; }
  static suits(hass, id) { return Array.isArray(hass?.states[id]?.attributes.entity_id); }   // Vorschlag nur bei Gruppen
  static getStubConfig(hass, entities = [], fallback = []) {
    const ids = [...entities, ...fallback, ...Object.keys(hass?.states || {})];
    return { entity: ids.find((id) => this.suits(hass, id)) || ids[0] || "" };
  }
  static schema(c = {}) {
    const list = Array.isArray(c.buttons) ? c.buttons : [];
    return [
      ...(list.length ? [{ type: "expandable", name: "", flatten: true, title: "Buttons ein- und ausblenden", icon: "mdi:gesture-tap-button", expanded: true, schema: [
        ...list.map((b, i) => ({ name: `btn__${i}`, title: `Button „${b?.label || b?.text || b?.icon || i + 1}“ anzeigen`, selector: { boolean: {} } })),
        { name: "buttons_when_active", selector: { boolean: {} } }] }] : []),
      ...(domainOf(c.entity||"")==="cover"?[{name:"show_cover_position",selector:{boolean:{}}}]:[]),
      ...(domainOf(c.entity||"")==="lock"&&c.layout!=="horizontal"?[{name:"match_photo_height",selector:{boolean:{}}}]:[]),
      ...(domainOf(c.entity||"")==="media_player"&&c.layout==="horizontal"?[{name:"program_artwork",selector:{boolean:{}}}]:[]),
      { name: "entities", selector: { entity: { multiple: true } } },
      { name: "second_entity", selector: { entity: {} } },
      ...(c.second_entity?[{name:"second_prefix",selector:{text:{}}}]:[]),
      {name:"domain",selector:{select:{custom_value:true,options:["light","switch","cover","climate","media_player","binary_sensor","lock","fan","sensor"]}}},
      {name:"active_states",selector:{select:{multiple:true,custom_value:true,options:[]}}},
      ...(!c.active_states?.length?[{name:"inactive_states",selector:{select:{multiple:true,custom_value:true,options:[]}}}]:[]),
      {name:"active_when",selector:{object:{fields:{entity:{label:"Entität",selector:{entity:{}}},state:{label:"Zustand",selector:{select:{multiple:true,custom_value:true,options:[]}}}}}}},
      {name:"icon_active",selector:{icon:{}}},{name:"active_color_always",selector:{boolean:{}}},
      {name:"icon_when",selector:{object:{}}},{name:"color_when",selector:{object:{}}},
      {name:"button_place",selector:{select:{options:[{value:"top",label:"Oben"},{value:"bottom",label:"Unten"}]}}},
      {name:"buttons",selector:{object:{multiple:true,label_field:"label",description_field:"icon",fields:{
        label:{label:"Name",selector:{text:{}}},text:{label:"Text ohne Icon",selector:{text:{}}},icon:{label:"Icon",selector:{icon:{}}},
        icon_active:{label:"Aktives Icon",selector:{icon:{}}},entity:{label:"Eigene Entität",selector:{entity:{}}},
        tap_action:{label:"Aktion",selector:{ui_action:{}}},tap_action_active:{label:"Aktion wenn aktiv",selector:{ui_action:{}}},hold_action:{label:"Halten",selector:{ui_action:{}}},
        show:{label:"Sichtbarkeit",selector:{select:{options:[{value:"always",label:"Immer"},{value:"active",label:"Nur aktiv"},{value:"hidden",label:"Ausgeblendet"}]}}},
        locked_by:{label:"Gesperrt durch Entität",selector:{entity:{}}},only_active:{label:"Nur aktive Geräte",selector:{boolean:{}}},
        dim_when:{label:"Gedimmt bei",selector:{select:{options:["active","inactive"]}}},narrow:{label:"Schmale Auswahltaste",selector:{boolean:{}}},
        options:{label:"Auswahlliste (Name / Aktion)",selector:{object:{multiple:true,label_field:"name",fields:{name:{selector:{text:{}}},tap_action:{selector:{ui_action:{}}}}}}}
      }}}},
      { type: "grid", name: "", schema: ["text_none", "text_one", "text_many", "text_all"].map((name) => ({ name, selector: { text: {} } })) }];
  }
  /* gezählte Entitäten: eigene Liste, sonst ganze Domain, sonst Mitglieder der Gruppe, sonst nur die Entität selbst */
  _ids() {
    const c = this._c, own = c.entities || [];
    if (own.length) return own;
    if (c.domain) {
      const all = this._hass.states;
      if (this._from !== all) { this._from = all; this._all = Object.keys(all).filter((id) => domainOf(id) === c.domain); }
      return this._all;
    }
    const group = this.attr(c.entity, "entity_id");
    return Array.isArray(group) && group.length ? group : [c.entity];
  }
  watched() { return [...this._ids(), this._c.second_entity, ...[this._c.active_when, ...(this._c.icon_when || []), ...(this._c.color_when || []), ...(this._c.buttons || [])].map((b) => b?.entity || b?.locked_by)].filter(Boolean); }
  /* Bedingung { entity, state }: ohne entity zählt die Entität der Karte */
  _hit(w) { return !!w && [].concat(w.state).map(String).includes(this.is(w.entity || this._c.entity)); }
  _first(list) { return [].concat(list || []).find((w) => this._hit(w)); }
  activeColor() { return this._first(this._c.color_when)?.color; }
  iconName() { return this._first(this._c.icon_when)?.icon || (this.glowing() ? this._c.icon_active : undefined); }
  _on(st) {
    const c = this._c, has = (l) => [].concat(l).map(String).includes(st.state);
    if (GONE.includes(st.state)) return false;
    if (c.active_states) return has(c.active_states);
    if (c.inactive_states) return !has(c.inactive_states);
    if (domainOf(st.entity_id) === "cover" && st.attributes.current_position != null) return st.attributes.current_position < 100;
    return isActive(st);
  }
  _count() {
    const all = this._ids().map((id) => this.st(id)).filter(Boolean);
    return { all, on: all.filter((x) => this._on(x)) };
  }
  glowing() { return this._count().on.length > 0 || this._hit(this._c.active_when); }
  active() { return this.glowing() || !!this._c.active_color_always; }
  _update(force) {
    super._update(force);
    if (!this._card || !this._hass) return;
    this._card.classList.toggle("top", this._c.button_place === "top");
    this._card.classList.toggle("two", (this._e.name.textContent + this._e.state.textContent).includes("\n"));
  }
  /* second_entity: ihr Wert steht als zweite Zeile darunter (mittlere Kachel) */
  stateText(st) {
    const two = this.st(this._c.second_entity), text = this._mainText(st);
    const pos=Number(st.attributes.current_position);
    const first=this._c.show_cover_position===true&&domainOf(st.entity_id)==="cover"&&Number.isFinite(pos)&&pos>0&&!GONE.includes(st.state)?text+" · "+pos+"%":text;
    if (!two || GONE.includes(two.state)) return first;
    return `${first}${this.wide ? " · " : "\n"}${this._c.second_prefix ? `${this._c.second_prefix} ` : ""}${this._hass.formatEntityState(two)}`;
  }
  _mainText(st) {
    const c = this._c, own = this.ownState(st), { all, on } = this._count(), n = on.length, g = all.length;
    if (own) return own;
    const text = n === 0 ? c.text_none : n === g && c.text_all ? c.text_all : n === 1 ? c.text_one || c.text_many : c.text_many;
    if (text) return String(text).replace(/\{n\}/g, n).replace(/\{g\}/g, g);
    const only = (d) => g > 0 && all.every((x) => domainOf(x.entity_id) === d);
    if (only("cover")) return this._covers(all.filter((x) => !GONE.includes(x.state)));
    if (only("climate") && n) return this._climates(on);
    return g > 1 ? (n ? `${n} an` : "Alle aus") : super.stateText(st);
  }
  _covers(all) {
    const pos = (x) => x.attributes.current_position ?? (x.state === "closed" ? 0 : 100);
    const open = all.filter((x) => pos(x) >= 100).length, shut = all.filter((x) => pos(x) <= 0).length, half = all.length - open - shut;
    if (!all.length) return "Nicht verfügbar";
    if (open === all.length) return "Alle offen";
    if (shut === all.length) return "Alle geschlossen";
    return [open && `${open} offen`, half && `${half} halb`, shut && `${shut} zu`].filter(Boolean).join(" · ");
  }
  _climates(on) {
    const words = { heat: ["heizt", "heizen"], cool: ["kühlt", "kühlen"], fan_only: ["lüftet", "lüften"], dry: ["entfeuchtet", "entfeuchten"], auto: ["auto", "auto"], heat_cool: ["auto", "auto"] };
    const by = {};
    for (const x of on) { const w = words[x.state] || [x.state, x.state]; (by[w[1]] ||= { w, n: 0 }).n += 1; }
    const list = Object.values(by);
    if (list.length === 1) return `${list[0].n} ${list[0].n === 1 ? "Raum" : "Räume"} ${list[0].w[list[0].n === 1 ? 0 : 1]}`;
    return list.map((x) => `${x.n} ${x.w[x.n === 1 ? 0 : 1]}`).join(" · ");
  }
  /* Buttons: { icon, tap_action, hold_action, label } und optional icon_active / tap_action_active, solange etwas aktiv ist.
     options: [{ name, tap_action }] macht daraus eine Auswahlliste (ohne icon mit Stimmungs-Symbol).
     entity: dieser Button richtet sich nach einer eigenen Entität; locked_by: gesperrt, solange diese Entität an ist;
     show: always, active (nur wenn aktiv) oder hidden (ausgeblendet);
     only_active: Aktion nur an die gerade aktiven Entitäten des Ziels schicken (sonst gesperrt) */
  buttons() {
    const live = this._count().on.map((x) => x.entity_id), any = live.length > 0;
    const lit = this.glowing(), shown = (b) => { const how = buttonShow(this._c, b); return how === "always" || (how === "active" && lit); };
    return (this._c.buttons || []).filter(Boolean).slice(0, 4).map((b, i) => {
      if (!shown(b)) return null;
      const own = b.entity && this.st(b.entity), on = own ? isActive(own) : any, locked = (!!b.locked_by && this.is(b.locked_by) === "on") || (!!b.only_active && !any);
      const full = (on && b.tap_action_active) || b.tap_action;
      const tap = b.only_active && full?.target ? { ...full, target: { entity_id: [].concat(full.target.entity_id).filter((id) => live.includes(id)) } } : full, icon = (on && b.icon_active) || b.icon;
      const run = (a, which) => this.action({ entity: b.entity || this._c.entity, [`${which}_action`]: a }, which);
      if (Array.isArray(b.options)) {
        const list = b.options.filter((o) => o?.name && o.tap_action);
        return { id: `z${i}${b.icon ? "o" : "m"}`, icon: b.icon, moods: !b.icon, narrow: b.narrow !== false, label: b.label || "Stimmung", options: list.map((o) => String(o.name)), value: "",
          choose: (name) => run(list.find((o) => String(o.name) === name).tap_action, "tap") };
      }
      const idle = b.dim_when === "active" ? on : b.dim_when === "inactive" ? !on : false;
      return { id: `z${i}${icon ? "i" : "t"}`, icon, text: b.text || b.label || "Ausführen", label: b.label || b.text || "Ausführen", dim: locked || idle || !tap, disabled: locked || !tap,
        tap: () => tap && run(tap, "tap"), hold: b.hold_action ? () => run(b.hold_action, "hold") : undefined };
    }).filter(Boolean);
  }
}

/* --- Logbuch: wann ein Gerät ein- und ausgeschaltet wurde, als Liste im Stil der Kacheln --- */
const LOG_CSS = `
:host{display:block;-webkit-tap-highlight-color:transparent}
ha-card{display:block;box-sizing:border-box;overflow:hidden;padding:4px 0;border:none;box-shadow:none;transition:none;cursor:pointer;outline:none;
  user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:manipulation;color:var(--primary-text-color)}
.zeile{position:relative;display:flex;align-items:center;gap:14px;height:52px;padding:0 16px 0 20px;box-sizing:border-box}
.zeile+.zeile::before{content:"";position:absolute;top:0;left:46px;right:0;height:1px;background:var(--primary-text-color);opacity:.08}
.punkt{flex:none;width:12px;height:12px;border-radius:50%;box-sizing:border-box;border:2px solid var(--primary-text-color);opacity:.35}
.an .punkt{background:var(--k-farbe);border-color:var(--k-farbe);opacity:1}
.text{flex:1;min-width:0}
.text div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.was{font-size:14px;line-height:20px;letter-spacing:0}
.dauer{font-size:12px;line-height:15px;letter-spacing:0;opacity:.6}
.wann{flex:none;font-size:13px;opacity:.8;font-variant-numeric:tabular-nums}
.leer{padding:0 20px;font-size:14px;line-height:52px;opacity:.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
/* Protokoll: Aktivitätsprotokoll, Datum als Zwischenzeile, jeder Eintrag eine eigene Karte */
ha-card.protokoll{padding:0;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;cursor:default}
.protokoll .tag{font-size:14px;line-height:18px;margin:16px 2px 9px;opacity:.9}
.protokoll .tag:first-child{margin-top:2px}
.protokoll .kopf{font-size:18px;line-height:23px;font-weight:var(--myhs-font-weight-strong,600);margin:2px 2px 4px;overflow-wrap:anywhere}
.protokoll .kopf+.tag{margin-top:4px}
.eintrag{display:flex;gap:14px;padding:11px 14px;margin-bottom:8px;border-radius:var(--ha-card-border-radius,12px);cursor:pointer;
  background:var(--ha-card-background,var(--card-background-color));box-shadow:var(--ha-card-box-shadow,none)}
.eintrag:last-child{margin-bottom:0}
.zeit{flex:none;min-width:62px;font-size:13px;line-height:18px;opacity:.5;font-variant-numeric:tabular-nums}
.inhalt{flex:1;min-width:0;overflow-wrap:anywhere}
.haupt{font-size:13px;line-height:18px}
.haupt b{font-weight:var(--myhs-font-weight-strong,600)}
.haupt b.link,.kopf .link{cursor:pointer}
.neben{font-size:12px;line-height:16px;margin-top:5px;opacity:.5}
.neben b{font-weight:var(--myhs-font-weight-strong,600)}
.protokoll .leer{padding:12px 14px;line-height:18px;white-space:normal;border-radius:var(--ha-card-border-radius,12px);background:var(--ha-card-background,var(--card-background-color))}
`;
/* Mitglieder einer Gruppe: Licht-/Helfer-Gruppen haben entity_id, Hue-Räume und -Zonen nur „lights“ mit Namen.
   Verschachtelte Gruppen (Licht Zentral → Räume → Lampen) werden bis zu den einzelnen Lampen aufgelöst. */
const gruppeAuf = (h, start) => {
  const out = [], auf = (id, tiefe) => {
    const a = h?.states[id]?.attributes || {};
    let m = Array.isArray(a.entity_id) ? a.entity_id : null;
    if (!m && Array.isArray(a.lights) && domainOf(id) === "light") {
      const namen = new Map(Object.values(h.states).filter((x) => x.entity_id.startsWith("light.") && !x.attributes.is_hue_group).map((x) => [x.attributes.friendly_name, x.entity_id]));
      m = a.lights.map((n) => namen.get(n)).filter(Boolean);
    }
    if (tiefe < 4 && m?.length) m.forEach((x) => auf(x, tiefe + 1)); else if (h?.states[id] && !out.includes(id)) out.push(id);
  };
  [].concat(start).forEach((id) => auf(id, 0));
  return out;
};

/* Ziele im Dashboard: Pop-up je Gerät (Hash), Ansichten (Favoriten je Benutzer, Automatik). Einmal je Dashboard laden */
const LB_ZIELE = {};
const lbZiele = (h) => {
  const dash = location.pathname.split("/")[1] || "lovelace";
  return (LB_ZIELE[dash] ||= h.callWS({ type: "lovelace/config", url_path: dash === "lovelace" ? null : dash }).then((cfg) => {
    const haupt = new Map(), irgend = new Map(), views = new Set(), hashes = new Set(), titel = new Map();
    const ents = (o, out) => {
      if (Array.isArray(o)) o.forEach((x) => ents(x, out));
      else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) {
        if ((k === "entity" || k === "entity_id") && typeof v === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(v)) out.push(v); else ents(v, out);
      }
      return out;
    };
    const lauf = (o) => {
      if (Array.isArray(o)) return o.forEach(lauf);
      if (!o || typeof o !== "object") return;
      if (o.type === "custom:myhs-popup-card" && o.hash) {
        hashes.add(o.hash);
        const kopf = (o.cards || []).find((c) => c?.type === "custom:myhs-header-card");
        if (!/^Aktivität/.test(kopf?.title || "")) {   // „Aktivität“ / „Aktivitätsprotokoll“ = Verlauf-Untermenü
          const k = kopf?.items?.[0]?.entity;
          if (k && !haupt.has(k)) haupt.set(k, o.hash);
          const alle = ents((o.cards || []).filter((c) => c !== kopf), []);
          if (alle[0] && !irgend.has(alle[0])) irgend.set(alle[0], o.hash);
        } else {
          const k = kopf?.items?.[0]?.entity;
          if (k?.startsWith("automation.") && !haupt.has("verlauf:" + k)) haupt.set("verlauf:" + k, o.hash);
        }
      }
      Object.values(o).forEach(lauf);
    };
    (cfg.views || []).forEach((v) => { if (v.path) { views.add(v.path); if (v.title) titel.set(v.title.toLowerCase(), v.path); } lauf(v); });
    return { dash, haupt, irgend, views, hashes, titel };
  }).catch(() => ({ dash, haupt: new Map(), irgend: new Map(), views: new Set(), hashes: new Set(), titel: new Map() })));
};
const slugOf = (t) => (t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

class KachelLogbuch extends HTMLElement {
  static defaults = { hours: 168, entries: 5, color: "green", haptic: true };
  static formOnly = true;                    // Editor zeigt nur die eigenen Felder
  static suits() { return false; }
  static getConfigElement() {
    const el = document.createElement("kachel-karten-editor");
    el.card = this;
    return el;
  }
  static getStubConfig(hass) {
    return { entity: Object.keys(hass?.states || {}).find((id) => ["switch", "input_boolean", "light"].includes(domainOf(id))) || "" };
  }
  static schema() {
    return [
      { name: "entity", selector: { entity: {} } },
      { name: "layout", selector: { select: { mode: "dropdown", options: [{ value: "kompakt", label: "Kompakt (Liste)" }, { value: "protokoll", label: "Protokoll (Karten mit Datum)" }] } } },
      { name: "entities", selector: { entity: { multiple: true } } },
      { name: "headline", selector: { boolean: {} } },
      { name: "expand", selector: { boolean: {} } },
      { name: "max_rows", selector: { number: { min: 2, max: 20, step: 1, mode: "box" } } },
      { name: "max_height", selector: { text: {} } },
      { type: "grid", name: "", schema: [
        { name: "hours", selector: { select: { mode: "dropdown", options: [[24, "24 Stunden"], [48, "2 Tage"], [168, "7 Tage"]].map(([v, label]) => ({ value: String(v), label })) } } },
        { name: "entries", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } }] },
      { name: "color", selector: { select: { mode: "dropdown", options: Object.entries(COLORS).map(([value, [label]]) => ({ value, label })) } } },
      { name: "haptic", selector: { boolean: {} } }];
  }
  getCardSize() { return (this._prot ? 2 : 1) + this._anzahl(); }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
  _anzahl() { return Math.min(50, Math.max(1, numOf(this._c?.entries) || 5)); }
  _stunden() { return Math.min(8760, Math.max(1, numOf(this._c?.hours) || 168)); }

  setConfig(config) {
    if (!config) throw new Error("Ungültige Konfiguration");
    this._c = { ...KachelLogbuch.defaults, ...config };
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }).innerHTML = `<style>${LOG_CSS}</style><ha-card role="button" tabindex="0"></ha-card>`;
      this._card = this.shadowRoot.querySelector("ha-card");
      const auf = (ev) => {
        const nav = this._prot && ev?.target?.closest?.("[data-nav]")?.dataset.nav;
        const id = this._prot ? ev?.target?.closest?.("[data-id]")?.dataset.id : this._c.entity;
        if (!id && !nav) return;
        const ziel = nav || (this._prot && this._ziele && (this._ziele.haupt.get(id) || this._ziele.irgend.get(id)));
        if (ziel) {   // vorhandenes Pop-up des Geräts, Favoriten des Benutzers oder Pop-up der Automation
          if (this._c.haptic) { const e2 = new Event("haptic", { bubbles: true, composed: true }); e2.detail = "light"; window.dispatchEvent(e2); }
          fire(this, "hass-action", { config: { tap_action: { action: "navigate", navigation_path: ziel } }, action: "tap" });
          return;
        }
        if (this._c.haptic) { const ev = new Event("haptic", { bubbles: true, composed: true }); ev.detail = "light"; window.dispatchEvent(ev); }
        fire(this, "hass-more-info", { entityId: id });
      };
      this._card.addEventListener("click", auf);
      this._card.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); auf(ev); } });
    }
    this._card.style.setProperty("--k-farbe", colorOf(COLORS[this._c.color] ? this._c.color : "green"));
    this._prot = this._c.layout === "protokoll" || Array.isArray(this._c.entities) || !!this._c.domain;
    this._ids = [...new Set([this._c.entity, ...(this._c.entities || [])].filter(Boolean))];
    this._card.classList.toggle("protokoll", this._c.layout === "protokoll");
    const zeilen = this._c.layout !== "protokoll" && numOf(this._c.max_rows);   // kompakte Liste: nach x Zeilen innen scrollen
    const mh = this._c.max_height, hoch = mh ? (numOf(mh) ? `${mh}px` : String(mh)) : zeilen ? `${zeilen * 52 + 8}px` : "";   // oder feste Höhe, z. B. calc(100vh - 240px)
    Object.assign(this._card.style, hoch ? { maxHeight: hoch, overflowY: "auto", overscrollBehavior: "contain", WebkitOverflowScrolling: "touch" } : { maxHeight: "", overflowY: "", overscrollBehavior: "" });   // mehrere Geräte ohne „protokoll“: kompakte Liste wie bisher
    this._rows = this._sig = this._key = this._ev = this._alle = undefined;
    this._zeichnen();
    if (this.isConnected) this._laden();
  }
  set hass(h) {
    if (this._prot) {
      const alt = this._hass;
      this._hass = h;
      // Erstes Laden läuft schon: nicht bei jedem Zustandswechsel im Haus neu starten (sonst wird es nie fertig)
      if (!this._ev) { if (!this._key && this.isConnected) this._laden(); return; }
      if (alt && (this._alle || this._ids).some((id) => alt.states[id] !== h.states[id])) { clearTimeout(this._neu); this._neu = setTimeout(() => this._laden(), 1500); }
      return;
    }
    const alt = this._st;
    this._hass = h;
    this._st = h?.states[this._c?.entity];
    if (alt === this._st && this._key) return;
    if (this._rows && this._st && alt?.state !== this._st.state) this._rows.push([Date.parse(this._st.last_changed) || Date.now(), this._st.state]);
    this._zeichnen();
    if (!this._key && this.isConnected) this._laden();
  }
  get hass() { return this._hass; }
  connectedCallback() {
    // Erst laden, wenn die Karte zu sehen ist: Logbücher in geschlossenen Pop-ups fragen Home Assistant nicht beim Start alle gleichzeitig ab
    if (!this._io && "IntersectionObserver" in window) this._io = new IntersectionObserver((es) => {
      this._sichtbar = es.some((e) => e.isIntersecting);
      if (this._sichtbar && (this._wartet || (this._prot && this._geladen && Date.now() - this._geladen > 120000))) { this._wartet = false; this._laden(); }
    });
    if (this._io && this._card) this._io.observe(this._card);
    this._laden();
    clearInterval(this._takt);
    this._takt = setInterval(() => { if (!document.hidden && this._sichtbar !== false) this._zeichnen(); }, 30000);   // „seit 5 Min.“ mitzählen
  }
  disconnectedCallback() { clearInterval(this._takt); clearTimeout(this._neu); this._io?.disconnect(); this._key = undefined; }

  async _laden() {
    if (this._io && !this._sichtbar) { this._wartet = true; return; }
    if (this._prot) return this._ladenProt();
    const id = this._c?.entity, h = this._hass;
    if (!h?.callWS || !id || !h.states[id]) return;
    const key = this._key = {};
    const von = Date.now() - this._stunden() * 3600000;
    try {
      const r = await h.callWS({ type: "history/history_during_period", start_time: new Date(von).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false });
      if (this._key !== key) return;
      this._rows = (r[id] || []).map((x) => [(x.lc ?? x.lu) * 1000, x.s]);
      this._fehler = false;
    } catch (e) {
      if (this._key !== key) return;
      console.warn("MYHS Logbuch: Verlauf konnte nicht geladen werden", id, e);
      this._rows = this._rows || [];
      this._fehler = true;
    }
    this._von = von;
    this._zeichnen();
  }
  /* Nur echte Wechsel, neueste zuerst. „Nicht erreichbar“ zwischendurch zählt nicht als Schalten. */
  _wechsel() {
    const out = [];
    let vor;
    for (const [t, z] of this._rows || []) {
      if (GONE.includes(z) || z === vor) continue;
      if (vor !== undefined || t > this._von + 1500) out.push({ t, z });   // die erste Zeile ist nur der Zustand zu Beginn des Zeitraums
      vor = z;
    }
    out.forEach((x, i) => { x.bis = out[i + 1]?.t; });
    return out.reverse();
  }
  _dauer(ms) {
    const m = Math.round(ms / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24);
    if (m < 1) return "unter 1 Min.";
    if (h < 1) return `${m} Min.`;
    if (d < 1) return m % 60 ? `${h} Std. ${m % 60} Min.` : `${h} Std.`;
    return `${d} ${d === 1 ? "Tag" : "Tage"}${h % 24 ? ` ${h % 24} Std.` : ""}`;
  }
  /* ---------- Protokoll: Einträge aus dem Logbuch von Home Assistant, mit Auslöser (Benutzer, Automation) ---------- */
  /* expand: Gruppen (z. B. Licht Wohnbereich) durch ihre einzelnen Lampen ersetzen */
  _alleIds() {
    const h = this._hass;
    if (this._c.domain) {   // alle Geräte eines Bereichs, z. B. alle Lampen im Haus (ohne Gruppen)
      const doms = [].concat(this._c.domain);
      return Object.values(h?.states || {}).filter((x) => doms.includes(domainOf(x.entity_id)) && !Array.isArray(x.attributes.entity_id) && !x.attributes.is_hue_group && !h.entities?.[x.entity_id]?.hidden).map((x) => x.entity_id);
    }
    return this._c.expand ? gruppeAuf(h, this._ids) : this._ids;
  }
  async _ladenProt() {
    const h = this._hass, ids = (this._alle = this._alleIds()).filter((id) => h?.states[id]);
    if (h?.callWS && !this._ziele) lbZiele(h).then((z) => { this._ziele = z; this._sig = undefined; this._zeichnen(); });
    if (!h?.callWS || !ids.length) { this._zeichnen(); return; }
    const key = this._key = {};
    const von = Date.now() - this._stunden() * 3600000;
    try {
      const r = await h.callWS({ type: "logbook/get_events", start_time: new Date(von).toISOString(), end_time: new Date(Date.now() + 60000).toISOString(), entity_ids: ids });
      if (this._key !== key) return;
      this._ev = r || []; this._fehler = false; this._geladen = Date.now();
    } catch (e) {
      if (this._key !== key) return;
      console.warn("MYHS Logbuch: Logbuch konnte nicht geladen werden", ids, e);
      this._ev = this._ev || []; this._fehler = true;
    }
    this._zeichnen();
  }
  _benutzer(uid) {
    const h = this._hass;
    if (h.user?.id === uid) return h.user.name;
    const p = Object.values(h.states).find((s) => s.entity_id.startsWith("person.") && s.attributes.user_id === uid);
    return p?.attributes.friendly_name;
  }
  _name(id) { return this._hass.states[id]?.attributes.friendly_name || id; }
  _ausloeser(m) {   // englische Meldung des Logbuchs („triggered by state of …“) → Deutsch
    const t = m.replace(/^triggered by /, ""), n = (id) => this._name(id);
    let x;
    if (/^time pattern/.test(t)) return "Zeitmuster";
    if (/^time/.test(t)) return "Zeitplan";
    if ((x = t.match(/^numeric state of (\S+)/))) return `Wert von ${n(x[1])}`;
    if ((x = t.match(/^state of (\S+)/))) return `Zustand von ${n(x[1])}`;
    if ((x = t.match(/^event (\S+)/))) return `Ereignis ${x[1]}`;
    if ((x = t.match(/^action (\S+)/))) return `Aktion ${x[1]}`;
    if (/^Home Assistant start/i.test(t)) return "Start von Home Assistant";
    if (/^sun/.test(t)) return "Sonnenstand";
    if (/^device/.test(t)) return "Gerät";
    if (/^zone/.test(t)) return "Zone";
    if (/^webhook/.test(t)) return "Webhook";
    if (/^template/.test(t)) return "Vorlage";
    return t;
  }
  _zeichnenProt() {
    const h = this._hass, lang = h.locale?.language, std = this._stunden(), filt = this._c.state_filter;
    const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const ids = this._alle || this._ids, mehrere = ids.length > 1;
    let html;
    if (!ids.some((id) => h.states[id])) html = `<div class="leer">Entität nicht gefunden</div>`;
    else if (!this._ev) html = `<div class="leer">Wird geladen …</div>`;
    else {
      // Dauer: bis zum nächsten Zustand derselben Entität
      const alle = this._ev.filter((e) => e.entity_id && ids.includes(e.entity_id)).sort((a, b) => a.when - b.when), naechst = new Map(), letzt = {};
      for (const e of alle) {
        if (e.state === undefined || GONE.includes(e.state)) continue;
        if (letzt[e.entity_id]) naechst.set(letzt[e.entity_id], e.when);
        letzt[e.entity_id] = e;
      }
      const liste = alle.filter((e) => !(e.state !== undefined && (GONE.includes(e.state) || (filt?.length && !filt.includes(e.state))))).reverse().slice(0, this._anzahl());
      if (!liste.length) html = `<div class="leer">${this._fehler ? "Verlauf nicht verfügbar" : `In den letzten ${std > 48 ? `${Math.round(std / 24)} Tagen` : `${std} Stunden`} keine Einträge`}</div>`;
      else {
        let tag = "";
        html = liste.map((e) => {
          const d = new Date(e.when * 1000), dt = d.toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" });
          const st = h.states[e.entity_id], dom = domainOf(e.entity_id);
          let was, neben = "";
          if (e.state !== undefined) {
            const schalter = !["binary_sensor", "sensor", "lock", "person", "device_tracker", "cover", "climate", "media_player", "input_select", "select", "update", "sun"].includes(dom);
            was = this._c.state_texts?.[e.state] || (schalter && e.state === "on" ? (dom === "automation" ? "Aktiviert" : "Eingeschaltet") : schalter && e.state === "off" ? (dom === "automation" ? "Deaktiviert" : "Ausgeschaltet") : st ? h.formatEntityState(st, e.state) : e.state);
            const bis = naechst.get(e);
            neben = bis ? `Dauer ${this._dauer((bis - e.when) * 1000)}` : `Seit ${this._dauer(Date.now() - e.when * 1000)}`;
          } else if (/^triggered/.test(e.message || "")) was = `Ausgelöst durch <b>${esc(this._ausloeser(e.message))}</b>`;
          else if (e.message === "started") was = "Gestartet";
          else was = esc(e.message || "");
          const kurz = e.state !== undefined ? was : "";
          if (e.state !== undefined) was = esc(was);
          if (mehrere) was = `<b>${esc(e.name || this._name(e.entity_id))}</b>: ${was}`;
          let quelle = "";
          const z = this._ziele, link = (text, ziel) => `<b${ziel ? ` class="link" data-nav="${esc(ziel)}"` : ""}>${esc(text)}</b>`;
          if (e.context_event_type === "automation_triggered" || (e.context_domain === "automation" && e.context_event_type !== "call_service")) {
            const ae = e.context_entity_id, ziel = z && (z.haupt.get("verlauf:" + ae) || (z.views.has("automationen") ? `/${z.dash}/automationen` : ""));
            quelle = ` durch Automation ${link(e.context_name || e.context_entity_id_name || "", ziel)}`;
          } else if (e.context_event_type === "script_started") quelle = ` durch Skript <b>${esc(e.context_name || e.context_entity_id_name || "")}</b>`;
          else if (e.context_user_id) {
            // Benutzer: eigenes Ziel (user_path), sonst Pop-up „Anwesenheit Zentral“, sonst Favoriten des Benutzers
            const u = this._benutzer(e.context_user_id), v = u && z && [`favoriten-${slugOf(u.split(" ")[0])}`, `favoriten-${slugOf(u)}`].find((p) => z.views.has(p));
            const ziel = this._c.user_path || (z?.hashes.has("#anwesenheitzentral") ? "#anwesenheitzentral" : v ? `/${z.dash}/${v}` : "");
            quelle = u ? ` via App durch Benutzer ${link(u, ziel)}` : " via App";
          }
          if (e.context_message && e.context_domain === "automation" && /^triggered/.test(e.context_message)) neben = `<b>${esc(this._ausloeser(e.context_message))}</b>` + (neben ? ` · ${esc(neben)}` : "");
          else neben = esc(neben);
          if (this._c.layout !== "protokoll") {   // kompakt, genau wie bei einem Gerät: Zustand groß, darunter Gerät und Dauer
            const an = ["on", "open", "unlocked", "home", "triggered", "playing", "heat", "cool"].includes(e.state) || (e.state === undefined);
            const bis = naechst.get(e), dauer = e.state === undefined ? "" : bis ? this._dauer((bis - e.when) * 1000) : `seit ${this._dauer(Date.now() - e.when * 1000)}`;
            const k = e.state !== undefined ? kurz : e.message === "started" ? "Gestartet" : "Ausgelöst";
            const unten = [mehrere ? e.name || this._name(e.entity_id) : "", dauer].filter(Boolean).join(" · ");
            return `<div class="zeile${an ? " an" : ""}" data-id="${esc(e.entity_id)}"><div class="punkt"></div><div class="text"><div class="was">${esc(k)}</div>${unten ? `<div class="dauer">${esc(unten)}</div>` : ""}</div><div class="wann">${esc(`${dayOf(d, lang)}, ${clockOf(d, lang)}`)}</div></div>`;
          }
          const kopf = dt !== tag ? `<div class="tag">${esc((tag = dt))}</div>` : "";
          return `${kopf}<div class="eintrag" data-id="${esc(e.entity_id)}"><div class="zeit">${esc(d.toLocaleTimeString(lang, { hour: "2-digit", minute: "2-digit", second: "2-digit" }))}</div><div class="inhalt"><div class="haupt">${was}${quelle}</div>${neben ? `<div class="neben">${neben}</div>` : ""}</div></div>`;
        }).join("");
      }
    }
    const hl = this._c.headline;
    if (typeof hl === "string") html = `<div class="kopf">${esc(hl)}</div>` + html;
    else if (hl) {   // „Gerät • Raum“: Raum aus dem Gerätenamen herausgenommen, beides antippbar
      const id = this._ids[0], en = h.entities?.[id], dv = en?.device_id && h.devices?.[en.device_id];
      const raum = h.areas?.[en?.area_id || dv?.area_id]?.name, name = this._name(id);
      let geraet = name;
      if (raum) {
        const rw = raum.toLowerCase().split(/[\s-]+/).filter(Boolean);
        const rest = name.split(/\s+/).filter((w) => { const x = w.toLowerCase().replace(/[^a-zäöüß]/g, ""); return !(x.length >= 3 && rw.some((r) => r.startsWith(x))); });
        if (rest.length) geraet = rest.join(" ");
      }
      const z = this._ziele;
      const rv = raum && z && ([slugOf(raum).replace(/_/g, "-"), slugOf(raum)].find((p) => z.views.has(p)) || z.titel.get(raum.toLowerCase()));
      html = `<div class="kopf"><span class="link" data-id="${esc(id)}">${esc(geraet)}</span>${raum ? ` • <span class="link"${rv ? ` data-nav="/${esc(z.dash)}/${esc(rv)}"` : ""}>${esc(raum)}</span>` : ""}</div>` + html;
    }
    if (html === this._sig) return;
    this._sig = html;
    this._card.innerHTML = html;
  }
  _zeichnen() {
    if (!this._card || !this._hass) return;
    if (this._prot) return this._zeichnenProt();
    const st = this._st, lang = this._hass.locale?.language, std = this._stunden();
    const zeit = std > 48 ? `${Math.round(std / 24)} Tagen` : `${std} Stunden`;
    const text = !st ? "Entität nicht gefunden" : !this._rows ? "Wird geladen …" : this._fehler && !this._rows.length ? "Verlauf nicht verfügbar" : `In den letzten ${zeit} ${["binary_sensor", "sensor", "lock"].includes(domainOf(this._c.entity)) ? "keine Änderung" : "nicht geschaltet"}`;
    const liste = st && this._rows ? this._wechsel().slice(0, this._anzahl()).map((x) => {
      const d = new Date(x.t);
      const schalter = !["binary_sensor", "sensor", "lock"].includes(domainOf(this._c.entity)), eigen = this._c.state_texts?.[x.z];   // Fenster, Bewegung, Schloss: Zustand statt „Eingeschaltet“
      return { an: ["on", "open", "unlocked"].includes(x.z), was: eigen || (schalter && x.z === "on" ? "Eingeschaltet" : schalter && x.z === "off" ? "Ausgeschaltet" : this._hass.formatEntityState(st, x.z)),
        dauer: x.bis ? this._dauer(x.bis - x.t) : `seit ${this._dauer(Date.now() - x.t)}`, wann: `${dayOf(d, lang)}, ${clockOf(d, lang)}` };
    }) : [];
    const sig = JSON.stringify([liste, text]);
    if (sig === this._sig) return;
    this._sig = sig;
    const el = (klasse, inhalt) => { const x = document.createElement("div"); x.className = klasse; if (inhalt) x.textContent = inhalt; return x; };
    this._card.replaceChildren(...(liste.length ? liste.map((x) => {
      const z = el(`zeile${x.an ? " an" : ""}`), t = el("text");
      t.append(el("was", x.was), el("dauer", x.dauer));
      z.append(el("punkt"), t, el("wann", x.wann));
      return z;
    }) : [el("leer", text)]));
  }
}

/* --- Stimmungen eines Bereichs mit mehreren Räumen: Tipp = nur diese, Plus = dazumischen ---
   Jeder Raum merkt sich über die Zeitstempel, welche Stimmung dort zuletzt gestartet wurde. Eine Kachel leuchtet,
   solange sie noch in mindestens einem eingeschalteten Raum gilt; dadurch können mehrere leuchten.
   Ein Schalter als Eintrag (Adaptive Lighting) wird zur Kachel „Adaptiv“: sichtbar, solange er an ist, und sie leuchtet,
   wo die Lampen nicht von Hand oder durch eine Stimmung übersteuert sind (manual_control). */
const MOOD_SLACK = 10000;                    // Lampen melden „an“ erst kurz nach dem Start der Stimmung
const MOOD_CSS = `
:host{display:block;-webkit-tap-highlight-color:transparent}
.grid{display:grid;grid-template-columns:repeat(var(--k-cols,2),minmax(0,1fr));gap:var(--grid-card-gap,8px)}
.hint{padding:16px;color:var(--secondary-text-color);font-size:14px}
ha-card{position:relative;height:var(--k-h,104px);box-sizing:border-box;overflow:hidden;transition:none;cursor:pointer;outline:none;
  user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:manipulation;color:var(--text-color,var(--primary-text-color))}
ha-card.gone{opacity:.45;cursor:default}
ha-card[hidden]{display:none}
ha-card.keys:focus-visible{box-shadow:inset 0 0 0 2px var(--custom_yellow,#ffe342)}
.in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:0 8px;pointer-events:none}
ha-icon[data-myhs-fixture-filled]{background-color:currentColor;-webkit-mask:var(--myhs-fixture-mask) center/var(--mdc-icon-size,24px) var(--mdc-icon-size,24px) no-repeat;mask:var(--myhs-fixture-mask) center/var(--mdc-icon-size,24px) var(--mdc-icon-size,24px) no-repeat;}
.in ha-icon,.in ha-state-icon{display:flex;align-items:center;justify-content:center;height:38px;--mdc-icon-size:30px}
/* Symbolfarbe fest vorgeben: Pop-up und Theme setzen sie sonst über Variablen oder direkt am Symbol auf die Textfarbe */
ha-card{--k-i:var(--text-color,var(--primary-text-color))}
ha-card.on{--k-i:var(--custom_yellow,#ffe342)}
.in ha-icon,.in ha-state-icon{color:var(--k-i)!important;--card-mod-icon-color:var(--k-i)!important;--icon-color:var(--k-i)!important;--state-icon-color:var(--k-i)!important;
  --tile-color:var(--k-i)!important;--bubble-icon-color:var(--k-i)!important;--icon-primary-color:var(--k-i)!important}
.in span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px;font-weight:var(--ha-font-weight-normal,400);line-height:1.2;color:var(--primary-text-color)}
ha-card.on.on{background:linear-gradient(180deg,rgba(255,227,66,calc(var(--myhs-menu-glow,.28)*1)) 0%,rgba(255,227,66,calc(var(--myhs-menu-glow,.28)*.76)) 25%,rgba(255,227,66,calc(var(--myhs-menu-glow,.28)*.39)) 55%,rgba(255,227,66,calc(var(--myhs-menu-glow,.28)*.11)) 82%,rgba(255,227,66,0) 100%) border-box,var(--myhs-menu-card-active,linear-gradient(color-mix(in srgb,var(--text-color,var(--primary-text-color)) 9%,transparent),color-mix(in srgb,var(--text-color,var(--primary-text-color)) 9%,transparent)) border-box,
  linear-gradient(180deg,#2f2c1e 0%,#27241c 100%) border-box)!important}
ha-card.on{background-color:#27241c;border-color:transparent;backdrop-filter:none;-webkit-backdrop-filter:none;color:var(--custom_yellow,#ffe342)}
ha-card.on .in span{color:#fff}
/* Tippfläche 44 px, sichtbares Feld 28 px */
.plus{position:absolute;top:0;right:0;width:44px;height:44px;margin:0;padding:0;border:none;background:none;cursor:pointer;outline:none;color:inherit;touch-action:manipulation}
.plus[hidden]{display:none}
.plus::before{content:"";position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:6px;background:var(--primary-text-color);opacity:.07}
.plus:active::before{opacity:.2}
.plus:focus-visible::before{opacity:.25}
.plus svg{position:absolute;top:15px;right:15px;width:14px;height:14px;stroke:var(--primary-text-color);stroke-width:1.6;stroke-linecap:round;pointer-events:none}
ha-card{container-type:inline-size}
@container (max-width:120px){.in span{font-size:14px}}
`;
class KachelStimmungen extends HTMLElement {
  static defaults = { columns: 2, height: 104, haptic: true };
  static formOnly = true;                    // Editor zeigt nur die eigenen Felder
  static suits() { return false; }
  static getConfigElement() {
    const el = document.createElement("kachel-karten-editor");
    el.card = this;
    return el;
  }
  static getStubConfig(hass) {
    const all = Object.keys(hass?.states || {});
    return { entity: all.find((id) => domainOf(id) === "light" && Array.isArray(hass.states[id].attributes.entity_id)) || "",
      scenes: all.filter((id) => domainOf(id) === "scene").slice(0, 2).map((entity) => ({ entity })) };
  }
  static schema() {
    return [
      { name: "entity", selector: { entity: { domain: "light" } } },
      { name: "scenes", selector: { object: { multiple: true, label_field: "name", description_field: "entity", fields: {
        entity: { label: "Szene, Skript oder Schalter (Adaptive Lighting)", required: true, selector: { entity: { domain: ["scene", "script", "switch", "input_boolean"] } } },
        name: { label: "Name", selector: { text: {} } },
        icon: { label: "Symbol", selector: { icon: {} } },
        rooms: { label: "Räume (Lichter), leer = ganzer Bereich", selector: { entity: { domain: "light", multiple: true } } },
        always: { label: "Schalter: Kachel auch zeigen, wenn er aus ist", selector: { boolean: {} } } } } } },
      { type: "grid", name: "", schema: [
        { name: "columns", selector: { number: { min: 1, max: 4, step: 1, mode: "box" } } }, { name: "height", selector: px(70, 160) }] },
      { name: "haptic", selector: { boolean: {} } }];
  }
  getCardSize() { return 2 * Math.ceil((this._list?.length || 2) / (this._c?.columns || 2)); }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }

  setConfig(config) {
    if (!config) throw new Error("Ungültige Konfiguration");
    this._c = { ...KachelStimmungen.defaults, ...config };
    this._list = [].concat(config.scenes || []).filter((m) => m?.entity);
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    this._build();
    this._last = null;
    this._update();
  }
  set hass(hass) { this._hass = hass; this._update(); }
  get hass() { return this._hass; }
  st(id) { return id ? this._hass.states[id] : undefined; }

  /* Alle Räume der Karte und ihre Lampen; Lampen außerhalb des Bereichs (entity) bleiben unberührt */
  _lamps(room) {
    const of = (id) => { const m = this.st(id)?.attributes.entity_id; return Array.isArray(m) ? m : [id]; };
    const zone = this._c.entity && this.st(this._c.entity)?.attributes.entity_id;
    return Array.isArray(zone) && room !== this._c.entity ? of(room).filter((id) => zone.includes(id)) : of(room);
  }
  _allRooms() {
    const all = [...new Set(this._list.flatMap((m) => m.rooms || []))];
    return all.length ? all : [this._c.entity].filter(Boolean);
  }
  _rooms(m) { return m.rooms?.length ? [].concat(m.rooms) : this._allRooms(); }
  _started(m) {
    const st = this.st(m.entity);
    if (this._isAuto(m)) return st?.state === "on" && !this._als(m).length ? Date.parse(st.last_changed) || 0 : 0;   // einfacher Schalter: zählt wie eine Stimmung ab dem Einschalten
    return Date.parse(domainOf(m.entity) === "script" ? st?.attributes.last_triggered : st?.state) || 0;
  }
  _isAuto(m) { return ["switch", "input_boolean"].includes(domainOf(m.entity)); }
  /* Hauptschalter von Adaptive Lighting (nicht Schlafmodus/Farbe/Helligkeit); ausgeschaltet fehlt manual_control, dann zählt die Integration */
  _isAL(id) {
    const st = this.st(id);
    if (!st) return false;
    return "manual_control" in st.attributes || (this._hass.entities?.[id]?.platform === "adaptive_lighting" && !/(sleep_mode|adapt_color|adapt_brightness)/.test(id));
  }
  /* Adaptive-Lighting-Schalter hinter einem Eintrag: er selbst oder die Mitglieder einer Schaltergruppe */
  _als(m) {
    const ids = this.st(m.entity)?.attributes.entity_id;
    return (Array.isArray(ids) ? ids : [m.entity]).filter((id) => this._isAL(id));
  }
  /* Schalter für diesen Raum: bei einer Gruppe nach dem Namen (light.kuche → switch.…_kuche) */
  _alFor(m, room) {
    const all = this._als(m);
    return all.length === 1 ? all[0] : all.find((id) => id.endsWith(`_${room.split(".")[1]}`));
  }
  _autos() { return this._list.filter((m) => this._isAuto(m) && this._als(m).length); }
  /* Raum → dort geltende Stimmung (undefined: aus oder von Hand eingeschaltet) */
  _now() {
    const now = new Map();
    for (const room of this._allRooms()) {
      const on = this._lamps(room).map((id) => this.st(id)).filter((x) => x?.state === "on");
      if (!on.length) continue;
      const since = Math.min(...on.map((x) => Date.parse(x.last_changed)));
      const best = this._list.filter((m) => this._rooms(m).includes(room)).sort((a, b) => this._started(b) - this._started(a))[0];
      const mood = best && this._started(best) >= since - MOOD_SLACK ? best : undefined;
      const auto = this._autos().filter((m) => this._rooms(m).includes(room)).find((m) => {
        const al = this.st(this._alFor(m, room));
        if (al?.state !== "on") return false;
        const manual = [].concat(al.attributes.manual_control || []).flatMap((id) => [id, ...[].concat(this.st(id)?.attributes.entity_id || [])]);   // Hue-Gruppen zählen für ihre Lampen
        const free = on.filter((x) => !manual.includes(x.entity_id));
        return free.length > 0 && (free.length === on.length || !mood);
      });
      if (auto || mood) now.set(room, auto || mood);
    }
    return now;
  }
  async _start(m, add) {
    if (!this.st(m.entity) || this.st(m.entity).state === "unavailable") return;
    if (this._c.haptic) { const ev = new Event("haptic", { bubbles: true, composed: true }); ev.detail = "light"; window.dispatchEvent(ev); }
    const send = (service, data, target) => Promise.resolve(this._hass.callService(...service.split("."), data, target)).catch(() => {});
    const call = (service, id) => send(service, {}, { entity_id: id });
    if (this._isAuto(m)) return this._startAuto(m, send, call);
    if (!add) {                              // nur diese Stimmung: Lampen der übrigen Räume aus
      const mine = this._rooms(m), keep = mine.flatMap((r) => this._lamps(r));
      const off = [...new Set(this._allRooms().filter((r) => !mine.includes(r)).flatMap((r) => this._lamps(r)))]
        .filter((id) => !keep.includes(id) && this.st(id)?.state === "on");
      if (off.length) call("light.turn_off", off);
    }
    /* Adaptive Lighting für diese Lampen anhalten, sonst überschreibt es die Stimmung wieder */
    const als = new Set(this._autos().flatMap((a) => this._rooms(m).map((room) => this._alFor(a, room))).filter((id) => this.st(id)?.state === "on"));
    await Promise.all([...als].map((id) => send("adaptive_lighting.set_manual_control", { entity_id: id, manual_control: true })));
    call(`${domainOf(m.entity)}.turn_on`, m.entity);
  }
  /* „Adaptiv“: eingeschaltete Lampen zurück an Adaptive Lighting geben; ist alles aus, alle einschalten */
  async _startAuto(m, send, call) {
    const st = this.st(m.entity), d = domainOf(m.entity), rooms = this._rooms(m), lamps = [...new Set(rooms.flatMap((r) => this._lamps(r)))];
    const dark = !lamps.some((id) => this.st(id)?.state === "on");
    if (!this._als(m).length) {                                                    // einfacher Schalter: neu anstoßen
      if (st.state === "on") await call(`${d}.turn_off`, m.entity);
      await call(`${d}.turn_on`, m.entity);
    } else {
      if (st.state !== "on") await call(`${d}.turn_on`, m.entity);
      const als = [...new Set(rooms.map((room) => this._alFor(m, room)).filter(Boolean))];
      const off = als.filter((id) => st.state === "on" && this.st(id).state !== "on");
      if (off.length) await call("switch.turn_on", off);
      await Promise.all(als.map((id) => send("adaptive_lighting.set_manual_control", { entity_id: id, manual_control: false })));
    }
    if (dark) call("light.turn_on", lamps);
  }

  _build() {
    const root = this.shadowRoot;
    root.innerHTML = `<style>${MOOD_CSS}</style><div class="grid"></div>`;
    const grid = root.querySelector(".grid");
    grid.style.setProperty("--k-cols", this._c.columns);
    grid.style.setProperty("--k-h", `${this._c.height}px`);
    if (!this._list.length) { root.innerHTML += "<ha-card style=\"height:auto\"><div class=\"hint\">Bitte im Editor Stimmungen hinzufügen</div></ha-card>"; }
    this._tiles = this._list.map((m) => {
      const card = document.createElement("ha-card");
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.innerHTML = `<ha-ripple></ha-ripple><div class="in"><ha-icon></ha-icon><span></span></div>
        <button class="plus" type="button" hidden><svg viewBox="0 0 14 14"><path d="M7 1v12M1 7h12"/></svg></button>`;
      const plus = card.querySelector(".plus");
      card.addEventListener("focusin", () => card.classList.toggle("keys", byKeyboard));
      card.addEventListener("click", () => this._start(m, false));
      card.addEventListener("keydown", (ev) => { if (ev.target === card && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); this._start(m, false); } });
      plus.addEventListener("click", (ev) => { ev.stopPropagation(); this._start(m, true); });
      for (const t of ["pointerdown", "touchstart", "mousedown"]) plus.addEventListener(t, (ev) => ev.stopPropagation(), { passive: true });   // keine Welle auf der Kachel
      grid.append(card);
      return { m, card, plus, icon: card.querySelector(".in").firstChild, text: card.querySelector("span") };
    });
  }
  _update() {
    if (!this._hass || !this._tiles) return;
    const rooms = this._allRooms();
    const seen = [this._c.entity, ...rooms, ...rooms.flatMap((r) => this._lamps(r)), ...this._list.flatMap((m) => [m.entity, ...(this._isAuto(m) ? this._als(m) : [])])].map((id) => this.st(id));
    if (this._last?.length === seen.length && seen.every((x, i) => x === this._last[i])) return;
    this._last = seen;
    const now = this._now(), active = new Set(now.values());
    for (const { m, card, plus, icon, text } of this._tiles) {
      const st = this.st(m.entity), gone = !st || st.state === "unavailable", on = active.has(m), mine = this._rooms(m);
      const name = m.name || st?.attributes.friendly_name || m.entity;
      const selected=m.icon||myhsStateDefault(st)||st?.attributes.icon||preferredMyhsIcon(this._isAuto(m)?"mdi:autorenew":"mdi:lightbulb-outline");const symbol=myhsBulbForState(selected,on);if(icon.icon!==symbol)icon.icon=symbol;myhsApplyFixtureFill(icon,symbol,on);
      if (text.textContent !== name) text.textContent = name;
      card.classList.toggle("on", on);
      card.hidden = this._isAuto(m) && !m.always && st?.state === "off";
      card.classList.toggle("gone", gone);
      card.setAttribute("aria-pressed", String(on));
      card.setAttribute("aria-label", name);
      plus.setAttribute("aria-label", `${name} dazumischen`);
      /* Plus nur, wenn nach dem Dazumischen noch eine andere Stimmung übrig bleibt */
      plus.hidden = gone || on || ![...now.keys()].some((r) => !mine.includes(r));
    }
  }
}

/* ======================================================================= */
/*  Visueller Editor                                                       */
/* ======================================================================= */
const REF_LEGACY_FIELDS = new Set(["button_style","button_transparency","compact","glow","glow_strength","light_strength"]);
const REF_SIZE_FIELDS = new Set(["icon_size","name_size","state_size","button_height","border_radius","cover_radius"]);
const editorReference = (el,c) => {
  if(c.reference_style != null) return !!c.reference_style;
  const marker=getComputedStyle(el).getPropertyValue("--myhs-loxone-reference").trim();
  if(marker) return marker==="1";
  const themes=el._hass?.themes, theme=themes?.themes?.[themes.theme];
  return String(theme?.modes?.[themes.darkMode?"dark":"light"]?.["myhs-loxone-reference"] ?? theme?.["myhs-loxone-reference"] ?? "")==="1";
};
const LABELS = { always_icon_color:"Symbolfarbe immer anzeigen",show_controls:"Bedientasten anzeigen",show_cover_position:"Beschattungsposition anzeigen",match_photo_height:"Höhe der Kamerakacheln übernehmen",program_artwork:"Sendungsbild groß anzeigen", battery_entity:"Akku (Entität)",range_entity:"Reichweite (Entität)",charging_entity:"Ladestatus (Entität)",charging_power_entity:"Ladeleistung (Entität)",lock_status_entity:"Verriegelung (Entität)",remaining_entity:"Restzeit (Entität)",program_entity:"Programm (Entität)",finish_entity:"Fertig um (Entität)",progress_entity:"Fortschritt (Entität)",power_entity:"Leistung (Entität)",room_entity:"Aktueller Raum (Entität)",area_entity:"Gereinigte Fläche (Entität)",cpu_entity:"CPU (Entität)",memory_entity:"Arbeitsspeicher (Entität)",disk_entity:"Speicher (Entität)",temperature_entity:"Temperatur (Entität)",uptime_entity:"Laufzeit (Entität)",next_date_entity:"Abholung (Entität)",days_entity:"Tage bis Abholung (Entität)",waste_type_entity:"Abfallart (Entität)",delivery_entity:"Zustellung (Entität)",carrier_entity:"Dienstleister (Entität)",tracking_entity:"Sendungsnummer (Entität)",travel_time_entity:"Fahrzeit (Entität)",distance_entity:"Entfernung (Entität)",delay_entity:"Verzögerung (Entität)",destination_entity:"Ziel (Entität)",download_entity:"Download (Entität)",upload_entity:"Upload (Entität)",latency_entity:"Latenz (Entität)",clients_entity:"Geräte (Entität)",moisture_entity:"Bodenfeuchte (Entität)",light_entity:"Licht (Entität)",primary_action:"Erste Schnellaktion",secondary_action:"Zweite Schnellaktion",primary_icon:"Symbol erste Schnellaktion",secondary_icon:"Symbol zweite Schnellaktion",show_vacuum_controls:"Native Saugrobotersteuerung",show_axis:"Min/Max und Zeitraum anzeigen",show_scale_in_row:"Qualitätsskala auch in horizontalen Zeilen", reference_variant:"Zeilentyp (leer = automatisch)", mood_names:"Zuordnung Stimmung → Name", minus_icon:"Icon Minus", plus_icon:"Icon Plus", second_prefix:"Vorsatz zweiter Wert", domain:"Alle Entitäten dieser Domain", active_states:"Aktive Zustände", inactive_states:"Inaktive Zustände", active_when:"Zusätzliche Aktiv-Bedingung", icon_active:"Aktives Icon", active_color_always:"Farbe immer anzeigen", icon_when:"Icon nach Zustand", color_when:"Farbe nach Zustand", button_place:"Tastenposition", buttons:"Bedientasten",
  speed_controls: "Intensität einstellen", speed_step: "Individuelle Stufengröße (0 = automatisch)",
  scenes: "Stimmungen", columns: "Kacheln pro Reihe", height: "Höhe der Kacheln",
  entities: "Diese Entitäten zählen", second_entity: "Zweite Zeile (Entität)", buttons_when_active: "Buttons nur zeigen, wenn aktiv", text_none: "Text, wenn nichts aktiv ist", text_one: "Text bei genau einem", text_many: "Text bei mehreren", text_all: "Text, wenn alle aktiv sind",
  show_moods: "Stimmungs-Button anzeigen", show_action: "Heizt/Kühlt/Erreicht als Symbol", heat_icon: "Symbol Heizen", cool_icon: "Symbol Kühlen", ok_icon: "Symbol Temperatur erreicht",
  mood_entity: "Aktive Stimmung (Entität)",
  alarm_modes: "Buttons für diese Modi", armed_home_icon: "Symbol Zuhause", armed_away_icon: "Symbol Abwesend", armed_night_icon: "Symbol Nacht",
  armed_vacation_icon: "Symbol Urlaub", disarmed_icon: "Symbol Unscharf",
  show_options: "Auswahlliste anzeigen (Quelle bzw. Effekt)", covers: "Einzelne Antriebe der Gruppe",
  button_transparency: "Transparenz der Buttons",
  button_style: "Farbstil",
  button_action: "Aktion des Buttons",
  show_bar: "Fortschrittsbalken anzeigen", bar_min: "Balken leer bei", bar_max: "Balken voll bei", progress_entity: "Sensor mit Fortschritt in %", total_minutes: "Übliche Gesamtdauer",
  info_entities: "Zusatzwerte", show_since: "Anzeigen, seit wann", medium_above: "Mäßig ab", bad_above: "Schlecht ab",
  show_scale: "Farbskala anzeigen", show_buttons: "Buttons anzeigen", arm_mode: "Scharf schalten als", arm_icon: "Symbol scharf",
  disarm_icon: "Symbol unscharf", start_icon: "Symbol Starten", cancel_icon: "Symbol Abbrechen",
  extra_calendars: "Weitere Kalender", count: "Anzahl Termine", entries: "Anzahl Einträge", days: "Zeitraum", refresh: "Bild erneuern alle",
  glow_always: "Farbverlauf immer anzeigen",
  options: "Nur diese Optionen anbieten", select_icon: "Button-Symbol", warn_below: "Warnen unter", warn_above: "Warnen über",
  size: "Größe", hours: "Zeitraum",
  volume_style: "Lautstärke", show_source: "Quellen-Button", show_skip: "Titel zurück/weiter", source_icon: "Symbol Quelle",
  station_logo_lookup: "Senderlogo online suchen (Radio Browser)",
  show_album: "Album anzeigen", show_room: "Raum oben rechts anzeigen",
  compact: "Kompakte Höhe",
  corner: "Oben rechts anzeigen", corner_text: "Text oben rechts",
  favorites: "Lieblingssender (Schnellwahl)", show_shuffle: "Zufallswiedergabe", show_repeat: "Wiederholen",
  headline: "Textaufbau", show_area: "Raum anzeigen", count_on: "Anzahl eingeschalteter Lichter zeigen",
  moods: "Stimmungen (Szenen/Skripte)", mood_icon: "Symbol Stimmungen", show_mood: "Aktive Stimmung im Zustand zeigen", use_toggle: "Schalter statt Ein/Aus-Button", show_title: "Bei Wiedergabe Sender bzw. Titel statt Zustand", percent_on_change: "Prozente nur beim Ändern zeigen", show_name: "Name anzeigen", state_entities: "Weitere Werte im Zustand", previous_icon: "Symbol Zurück", next_icon: "Symbol Weiter",
  layout: "Anordnung", show_volume: "Leiser/Lauter anzeigen",
  entity: "Entität", name: "Name", name_from: "Name aus Home Assistant", icon: "Symbol", color: "Farbe", state_content: "Zustandsanzeige",
  tap_action: "Beim Antippen", hold_action: "Beim Gedrückthalten",
  show_picture: "Bild statt Symbol (falls vorhanden)", show_state: "Zustand anzeigen", glow: "Farbverlauf (optional)",
  haptic: "Haptisches Feedback", icon_size: "Symbolgröße", name_size: "Schriftgröße Name",
  glow_strength: "Farbverlauf, wenn aktiv (Stärke)", light_strength: "Heller Verlauf, wenn aus (Stärke)", border_radius: "Eckenradius", cover_radius: "Cover-Eckenradius (kleine Kachel)",
  state_size: "Schriftgröße Zustand", button_height: "Button-Höhe",
  button_icon: "Button-Symbol", button_text: "Button-Text", allow_stop: "Laufendes Skript stoppen",
  glow_when: "Farbverlauf, wenn", up_icon: "Symbol hoch", down_icon: "Symbol runter",
  lock_icon: "Symbol verriegeln", unlock_icon: "Symbol entriegeln",
  confirm_lock: "Nachfragen beim Verriegeln", confirm_unlock: "Nachfragen beim Entriegeln",
  source_when_idle: "Quellenauswahl zeigen, wenn nichts läuft", sources: "Nur diese Quellen anbieten",
  control_entity: "Führender Lautsprecher", extra_entities: "Weitere Lautsprecher mitsteuern",
  play_icon: "Symbol Wiedergabe", pause_icon: "Symbol Pause",
  power_icon: "Symbol Ein/Aus", remote_device: "Fernbedienung (Gerät)",
  channel_up_command: "Befehl Kanal hoch", channel_down_command: "Befehl Kanal runter",
  channel_up_icon: "Symbol Kanal hoch", channel_down_icon: "Symbol Kanal runter",
  mode_entity: "Modus-Auswahl (input_select)", stages: "Stufen, von − nach +", off_mode: "Modus für „Aus“",
  hold_plus_mode: "„+“ gedrückt halten", temperature_as_icon: "Soll-Temperatur statt Symbol",
  minus_icon: "Symbol −", plus_icon: "Symbol +",
};
const HELP = {
  name_from: "Setzt den Namen selbst aus Gerät und Raum zusammen. Gilt nur, solange das Feld „Name“ leer ist.",
  icon_size: "Leer = Standard des Designs. Optional individuell überschreiben.",
  name_size: "Leer = Standardgröße. Bei „Zustand unten groß“ ist dies die große Zustandszeile.",
  state_size: "Leer = Standardgröße der kleinen Textzeile.",
  button_height: "Leer = Standardhöhe des Designs.",
  speed_step: "0 übernimmt die Stufengröße des Ventilators, ohne Geräteangabe werden 10 % verwendet.",
  glow_strength: "Leer lassen = Wert aus dem Theme (myhs-card-glow). Wirkt nur mit „Farbverlauf, wenn aktiv“. Rote Warnungen behalten ihre Stärke.",
  light_strength: "Leer lassen = Wert aus dem Theme (myhs-card-light). 0 = einfarbige Kachel.",
  border_radius: "Leer lassen = Wert aus dem Theme (ha-card-border-radius), ohne Theme-Wert 13 px.",
  cover_radius: "Nur kleine Referenzkacheln: leer = 7 px bzw. Theme-Wert. Breite Audio-Karten bleiben unverändert.",
  scenes: "Tipp auf die Kachel startet nur diese Stimmung und schaltet die übrigen Räume aus. Das Plus erscheint, wenn in einem anderen Raum schon eine Stimmung läuft.",
  entities: "Leer lassen = Mitglieder der Gruppe. {n} im Text steht für die Anzahl, {g} für alle. Buttons lassen sich im Code-Editor unter „buttons“ eintragen.",
  mood_entity: "Bei Hue die Auswahl „Szene“ des Raums (select). Adaptive Lighting: den Schalter switch.adaptive_lighting_… wählen, dann steht „Adaptiv“ da. Es zählt die erste Quelle in der Liste, die gerade aktiv ist.",
  covers: "Nur bei Gruppen: Tipp während der Fahrt stoppt alle. Leer lassen = nur diese Entität.",
  state_entities: "Ihr Zustand wird hinten angehängt, z. B. aktuelle Szene (input_select) oder Temperatur.",
  show_mood: "Zeigt die zuletzt gestartete Stimmung, bis das Licht aus- und wieder eingeschaltet wird.",
  button_style: "Grau und Hintergrundfarbe färben nur die Buttons. Nativ nimmt für Kachel und Buttons genau die Kachelfarbe des Themes.",
  button_transparency: "0 % = deckend, 100 % = unsichtbar.",
  bar_max: "Zum Beispiel 3000 bei Watt. Leer lassen = kein Balken.",
  progress_entity: "Falls dein Gerät den Fortschritt selbst meldet.",
  total_minutes: "Daraus wird der Balken berechnet. Leer lassen = kein Balken.",
  info_entities: "Zusätzliche Messwerte; je nach Kartentyp als Details oder Kurzwerte. Antippen zeigt Details.",
  medium_above: "Leer lassen = üblicher Richtwert für die Messgröße.",
  show_buttons: "Ist ein Code nötig, öffnet sich die Code-Eingabe von Home Assistant.",
  options: "Leer lassen = alle Optionen.",
  warn_above: "Karte wird rot. Leer lassen = keine Warnung.",
  corner: "Raum = Bereich, dem die Entität oder ihr Gerät in Home Assistant zugeordnet ist.",
  favorites: "Erscheinen als Buttons unten in der Karte. Reihenfolge durch Ziehen ändern.",
  count_on: "Nur bei Lichtgruppen, z. B. „3 an“.",
  moods: "Erscheinen als Auswahl-Button neben Ein/Aus. Leer lassen = kein Button.",
  control_entity: "Leer lassen = die Entität dieser Karte. Play/Pause und Lautstärke richten sich nach diesem Lautsprecher.",
  sources: "Leer lassen = alle Quellen.",
  stages: "Reihenfolge ist durch Ziehen änderbar. Tipp auf + geht eine Stufe weiter, − eine zurück.",
  mode_entity: "Leer lassen = − und + verstellen die Soll-Temperatur.",
  remote_device: "Leer lassen = keine Kanal-Buttons.",
};
const LISTS = ["state_entities", "extra_entities", "sources", "favorites", "moods", "stages", "info_entities", "extra_calendars", "covers", "alarm_modes", "mood_entity", "entities"];
const px = (min, max) => ({ number: { min, max, step: 1, mode: "slider", unit_of_measurement: "px" } });

/* ha-form wird von Home Assistant erst bei Bedarf geladen */
let formReady;
const loadForm = () => (formReady ??= (async () => {
  if (customElements.get("ha-form")) return;
  const helpers = await window.loadCardHelpers();
  const card = await helpers.createCardElement({ type: "button", entity: "sun.sun" });
  await card.constructor.getConfigElement?.();
  await customElements.whenDefined("ha-form");
})().catch((e) => { formReady = undefined; console.error("Kachel-Karten: Editor konnte nicht geladen werden", e); }));

class KachelEditor extends HTMLElement {
  setConfig(config) { this._config = config; this._render(); }
  set hass(h) { this._hass = h; this._render(); }

  connectedCallback() { this._render(); }

  async _render() {
    // Im Code-Editor ist das Formular nicht sichtbar: dann auch nichts berechnen
    if (!this.isConnected || !this._config || !this._hass || !this.card) return;
    if (!this._form) {
      await loadForm();
      if (!this._form) {
        this._form = document.createElement("ha-form");
        this._form.computeLabel = (s) => {
          if (!s.name?.startsWith("st__")) return LABELS[s.name] ?? s.title ?? s.name;
          const x = s.name.slice(4), st = this._hass?.states[this._config.entity];
          return `Statt „${st ? this._hass.formatEntityState(st, x) : x}“`;
        };
        this._form.computeHelper = (s) => HELP[s.name];
        this._form.addEventListener("value-changed", (ev) => { ev.stopPropagation(); this._changed(ev.detail.value); });
        this.append(this._form);
      }
    }
    const schema = this._schema(), sig = JSON.stringify(schema);
    if (sig !== this._sig) { this._sig = sig; this._form.schema = schema; }
    this._form.hass = this._hass;
    this._form.data = this._data();
  }
  _referenceEditor() { return !this.card.formOnly && editorReference(this,this._config); }
  _base() {
    const base = this.card.formOnly ? { ...myhsIconDefaults(this.card.defaults) } : { ...LOOK, ...myhsIconDefaults(this.card.defaults), ...styleFor(this._config) };
    if (!this.card.formOnly && !base.icon && myhsHasLocal()) {
      if(this.card.symbol)base.icon=preferredMyhsIcon(this.card.symbol);
      else base.icon=myhsStateDefault(this._hass?.states?.[this._config.entity],this.card);
      if(!base.icon)delete base.icon;
    }
    if (this._referenceEditor()) {
      base.headline = "below";
      if (this.card === KachelLuft || this.card.prototype instanceof KachelLuft) base.show_scale_in_row = true;
      if (this.card === KachelLicht || this.card.prototype instanceof KachelLicht) base.use_toggle = true;
      if (this.card === KachelKlima || this.card.prototype instanceof KachelKlima) { base.temperature_as_icon = true; base.show_action = true; }
      for (const k of [...REF_LEGACY_FIELDS,...REF_SIZE_FIELDS]) delete base[k];
    }
    return base;
  }
  _data() {
    const size = this._config.layout === "horizontal" ? { button_height: 36, icon_size: 24 } : this.card.defaults.button_height ? { button_height: this.card.defaults.button_height } : {};
    const tint = this._config.button_style || this._base().button_style;
    size.button_transparency = tint === "native" ? NATIVE_CLEAR : tint === "background" ? this.card.backgroundClear ?? 60 : 80;
    const data = { ...this._config };
    if (this._referenceEditor()) for (const k of [...REF_LEGACY_FIELDS,...REF_SIZE_FIELDS]) delete size[k];
    delete data.design_mode;
    for (const k of LISTS) {              // halbfertiger Code: Einzelwert statt Liste
      if (k in data && !Array.isArray(data[k])) data[k] = data[k] ? [data[k]] : [];
    }
    if (typeof data.hours === "number") data.hours = String(data.hours);
    const base = this._base();
    if (typeof base.hours === "number") base.hours = String(base.hours);
    for (const [k, v] of Object.entries(data.state_texts || {})) data[`st__${k}`] = v;
    delete data.state_texts;
    if ((this.card === KachelZentral || this.card.prototype instanceof KachelZentral) && Array.isArray(data.buttons)) data.buttons.forEach((b, i) => { data[`btn__${i}`] = b?.show !== "hidden"; });
    return { ...base, ...size, ...data, ...this.card.editorData?.(this._config, this._hass) };
  }
  _schema() {
    const K = this.card, ref = this._referenceEditor(), c = { ...this._base(), ...this._config };
    if (K.formOnly) return K.schema(c, this._hass);
    const overview = ref && c.layout === "horizontal" && (c.reference_variant === "overview" || (c.show_state === false && c.tap_action?.action === "navigate" && !String(c.tap_action.navigation_path || "").startsWith("#")));
    const detail = ref && c.reference_variant === "detail_link";
    const customSize = (min,max) => ref ? {number:{min,max,step:1,mode:"box",unit_of_measurement:"px"}} : px(min,max);
    const designFields = schema => schema.filter(f => (c.show_state!==false||!["state_content","state_entities","percent_on_change","state_size"].includes(f.name)) && (c.glow||!["glow_strength","light_strength"].includes(f.name)) && (K!==KachelVerlauf||f.name!=="button_height") && !REF_LEGACY_FIELDS.has(f.name) && (!ref || (!(overview || detail) || !REF_SIZE_FIELDS.has(f.name))) && (!K.fixed || !["compact","percent_on_change","show_name","state_content","state_entities"].includes(f.name)));
    const device = K.schema(c, this._hass);
    const section = (title, icon, schema) => ({type:"expandable",name:"",flatten:true,title,icon,schema});
    return [
      { name: "entity", required: true, selector: { entity: K.anyEntity ? {} : { domain: K.domains } } },
      { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
      ...(c.name ? [] : [{ name: "name_from", selector: { select: { mode: "dropdown", options: NAME_FROM.map(([value, label]) => ({ value, label })) } } }]),
      ...(K.fixed ? [] : [{ name: "headline", selector: { select: { mode: "box", options: [
        { value: "name", label: "Name groß" }, { value: "state", label: "Zustand groß" }, { value: "below", label: "Zustand unten groß" }] } } },
      ...(K.noRow ? [] : [{ name: "layout", selector: { select: { mode: "box", options: [
        { value: "vertical", label: "Kachel (Buttons unten)" }, { value: "horizontal", label: "Zeile (Buttons rechts)" }] } } }])]),
      ...(K.fixed || c.layout === "horizontal" ? [] : [
        { name: "corner", selector: { select: { mode: "dropdown", options: [
          { value: "none", label: "Nichts" }, { value: "area", label: "Raum (automatisch)" }, { value: "text", label: "Eigener Text" }] } } },
        ...(c.corner === "text" ? [{ name: "corner_text", selector: { text: {} } }] : [])]),
      ...(ref && c.layout === "horizontal" && !K.fixed ? [{name:"reference_variant",selector:{select:{options:[{value:"overview",label:"Raum / Kategorie"},{value:"detail_link",label:"Detail-Link"},{value:"central_row",label:"Zentral-Zeile"}]}}}] : []),
      ...(device.length > 3 && !device.some(f=>f.type==="expandable") ? [section("Gerätefunktionen","mdi:tune-variant",device)] : device),
      { type: "expandable", name: "", flatten: true, title: "Tippen & Pop-up", icon: "mdi:gesture-tap", schema: [
        { name: "tap_action", selector: { ui_action: { default_action: "none" } } },
        { name: "hold_action", selector: { ui_action: { default_action: "none" } } },
        {name:"haptic",selector:{boolean:{}}}] },
      { type: "expandable", name: "", flatten: true, title: "Aussehen", icon: "mdi:palette", schema: designFields([
        { name: "color", selector: { select: { mode: "dropdown", options: [
          { value: "auto", label: "Automatisch (Theme)" },
          ...Object.entries(COLORS).map(([value, [label]]) => ({ value, label }))] } } },
        {name:"always_icon_color",selector:{boolean:{}}},
        { name: "state_content", selector: { ui_state_content: {} }, context: { filter_entity: "entity" } },
        { name: "state_entities", selector: { entity: { multiple: true } } },
        {type:"grid",name:"",schema:designFields([...["show_name","show_state","percent_on_change","show_area","show_picture"].map(name=>({name,selector:{boolean:{}}}))])}
      ]) },
      ...((overview || detail) && ref ? [] : [section("Individuelle Größen","mdi:resize", designFields([
        { type: "grid", name: "", schema: designFields([
          { name: "icon_size", selector: customSize(20, 60) }, { name: "button_height", selector: customSize(32, 64) },
          { name: "name_size", selector: customSize(12, 24) }, { name: "state_size", selector: customSize(10, 20) },
          { name: "border_radius", selector: customSize(0, 30) },
          ...(ref && !K.fixed && c.layout !== "horizontal" && c.show_picture !== false && (["media_player","camera","person","device_tracker"].includes(domainOf(c.entity||"")) || this._config.cover_radius!==undefined) ? [{ name: "cover_radius", selector: customSize(0, 20) }] : [])]) }] ))]),
      ...(!K.fixed && c.show_state!==false && stateList(this._hass, c.entity).length ? [{ type: "expandable", name: "", flatten: true, title: "Eigene Zustandstexte", icon: "mdi:form-textbox", schema: [
        { type: "grid", name: "", schema: stateList(this._hass, c.entity).map((x) => ({ name: `st__${x}`, selector: { text: {} } })) }] }] : [])];
  }
  /* Nur speichern, was vom Standard abweicht – so bleibt der YAML-Code kurz */
  _changed(value) {
    const base = this._base(), auto = this.card.editorData?.(value, this._hass) || {};
    const shown = this._data(), out = {};
    const ref = this._referenceEditor();
    value = { ...value };
    delete value.design_mode;
    // New cards follow the theme; preserve explicit legacy YAML flags on existing cards.
    if ("reference_style" in this._config) value.reference_style=this._config.reference_style;
    else delete value.reference_style;
    const visible = new Set();
    const collect = fields => fields.forEach(f => { if (f.name) visible.add(f.name); if (f.schema) collect(f.schema); });
    collect(this._schema());
    // ha-form can omit fields that are hidden; never delete configured hidden options.
    for (const [k,v] of Object.entries(this._config)) if (k !== "reference_style" && !visible.has(k) && !["state_texts","buttons","design_mode"].includes(k)) value[k] = v;
    // Farbe gewechselt: Transparenz wieder auf den Standard der neuen Farbe
    if ((value.button_style || base.button_style) !== (this._config.button_style || base.button_style)) value = { ...value, button_transparency: undefined };
    if (Array.isArray(this._config.buttons) && !Array.isArray(value.buttons) && !visible.has("buttons")) value.buttons = this._config.buttons;
    if (!Object.keys(value).some(k=>k.startsWith("st__")) && this._config.state_texts && ![...visible].some(k=>k.startsWith("st__"))) {
      for (const [k,v] of Object.entries(this._config.state_texts)) value[`st__${k}`] = v;
    }
    // Eigene Zustandstexte wieder zu state_texts zusammenfassen (Reihenfolge wie bisher)
    const texts = Object.fromEntries(Object.entries(this._config.state_texts || {}).filter(([k])=>!visible.has(`st__${k}`)));
    for (const k of Object.keys(value)) if (k.startsWith("st__")) { if (value[k]) texts[k.slice(4)] = value[k]; }
    // Auswahl je Button zurück in die Button-Liste schreiben
    if (Array.isArray(value.buttons)) {
      value = { ...value, buttons: value.buttons.map((b, i) => {
        const on = value[`btn__${i}`];
        if (typeof on !== "boolean" || !b || on === shown[`btn__${i}`] || on === (b.show !== "hidden")) return b;
        const { show, ...rest } = b;
        return on ? rest : { ...rest, show: "hidden" };
      }) };
    }
    value = Object.fromEntries(Object.entries(value).filter(([k]) => !k.startsWith("st__") && !k.startsWith("btn__")));
    if (Object.keys(texts).length) value.state_texts = texts; else delete value.state_texts;
    const order = [...new Set(["type", ...Object.keys(this._config), ...Object.keys(value)])].filter((k) => k in value);
    for (const k of order) {
      const v = value[k];
      if (!visible.has(k) && k in this._config && k !== "reference_style" && JSON.stringify(v)===JSON.stringify(this._config[k])) {out[k]=v;continue;}
      if (!visible.has(k) && !(k in this._config) && k in base && JSON.stringify(v)===JSON.stringify(base[k])) continue;
      if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length && !["state_content","buttons","active_states","inactive_states"].includes(k))) continue;
      const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      if (ref && k !== "reference_style" && same(v, shown[k])) {
        if (k in this._config) out[k] = this._config[k];
        continue;
      }
      if (!visible.has(k) && k in this._config && k !== "reference_style" && same(v,this._config[k])) { out[k] = v; continue; }
      if (!ref && k in base && same(v, base[k]) && !["button_height", "icon_size", "glow"].includes(k)) continue;
      if (["button_height", "icon_size", "button_transparency"].includes(k) && !(k in this._config) && same(v, shown[k])) continue;
      if (k in auto && !(k in this._config) && same(v, shown[k])) continue;   // nur automatisch erkannt
      if (k === "color" && v === "auto") continue;
      if (k === "state_texts") { out[k] = v; continue; }
      if (k === "scripts") {
        const own = Object.fromEntries(Object.entries(v).filter(([m, s]) => s && s !== climateScript({ ...value, scripts: {} }, this._hass, m)));
        if (Object.keys(own).length) out.scripts = own;
        continue;
      }
      out[k] = k === "hours" ? +v : v;
      if (k === "hours" && +v === base.hours) delete out[k];
    }
    if (JSON.stringify(out) === JSON.stringify(this._config)) return;   // nichts geändert: nicht erneut melden
    this._config = out;
    this._render();
    fire(this, "config-changed", { config: out });
  }
}

/* ---------- Anmelden ---------- */
/* Zustände, für die ein eigener Text eingetragen werden kann */
function stateList(hass, id) {
  const st = hass?.states[id], d = domainOf(id || "");
  if (!st) return [];
  const on = ["on", "off"], by = {
    cover: ["open", "closed", "opening", "closing"], lock: ["locked", "unlocked", "locking", "unlocking", "open", "jammed"],
    media_player: ["playing", "paused", "idle", "on", "off", "standby"], person: ["home", "not_home"], device_tracker: ["home", "not_home"],
    alarm_control_panel: ["disarmed", "armed_home", "armed_away", "armed_night", "arming", "pending", "triggered"],
    timer: ["active", "paused", "idle"], vacuum: ["cleaning", "docked", "returning", "idle", "paused", "error"],
    climate: st.attributes.hvac_modes || [], water_heater: st.attributes.operation_list || [],
    input_select: st.attributes.options || [], select: st.attributes.options || [],
    sun: ["above_horizon", "below_horizon"], update: on, binary_sensor: on, light: on, switch: on, input_boolean: on, fan: on,
    automation: on, siren: on, humidifier: on, remote: on, script: on };
  const list = by[d] || (isNaN(parseFloat(st.state)) && !GONE.includes(st.state) ? [st.state] : []);
  return [...new Set([...list, "unavailable"])];
}

/* ======================================================================= */
/*  Vorschaubilder in der Kartenauswahl                                    */
/* ======================================================================= */
/* Nur in „Karte hinzufügen“ zeichnet die Karte Beispieldaten statt eines zufälligen Geräts. Im Dashboard und beim Bearbeiten gilt immer das echte Gerät. */
const inPicker = (el) => {
  for (let host = el.getRootNode()?.host, n = 0; host && n < 4; host = host.getRootNode()?.host, n++) if (host.localName === "hui-card-picker") return true;
  return false;
};
const AGO = (min) => new Date(Date.now() - min * 60000).toISOString();
const demoState = (id, state, attributes = {}, min = 90) => ({ entity_id: id, state, attributes, last_changed: AGO(min), last_updated: AGO(min) });
function showDemo(el, make) {
  if (el._demo || !make || !inPicker(el)) return;
  el._demo = true;
  const { config, states, width, ...more } = make();
  const draw = (hass) => {
    el._hass = { ...hass, states: Object.fromEntries(states.map((x) => [x.entity_id, x])), callService: async () => {}, hassUrl: (x) => x, ...more };
    el.setConfig(config);
  };
  const first = el._hass;
  Object.defineProperty(el, "hass", { configurable: true, get: () => el._hass, set: (h) => { if (h && !el._drawn) { el._drawn = true; draw(h); } } });
  if (first) el.hass = first;
  el.style.width = "100%";
  el.style.height = "auto";
  el.style.maxWidth = width || "180px";
}
/* vor dem Anmelden einklinken: läuft vor dem connectedCallback der Karte */
function withDemo(cls, make) {
  const run = cls.prototype.connectedCallback;
  cls.prototype.connectedCallback = function () { showDemo(this, make); run?.call(this); if (this._demo) this.classList.remove("fill"); };
}
const svg = (w, h, body) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>`)}#`;
const DEMO_COVER = svg(100, 100, `<defs><linearGradient id="a" x2="1" y2="1"><stop stop-color="#0e7490"/><stop offset="1" stop-color="#7c3aed"/></linearGradient></defs><rect width="100" height="100" fill="url(#a)"/><circle cx="68" cy="34" r="17" fill="#fde68a"/><path d="M0 72Q25 52 50 70T100 64V100H0Z" fill="#164e63"/><path d="M0 86Q30 70 60 84T100 80V100H0Z" fill="#083344"/>`);
const DEMO_CAM = svg(320, 180, `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#1e3a5f"/><stop offset=".7" stop-color="#c2785a"/></linearGradient></defs><rect width="320" height="180" fill="url(#s)"/><path d="M0 128Q80 112 160 124T320 118V180H0Z" fill="#26382f"/><path d="M96 78L160 40L224 78V136H96Z" fill="#33302f"/><path d="M86 82L160 36L234 82" fill="none" stroke="#1c1a1a" stroke-width="8"/><rect x="112" y="88" width="26" height="22" fill="#ffd978"/><rect x="184" y="88" width="26" height="22" fill="#ffd978"/><rect x="150" y="96" width="22" height="40" fill="#1c1a1a"/><path d="M150 136H172L196 180H126Z" fill="#565250"/><circle cx="262" cy="104" r="22" fill="#1d2c25"/><rect x="259" y="116" width="6" height="20" fill="#1c1a1a"/><circle cx="50" cy="108" r="17" fill="#1d2c25"/><rect x="47" y="118" width="6" height="16" fill="#1c1a1a"/>`);
const own = (cls) => (window.customIcons?.local || window.customIconsets?.local ? cls.icons : {});   // eigene Symbole, falls das Symbolpaket geladen ist
const DEMOS = {
  "kachel-fahrzeug": () => ({config:{"entity": "sensor.vehicle_demo", "name": "Fahrzeug", "icon": "mdi:car-electric", "range_entity": "sensor.metric_demo"},states:[demoState("sensor.vehicle_demo","78",{"unit_of_measurement": "%"}),demoState("sensor.metric_demo","312",{"unit_of_measurement": "km"})]}),
  "kachel-haushaltsgeraet": () => ({config:{"entity": "sensor.appliance_demo", "name": "Haushaltsgerät", "icon": "mdi:washing-machine", "remaining_entity": "sensor.metric_demo"},states:[demoState("sensor.appliance_demo","Läuft",{}),demoState("sensor.metric_demo","42",{"unit_of_measurement": "min"})]}),
  "kachel-roboter": () => ({config:{"entity": "vacuum.demo", "name": "Saugroboter", "icon": "mdi:robot-vacuum", "battery_entity": "sensor.metric_demo"},states:[demoState("vacuum.demo","cleaning",{"supported_features": 8220, "battery_level": 86}),demoState("sensor.metric_demo","86",{"unit_of_measurement": "%"})]}),
  "kachel-system": () => ({config:{"entity": "sensor.system_demo", "name": "System", "icon": "mdi:server", "cpu_entity": "sensor.metric_demo"},states:[demoState("sensor.system_demo","Online",{}),demoState("sensor.metric_demo","28",{"unit_of_measurement": "%"})]}),
  "kachel-muell": () => ({config:{"entity": "sensor.waste_demo", "name": "Müllabfuhr", "icon": "mdi:trash-can-outline", "days_entity": "sensor.metric_demo"},states:[demoState("sensor.waste_demo","Biomüll",{}),demoState("sensor.metric_demo","2",{"unit_of_measurement": "d"})]}),
  "kachel-paket": () => ({config:{"entity": "sensor.parcel_demo", "name": "Paket", "icon": "mdi:package-variant-closed", "delivery_entity": "sensor.metric_demo"},states:[demoState("sensor.parcel_demo","Unterwegs",{}),demoState("sensor.metric_demo","Morgen",{})]}),
  "kachel-verkehr": () => ({config:{"entity": "sensor.travel_time_demo", "name": "Verkehr", "icon": "mdi:traffic-light", "delay_entity": "sensor.metric_demo"},states:[demoState("sensor.travel_time_demo","25",{"unit_of_measurement": "min"}),demoState("sensor.metric_demo","4",{"unit_of_measurement": "min"})]}),
  "kachel-batterie": () => ({config:{"entity": "sensor.battery_demo", "name": "Batterien", "icon": "mdi:battery"},states:[demoState("sensor.battery_demo","78",{"unit_of_measurement": "%"})]}),
  "kachel-netzwerk": () => ({config:{"entity": "binary_sensor.network_demo", "name": "Netzwerk", "icon": "mdi:router-wireless", "download_entity": "sensor.metric_demo"},states:[demoState("binary_sensor.network_demo","on",{}),demoState("sensor.metric_demo","250",{"unit_of_measurement": "Mbit/s"})]}),
  "kachel-pflanze": () => ({config:{"entity": "sensor.plant_demo", "name": "Pflanze", "icon": "mdi:sprout-outline", "moisture_entity": "sensor.metric_demo"},states:[demoState("sensor.plant_demo","Gut",{}),demoState("sensor.metric_demo","42",{"unit_of_measurement": "%"})]}),

  "kachel-licht": () => ({ config: { entity: "light.demo", name: "Wohnzimmer", color: "yellow", icon: "mdi:lightbulb", ...own(KachelLicht) }, states: [demoState("light.demo", "on", { brightness: 178 })] }),
  "kachel-klima": () => ({ config: { entity: "climate.demo", name: "Heizung", mode_entity: "input_select.demo", temperature_as_icon: true, ...own(KachelKlima) },
    states: [demoState("climate.demo", "heat", { temperature: 21.5, current_temperature: 20.8 }), demoState("input_select.demo", "Komfort", { options: ["Aus", "Eco", "Komfort", "Boost"] })] }),
  "kachel-audio": () => ({ config: { entity: "media_player.demo", name: "Küche", color: "cyan", icon: "mdi:speaker", state_content: ["volume_level"], ...own(KachelAudio) }, states: [demoState("media_player.demo", "playing", { volume_level: 0.35 })] }),
  "kachel-player": () => ({ width: "320px", config: { entity: "media_player.demo", name: "Badezimmer", show_area: false, show_album: false, show_shuffle: false, show_repeat: false, ...own(KachelAudio) },
    states: [demoState("media_player.demo", "playing", { media_title: "Abendrot", media_artist: "Nordwind", volume_level: 0.4, supported_features: 55, media_duration: 214, media_position: 82, media_position_updated_at: AGO(0), entity_picture: DEMO_COVER })] }),
  "kachel-tv": () => ({ config: { entity: "media_player.demo", name: "Fernseher", color: "blue", icon: "mdi:television", source_1: "HDMI", source_1_icon: "mdi:video-input-hdmi", source_2: "YouTube", source_2_icon: "mdi:youtube", ...own(KachelTv) }, states: [demoState("media_player.demo", "on", { source: "HDMI" })] }),
  "kachel-rollo": () => ({ config: { entity: "cover.demo", name: "Rollladen", color: "purple", icon: "mdi:window-shutter-open", ...own(KachelRollo) }, states: [demoState("cover.demo", "open", { current_position: 60, supported_features: 15 })] }),
  "kachel-schloss": () => ({ config: { entity: "lock.demo", name: "Haustür", color: "green", icon: "mdi:lock-open-variant", ...own(KachelSchloss) }, states: [demoState("lock.demo", "unlocked")] }),
  "kachel-lueftung": () => ({ config: { entity: "fan.demo", name: "Lüftung", icon: "mdi:fan" }, states: [demoState("fan.demo", "on", { percentage: 30, percentage_step: 10, supported_features: 1 })] }),
  "kachel-schalter": () => ({ config: { entity: "switch.demo", name: "Steckdose", color: "green", icon: "mdi:power-socket-de", ...own(KachelSchalter) }, states: [demoState("switch.demo", "on")] }),
  "kachel-toggle": () => ({ config: { entity: "switch.demo", name: "Automatik", icon: "mdi:robot", color: "amber" }, states: [demoState("switch.demo", "on")] }),
  "kachel-sensor": () => ({ config: { entity: "sensor.demo", name: "Akku", icon: "mdi:battery-70", color: "green", glow_always: true }, states: [demoState("sensor.demo", "72", { unit_of_measurement: "%", device_class: "battery" })] }),
  "kachel-verlauf": () => ({ config: { entity: "sensor.demo", name: "Außen", icon: "mdi:thermometer", color: "orange", glow_always: true }, states: [demoState("sensor.demo", "8.4", { unit_of_measurement: "°C", device_class: "temperature" })],
    callWS: async () => ({ "sensor.demo": Array.from({ length: 49 }, (_, i) => ({ lu: Date.now() / 1000 - (48 - i) * 1800, s: (6 + 4 * Math.sin((i - 14) / 7.6) + 0.5 * Math.sin(i / 1.9)).toFixed(1) })) }) }),
  "kachel-logbuch": () => ({ width: "320px", config: { entity: "switch.demo", entries: 3 }, states: [demoState("switch.demo", "on", {}, 25)],
    callWS: async () => ({ "switch.demo": [[9000, "off"], [1500, "on"], [1320, "off"], [25, "on"]].map(([min, s]) => ({ s, lu: Date.now() / 1000 - min * 60 })) }) }),
  "kachel-person": () => ({ config: { entity: "person.demo", name: "Alex", icon: "mdi:account", info_entities: ["sensor.demo"] }, states: [demoState("person.demo", "home"), demoState("sensor.demo", "84", { unit_of_measurement: "%", device_class: "battery", icon: "mdi:battery-80" })] }),
  "kachel-luft": () => ({ config: { entity: "sensor.demo", name: "Luftqualität", icon: "mdi:leaf" }, states: [demoState("sensor.demo", "620", { unit_of_measurement: "ppm", device_class: "carbon_dioxide" })] }),
  "kachel-timer": () => ({ config: { entity: "timer.demo", name: "Eieruhr", icon: "mdi:timer-outline", ...own(KachelTimer) }, states: [demoState("timer.demo", "active", { duration: "0:10:00", finishes_at: AGO(-6.2) })] }),
  "kachel-kalender": () => ({ config: { entity: "calendar.demo", name: "Kalender", icon: "mdi:calendar" }, states: [demoState("calendar.demo", "off")],
    callApi: async () => { const d = new Date(Date.now() + 86400000), at = (h) => { d.setHours(h, 0, 0, 0); return d.toISOString(); }; return [{ summary: "Zahnarzt", start: { dateTime: at(9) }, end: { dateTime: at(10) } }]; } }),
  "kachel-kamera": () => ({ width: "320px", config: { entity: "camera.demo", name: "Einfahrt", icon: "mdi:cctv", refresh: 300 }, states: [demoState("camera.demo", "recording", { entity_picture: DEMO_CAM })] }),
  "kachel-alarm": () => ({ config: { entity: "alarm_control_panel.demo", name: "Alarmanlage", icon: "mdi:shield-home", show_buttons: true }, states: [demoState("alarm_control_panel.demo", "armed_home")] }),
  "kachel-szene": () => ({ config: { entity: "script.demo", name: "Filmabend", color: "amber", icon: "mdi:movie-open", state_content: ["state"], state_texts: { on: "Läuft" }, allow_stop: true }, states: [demoState("script.demo", "on")] }),
  "kachel-zentral": () => ({ config: { entity: "light.a", name: "Licht", icon: "mdi:lightbulb-group", color: "yellow", glow: true, entities: ["light.a", "light.b", "light.c"], text_many: "In {n} Räumen an",
    buttons: [{ icon: "mdi:palette-outline", tap_action: { action: "none" } }, { icon: "mdi:power", tap_action: { action: "none" } }] }, states: ["a", "b", "c"].map((x) => demoState(`light.${x}`, x === "c" ? "off" : "on")) }),
};

/* Bezeichnung im YAML-Code: neu → alt. Beide zeigen dieselbe Karte, die alte bleibt für bestehende Dashboards. */
const OLD = {
  "myhs-vehicle-card": "kachel-fahrzeug",
  "myhs-appliance-card": "kachel-haushaltsgeraet",
  "myhs-vacuum-card": "kachel-roboter",
  "myhs-system-card": "kachel-system",
  "myhs-waste-card": "kachel-muell",
  "myhs-parcel-card": "kachel-paket",
  "myhs-traffic-card": "kachel-verkehr",
  "myhs-battery-card": "kachel-batterie",
  "myhs-network-card": "kachel-netzwerk",
  "myhs-plant-card": "kachel-pflanze",
  "myhs-light-card": "kachel-licht",
  "myhs-climate-card": "kachel-klima",
  "myhs-audio-card": "kachel-audio",
  "myhs-media-player-card": "kachel-player",
  "myhs-tv-card": "kachel-tv",
  "myhs-cover-card": "kachel-rollo",
  "myhs-lock-card": "kachel-schloss",
  "myhs-switch-card": "kachel-schalter",
  "myhs-ventilation-card": "kachel-lueftung",
  "myhs-toggle-card": "kachel-toggle",
  "myhs-sensor-card": "kachel-sensor",
  "myhs-history-card": "kachel-verlauf",
  "myhs-logbook-card": "kachel-logbuch",
  "myhs-person-card": "kachel-person",
  "myhs-air-quality-card": "kachel-luft",
  "myhs-timer-card": "kachel-timer",
  "myhs-calendar-card": "kachel-kalender",
  "myhs-camera-card": "kachel-kamera",
  "myhs-alarm-card": "kachel-alarm",
  "myhs-scene-card": "kachel-szene",
  "myhs-central-card": "kachel-zentral",
};
const NEW = Object.fromEntries(Object.entries(OLD).map(([a, b]) => [b, a]));
const define = (tag, cls) => { if (!customElements.get(tag)) customElements.define(tag, cls); };
define("kachel-karten-editor", KachelEditor);

/* ======================================================================= */
/*  MYHS Favoriten: baut Kacheln aus allem, was ein Label trägt            */
/* ======================================================================= */
/* Reihenfolge, in der eine passende MYHS-Karte gesucht wird */
const FAV_TYPES = ["kachel-licht", "kachel-klima", "kachel-rollo", "kachel-schloss", "kachel-alarm", "kachel-kamera", "kachel-person",
  "kachel-kalender", "kachel-luft", "kachel-roboter", "kachel-tv", "kachel-audio", "kachel-szene", "kachel-lueftung", "kachel-schalter", "kachel-timer", "kachel-sensor"];
/* Hauptentität eines Geräts: wichtigste Domäne zuerst */
const FAV_MAIN = ["light", "climate", "cover", "lock", "alarm_control_panel", "media_player", "camera", "fan", "switch", "humidifier",
  "siren", "vacuum", "person", "device_tracker", "calendar", "input_select", "select", "binary_sensor", "sensor"];
// Shared editor for cards using HA form schemas: hide irrelevant fields without erasing YAML.
const myhsEditorSections = (schema, sections=[]) => {
  const claimed=new Set(sections.flatMap(([, ,keys])=>keys.split(" ")));
  return [...schema.filter(f=>!claimed.has(f.name)),...sections.flatMap(([title,icon,keys])=>{
    const fields=schema.filter(f=>keys.split(" ").includes(f.name));
    return fields.length?[{type:"expandable",name:"",flatten:true,title,icon,schema:fields}]:[];
  })];
};
class MyhsAdaptiveForm extends HTMLElement {
  setConfig(config) { this._config = config; this._render(); }
  set hass(h) { this._hass = h; this._render(); }
  connectedCallback() { this._render(); }
  async _render() {
    if (!this.isConnected || !this.card || !this._hass || !this._config) return;
    if (!this._form) {
      await loadForm();
      if (!this._form) {
        this._form = document.createElement("ha-form");
        this._form.addEventListener("value-changed", e => {
          e.stopPropagation();
          const next = {...this._config};
          for (const k of this._visible) {
            if(JSON.stringify(e.detail.value[k])===JSON.stringify(this._shown[k]))continue;
            if (e.detail.value[k] === undefined || e.detail.value[k] === null || e.detail.value[k] === "") delete next[k];
            else next[k] = e.detail.value[k];
          }
          if (JSON.stringify(next) === JSON.stringify(this._config)) return;
          this._config = next; this._render();
          fire(this, "config-changed", {config:next});
        });
        this.append(this._form);
      }
    }
    const form = this.card.getConfigForm(this._config), names = [];
    form.schema=myhsEditorSections(form.schema,this.card.editorSections);
    const collect = fields => fields.forEach(f => {if(f.name) names.push(f.name); else if(f.schema) collect(f.schema);});
    collect(form.schema); this._visible = names;
    this._form.computeLabel = form.computeLabel; this._form.computeHelper = form.computeHelper;
    const sig = JSON.stringify(form.schema);
    if(sig !== this._sig){this._sig=sig;this._form.schema=form.schema;}
    this._form.hass=this._hass;
    const source={...myhsIconDefaults(this.card.editorDefaults),...this._config,...this.card.editorData?.(this._config)};
    this._shown=Object.fromEntries(names.filter(k=>k in source).map(k=>[k,source[k]]));this._form.data=this._shown;
  }
}
define("myhs-adaptive-form",MyhsAdaptiveForm);
const adaptiveEditor = card => {const e=document.createElement("myhs-adaptive-form");e.card=card;return e;};

class KachelFavoriten extends HTMLElement {
  static editorDefaults={columns:2,sort:"name"};
  static getConfigElement(){return adaptiveEditor(this);}
  static getStubConfig() { return { label: "", columns: 2 }; }
  static getConfigForm(c = {}) {
    return {
      schema: [
        {name:"group",selector:{entity:{}}},
        ...(!c.group ? [{ name: "label", selector: { label: {} } }] : []),
        { type: "grid", name: "", schema: [
          { name: "columns", selector: { number: { min: 1, max: 4, mode: "box" } } },
          ...(!c.group ? [{ name: "sort", selector: { select: { mode: "dropdown", options: [{ value: "name", label: "Name" }, { value: "area", label: "Raum, dann Name" }, { value: "type", label: "Gerätetyp, dann Name" }] } } }] : []),
          { name: "headline", selector: { select: { mode: "dropdown", options: [{ value: "name", label: "Name groß" }, { value: "state", label: "Zustand groß" }, { value: "below", label: "Zustand unten groß" }] } } },
          { name: "show_area", selector: { boolean: {} } }] },
        {type:"expandable",name:"",flatten:true,title:"Erweiterte Geräte-Einstellungen",schema:[{name:"defaults",selector:{object:{}}},{name:"entities_config",selector:{object:{}}}]},
      ],
      computeLabel: (s) => ({ group:"Entität mit Gruppenmitgliedern (alternativ zum Label)",defaults:"Standardwerte pro Gerätetyp",entities_config:"Einstellungen pro Entität", label: "Label", columns: "Spalten", sort: "Sortierung", headline: "Textaufbau", show_area: "Raum anzeigen" })[s.name] ?? s.name,
      computeHelper: (s) => (s.name === "label" ? "Alle Geräte und Entitäten mit diesem Label bekommen hier eine MYHS-Kachel. Einstellungen je Gerätetyp gehen im Code unter defaults (z. B. light: { use_toggle: true })." : undefined),
    };
  }
  setConfig(c) {
    if (!c) throw new Error("Keine Konfiguration");
    this._c = { columns: 2, sort: "name", ...c };
    this._key = "";
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" }).innerHTML = `<style>:host{display:block}
.grid{display:grid;gap:var(--myhs-lx-grid-gap,var(--grid-card-gap,8px));align-items:stretch;grid-template-columns:repeat(var(--fav-cols,2),minmax(0,1fr))}
.hint{padding:16px;color:var(--secondary-text-color);font-size:14px;background:var(--ha-card-background,var(--card-background-color));border-radius:var(--ha-card-border-radius,12px);backdrop-filter:var(--ha-card-backdrop-filter,none)}</style><div class="grid"></div>`;
      this._grid = this.shadowRoot.querySelector(".grid");
      this._cards = new Map();
    }
    this._grid.style.setProperty("--fav-cols", String(this._c.columns || 2));
    this._cards?.clear();
    this._grid.replaceChildren();
    if (this._hass) this._build();
  }
  set hass(h) {
    this._hass = h;
    this._build();
  }
  getCardSize() { return Math.ceil((this._list?.length || 1) / (this._c?.columns || 2)) * 3; }
  getGridOptions() { return { columns: 12, rows: "auto" }; }
  /* Label-Name → ID (der Editor speichert die ID, im Code darf auch der Name stehen) */
  async _labelId() {
    const want = String(this._c.label || "").trim();
    if (!want) return "";
    if (this._labels === undefined) {
      this._labels = null;
      try { this._labels = await this._hass.callWS({ type: "config/label_registry/list" }); } catch (e) { this._labels = []; }
      this._key = ""; this._build();
    }
    const list = this._labels || [];
    const hit = list.find((l) => l.label_id === want) || list.find((l) => (l.name || "").toLowerCase() === want.toLowerCase());
    return hit ? hit.label_id : want;
  }
  _type(id) {
    const st = this._hass.states[id];
    if (!st) return null;
    for (const t of FAV_TYPES) {
      const cls = customElements.get(t);
      if (!cls?.suits?.(this._hass, id)) continue;
      if (t === "kachel-tv" && st.attributes.device_class !== "tv") continue;
      if (t === "kachel-timer" && domainOf(id) !== "timer") continue;
      return t;
    }
    return null;
  }
  async _build() {
    const h = this._hass, c = this._c;
    if (!h || !c) return;
    const ents = h.entities || {}, devs = h.devices || {};
    if (c.group) {   // alle einzelnen Geräte einer Gruppe, z. B. die Lampen von „Licht Wohnbereich“
      const ids = new Set(gruppeAuf(h, c.group)), name = (id) => h.states[id]?.attributes.friendly_name || id;
      const list = [...ids].map((id) => ({ id, type: this._type(id) })).filter((x) => x.type).sort((a, b) => name(a.id).localeCompare(name(b.id), "de"));
      return this._show(list, "Keine Geräte in dieser Gruppe gefunden");
    }
    const label = await this._labelId();
    if (!label) return this._show([], "Bitte im Editor ein Label auswählen");
    const ids = new Set();
    for (const [id, e] of Object.entries(ents)) if (e.labels?.includes(label) && !e.hidden) ids.add(id);
    for (const [did, d] of Object.entries(devs)) {
      if (!d.labels?.includes(label)) continue;
      const mine = Object.values(ents).filter((e) => e.device_id === did && !e.hidden && !e.entity_category && h.states[e.entity_id]);
      const main = FAV_MAIN.map((dom) => mine.find((e) => domainOf(e.entity_id) === dom)).find(Boolean);
      if (main) ids.add(main.entity_id);
    }
    const area = (id) => { const e = ents[id]; const a = e?.area_id || devs[e?.device_id]?.area_id; return (a && h.areas?.[a]?.name) || "~"; };
    const name = (id) => h.states[id]?.attributes.friendly_name || id;
    let list = [...ids].map((id) => ({ id, type: this._type(id) })).filter((x) => x.type);
    const by = { name: (x) => name(x.id), area: (x) => `${area(x.id)}\u0000${name(x.id)}`, type: (x) => `${String(FAV_TYPES.indexOf(x.type)).padStart(2, "0")}${name(x.id)}` };
    const key = by[c.sort] || by.name;
    list.sort((a, b) => key(a).localeCompare(key(b), "de"));
    this._show(list, `Keine Geräte mit dem Label „${(this._labels || []).find((l) => l.label_id === label)?.name || label}“ gefunden`);
  }
  _show(list, hint) {
    this._list = list;
    const key = JSON.stringify(list) + hint;
    if (key !== this._key) {
      this._key = key;
      const old = this._cards;
      this._cards = new Map();
      const kids = list.map(({ id, type }) => {
        const k = `${type}|${id}`;
        let el = old.get(k);
        if (!el) {
          const tag = NEW[type] || type, cls = customElements.get(tag), c = this._c;
          el = document.createElement(tag);
          const dom = domainOf(id), extra = { ...(c.defaults?.all || {}), ...(c.defaults?.[dom] || {}), ...(c.defaults?.[type.replace("kachel-", "")] || {}) };
          const look = {};
          if (c.headline) look.headline = c.headline;
          if (c.show_area !== undefined) look.show_area = c.show_area;
          el.setConfig({ type: `custom:${tag}`, ...(cls?.preset?.(this._hass, id) || { entity: id }), entity: id, ...look, ...extra, ...(c.entities_config?.[id] || {}) });
        }
        this._cards.set(k, el);
        return el;
      });
      if (!kids.length) { const d = document.createElement("div"); d.className = "hint"; d.textContent = hint; kids.push(d); }
      this._grid.replaceChildren(...kids);
    }
    for (const el of this._cards.values()) el.hass = this._hass;
  }
}

window.customCards = window.customCards || [];
for (const [type, cls, name, description] of [
  ["kachel-fahrzeug", KachelFahrzeug, "MYHS Fahrzeug", "Ladestand, Reichweite, Laden und Verriegelung"],
  ["kachel-haushaltsgeraet", KachelHaushaltsgeraet, "MYHS Haushaltsgerät", "Programm, Restlaufzeit und Fortschritt"],
  ["kachel-roboter", KachelRoboter, "MYHS Saugroboter", "Reinigung, Akkustand und native Steuerung"],
  ["kachel-system", KachelSystem, "MYHS System", "CPU, Speicher, Temperatur und Updates"],
  ["kachel-muell", KachelMuell, "MYHS Müllabfuhr", "Nächste Abholung und Abfallart"],
  ["kachel-paket", KachelPaket, "MYHS Paket", "Sendungsstatus und Zustellung"],
  ["kachel-verkehr", KachelVerkehr, "MYHS Verkehr", "Fahrzeit, Distanz und Verzögerung"],
  ["kachel-batterie", KachelBatterie, "MYHS Batterien", "Niedrigster ausgewählter Akkustand"],
  ["kachel-netzwerk", KachelNetzwerk, "MYHS Netzwerk", "Internet, Durchsatz und Latenz"],
  ["kachel-pflanze", KachelPflanze, "MYHS Pflanze", "Bodenfeuchte und weitere Messwerte"],
  ["kachel-licht", KachelLicht, "MYHS Licht", "Licht mit Ein/Aus-Button und Helligkeit"],
  ["kachel-klima", KachelKlima, "MYHS Klima", "Modus-Stufen mit − und +"],
  ["kachel-audio", KachelAudio, "MYHS Audio", "Play/Pause, Lautstärke und Quellenauswahl"],
  ["kachel-player", KachelPlayer, "MYHS Mediaplayer", "Cover, Titel, Fortschritt und Lautstärkeregler über die volle Breite"],
  ["kachel-tv", KachelTv, "MYHS Fernseher", "Ein/Aus, Quellen und Kanal hoch/runter"],
  ["kachel-rollo", KachelRollo, "MYHS Beschattung", "Hoch und Runter, Tipp während der Fahrt stoppt"],
  ["kachel-schloss", KachelSchloss, "MYHS Türschloss", "Verriegeln und Entriegeln"],
  ["kachel-lueftung", KachelLueftung, "MYHS Lüftung", "Ventilator mit Ein/Aus, Intensität und Stufenwahl"],
  ["kachel-schalter", KachelSchalter, "MYHS Schalter", "Steckdose, Schalter oder Automation"],
  ["kachel-toggle", KachelToggle, "MYHS Umschalter", "Schalter für Ein/Aus unten links"],
  ["kachel-sensor", KachelSensor, "MYHS Sensor", "Sensorwert mit Warngrenzen oder Auswahlfeld (input_select)"],
  ["kachel-verlauf", KachelVerlauf, "MYHS Verlauf", "Wert mit Kurve, z. B. Temperatur der letzten 24 Stunden"],
  ["kachel-logbuch", KachelLogbuch, "MYHS Logbuch", "Wann ein Gerät ein- und ausgeschaltet wurde, als Liste"],
  ["kachel-person", KachelPerson, "MYHS Person", "Zu Hause oder unterwegs, seit wann, mit Zusatzwerten"],
  ["kachel-luft", KachelLuft, "MYHS Luftqualität", "Bewertung mit Farbskala von gut bis schlecht"],
  ["kachel-timer", KachelTimer, "MYHS Timer", "Restzeit mit Start, Pause und Abbrechen"],
  ["kachel-kalender", KachelKalender, "MYHS Kalender", "Nächster Termin oder breite Terminliste"],
  ["kachel-kamera", KachelKamera, "MYHS Kamera", "Kamerabild, Livebild beim Antippen"],
  ["kachel-alarm", KachelAlarm, "MYHS Alarmanlage", "Zustand der Alarmanlage, Buttons optional"],
  ["kachel-szene", KachelSzene, "MYHS Szene", "Szene oder Skript starten"],
  ["kachel-stimmungen", KachelStimmungen, "MYHS Stimmungen (alt)", "Szenen eines Bereichs, mit Plus zum Dazumischen anderer Räume"],
  ["kachel-zentral", KachelZentral, "MYHS Zentral", "Fasst mehrere Geräte zusammen, z. B. „In 3 Räumen aktiv“"],
]) {
  withDemo(cls, DEMOS[type]);
  define(type, cls);
  if (type === "kachel-stimmungen") continue;   // abgelöst durch MYHS Control Card: läuft weiter, steht aber nicht mehr zur Auswahl
  const tag = NEW[type];
  define(tag, class extends cls {});
  if (!window.customCards.some((c) => c.type === tag)) window.customCards.push({ type: tag, name, description, preview: true,
    getEntitySuggestion: (hass, id) => {
      if (!cls.suits(hass, id)) return null;
      const config = { type: `custom:${tag}`, ...cls.preset(hass, id) };
      return { config };
    } });
}
define("myhs-favorites-card", KachelFavoriten);
if (!window.customCards.some((c) => c.type === "myhs-favorites-card")) window.customCards.push({ type: "myhs-favorites-card", name: "MYHS Favoriten",
  description: "Alle Geräte und Entitäten mit einem Label automatisch als MYHS-Kacheln", preview: false });
/* MYHS audio: two main surfaces, with inline source browsing and speaker grouping. */
const MYHS_AUDIO_SOURCE_BRANDS={"spotify":{"label":"Spotify","src":"data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyB3aWR0aD0iNTEycHgiIGhlaWdodD0iMTYwcHgiIHZpZXdCb3g9IjAgMCA1MTIgMTYwIiB2ZXJzaW9uPSIxLjEiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIgeG1sbnM6eGxpbms9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkveGxpbmsiIHByZXNlcnZlQXNwZWN0UmF0aW89InhNaWRZTWlkIj4KICAgIDx0aXRsZT5TcG90aWZ5PC90aXRsZT4KICAgIDxnPgogICAgICAgIDxwYXRoIGQ9Ik03OS42NTUxMzY3LDAgQzM1LjY2Mzc1MzMsMCAwLDM1LjY2MjgwMjIgMCw3OS42NTQxODU1IEMwLDEyMy42NDc0NzEgMzUuNjYzNzUzMywxNTkuMzA3NDIgNzkuNjU1MTM2NywxNTkuMzA3NDIgQzEyMy42NTEyNzYsMTU5LjMwNzQyIDE1OS4zMTEyMjUsMTIzLjY0NzQ3MSAxNTkuMzExMjI1LDc5LjY1NDE4NTUgQzE1OS4zMTEyMjUsMzUuNjY1NjU1NyAxMjMuNjUxMjc2LDAuMDAzODA0NzQyNDUgNzkuNjU0MTg1NSwwLjAwMzgwNDc0MjQ1IEw3OS42NTUxMzY3LDAgWiBNMTE2LjE4NDQ2OSwxMTQuODg0MTk4IEMxMTQuNzU3NjkxLDExNy4yMjQxMTUgMTExLjY5NDg3MywxMTcuOTY2MDQgMTA5LjM1NDk1NiwxMTYuNTI5NzQ5IEM5MC42NTI3NDQ4LDEwNS4xMDYwMSA2Ny4xMDg5OTg1LDEwMi41MTg3ODUgMzkuMzgxOTM3OSwxMDguODUzNjgxIEMzNi43MTAwNTc1LDEwOS40NjI0NCAzNC4wNDY3Mzc4LDEwNy43ODgzNTQgMzMuNDM3OTc5LDEwNS4xMTU1MjIgQzMyLjgyNjM2NjcsMTAyLjQ0MjY5IDM0LjQ5Mzc5NSw5OS43NzkzNzA3IDM3LjE3MjMzMzcsOTkuMTcwNjExOSBDNjcuNTE1MTU0Nyw5Mi4yMzgzNzEyIDkzLjU0MjQ0NjcsOTUuMjIzMTkxNiAxMTQuNTM4OTE4LDEwOC4wNTQ2ODYgQzExNi44Nzg4MzQsMTA5LjQ5MDk3NiAxMTcuNjIwNzU5LDExMi41NDQyODIgMTE2LjE4NDQ2OSwxMTQuODg0MTk4IEwxMTYuMTg0NDY5LDExNC44ODQxOTggWiBNMTI1LjkzNDEyMSw5My4xOTUyNjM5IEMxMjQuMTM2MzgxLDk2LjExNzMwNjEgMTIwLjMxMjYxNSw5Ny4wMzk5NTYxIDExNy4zOTI0NzUsOTUuMjQyMjE1MyBDOTUuOTgxMjg2Niw4Mi4wODE2MTEyIDYzLjM0MzI1NDcsNzguMjcwMjEwNSAzOC4wMTc5Mzc3LDg1Ljk1NzY5MjYgQzM0LjczMzQ5MzgsODYuOTQ5Nzc5MiAzMS4yNjQ1MTk5LDg1LjA5ODc3MiAzMC4yNjc2Nzc0LDgxLjgyMDAzNTIgQzI5LjI3ODQ0NDMsNzguNTM1NTkxMyAzMS4xMzA0MDI3LDc1LjA3MzI3NTYgMzQuNDA5MTM5NSw3NC4wNzQ1MzA3IEM2My4zMzc1NDc1LDY1LjI5Njk4OTkgOTkuMzAwOTI0Myw2OS41NDg3ODk2IDEyMy44ODkwNzIsODQuNjU4MzczIEMxMjYuODA5MjEyLDg2LjQ1NjExMzggMTI3LjczMTg2Miw5MC4yNzk4OCAxMjUuOTM0MTIxLDkzLjE5NjIxNTEgTDEyNS45MzQxMjEsOTMuMTk1MjYzOSBaIE0xMjYuNzcxMTY1LDcwLjYxMDMxMjcgQzEwMS4wOTg2NjUsNTUuMzYxODU2MiA1OC43NDIzNjk4LDUzLjk1OTgwODYgMzQuMjMxMjY3OCw2MS4zOTkwMzEzIEMzMC4yOTUyNjE3LDYyLjU5Mjc2OTIgMjYuMTMyODczNSw2MC4zNzA3OTk2IDI0Ljk0MDA4NjgsNTYuNDM0NzkzNiBDMjMuNzQ3Myw1Mi40OTY4ODUxIDI1Ljk2NzM2NzIsNDguMzM3MzUwNCAyOS45MDYyMjY4LDQ3LjE0MDc1ODkgQzU4LjA0MzI0ODQsMzguNTk5MTEyMSAxMDQuODE3ODAxLDQwLjI0OTQxOTIgMTM0LjM3NDk0Myw1Ny43OTU5NDAyIEMxMzcuOTIyODY1LDU5Ljg5NzEwOTIgMTM5LjA4MzMxMSw2NC40Njk0NTg0IDEzNi45ODExOTEsNjguMDA1MDE1MyBDMTM0Ljg4ODU4Myw3MS41NDUzMjgyIDEzMC4zMDM4NjgsNzIuNzEyNDMyOSAxMjYuNzc0OTcsNzAuNjEwMzEyNyBMMTI2Ljc3MTE2NSw3MC42MTAzMTI3IFogTTIxNi43MTUyNzYsNzMuNTMyMzU0OSBDMjAyLjk2MTEzMiw3MC4yNTI2NjY5IDIwMC41MTY1ODUsNjcuOTUwNzk3OCAyMDAuNTE2NTg1LDYzLjExNDAxODkgQzIwMC41MTY1ODUsNTguNTQ0NTIzMiAyMDQuODE1OTQ0LDU1LjQ2OTM0MDIgMjExLjIxNzQyMyw1NS40NjkzNDAyIEMyMTcuNDE5MTU0LDU1LjQ2OTM0MDIgMjIzLjU2MzgxMyw1Ny44MDQ1MDA4IDIzMC4wMTI4NTEsNjIuNjExNzkyOSBDMjMwLjIwMzA4OCw2Mi43NTczMjQzIDIzMC40NTAzOTcsNjIuODE1MzQ2NiAyMzAuNjg4MTkzLDYyLjc3NzI5OTIgQzIzMC45MzU1MDEsNjIuNzQxMTU0MiAyMzEuMTQ0NzYyLDYyLjYwODkzOTQgMjMxLjI4NzQ0LDYyLjQxMDE0MTYgTDIzOC4wMDI4MSw1Mi45NDM5NDI0IEMyMzguMjc4NjU0LDUyLjU1Mzk1NjMgMjM4LjIwMjU1OSw1Mi4wMTY1MzY0IDIzNy44MzE1OTcsNTEuNzE4ODE1MyBDMjMwLjE1NTUyOSw0NS41NjE3OTA4IDIyMS41MTg3NjQsNDIuNTY4NDA5NyAyMTEuNDE3MTcyLDQyLjU2ODQwOTcgQzE5Ni41NjkxNjUsNDIuNTY4NDA5NyAxODYuMTkxNzMsNTEuNDgwMDY3NyAxODYuMTkxNzMsNjQuMjMwNzEwOCBDMTg2LjE5MTczLDc3LjkwNDAwNCAxOTUuMTQyMzg3LDgyLjc0NTUzODggMjEwLjYwODY2NSw4Ni40ODI3NDcgQzIyMy43NjM1NjIsODkuNTE0MTc1NiAyMjUuOTg5MzM2LDkyLjA1Mzg0MTIgMjI1Ljk4OTMzNiw5Ni41OTI4OTg5IEMyMjUuOTg5MzM2LDEwMS42MjQ2NzEgMjIxLjQ5OTc0LDEwNC43NTQwNzEgMjE0LjI3MDcyOSwxMDQuNzU0MDcxIEMyMDYuMjQyNzIzLDEwNC43NTQwNzEgMTk5LjY4OTA1NCwxMDIuMDQzMTkyIDE5Mi4zNjQ5MjUsOTUuNzA4Mjk2MyBDMTkyLjE4NDE5OSw5NS41NDY1OTQ3IDE5MS45MzY4OTEsOTUuNDgwMDExNyAxOTEuNzA4NjA3LDk1LjQ4OTUyMzYgQzE5MS40NjEyOTgsOTUuNTA4NTQ3MyAxOTEuMjQyNTI2LDk1LjYyMjY4OTYgMTkxLjA5MDMzNiw5NS44MDM0MTQ5IEwxODMuNTU2OTQ2LDEwNC43NjM1ODMgQzE4My4yNDMwNTUsMTA1LjE0NDA1OCAxODMuMjgxMTAyLDEwNS42OTU3NDUgMTgzLjY0MjU1MywxMDYuMDE5MTQ4IEMxOTIuMTY1MTc2LDExMy42Mjg2MzMgMjAyLjY0NzI0MSwxMTcuNjQyNjM3IDIxMy45NjYzNSwxMTcuNjQyNjM3IEMyMjkuOTY1MjkyLDExNy42NDI2MzcgMjQwLjMwNDg1NiwxMDguOTAxMjQxIDI0MC4zMDQ4NTYsOTUuMzY1ODY5NSBDMjQwLjMzMzIxNSw4My45NDQ5ODM4IDIzMy40OTQxOTEsNzcuNjE5NTk5NSAyMTYuNzQzODEyLDczLjU0NDcyMDMgTDIxNi43MTUyNzYsNzMuNTMyMzU0OSBaIE0yNzYuNTA2ODA0LDU5Ljk2ODQ0ODEgQzI2OS41NzI2NjEsNTkuOTY4NDQ4MSAyNjMuODg0NTcxLDYyLjcwMDI1MzIgMjU5LjE4NTcxNCw2OC4yOTc5ODA1IEwyNTkuMTg1NzE0LDYxLjk5NzMyNyBDMjU5LjE4NTcxNCw2MS40OTk4NTY5IDI1OC43ODYyMTYsNjEuMDk0NjUxOSAyNTguMjkxNTk5LDYxLjA5NDY1MTkgTDI0NS45NzM3NDYsNjEuMDk0NjUxOSBDMjQ1LjQ3OTEyOSw2MS4wOTQ2NTE5IDI0NS4wNzk2MzEsNjEuNDk5ODU2OSAyNDUuMDc5NjMxLDYxLjk5NzMyNyBMMjQ1LjA3OTYzMSwxMzIuMDA1NTM5IEMyNDUuMDc5NjMxLDEzMi41MDAxNTYgMjQ1LjQ3OTEyOSwxMzIuOTA5MTY2IDI0NS45NzM3NDYsMTMyLjkwOTE2NiBMMjU4LjI5MTU5OSwxMzIuOTA5MTY2IEMyNTguNzg2MjE2LDEzMi45MDkxNjYgMjU5LjE4NTcxNCwxMzIuNTAwMTU2IDI1OS4xODU3MTQsMTMyLjAwNTUzOSBMMjU5LjE4NTcxNCwxMDkuOTA5NDk3IEMyNjMuODg0NTcxLDExNS4xNjk1NTQgMjY5LjU3MjY2MSwxMTcuNzQ3MjY3IDI3Ni41MDY4MDQsMTE3Ljc0NzI2NyBDMjg5LjM5NTM2OSwxMTcuNzQ3MjY3IDMwMi40NDU2NzcsMTA3LjgyNjQwMSAzMDIuNDQ1Njc3LDg4Ljg2MDcxMTEgQzMwMi40NjQ2NTksNjkuODkxMjE2NCAyODkuNDE0MzkzLDU5Ljk2NzQ5NjkgMjc2LjUxNjMxNiw1OS45Njc0OTY5IEwyNzYuNTA2ODA0LDU5Ljk2ODQ0ODEgWiBNMjg4LjEyMDc4LDg4Ljg2MDcxMTEgQzI4OC4xMjA3OCw5OC41MTQyOTM4IDI4Mi4xNzU4NywxMDUuMjU4MiAyNzMuNjUzMjQ3LDEwNS4yNTgyIEMyNjUuMjM1MjU0LDEwNS4yNTgyIDI1OC44ODEzMzQsOTguMjA5OTE0NSAyNTguODgxMzM0LDg4Ljg2MDcxMTEgQzI1OC44ODEzMzQsNzkuNTEwNTU2NSAyNjUuMjM1MjU0LDcyLjQ2NDE3MzUgMjczLjY1MzI0Nyw3Mi40NjQxNzM1IEMyODIuMDMzMTkyLDcyLjQ2MzIyMjMgMjg4LjEyMDc4LDc5LjM1NzQxNTYgMjg4LjEyMDc4LDg4Ljg1OTc1OTkgTDI4OC4xMjA3OCw4OC44NjA3MTExIFogTTMzNS44Nzk4MSw1OS45Njg0NDgxIEMzMTkuMjgxNjIxLDU5Ljk2ODQ0ODEgMzA2LjI3ODkxNCw3Mi43NDg1NzggMzA2LjI3ODkxNCw4OS4wNjcxMTgzIEMzMDYuMjc4OTE0LDEwNS4yMTA2NDEgMzE5LjE5NjAxNCwxMTcuODUxODk3IDMzNS42ODAwNjEsMTE3Ljg1MTg5NyBDMzUyLjMzNTMyMSwxMTcuODUxODk3IDM2NS4zNzYwNzYsMTA1LjExNTUyMiAzNjUuMzc2MDc2LDg4Ljg2MDcxMTEgQzM2NS4zNzYwNzYsNzIuNjYxMDY4OSAzNTIuNDIwOTI4LDU5Ljk3MDM1MDUgMzM1Ljg3OTgxLDU5Ljk3MDM1MDUgTDMzNS44Nzk4MSw1OS45Njg0NDgxIEwzMzUuODc5ODEsNTkuOTY4NDQ4MSBaIE0zMzUuODc5ODEsMTA1LjM1MzMxOCBDMzI3LjA1MjgwNywxMDUuMzUzMzE4IDMyMC4zOTQ1MDgsOTguMjU3NDczNyAzMjAuMzk0NTA4LDg4Ljg1NTk1NTEgQzMyMC4zOTQ1MDgsNzkuNDExNjMzMiAzMjYuODI0NTIzLDcyLjU1ODM0MDkgMzM1LjY4MDA2MSw3Mi41NTgzNDA5IEMzNDQuNTY0MTM0LDcyLjU1ODM0MDkgMzUxLjI2MDQ4MSw3OS42NTEzMzIgMzUxLjI2MDQ4MSw4OS4wNjIzNjI0IEMzNTEuMjYwNDgxLDk4LjUwNDc4MiAzNDQuNzkyNDE5LDEwNS4zNTMzMTggMzM1Ljg3OTgxLDEwNS4zNTMzMTggTDMzNS44Nzk4MSwxMDUuMzUzMzE4IFogTTQwMC44MTcyNTIsNjEuMDk0NjUxOSBMMzg3LjI2Mjg1Nyw2MS4wOTQ2NTE5IEwzODcuMjYyODU3LDQ3LjIzOTY4MjIgQzM4Ny4yNjI4NTcsNDYuNzQzMTYzNCAzODYuODYzMzU5LDQ2LjMzNzk1ODMgMzg2LjM2ODc0Miw0Ni4zMzc5NTgzIEwzNzQuMDUwODg4LDQ2LjMzNzk1ODMgQzM3My41NTYyNzIsNDYuMzM3OTU4MyAzNzMuMTQ3MjYyLDQ2Ljc0MzE2MzQgMzczLjE0NzI2Miw0Ny4yMzk2ODIyIEwzNzMuMTQ3MjYyLDYxLjA5NDY1MTkgTDM2Ny4yMzA4ODgsNjEuMDk0NjUxOSBDMzY2LjczNjI3MSw2MS4wOTQ2NTE5IDM2Ni4zMzY3NzMsNjEuNDk5ODU2OSAzNjYuMzM2NzczLDYxLjk5NzMyNyBMMzY2LjMzNjc3Myw3Mi41ODExNjkzIEMzNjYuMzM2NzczLDczLjA3NzY4ODIgMzY2LjczNjI3MSw3My40ODM4NDQ1IDM2Ny4yMzA4ODgsNzMuNDgzODQ0NSBMMzczLjE0NzI2Miw3My40ODM4NDQ1IEwzNzMuMTQ3MjYyLDEwMC44NzMyMzQgQzM3My4xNDcyNjIsMTExLjkzNTUyMyAzNzguNjU0NjI3LDExNy41NDc1MTggMzg5LjUyNjY3OCwxMTcuNTQ3NTE4IEMzOTMuOTQwMTgsMTE3LjU0NzUxOCAzOTcuNjAyMjQ0LDExNi42MzQzOCA0MDEuMDU1MDQ4LDExNC42NzQ5MzcgQzQwMS4zNDA0MDQsMTE0LjUyMjc0OCA0MDEuNTExNjE3LDExNC4yMTgzNjggNDAxLjUxMTYxNywxMTMuODk0OTY1IEw0MDEuNTExNjE3LDEwMy44MTIzOTggQzQwMS41MTE2MTcsMTAzLjUwODAxOCA0MDEuMzQ5OTE1LDEwMy4yMTMxNTEgNDAxLjA4MzU4NCwxMDMuMDUxNDQ5IEM0MDAuODE3MjUyLDEwMi44ODAyMzYgNDAwLjQ4NDMzNywxMDIuODcwNzI0IDQwMC4yMDg0OTMsMTAzLjAxMzQwMiBDMzk3Ljg0MDA0MSwxMDQuMjAyMzg0IDM5NS41NDc2ODMsMTA0Ljc1NDA3MSAzOTIuOTc5NDgyLDEwNC43NTQwNzEgQzM4OS4wMzIwNjIsMTA0Ljc1NDA3MSAzODcuMjYyODU3LDEwMi45NTYzMzEgMzg3LjI2Mjg1Nyw5OC45NDIzMjc0IEwzODcuMjYyODU3LDczLjQ4ODYwMDQgTDQwMC44MTcyNTIsNzMuNDg4NjAwNCBDNDAxLjMxMTg2OCw3My40ODg2MDA0IDQwMS43MTEzNjYsNzMuMDgzMzk1MyA0MDEuNzExMzY2LDcyLjU4NTkyNTIgTDQwMS43MTEzNjYsNjIuMDAzMDM0MSBDNDAxLjczMDM5LDYxLjUwNTU2NDEgNDAxLjMzMDg5Miw2MS4xMDAzNTkgNDAwLjgyNjc2Myw2MS4xMDAzNTkgTDQwMC44MTcyNTIsNjEuMDk0NjUxOSBMNDAwLjgxNzI1Miw2MS4wOTQ2NTE5IFogTTQ0OC4wMzQxMDUsNjEuMTQ4ODY5NCBMNDQ4LjAzNDEwNSw1OS40NDcxOTg0IEM0NDguMDM0MTA1LDU0LjQ0MTEwODUgNDQ5Ljk1NTUsNTIuMjA4Njc1OSA0NTQuMjU0ODU5LDUyLjIwODY3NTkgQzQ1Ni44MjMwNiw1Mi4yMDg2NzU5IDQ1OC44ODcxMzMsNTIuNzE4NTExNCA0NjEuMTk4NTE0LDUzLjQ4ODk3MTcgQzQ2MS40ODM4Nyw1My41NzgzODMyIDQ2MS43Nzg3MzcsNTMuNTMzNjc3NCA0NjIuMDA3MDIyLDUzLjM2MzQxNTIgQzQ2Mi4yNDQ4MTgsNTMuMTkzMTUzIDQ2Mi4zNzc5ODQsNTIuOTIwMTYyNyA0NjIuMzc3OTg0LDUyLjYzMTAwMjMgTDQ2Mi4zNzc5ODQsNDIuMjUzNTY3MyBDNDYyLjM3Nzk4NCw0MS44NTY5MjI5IDQ2Mi4xMzA2NzYsNDEuNTA1OTM1NCA0NjEuNzQwNjksNDEuMzg4OTM5NSBDNDU5LjMwNTY1NSw0MC42NjMxODQ5IDQ1Ni4xODU3NjYsMzkuOTE4NDA2NiA0NTEuNTA1OTMzLDM5LjkxODQwNjYgQzQ0MC4xMzkyNjUsMzkuOTE4NDA2NiA0MzQuMTE4MjYsNDYuMzIzNjkwNSA0MzQuMTE4MjYsNTguNDM1MTM2OSBMNDM0LjExODI2LDYxLjA0MTM4NTUgTDQyOC4yMDE4ODUsNjEuMDQxMzg1NSBDNDI3LjcwNzI2OSw2MS4wNDEzODU1IDQyNy4yOTgyNTksNjEuNDQ2NTkwNSA0MjcuMjk4MjU5LDYxLjk0MzEwOTQgTDQyNy4yOTgyNTksNzIuNTgxMTY5MyBDNDI3LjI5ODI1OSw3My4wNzc2ODgyIDQyNy43MDcyNjksNzMuNDgzODQ0NSA0MjguMjAxODg1LDczLjQ4Mzg0NDUgTDQzNC4xMTgyNiw3My40ODM4NDQ1IEw0MzQuMTE4MjYsMTE1LjcyMTI0MiBDNDM0LjExODI2LDExNi4yMjUzNyA0MzQuNTI3MjcsMTE2LjYyNDg2OCA0MzUuMDIxODg2LDExNi42MjQ4NjggTDQ0Ny4zMzAyMjgsMTE2LjYyNDg2OCBDNDQ3LjgzNDM1NiwxMTYuNjI0ODY4IDQ0OC4yMzM4NTQsMTE2LjIyNTM3IDQ0OC4yMzM4NTQsMTE1LjcyMTI0MiBMNDQ4LjIzMzg1NCw3My40ODY2OTggTDQ1OS43MzM2ODgsNzMuNDg2Njk4IEw0NzcuMzQ5NjQ2LDExNS43MjEyNDIgQzQ3NS4zNTIxNTYsMTIwLjE1Mzc2NyA0NzMuMzgzMjAyLDEyMS4wMzgzNjkgNDcwLjcwMDg1OCwxMjEuMDM4MzY5IEM0NjguNTMyMTU1LDEyMS4wMzgzNjkgNDY2LjIzOTc5OCwxMjAuMzkxNTYzIDQ2My45MDkzOTMsMTE5LjEwNzQ2MiBDNDYzLjY5MDYyMSwxMTguOTkzMzIgNDYzLjQyNDI4OSwxMTguOTc0Mjk2IDQ2My4xOTYwMDQsMTE5LjA0MDg3OSBDNDYyLjk1ODIwOCwxMTkuMTI2NDg2IDQ2Mi43NTg0NTksMTE5LjI5NzY5OSA0NjIuNjYzMzQsMTE5LjUyNTk4NCBMNDU4LjQ4NzYzNSwxMjguNjg1OTAxIEM0NTguMjg3ODg2LDEyOS4xMjM0NDcgNDU4LjQ1OTEsMTI5LjYyNzU3NSA0NTguODc3NjIxLDEyOS44NTU4NiBDNDYzLjIzNDA1MSwxMzIuMjE0OCA0NjcuMTYyNDQ4LDEzMy4yMjMwNTcgNDcyLjAyMzAwNiwxMzMuMjIzMDU3IEM0ODEuMTE2MzQxLDEzMy4yMjMwNTcgNDg2LjE0ODExMywxMjguOTgwNzY5IDQ5MC41NzExMjYsMTE3LjU4NTU2NSBMNTExLjkzNDc1NSw2Mi4zODE2MDYgQzUxMi4wNDg4OTcsNjIuMTAzODU5OCA1MTIuMDEwODUsNjEuNzg5OTY4NSA1MTEuODM5NjM2LDYxLjU0MzYxMTUgQzUxMS42Nzc5MzUsNjEuMjk5MTU2OCA1MTEuNDAyMDkxLDYxLjE1MTcyMyA1MTEuMTA3MjIzLDYxLjE1MTcyMyBMNDk4LjI4NTI0MSw2MS4xNTE3MjMgQzQ5Ny44OTUyNTUsNjEuMTUxNzIzIDQ5Ny41NTI4MjgsNjEuMzk2MTc3NyA0OTcuNDI5MTc0LDYxLjc1NjY3NzEgTDQ4NC4yOTMzMDEsOTkuMjY1NzMwNSBMNDY5LjkxMTM3NCw2MS43MzE5NDYyIEM0NjkuNzc4MjA4LDYxLjM4Mjg2MTEgNDY5LjQ0NTI5Myw2MS4xNTE3MjMgNDY5LjA3NDMzMSw2MS4xNTE3MjMgTDQ0OC4wMzQxMDUsNjEuMTUxNzIzIEw0NDguMDM0MTA1LDYxLjE0ODg2OTQgTDQ0OC4wMzQxMDUsNjEuMTQ4ODY5NCBaIE00MjAuNjU4OTgzLDYxLjA5NDY1MTkgTDQwOC4zNDExMyw2MS4wOTQ2NTE5IEM0MDcuODQ2NTEzLDYxLjA5NDY1MTkgNDA3LjQzNzUwMyw2MS40OTk4NTY5IDQwNy40Mzc1MDMsNjEuOTk3MzI3IEw0MDcuNDM3NTAzLDExNS43MjEyNDIgQzQwNy40Mzc1MDMsMTE2LjIyNTM3IDQwNy44NDY1MTMsMTE2LjYyNDg2OCA0MDguMzQxMTMsMTE2LjYyNDg2OCBMNDIwLjY1ODk4MywxMTYuNjI0ODY4IEM0MjEuMTUzNiwxMTYuNjI0ODY4IDQyMS41NjI2MSwxMTYuMjI1MzcgNDIxLjU2MjYxLDExNS43MjEyNDIgTDQyMS41NjI2MSw2Mi4wMDExMzE4IEM0MjEuNTYyNjEsNjEuNTAzNjYxNyA0MjEuMTYzMTEyLDYxLjA5ODQ1NjYgNDIwLjY1ODk4Myw2MS4wOTg0NTY2IEw0MjAuNjU4OTgzLDYxLjA5NDY1MTkgWiBNNDE0LjU3MTM5NSwzNi42MzExMDkxIEM0MDkuNjkxODEzLDM2LjYzMTEwOTEgNDA1LjczNDg4MSw0MC41ODA0MzE4IDQwNS43MzQ4ODEsNDUuNDU5MDYyOCBDNDA1LjczNDg4MSw1MC4zNDA1NDczIDQwOS42OTE4MTMsNTQuMjk0NjI1OSA0MTQuNTcxMzk1LDU0LjI5NDYyNTkgQzQxOS40NTA5NzgsNTQuMjk0NjI1OSA0MjMuMzk4Mzk4LDUwLjM0MDU0NzMgNDIzLjM5ODM5OCw0NS40NTkwNjI4IEM0MjMuMzk4Mzk4LDQwLjU4MTM4MyA0MTkuNDQxNDY2LDM2LjYzMTEwOTEgNDE0LjU3MTM5NSwzNi42MzExMDkxIFoiIGZpbGw9IiMxRUQ3NjAiPjwvcGF0aD4KICAgIDwvZz4KPC9zdmc+Cg==","url":"spotify://"},"apple_music":{"label":"Apple Music","src":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDQiIGhlaWdodD0iMjciIHZpZXdCb3g9IjAgMCAxNDQgMjciPgogIDxwYXRoIGZpbGw9IiNGMkY0RjgiIGQ9Ik01NC44NTUgMjYuMzc1aDYuNzg2VjE1LjExN2MwLTQuNzU0LTIuNzkzLTcuNjgtNy43MDMtNy42OC0zLjM4IDAtNi4wNTUgMS40ODktNy4yNjYgNC4xOTJoLjAzNWMtLjk1My0yLjY3Mi0zLjM0LTQuMTkxLTYuNzE1LTQuMTkxLTMuMTkxIDAtNS43MTUgMS40MTctNi44MiAzLjg4MmgtLjEwMlY3Ljg4M2gtNi43ODV2MTguNDkyaDYuNzg1di05LjU0N2MwLTIuNzE5IDEuNDY1LTQuNDE0IDMuOTUzLTQuNDE0IDIuMzUyIDAgMy41NDcgMS40ODggMy41NDcgNC4xOTF2OS43N2g2Ljc4NXYtOS41NDdjMC0yLjcxOSAxLjQ2NS00LjQxNCAzLjk1OC00LjQxNCAyLjM1MSAwIDMuNTQyIDEuNDg4IDMuNTQyIDQuMTkxWm0xNi45My40NDVjMy42ODQgMCA2LjMyNC0xLjUwOCA3LjU4Ni00LjAyaC4xMDJ2My41NzVoNi43ODlWNy44ODNoLTYuNzl2OS4yMzhjMCAyLjk0Mi0xLjkyNSA0LjcxOS00LjgyNCA0LjcxOS0yLjgyOCAwLTQuMzEyLTEuNjA2LTQuMzEyLTQuNVY3Ljg4M0g2My41NXYxMC44OTRjMCA1LjEzMyAzLjA4NiA4LjA0MyA4LjIzNCA4LjA0M20yNy40MTggMGM2LjcxNSAwIDEwLjczOC0yLjM3OSAxMC43MzgtNi4zMTJ2LS4wMzVjMC0zLjA0Ny0yLjAyNy00LjcyMy03LjAwNy01LjMwNWwtNC45MS0uNTgyYy0yLjI2Ni0uMjc0LTIuOTY1LS42NjQtMi45NjUtMS41MDR2LS4wMTZjMC0xLjAyNyAxLjI3Ny0xLjYwOSAzLjU4Mi0xLjYwOSAyLjUyIDAgNC4wMzkuNzM0IDQuMjc3IDIuMTA1aDYuMzk0Yy0uMzc0LTMuNzY1LTQuMDQyLTYuMTI0LTEwLjc1Ny02LjEyNC02LjQ0NiAwLTEwLjI5NyAyLjIzOC0xMC4yOTcgNi4wOXYuMDE1YzAgMy4xMTMgMi4yNSA0Ljk2IDYuOTAyIDUuNTQzbDQuNjM3LjU4MmMyLjQ1Ny4zMDkgMy4xMzcuNjUyIDMuMTM3IDEuNTIzdi4wMTZjMCAxLjAyNy0xLjMxMyAxLjU5NC0zLjY4IDEuNTk0LTIuNzk3IDAtNC4zODMtLjU4Mi00Ljc5My0yLjEwNmgtNi43NjZjLjM0IDMuODY3IDQuNDggNi4xMjUgMTEuNTA4IDYuMTI1bTE1LjctMjAuNDI1YzIuMTEzIDAgMy41NjItMS4zNTIgMy41NjItMy4xMTQgMC0xLjc0Ni0xLjQ1LTMuMDk3LTMuNTYzLTMuMDk3cy0zLjU2MiAxLjM1MS0zLjU2MiAzLjA5N2MwIDEuNzYyIDEuNDUgMy4xMTQgMy41NjIgMy4xMTRtLTMuMzkgMS40ODhoNi43ODV2MTguNDkyaC02Ljc4NVptMjAuNzgxIDE0LjIzYy0zLjQyNiAwLTUuNDU3LTEuODI4LTUuNDU3LTQuOTc2di0uMDE2YzAtMy4xMTcgMi4wNjItNC45OCA1LjQ1Ny00Ljk4IDIuNTc0IDAgNC41ODYgMS4wNDMgNS4wMTIgMy4wMTFoNi41MjdjLS41OTQtNC44NC00Ljk0MS03LjcxNC0xMS43MjctNy43MTQtNy42NTYgMC0xMi4yNDIgMy42OTUtMTIuMjQyIDkuNjY0di4wMzVjMCA1Ljk4OCA0LjU1MSA5LjY4MyAxMi4yNDIgOS42ODMgNi43ODYgMCAxMS4xMzMtMi44NzUgMTEuNzI3LTcuNzE1aC02LjUyN2MtLjQ0NiAxLjk2NS0yLjQzOCAzLjAwOC01LjAxMiAzLjAwOE0xNi4wNzggNi41NmMtMi4xNjQtLjE2LTQgMS4yMTQtNS4wMjcgMS4yMTQtMS4wNCAwLTIuNjQ1LTEuMTgtNC4zNDQtMS4xNDgtMi4yMy4wMzUtNC4yODkgMS4zMDUtNS40NDEgMy4zMDktMi4zMTcgNC4wMzktLjU5IDEwLjAyMyAxLjY2OCAxMy4zIDEuMTA1IDEuNjAyIDIuNDIxIDMuNDA3IDQuMTUyIDMuMzQ0IDEuNjY4LS4wNjYgMi4yOTctMS4wODIgNC4zMTItMS4wODIgMi4wMTIgMCAyLjU3OSAxLjA4MiA0LjM0IDEuMDQ3IDEuNzkzLS4wMzEgMi45My0xLjYzMyA0LjAyOC0zLjI0MiAxLjI3LTEuODYgMS43ODktMy42NiAxLjgyLTMuNzU0LS4wNC0uMDE2LTMuNDk2LTEuMzQ4LTMuNTMxLTUuMzQ0LS4wMzItMy4zNCAyLjcxOC00Ljk0NSAyLjg0My01LjAyMy0xLjU1OC0yLjMwNS0zLjk2OC0yLjU1OS00LjgyLTIuNjIxbS0xLjMzNi0yLjE2NGMuOTIyLTEuMTE0IDEuNTQtMi42NjggMS4zNzEtNC4yMTUtMS4zMjQuMDU0LTIuOTI1Ljg4Ni0zLjg3NSAyLS44NTEuOTg4LTEuNTk3IDIuNTctMS4zOTQgNC4wODIgMS40NzYuMTE3IDIuOTgtLjc1IDMuODk4LTEuODY3Ii8+Cjwvc3ZnPgo=","url":"music://","monochrome":true},"siriusxm":{"label":"SiriusXM","src":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAA+gAAACcCAYAAADs+IGuAABNV0lEQVR4Ae3AA6AkWZbG8f937o3IzKdyS2Oubdu2bdu2bdu2bWmMnpZKr54yMyLu+Xa3anqmhztr1a/yf5ztAnRABSoQQAcEcBq4BjgF3ADMgBNAB9zEi+YOnu0csARuBybgInAHcAQkMAEJTMAEJDBKMv+P2T4NfDTwOvzv9M2Svo+r/tew/aXAq/G/029L+jSuuuqqq6666qqrrvq/hsr/EbYFzIETwAngBLANnAEeAjwYuBE4DjwU2AE6/mscAXvAPcB54E7gTmAXeIrtC8AhsAfsAvuSjvj/YwG8OPCq/O/0Y1z1v81jgFflf6e7ueqqq6666qqrrrrq/yIq/4vZPg48GLgZeDhwM3AzcDNwM3AKmPHfbwPYAK7jeSVwAbgA3APcAdxj+2nAHcDtwB2S7uOqq6666qqrrrrqqquuuuqq/6uo/C9j+9HAKwAvCzwKuB44AVwDLPjfJ4DTwGngkVxh4BC4AFwEztt+OvAXwF8Cfylp5KqrrrrqqquuuupfYHsOvAkw5/+HpaSf5n8J228APJb/u35F0hN4Edl+ZeCVuOrf4gj4XUlP5L+J7Q3gA7jq3+oJlf/hbAt4JPAuwBsADwcWwAzoAPF/j4AtYAu4hSsa8M7ACjhn+zeAnwL+TNIlrrrqqquuuuqqq56/ArwR8K78/3BgeyHph/gfzvYZ4BuBG/i/6S7g+/nXeT3gU7nq32IAPhd4Iv99Xgz4Qq76t/qxyv8wtiuwAZwE3g54Z+Dl+Z8jgeC/XgE2gU3gFPAo4EOB+2z/BPCDwOOAQ2CUlFx11VVXXXXVVf/vSTq0/S3AKwIvDYj/27aBj7H9V5KewP9QtmfAVwAPAQr/9yyBd5J0nn+dDtjgqn+LDeChtjclHfLf4xWADa76t5oH/0PYPmH7FYH3A34Y+Fvgy4GX53+OEfg74Dz/c1wDfAjwe8DvAZ8KvLHtB9kOrrrqqquuuuqqq+DvgK8E7uH/h5cEPsj2cf4Hsl2AtwFeFyj837MHfAHwOK76r/ZI4Fr++7wBV/17UPlvZDuAm4FXAV4beB3gwUDP/0xL4LuBNwbeiP95Hgt8JnAO+BPgt2z/CvB0SYdcddVVV1111VX/L0mabP8M8BLARwEz/m+bAW8H/JHtn5Q08T+EbQGPBj4IuJH/e0bg54DvlrTiqv9qjwSuBZ7GfzHbJ4CX5ap/Dyr/TWyfAt4TeAvgMcA1QPA/2+3A9wOngdcHCv8znQbeDHhd4B2BP7P9k8AfSFpz1VVXXXXVVVf9vyNp3/ZXA68MvCb/990MfBrwN8AT+Z9jA/gg4NX4v+nvgS8H7uKq/w43AtfZliTzX+vBwCZX/XsQ/BezvWH7g4A/BD4feG3gOiD4n+93JJ0D/hS4k//5FsArAh8A/BjwTbYfyVVXXXXVVVdd9f+SpLuB9wLu5v+HlwC+gv9Z3g14f6Dj/55D4JuAv5Vkrvrv0AEvCfT813spYMZV/x4E/wVsy/Zx2+8E/BHwjcAjgQ1A/O/QgO/iir8CbuN/jx44CbwP8Fu2P9P2cduVq6666qqrrrrq/xVJtwIfBKz4v0/Am9r+KNvBfzPbjwY+C1jwf08DvkbSt0lKrvrv9ArAnP96jwV6rvr3IPhPZnsbeE3g24HvA14SCP73eZykPweQdDvwN8DE/z43AJ8F/AbwLrZP2xZXXXXVVVddddX/J78GfAmw5P8+AR8HvDz/jWxfC3w+cAP/N/0K8NVc9T/Bo4Ge/0K2F8BLAj1X/XsQ/CexXW2/BPCZwPcCbwd0/O/1gzynXwQO+d8pgJcFvgT4bOAVuOqqq6666qqr/t+QtAK+D/h1YOL/vhuAT7B9I/8NbM+BDwLejP+b/gH4BElnuep/gpuB6/iv9TDgDFf9exH8J7C9Abwj8A3ARwO38L/bJeAneE6/D1zgf7frgfcHvtX2+9mec9VVV1111VVX/X9xK/AVwJP4v68Abwi8p+0N/uu9AfBewIz/e+4EvgB4Elf9T9EDr8V/rYcCp7nq34vgP5jtDeDTgK8CXg2o/O/3x8B9PICkPeAn+N9vBrwU8OXAl9ne4aqrrrrqqquu+j9PUgP+EPh24Ij/+3aADwNe3bb4L2L7ocAHAw8GxP8tK+AHgV+UNHHV/ySvxH+tBwGnuOrfi+A/iO2wfQvwg8CnAtcAwf9+Bn4WOOR5/Shg/m84Dnww8C22H2ZbXHXVVVddddVV/6dJGoGvBn4MMP/33Qh8NHCK/wK2O+DNgTcFgv9bDPwh8PWSLnHV/zSva7vwX8D2JvAIYJOr/r0I/gPYngGvAfwa8Fb833IX8LeSJp6LpD8Dnsz/HRV4Z+DbgZfiqquuuuqqq676P0+SgU8E/oj/H94Y+CDblf98Lwd8Dv833Qp8nqTbuOp/ohuAx/Jf4yTwIK76j0Dw72R7Abwl8DXAw/m/5y+AZ/CCfTf/97w28HW2X4mrrrrqqquuuur/PEn3AR8JPJn/+wR8AvDa/CeyfRPw5cBx/u/ZB75E0m9z1f9kr8l/jTPAQ7nqPwLBv4PtHnhP4EuAlwSC/1uOgD8C7uEF+1lgxf89rw58re1X56qrrrrqqquu+v/gb4EvBXb5v+8Y8IW2H8l/AtvHgM8BXo3/m74F+F6u+p/uNfivcRp4KFf9RyD493l34EuBhwDi/57bgT+UNPKC3Q78Cv83vTzwFbZfmauuuuqqq6666v80SSPw48APABP/970M8Em2Z/wHsi3gHYG34/+mnwW+XNKSq/6nexXbG/wnst0DLwlscNV/BIJ/A9uy/crAdwA7/N/1DOBveOFWwB8A5v+eAF4R+HLbL25bXHXVVVddddVV/2dJ2gW+FvhjwPzfVoE3B97JdvAfwLaAVwA+AjjG/y0G7gG+UtK9XPW/wSbwSP5z9cBjueo/CsG/ku0OeA3gx/i/bQ38oaRLvBCSBuAPgTv4v+vVgI8CTnLVVVddddVVV/1f92TgS4G7+b/vGuBDgZe2Lf79TgHvDTyS/3vOA58H/DFX/W8xB16R/1wz4GW56j8KlX+9lwG+BLiB/9sOgV/gRXMb8FfAzfzf9Z7AHcDn8B9vBG4D/o7/nS5w1f82twJ/x/9Od3LVVVdd9Z9Ikm3/CvDlwBcBM/5vezngfYFPAg75N7LdAW8KvDUw4/+WAfgJ4Kckrbnqf4sZ8NL85zoJPIyr/qNQ+VewfT3wocDLAsH/bX8H/D0vmnuBvwLeGOj5v6kHPtb24yX9KP+xLgBfB3wv/zvdwVX/23wN8D3877THVVddddV/MkmD7W8BHgu8P/+3VeDdgT8CfoB/u4cAHwFcz/89TwO+QNLdXPW/SQEeZvu4pF3+c7wksMVV/1GovIhsV+DNgXcCev7v+x5JK14EkgbbfwjcATyU/7t2gC+2/TeSnsh/EEkD8GSuuuq/iKSncNVVV1111Qsl6cj25wIPAV6P/9uOAV9g+zcl3c2/km0BXw68DP/37APvLul2rvrfRsD1wMOBP+c/x+tw1X8kghfdo4AvAOb83zcBv8q/zp8AT+H/vluAT7HdcdVVV1111VVX/V93J/CVwL383/cg4Btt9/wr2BbwEcBbAIX/W0bgkyT9BVf9b3UCuIX/PK/AVf+RCF4EtufAZwFn+P/h5yTdyb+CpEvA7wAr/m8rwOsCb25bXHXVVVddddVV/2dJSuA3gC8DLvF/3+sD7297xovuVYHP5v+eCfhW4Hu56n+zM8DDbYv/YLaPAa/IVf+RCF40bwq8A/9//BD/Nr8NLPm/7wbgrYEzXHXVVVddddVV/6dJWgM/DvwiMPF/2ybwQcAr8iKwfQvwmcAx/m9J4PeBr5d0yFX/m82ABwNb/Md7Ta76j0bwL7B9M/Bp/P9xO/Cn/Nv8JfB3/N9XgDcDXtV2cNVVV1111VVX/Z8m6RnAFwNP4/82AY8BPtT2TbwQtmfAOwGvAgT/t9wBfD3wZK76v+BRwHX8x3tNrvqPRuVf9u7AY/n/4xeBc/wbSFrZ/lXgNfm/7xTwTsBvAPtcddV/ENsbwE3ASwKngRuB48AJ4BiwDayBXeAi8AzgycBfAc+QNHHVVVf9n2f7ZuB64OHAceAmoAeuB2bAcaDygq2A81yxD+wCu8BFYBe4HTgH3CHpiKsA/g74EOCngW3+7+qAtwb+yPY3Sxp4/l4B+Ahgm/9bjoCvA35BUuOq/wseBJzkP94rcdV/NCovhO2HAW8FzPn/IYE/Blb8230t8NlA5f++twAeDPwdV131r2Q7gB7ogEcBbwy8EfBywIJ/vV3g7YHf4Kqrrvpfy7aADqhABW4GXg54FPBo4FHAo4HCfxHb9wFPA/4eeCLw98DTgbuABjRgktT4P0ySgd+0/YXA5wGV/7vmwKcBvwn8Pc/F9jHgo4Gb+b/nT4FvkrTiqv8rbgJusf1nkpL/ALavBx7FVf/RqLwAtgN4TeCh/P/xOOBvJTX+jSTt2/5l4M35v28T+FTgXbjqqheR7RnwYOAlgDcC3hC4hauuuur/JdsCtoBTwHXAjcArAy8JvDhwPSD+e10DXAO8Ms/p6cBTgMcDf2f7ccA54Lyk8/zf9Y3ASwNvB1T+77oG+CLb7y7pEs9kuwJvD7wd//c8HXgnSYdc9X/JDHgJ4OeAFf8xXgzoueo/GpUX7AzwBsAZ/v/4S+A2/v2+H3hz/n94a9s3SLqLfyPbC+BlgZv53+lvJD2eF5HtY8ArASf5X0DSD/MfwHYHvDTwxsCbAi8GbPPfwPZrAjfwv9Ptkv6AF4HtBfCywM387/QESX/N/wC2Hw28NP877QJ/KukC/4PY3gYeC7w48OLAY4GXAc7wv8dDgIcAb8AVF4HHAY+3/dfAk4AnAndJmvi/Yx/4EuBBwCvzf9ubAR9u+0sljVzxWsBX8H/PM4CPlHQfV/1f9BJAD6z4j/HSwIyr/qNRecEeCrwK/3/sA38FXOTf7/eA24Gb+b9vDrwT8FX82x0H3h94U/53+izg8bzobgI+EXgJ/nf4Yf4dbBfgxYF3B14PeAmg8t/rA4A35H+nnwf+gBfNceD9gTflf6dvBv6a/xleB/hs/nf6B+CjgAv8N7NdgBcHXgd4TeBhwIOAY/zfcAJ4NeDVgDVwB3Ab8Fe2fwn4K0nn+V9Okm3/PfB1wE3ATfzfJeBDgT8Ffs32LcAXAMf4v+UI+Dbg17nq/6pXAObAHv8xXgqYcdV/NCrPh+0eeGXgFv7/eAbwR5Ia/357wO8A787/D+9h+1skHfFvU4ETwDX87zTnX6cDTgPX8H+c7RnwvsBHAg8BZvzPcBy4hv+djvGiq8AJ4Br+d9rif44N4Br+d7oLKPw3sr0NvA7wgcDLADvAJiD+75oBDwMeBrwa8O7ARds/APyApKfxv5ik0fZPAa8EfDDQ83/XdcDH2n4a8JHAy/B/z48A3wqsuer/qhuAm4D7+HeyfRPwYCC46j8awfO3AF4XCP7/eAbwN/zHOAJ+DjD/P9wCPJKrrnom22H7euDngW8EHg3MuOqqq/7fsF1tn7T9gcATgJ8B3gy4AdgCxP8fPXAN8Cjgc4G/tP3ltl/adm9b/C8kaQl8KvAn/N8WwGsB3w28HdDzf4eBvwe+S9JZSeaq/6sEvA7/MW4BTnLVfwaC528HeDn+/zgCfkXSiv8AkhJ4KvB4/n/YAN6Qq64CbG8Bbwz8NvD6XHXVVf+v2K62XxL4COA3gW8AbuCqBzoGfBzwK8DXAK9j+zj/C0k6BD4UuJ3/2xbAqwM38n/LeeALJf0eV/1/8Kr8x3gocJqr/jMQPH8vAVzP/x9HwK/zH+s24C/4/2EOvKrtGVf9v2b7BPD+wNcDj+Cqq676f8N2tf1Y4MOA7wW+EngpoHLVC3IN8IHAtwGfZfvVbVf+l5H098AnAOe46n+bbwZ+nqv+v3hd2z3/DrYDuAHY4ar/DATP32vw/8tfAE/mP9Z54M+Bff7vE3AT8DCu+n/L9hz4YOBTgIcA4qqrrvp/wfZx4H2BbwS+EHgprnpRBfBQ4EOBbwY+0fYp/vf5WeBbgCOu+t/iF4Avl7TPVf9fHAcezr/PMeBRwJyr/jMQPH+vzP8vPyxp4j+QpAT+GriL/x9OAw/lqv/PPgb4FOAarrrqqv83bN8EfAfwpcBrAhtc9W/RAy8GfCrwM7Zfj/9dVsC3Ar/EVf8b/DXw0ZIucdX/N2/Bv8+1wCO56j8LwXOxHcDL8f/HBUnfzX+OPwX+Fkj+77sGeARX/b9ju9j+ZOALgW2uuuqq/xdsd7ZfF3gc8LbAMUBc9e+1Cbwa8D22P8j2Dv8LSLKk24BvAZ7MVf+TnQO+EHg6V/1/9Er8+5wEbuaq/ywEz+slgG3+//hR/pNIWgF/Dqz5v28B3Gh7xlX/b9iuwNsBn8JVV131/4Jt2b4B+BzgF4BtrvrPcCPw5cDH2D7F/x6/DnwNsMdV/xMtge8AfkVS46r/j17S9px/A9sCrgWu56r/LATP61r+/xiBH+E/188DF/n/4Rpgh6v+X7AdwKsCnwJsc9VVV/2fZ1vAY4AvBT4KmHPVf6Yt4FOBz7f9SP4XkGTge4Ef4ar/aRrwm8C3S9rjqv+vTgAvyb/NDHgZoOeq/ywEz+th/P/xD8Df8Z/rScDj+f/hOmCHq/6/uBH4COAlAHHVVVf9f/AQ4MuBdwQ2uOq/Qg98MPA1tl+M/wUk7QOfDfwWV/1P8nTgSyU9hav+P5sBL8G/zQx4Ra76z0TwvB7K/x+/CRzxn0jSBPww/z+cAja56v8823Pg/YA3AwpXXXXV/3m2rwN+AHgDoOOq/2pvAHyF7Ufzv4Cku4APB+7gqv8pPgf4Q676/24GvCz/Nh3wUK76z0TwvE7x/8NF4BckLfnP9yPARf7v2wJmXPX/wUsDHwIsuOqqq/5Psy3bNwG/CLwyULnqv0MBXhf4MNsn+N/hicCnAIdc9d/JwJdI+n5JE1f9f1eBR9s+yb/etcAjuOo/E8Hz2uH/h8cBd/NfQNI+8EP833cNsMNV/6fZngGfBlzDVVdd9f/BQ4FvA16Kq/67dcB7Ax9se8b/cJIa8KvA9wErrvrvMAF/DHwpV131bNcAD+df73W46j8blX+/I+AOYOJ/l18BbuO/zg8Br83/bQfAIVf9X/eWwJtz1VVX/Z9newN4d+A1gOCq/wm2gI8DHgf8DP/DSbrP9jcCjwJeCwiu+q/0BOBTgF2uuurZTgEPBv6Uf51X5ar/bFT+/Ubgt4CfBA743+N2SYf81/kr4AP4v60BT+Sq/7Ns3wx8KlddddX/ebYr8CbAuwGbXPU/ySngS20/TtKT+Z/vccAXAY8Grueq/yr3AN8A/Jmk5Kqrnu008EjbRVLjRfdqXPWfjcq/3w7wDsAh8JmSDrnqeUg6BP6Qq6763+0jgMdy1VVX/X9wI/C5wMO56n+iRwJfBrw1/8NJarZ/C/g64Au56r9CA34L+D5JR1x11XPqgAcDO8BFXgS2Hw7cyFX/2Qj+/QScBD4WeILth9suXHXVVf+n2H4o8BpAz1VXXfV/mm0BnwU8FhBX/U/1erbfw7b4H07SBHwx8M2Aueo/25OAj5Z0yFVXPX83Ayd40b08ULjqPxvB8xr4t7sJ+Bvg02zfYju46qqr/tezXYA3Ax7DVVdd9f/BKwHvw1X/020C7wKc5n8BSQa+CPgLILnqP8u9wIdLuo+rrnrBHglcy4vudbnqvwLB87qDf58N4NOBbwRe33bHVVdd9b/dDcDrAce46qqr/k+zvQF8Jlf9byDgZYA3sh3873An8NnA07nqP8MR8KmSfpOrrnrhbgJutC3+BbY74OW56r8CwfO6yL9fB7wx8LXAx9o+yVVXXfW/ku0AXg54Ta666qr/D94AeDWu+t/iGuDNgev4X0BSA34X+DbgAlf9RxqBbwd+mKuu+pdV4MWAnn/ZjcBN/M+35H8/gud1G/8xCvAo4NOA77X9Slx11VX/G82AVwZOcNVVV/2fZnsHeG9gi6v+twjgDYBH87+EpH3gO4HfAhpX/Uf5E+DbgCVXXfWieQVgzr/sZYEZ//P9Of/7UXlef8V/rG3gzYCXsv05wI9I2ueqq6763+IY8D5cddVV/x+8HvDyQPC/UwINuAj8FfAnwJOAC8AF4DywAE4B1wIvD7w28GJADwQg/vc5Cbyq7T+QtOZ/AUlnbX8i8GrAdVz17/VU4PMk/T1X/U9wN7ALPIb/2V4BmPEve3lgzv9sl4AnAq/B/25UntczgAHo+Y91E/BVwCvY/hrgSZImrrrqqv/p3gu4hquuuur/NNsVeCxwhv99BuDpwC8Cvwj8iaR9/mU/AmD7IcD7AK8NvBSww/8+7wF8O3AP/0tIeprtDwa+GzjOVf9WK+AHgd/mqv8p7gWeATyG/9muAR4E3McLYLsHHgV0/M/258Ax/vcjeC6SDoG/4T/HFvCBwLcB72Z7g6uuuup/us/mqquu+v/gRuBVgBn/u5wDfgB4J0kfK+nXJe3zryDp6cBnA+8NfD7wJMD87/Ig4CX53+dngS8Fjrjq3+pXgC+TNHDV/xQHwB3AxP98b8ALdxNwAyD+Z/tDoON/P4Ln7w/4z/WqwFcAX2D70Vx11VX/k8256qqr/j+4AXgs/7tcAr4F+GTgb/l3kJSSngZ8DfBxwOP532UGvAX/y0gy8C3AT3LVv8WfAp8oaZ+r/icpwD3ARf7nezVeuIcCp/mfzcCvASf434/K8/fbwEfzn+sU8CHA69j+FOBXJTX+B7E9B04Cp4A5sANsccUcOAGI57QP7HPFAOwCE7AHnJV0gauuuuqqq676H8R2AR4G3Mz/Hg34HeBbJN3HfxBJg+1fBm4DfhW4lv893hr4CP73uQh8JfBQ4FW56kV1AfgsSU/iqv9pCnAXcB44w/9sL88L92DgFP+z3QE8Bej434/K8/cnwD6wzX+uGfBSwC8CX237E4AmyfwHsi1AgAABAubAKeClgOuARwA3A7cA1wKngB3+g9kGuA+4FzgLPBm4HbgNeDLwZGAPMGDAgCWZq6666qqrrvrP0QGPASr/e+wBXyPpdv6DSZqAv7X95sBvAtv873Cj7Vsk3cb/IpIM/JXtbwEeAZzhqn+JgY8Hfo2r/ifqgbuA+4BH8z/bNbZfXNLf81xsd8DDgRP8z/YEYAWI//2oPH+HwM8B78p/nY8GXgb4DNt/KemQfwPbAWwBG8Bx4BhwI/BI4CWAU8BjgOuAnv8e1wDXcMXr8pwM3Ac8HbgV+Hvg6bafDBwBe8AecChp4qqrrrrqqqv+/WbAy/G/y0Xgr/nP9Q/ANwIfDxT+d3gd4Hv43+lHgMcCHw3MuOoFGYCfBH5DUuOq/6nuAZ4KvBpQ+J/tdYG/53ldCzyK//n+DFgBN/G/H5Xnbwn8FvBOQOG/zmsC3w18o+0fBe6QZP4FtreABwEPBm4BHgHcCLwYcAuwzf8eAq4FrgVemWdbAbcDTwGeCjzN9q3AbcCtwAVJ5qqrrrrqqqv+9TrgQfzv8jhJF/hPJGlp+6eBtwMezv98Al6C/6UkrW1/HfCywBtw1fNj4K+Br5R0G1f9T1WBGfCnwDsCm/zP9irA1/K8zgAP43+2NfA3wMD/DVSeD0mT7b8Cngg8lv86Ah4KfCrwSsC3Ar/Oc7Et4CTwksCrAi8O3AzcDFwH9PzfMwceATyCKxK4D7gDuAN4mu0nAX8GPFXSJa666qqrrrrqRVOBG/nfZcV/jScBvws8nP8dXpz/xSTdaftjgZ8CHs5Vz20f+DLgb7jqf7IeWAB/CqyBTf5newXbM0lrntNp4CH8z3Y78AwggQX/+1F5wZ4A/AbwWP7rnQTeBnhV218PfKukCwC2Xwp4V+D1gWuBE8ACEP+/BHAdcB3w8sAIHAK7wL22/xT4HeD3Jd3LVVddddVVV71g1wPb/O+yxX+Ni8CfAW8LHOd/vkfbXkha8r+UpL+3/QnADwILrnqgbwZ+VtLAVf8b/D1wATjJ/2zHgUcDf8Mz2e6AFwe2+J/tScC9XHGC//0IXgBJh8BfAOf471GBG4HPB37Y9qfa/jvgL4FPBF4WuBHYAMRVHXAceDDwSsBHAD8O3G77V2y/m+2TtsO2uOqqq6666qpneyj/+7yU7W3+k0kycCtwgf8d5sAO//v9IvB5gLkKwMDvS/okSQNX/U/XAXNJA/Dz/M83B16J59QDL8b/bAaeCNzLFYX//ai8cL8K/AXwhoD471GANwDegKv+LTrgDYE3BC4AvwN8p+0nAvcCB5KSq6666qqrrvrf5TjwEba/WtIR/7meBvwZsMf/fLvAMeBe/heTNNj+UeCVgTcFKv+//R3wgVz1v0UF5lzxh8BH8z9bDzyK59QDj+J/tn3gSZKWtiv/N1B5ISTdbfu7gZcHTnHV/3YngbcB3hL4O+A3gD+0/duSLnDVVVddddX/V1v877MAPhi4YPsHJe3xn0TSk2x/ANDzP5+BA/4PkPRU218FPBR4MUD8/3QX8IXAk7nqf6NfBw6ALf7nqsAjbG9IOuKKLeDR/M92N/B4rjjJ/w1U/mU/Dbwe8P5c9X9FAV4aeAngnYA/s/1jwC9I2uOqq6666qr/b07wv9PNwKcD19n+dkl38J9E0j5X/Xf4I+Drga8ANvn/Zwn8APDLkiau+t+iAB2ApIu2fx94Y/7nEnAj8FDg77niEcBp/me7F3gSV8z5v4HgXyBpBXwhcC9X/V9TgJuAtwG+FvhJ229pe85VV1111VVX/e9wI/CxwPfZfgOu+j9F0hr4fuB7+f+nAb8JfJOkS1z1v0kPLHi23+F/vlPAg3i2l+d/tgl4PHAf/7cQvAgkPR34UMBc9X/VaeD1gJ8BvtP2Mdviqquuuuqq/w/2+N9tG3ht4Jds/7nt97G9ZVtc9b+epEPgw4C/4/+XXeDzJD2dq/63ERA820/zP98Z4BE82+vwP9sa+DNJjSt2+L+B4EX3y8DXAANX/V/3LsCTgA+zfb3tylVXXXXVVf+XneX/hgK8HPCdwF8BX2T7TW0/zPYJ24Wr/leSZOBdgVv5/2EAPkrSn3DV/0YCxLOdBf6B/9k2gJttz7nikfzPtg/8Ds+2w/8NBC8iSUfANwC/Dkxc9X/dNcBXAF8HvLbtOVddddVVV/1fdTv/9zwc+CTgZ4AfBr4QeH/bb2L7EbZ3uOp/mycBXwLcx/99Py/pB7jqf6se2ODZVsAf8j/fg4FTtq8FHsr/bE+Q9BT+76Hyr/M04POBa4GXBcRV/5f1wFsBjwK+xfa3S1px1VVXXXXV/zUXgDUw4/+eCrw88PLAEjgLPBW42/YTgb8BnizpcVz1P5qkwfaPAy8NvA/Q839X2F5IWnLV/0YBdDzbGvhj4L2Bjv+5HgKcBh7B/2wGfo7/m6j8K0hK238KfAzwA8DNXPV/XQVeHPgc4BVtf4Kke7nqqquuuur/kiVwH3Az/7ctgFuAWwADK+AScGD7PPBHwJ8Bfw88TtLEVf/TnAe+Angk8NqA+L/pzYBPBj6Lq/7XkzTZfgpwH3Aj/3M9DDgDPJr/+X6R57TF/w1U/pUkNeD3bL8J8AfAMa76/+Ak8B7AY22/maR7ueqq/xzmRSOuuuqq/ygj8CTgZv7/ELAAFlzxcOCVeLY9238M/Dzw68BTgVGSueq/jSQDT7b9NcDLATv839QBH2X7LyT9LFf9X3AP8BTgRv7n2gEeBLwc/7PdLukJPKcT/N9A5d9I0j/YfkPgu4BHAYWr/j94WeAnbH8c8FeSBq666l+vAfvAJWAXeBrwJOAs8AzgPHAJ2AVWPNs2sAVsAw8CHgM8BHgsIGDgqquu+rcYgCcAr8dV99sB3hB4Q664E/hb238A/C3wdGAP2AUOJTWu+i9huwJ3AhP/t+0AH2/7qcDjJJmr/rfYAI7znO4FngC8JiD+53pV4HX5n+2X+b+Lyr/PnwPvD3wJ8CpA5ar/6wS8GvDNwKfZ/lVJE1dd9aK5F3g68JfA3wN/C/ydpD3+jWwLOA08FngSV1111b/FAPwN0IDCVc/PjcCNwJsADTgLPB74O+DJtp8M3A7cBhxKMlf9Z3lx4CuB4/zfJuCVgI8APh04x1X/a0m6ZPvvgANgm/+53gjY4H8uA7/I/11U/h0kpe0/Az4R+BDgnYAZV/1/8NLAFwMHwO9y1VUv3Hngl4GfAp4MPE7SxH8ASQbOAr/DVVdd9W8iabL9eOAe4Eau+pcU4DrgOuB1gAbcAdwO3Ab8re0/Bv5B0jmu+g9j+1rgQ4BXAIL/+3rgbYDH2f4WSWuu+t/sScB9wDb/c93I/2zngL/jeS34v4HKv5OkyfafAk8FngF8Blf9f/ESwDfafktJT+Oqq57XCPw88C3AXwLnJJmrrrrqf6K7gL8HbuSqf60CPAh4EFe8JXABuM/2XwK/CvyWpAtc9W9mew68P/AuwJz/P64BPh74LeDvuOp/s78D7gQexlX/Vn8NXOB5Hef/BoL/AJJS0llJnwm8AnAfV/1/8WLAj9i+hquuek57wIcBbyfpVySdlWSuuuqq/6luB/4YGLnq32sLuAV4eeADgR8Dztn+Qdtvbvs4V/1bvCTwKcA2///cDPyA7R2u+t9ibrvjASTdAzwZaFz1b/VbwBHPq/B/A8F/MEl/Drwi8J3AecBc9X/dSwNfafsMV10FE/AXwBtI+jZJ5qqrrvofT9II/BFwO1f9RxMg4F2AnwP+yvbX2H4l2zfb7rnqhbL9SsDPApv8//USwBfZ3uSq/w3mQMfz+m1gyVX/FmvgCcDI/10E/wkkPQP4COBjgF8DDrjq/7IKvBHwDrZnXPX/2QD8BvAhwJ9z1VVX/W/zF8BfA42r/jM9GPhI4LeA7wE+wvar2d7kqudh++HAFwPXctV7Au9ue8ZV/1v9GbDiqn+LJwPPkGT+7yL4TyLpSNL3AR8KfAzwh8CSq/6vOg18APBStsVV/x8l8MfApwF/ISm56qqr/leRdA74fuCQq/4rLIDXAb4Q+FbgS22/je0TXHWZ7euATwFejasANoGPAl6Dq/63ehrwRK76t3gicC//txH8J5P0VOC7gPcDPg34a6Bx1f9FLwF8ILDJVf8fPRH4WOCvJCVXXXXV/1a/DPwxV/1X6oHHAh8AfAPwy7bf2/Y2/4/ZngPvCLwV0HEVgIBHAh9l+6Fc9b+OpBH4Na7615qAvwPu5bnYFnAt/zcQ/BeQ1CQ9Afhq4E2AjwBu56r/awrwvsAbctX/R58t6S8kJVddddX/WpKWwAcCe1z1X60DrgdeEfgW4Idtv7rtwv8ztgN4Q+CzgVNc9UAFeDPgHW33XPW/0a9x1b/WJeBWSRPPX8//DQT/hSRZ0j2Svgl4JPCRwJ8A9wLJVf8XCPhM25tc9f/FBHydpB/lqquu+j9B0jOALwBWXPXfpQfeFPhp4PNtP9J25f+PRwAfA5zgqudHwGcAb8pV/1MdBxY8f38L3MdV/xp3AH/H/30E/00krSR9HfDmwAcDPwD8IbDPVf/bvRTwblz1/8WfAV/DVVdd9X/NNwE/CTSu+u90Cvhk4FeA97B9Pf/H2T4BfC3w2lz1wmwAX2b7xbnqfxVJB8DvcNWLysBtwFP5v4/gv5mkc5J+GvhQ4IOBjwK+E3g6kFz1v9WH276Rq/6vWwLfDjyDq6666v+aA+ArgD/mqv8JHgx8JfAVtl/edvB/kO1t4FOAN+SqF8XDga+wfSNX/W/zs1z1ohqBx0m6xP99BP9DSDqQ9HfA9wCfCLwF8G7ATwEXuOp/mwcDr8lV/9f9EfB7kiauuuqq/1MkGfhb4POBJ3PV/wTHgXcEvgF4E/6PsS3g44AP4qp/jdcCPsL2jKv+N/kDYMlVL4ol8If8/0DwP4yklHRe0j8APwK8PfAQ4M2BHwEGrvrfYBN4W9tzrvq/agT+DLiTq6666v8kSRPwK8DnAvtc9T9BAV4B+GnbH83/LW8IvDuww1X/GjPgfYF34qr/TS4Cf8RVL4oV8Cf8/0DwP5gkS0pJe5J+QdI7A6eANwG+Dvgj4OnABWDkqv9JAngM8NJc9X/V7cBvSTriqquu+j9LkiV9P/DhwF1c9T+BgAp8vu2Psb3N/2K2Zfslgc8EHsZV/xZngA+0/dK2xVX/G6yAP+aqF8U/SLqXF+4m/m+g8r+MpAPgl4Fftr0BPAJ4aeAlgYcCNwM3AWeA4Kr/TjcCL2X7TyUlV/1fYuCJwF9w1VVX/b8g6Xtt3wt8BvAKQM9V/902gU8BZra/WdIu/zudAT4YeFWu+vd4NeDDgU8ALnLVf7ceqLxga+DPgAHoueqF+UX+/6Dyv5ikI+BvgL+xLeAk8GDgFuDBwMOAxwAPBW4Aeq76r7QDvBiwCexz1f8lA/Dnks5x1VX/P8y5CuDXgHuBTwDeCtjkqv9uZ4CPAgbb3yBpzf8itgV8HPDeXPUf4V2ApwJfxFX/3TaAnhdAkm3fCTwdeBRXvSAGfp3/P6j8HyHJwHngPPAXtiuwCRwHtoEbgRcHXhJ4JeAhQM9V/5kCeBRwBtjnqv9LlsDvctVV/3+c4Cokpe2/BT4e+Afg04ANrvrvdh3wKcA+8G387/IuwIcAC676j7ABfILtf5D0s1z1P90dwN8Aj+KqF+TpwOP5/4PK/1GSJuAScAnA9j8AvwYIELAAHgO8EfBKwGOBh3DVf7RHAtcCT+Oq/0tWwB9z1VX/f1SuukxSAnfb/mLgh4HvB16Fq/67nQa+2PYfSHoc/wvYfj3ga4FtrvqPdAL4Utt/J+npXPU/2Tng6Vz1wvympIH/P6j8PyHJgHm2feBPgT8FsF2Bm4GXAh4OvATwWOA4sAFsAnNgxlX/GjcAp21Lkrnq/4o/l3TAVVf9/3ETVz0HSQk8zfbrAh8IvB/wMGADEFf9dzgJ/JDtN5V0J/9D2Q7gocCnAie56j/Dw4Evtf3Bks5z1f9IkkbbfwvcB1zDVc/NwK/z/wuVqy6TNAFPB57OM9nugeuARwKPBG4AHgrcAJwATgNngI6rXpAeeChQgZGr/q/4c6666v+XTa56viStgK+1/avAuwJvBLwYsMlV/x0eBXyE7c+XdMD/TNcBnwG8OiCu+s9QgNcC3tP2t0va56r/qZ4E3Atcw1XP7SLwJ/z/QuWqF0jSANwG3Ab8OoDtOXAzcBq4BrgBeATwIOARwGOAylUPdBNQgZGr/q/4C6666v+Xh3LVCyXpCba/GPgZ4OWAtwdeHVhw1X+lGfB2wK8Dv87/MLZnwLsDbwH0XPWf6QzwYcDf2f5NSclV/xM9CbgNeHFAXPVAfwZc5P8XKlf9q0haAU8GngxgW8AWsA3sAMeBVwJeGngF4OHAjP/frgEKV/1f8udcddX/E7bnwA5X/YskHQF/YfuvgF8BXhp4G+CdgRlX/Vd5EPDmtv9M0iX+Z3lj4BOAE1z1X+EhwKcBjwfu5Kr/cSTt2f4b4PWBGVc90J8Ba/5/Ibjq30WSJe1LukvSEyT9MfB1wAcALwu8NPA+wC8Dh/z/dANQuer/ij1J93DVVf/5buR/hocDHVe9yCSlpGcAPwu8P/BiwMcAT+eq/wod8BbAY/gfxPbNwFcDp7nqv0oArwV8Glf9T/ZnwJqrHmgF/KGkFf+/EFz1H05SSpokDZKeIOm7Jb0JcBPwnsCPAk8B9vj/oXLV/yV/y1VX/dfo+J/hJBBc9a8myZImSU+V9NXAY4HXAL4B+AfgbmDFVf8ZHgq8qe05/wPYvhH4eeDBXPVfTcAH234f25Wr/if6PWCfqx7oGcA5/v+hctV/GUm7wPcB32f74cAbA28KPAa4Caj833QKKFz1f8V9XHXVf42H8T/Do4Geq/7dJK2A3wd+3/ZJ4GWA1wUeDTwYuAU4zVX/Ud4I+AZgxX8j29cBHw88iqv+uwj4fOBpwO9w1f8oks7b/jPgRq66398Bd/Ki6/i/gWr7w/m/4XGSfpP/JSQ9xfY3AD8OvDTwVsBbA9dx1VX/s93FVVf917iB/xkeBfRc9R9K0gXgN4DfsL0DPBJ4GPBw4MWBRwGPBDa56t/qpYGXAX6Z/ya258C7Au8NzLjqv9O1wCfbvk/S47nqf5pfBd6aqwAa8CTgHC+6E/zfQAU+n/8bPoL/ZSQZuAf4Zdt/CvwM8GHAm3PVVf9zXeSqq/5rnLC9KemQ/ya2t4FHA5Wr/tNI2gP+HPhz2z1wAjgBHAdeGnhJ4JWARwJbXPWi6oG3Bn6Z/wa2C/DawIcAx7nqv1sBXht4X9ufL+kSV/1P8otcdb9d4EmSBl50M/5voALH+L/h5/lfTNIF278C/C7w3sAXAse46qr/eS5y1VX/NSrwEsAf89/nocANgLjqv4SkAbgXuBfA9p8CARRgAbwc8OrAGwEvCWxy1QvzDsAH89/jNPBtwE1c9T/FHHgf4M9s/4SkxlX/U9wG/DHwylx1O/C3/P9E8H/DT0i6yP9ykizpCPhO4DOBs/zfYK76v+Q2rvrfwkDyv9sr8t/rkcC1XPXfRlJKmiStJe1K+g1JnyPpVYHTwEsD7w18O/BnwNOAu4F9YOKqE7YfyX8x2yeArwNu4qr/aU4Bnws8hKv+x5Bk4I+5ysDdwFP5/4ngf78J+GH+D5G0Ar4d+D5g4H+/PSC56qqr/qsNwJL/3d6A/ya2Z8CLA6e46n8kSStJfyPpeyR9APDKwGsD7wF8OvCtwC8CfwzcAYz8//Ta/BeyPQc+H3gHrvqf6pHAF9s+w1X/k/w8MPH/2wj8g6Q9/n+iAitgzv9eTwT+kP9jJB3Z/gbgHYCb+d/tPNC46qqr/qs1YOR/t5e2fb2ku/mvdxPwqkDPVf8rSErgduB24DcAbF8DnAEeCjwMeAjw8sCjgFP83yfgofwXsb0BvCfwnlz1P5mAtwOebvvTJA1c9T/BE4G7gFv4/2sJ/AH/f1GBO4CH87/XbwC7/B8k6Wm2fx74EP53uwAkV/1fcZarrvqvcwx4LeCH+S9kO4CXA16Fq/5Xk3QfcB/wD7YLsAlcC1wHvAzwusCbAD3/dz2K/zqvB3wcsMlV/xu8L/BU4Ju56n+CS8AfAbfw/9ca+Ev+/yKAv+Z/rzXwK5KO+L/rB/nf76nAyFX/V6y46n+LJbDL/26bwNvYnvNfawd4P2CTq/7PkNQk7Ul6sqTfA74BeEfgQcDHAP/A/03X8V/A9iOAjwIeBoir/jc4CXyw7Vfkqv8JVsAf8//b3wK38/8XAfwV/3v9DXAb/wVsL2y/mu0vs/0mtjdti/9kkn4fuIP/3c4Djauuuuq/moHkf7cAXgF4Xdviv84rA2/IVf+nSWqSBkn3SPpq4OWBtwV+Hzjk/45b+E9m+zjwacDrAeL/lrPAxP9dLwV8lO3rueq/laQR+Htgj/+/fkOS+f+LAP6O/50S+Avgdv6T2X4w8LHAzwAfD3wT8AnAQ/mv8V3877UCni5p4qqrrvqvNgBL/ve7BXgr4AT/BWw/DPhsrvp/R9JK0k8Bbw58IfAE/m+Q7Tn/SWx3wPsB78z/Pc8APhj4Q/5ve2vg3W3PuOq/253A3/H/k4Ff5f83AvgbYJ//fXaBP5d0if8ktjvbrwl8KfCZwCmueBDwCcDX235j2z3/uX4GGPjf6XbgIlddddV/OUkN2ANG/ncrwFsAb2O74z+R7VPAlwOvxFX/b0m6JOkLgY8Afpf//QLY4T+BbQHvCnwWMOP/ln3gi4CfAb4SeAb/d20AHwa8IVf9d7sbeBz/Pz0D+Hv+f6MCB8DjgFfif5dbgT/lP4ntOfBhwPsBDwc6ntMG8MbAI4Hvs/3lkg74z/E04I+B1+R/nzuAi1x11VX/XfaBFdDxv9v1wCcDfwv8Gf8JbJ8EPhF4Y/6Ps70JPAjo+d9jDdwu6YD/Or8JHAFfCrwa/3sZWPGf4/WAzwS2+b/nZ4GfkNRs/xbw48CHAzP+b3oQ8EW2/0TSfVz13+US8BRgDcz4/+XXJA38/0YF1sDfA6/E/x4N+BvgcfwnsH0j8L3AawAdL9xDgU8FXsn2R0h6Cv/xjoBfA16T/32eDNzHVVdd9d/lbuASsM3/fg8Dfs72u0v6df4D2T4JfDbw/sCc//seBnwb8BL87/G3wAcBf8N/EUlp+4+B7wYeA5zkf6cE9vkPZvtRwOcAD+H/nj8Dvhw4DyBpz/a3AK8OvBL/dz0W+HHbbyLpkKv+y0my7b8H7gYezP8fBn6dqwhgBfwukPzvsQL+WFLyH8S2bG/Zfhvgj4HXBTpeNB3wxsAf235r28f4DyRpDfwRcIn/XdbAkyRd4qqrrvrvcgis+b9BwLXAT9v+eNsPst3zb2Rbtk/Yfg3gR4GPABb8/zABE7AAFsACWAALYAEsgAWwABbAAlgAC2ABLIAFsAAWwAJYAAtgASyABbAAFsACWAALYAEsgAWwABbAAlgAC2ABLIAFsAAWwAJYAJX/YpIS+GXg7wDzv1NKMv+BbJ8BPhR4WUD833IB+C7g7yWZZ3sK8NXABf7vEvBywIfYnnHVf5e/A+7k/5c18LtcRUhqwFOAO/jf4xzwS/wHsR3AY4BPA74ZuIl/m1PADwJfbPvFbPf8x7kV+FP+d7kbeDxXXXXVf6fzwCH/t2wCXwB8L/Ahtl/d9oNsb/EvsC3b27YfC7wt8HXArwCvx/8vB8B5/nfZBE7x3+NO4G+Aif+d7uU/kO0eeHfg/YE5/7eMwE8BPyRp4gEkGfhp4Kf5v20D+FDgjWwXrvrvcA9wG5D8//FHwIqrqFxxB/A3wC387/Ankm7nP4DtOfBWwAcDrwLM+PdZAO8PPAr4Hts/I2mXf7+7gL8GXhco/O9wO/DXXHXVVf+d7gH2+L+nB14TeBXgacBTgdttPw04DxwCF7iiAzaAk8A1wIOARwIvBpwAxP8/e8C9/O9yAriR/z53ABPQ8b/PnfzHekvgQ4EN/u95BvAVknZ5PiStbH8+8KrAo/m/60HARwJPAJ7EVf+lJI22/wh4K2CD/x9+D1hxFZUr7gb+FHhDYMb/fD/IfwDb1wOfCrwdcD3/cSrwWsBjgJe3/VWSnsa/g6Sl7T8F7gVu4H++Afhj4B6uuuqq/073AvcBBsT/PR3wKOBRgIElsARGYMUVAXTAHNgAZly1B9wOTEDlf4fjwKNszySt+a+3CQT/Oz2J/yC2HwJ8JXAz//cY+AhJj+eFkPR0258A/Bgw5/+mAF4D+EjbnyTpkKv+q/0ZsAI2+L9vAP4aWHMVASBpBP4IuI3/+e4Efp5/J9uvAPwM8MHA9fzHC+A64IOBX7L9Svz7/SVwG/87HAG/Jim56qqr/ttImoA7gYn/+wRsAKeA64AHAw8GbgGuB04AM65CUgJngSP+9wjgFYBb+O9xAgj+9zHwFP4D2L4G+D7gZv5v+gbgV3nR/A7wI/zf1gMfBLwtV/13+FPgLP8/3ArcIclcRfBsvw88DjD/s/2ypMa/ke0ztj8I+CngFYDKf64KPBL4DdsfZfuUbfFvIOlpwD8Ajf/5/lbSr3HVVVf9T/CXwJqrrnpOTwHO8r/LqwGvarvwX6sCjwA6/nf6c/6dbG8CXwi8Ev/3JPA7wGdKSl4EkvaBrwP+HjD/d1XgG2y/DFf9l5KUwG/w/8PfAndyFQDBM0laA78EHPE/1wr4Xv4NbFfbrwh8HfDVwI3819oEvhT4ZuA1bVf+bX4SOOB/vh/kqquu+p/i74GBq656TrcC5/nfZQa8L3Ad/7VeHLiB/532gMfz72B7C3g/4C2Ayv89TwE+H7jEv87fA98KXOT/tm3g620/lKv+q/0S//dNwNOBXa4CIHhOPwH8A/9zPRH4B/6VbJ8E3hv4NuCdgDn/PXrg7YFvAj7c9jH+9f4UuJf/2f4G+EGuuuqq/ykeD+xx1VXP6XbgNiD53+VVgE+yPee/gO0OeF3gofzv9OeSjvg3sh3AqwAfDVzD/z0XgO8E/kRS8q8gaQ38BPAbwMT/ba8AfJLtk1z1X+l3gEv837YL/L2kI64CIHgASeeAr+R/rl8DjngR2ZbtRwNfCnwh8BL8z/AY4LOB77T9MvwrSDoH/Az/s32+pH2uuuqq/xEkHQJ/yVVXPYCkFfAnwJr/XTrgA4EvtD3nP99LA+8PbPO/j4Ff4t/nEcDnAA/h/54Efg/4Xkn7/BtIugv4UuBu/m/rgLcG3sH2jKv+S0jaB36T/9vuAZ7EVfcjeF4/Afwp//NcAn5N0pIX3ZsCvwC8N3AGEP9zHAPeGvgh2+9qe8GL7uf4n+t3gN/kqquu+p/m17jqquf168AR//vMgA8Fvt72Mf6T2D4OfBbwKP73+mX+jWwL+Abglfm/6RzwUcA9/Pv8BfDN/N93BvhY4KW46r/SH/B/233Ak7jqfgTPRdIEfA4w8D/L3wDP4F9gO2xfY/trgJ8HHgoU/mcK4FHANwFfYfsW28G/QNLvAU/gf54l8G3AJa666qr/aX4GmLjqqgeQ9NfA0/jfaQa8G/Adtl/Wds9/ENu97ccAPwO8GSD+d/pt4E7+DWwvgM8HXg8Q//esgE+V9AxJ5t9BkoEvAn6H/9sEPBL4ONtnuOq/ys8CA/83DcBfSLrAVfcjeP5+H/g5/udowJ8At/NC2N4EXh/4AeDD+N9jB/gQ4DuBN7c951/2vfzP0oCfAn5TUuOqq676H0XS3cCfctVVz+tr+N9rDrwd8N3AR9h+DdvX8G9gW7aP2X454IOBXwRek/+9BuCngEP+lWz3wHsDH8X/TSvgOyR9B/9BJBn4OOA2/u97R+CjbFeu+q9wHvhL/m9aA3/GVQ9E5fk7AL4JeBngofz3Ow/8jaQjXgDbNwAfCLwr8DAg+N/n9YAXA77J9vdLehov2K8AHw+c5H+GW4HvlnQ3V1111f9UPwK8Kldd9Zx+BXgG8CD+93oJ4MuBpwF/bPtPgccBtwK3S1rxfNheADcAtwCPAV4OeFngUcCC/91uBf5E0si/gu0CvC7wEcAG/zf9DvAl/Mf7e+CbgM8C5vzf9pHA44Ef4Kr/bCvgz4FX5v+eJfBnXPVAVJ4PSWn7z4CfBD4CmPHf61bgT3kBbL8C8MXAKwJb/O92HfBJwOvZ/mzgdyQlz+upwB8Db8p/vyXwbcDvc9VVV/1P9kvAJwPXc9VVzyTpnO2vBb6C//0eCjwEeEvgLHAR2LV9FrgPGLjiOmAGnAG2gOPAaeAY/3f8AfAU/vUeCXwi8EhA/N/zeOArgLv4jzcAPw68BvCm/N+2DXy27adJ+iOu+s+0Bv4UGICe/1v+Fridqx6Iygsgac/21wOvCrwq/30a8A/AU3kutufA+wOfAZwBxP8NG8BrAD8MfBnw5TyvQ+BngTflv98/AF8laeCqq676n+we4PeBd+Cqq57TDwDvBzyW//0EbAFbwEO4IgED5ooABIj/m+4EfgG4yL+C7S3gE4DXAoL/e5bADwG/K6nxH0ySbT8V+BbgxYAH8X/bQ4BPtP3Bku7lqv8UkprtpwH3ALfwf8sfS2pc9UAEL4SkZwCfBdzFf58j4NclJc9ku9p+NPCNwJcB1wDi/xYB1wBfZvsnbL+47Z5nkjQBfw08hf9eTwfeUtLAVVdd9T/dAfAjwMhVVz2ni8C3AxP/NwVQgApUIADxf1MDfgf4NUnmRWS7Ah8MvA8Q/N+TwC8DXyNpzX8SSQZ+FfhZYOT/tgK8MfBhtje46j/THcDf8X+LgZ/iqudG8C+Q9OvAlwJH/Pe4G/gFnsn2DvCuwPcC7wPM+b/vrYHvB97T9rW2xRV3Af/Af5/bgQ+WdDdXXXXV/3iSDDwO+DOuuuoBJA3ArwN/xVX/290DfJOkPV5EtivwdsAn83/XE4GvlLTHfzJJK+ArgL/i/7458M7AG9quXPWf5SzwRMD833Fe0l9y1XMjeNF8M/C1wMB/vZ+XdAnA9mOALwC+HngF/v8I4KWALwC+AHgxrrgb+EPgiP96Twc+G/htrrrqqv9NbgV+BTjiqque01OAHwIucNX/Vga+WdLv8yKyLeCVgC8BTvF/0yXg8yT9Pv9FJD0D+HRgzf99jwA+FbiZq/5TSDoCHgfs8n+DgZ/nqueH4EUgaQ18GfCNwMB/re+3PbP9NsA3Ax8MbPP/0zXAewDfZ/vtJE3A3wH38l/rLPA1wA9LGrjqqqv+15C0BH4eeDJX/VtdBI74P0bSEvgR4A+A5Kr/jX4J+Dr+dV4S+EzgJv5vMvANwE/xX++3gK/h/4eXBb7I9iZX/Wd5HHAX/3f8Nlc9PwQvIkkXgK8Hfp3/Ok8Angx8PvDtwGsAlf/feuClge+y/a3Ak4Bb+a+zBL4K+CZJR1x11VX/G/0N8GvAwFX/WvcB3wM8lf+b7gY+H9jlqv9t7gM+TNIlXkS2t4H3A14PKPzf9JPAV0pa8V9M0gR8FfDn/N9XgLcDPpKr/rP8LXAn/zccAb/BVc8Pwb+CpKcCnwD8FpD85/t94HeAjwdOAuKq+20DHwB8P7ACBv7z7QFfLOmLJA1cddVV/ytJasC3A3dz1b/GAPwY8FNA4/8gSZb0p8AnA0uu+t/iLuCDgNt5EdnugfcE3gso/N9j4HbgqySd57/PWeDLgV3+76vAJ9t+a9vBVf+hJB0CTwEm/vf7c+CQq54fgn8lSY8DPhr4OWDiP9f7Ay/LVS/MKwNvAvT857oV+FhJn8tVV131v56kJwJfCExc9aL6A+DTgD3+j5P0bcDXAmuu+p9uD/gW4DckNV50rwZ8JrDD/00XgC8B/pz/RpIa8NvATwAD//dtA58IvBhX/Wf4HWDJ/36/Byy56vkh+DeQ9LfABwBfBxxw1f9lCfwp8AnA93LVVVf9X/I9wK9y1YviD4CPlXSJ/z++HPgBYMVV/1Otge8DvkPSPi8i2y8PfCVwDf83jcBPAz8uac1/M0n3At8K/D1g/m8T8LLAR9i+hqv+o/0ZsOJ/tyXw98DAVc8Pwb+RpLPA5wFfClzkqv+LJuCXgY8AfkbSyFVXXfV/hqQ18OnArVz1wjwe+GhJf83/L+eBzwN+GFhz1f9E3wl8gaQ7eRHZPgF8NfDS/N/1ZODLJN3L/xx/BXwHcMT/fTPgHYG3sN1x1X+k24C/5X+324CnSUquen4I/h0kXQS+FHhv4Klc9X/N1wLvC/y5pJGrrrrq/6K/BT4V2OOq5+c+4DOBv+L/GUkGngF8KvDzQOOq/ykMfAnwcZLu5kVk+xjwpcAr8n+XgXcAnsT/IJJG4DuA3+D/h2PAFwEvzlX/YSQ14Nf53+2JwL1c9YIQ/DtJWkv6WeC9gd8A1lz1v9kA/D3wRpI+TtK9kpKrrrrq/yRJDfhl4HuBkase6DzwJcDPS2r8PyTJku4GPhj4NWDkqv9OBu4DPh74LElLXkS2O+A9gLcDOv5vWgOfLelxksz/MJLWwIcAd/D/wxng221vc9V/pF8Fkv+dEngicB9XvSAE/0Ek/T7wzsDXAk8CRq763ySB24FvAd4W+DWuuuqq/xckXQS+Dvg5YOIqgAvAlwPfImnF/3OSzgHvAXwbcDdX/XdowN8AHwN8g6Q1LyLbBXg94IOBE/zfNAI/DnwV/4NJugv4VGCP/x9eFvhy2ztc9R9C0l8Ct/G/00XgcZJWXPWCEPwHknQO+DTgw4EfAy5x1f8Ga+CngY8APlPSkyWZq6666v8NSU8CPhP4Da66BHw+8HWSDrnqMknngI8FPgv4OyC56r/KCvgp4COBH5W05l/nZuDTgBfj/66/Br4OOOR/vp8EfgCY+P/h3YB3s1256j/Kr/K/073Ak7nqhSH4DyZpBH4T+CTgQ4CncNX/VCPwG8B7Ax8t6Wck7XLVVVf9vyTpH4CPAH6F/7/uAT4e+CZJh1z1HCStge8DPgT4HSC56j/brcBHAx8r6fckTfwr2N4EvgZ4Zf7vuhP4euCvJSX/8x0B3wH8Ff8/bAAfCbweV/1H+Vn+d7obeBxXvTAE/wkkNUl3AD8KvCLwacA5rvqfIoG/A94DeEfgRyXdzlVXXfX/nqQnA+8D/BT///wD8L7A90pacdXzJWkF/BHw1sDnAvtc9Z9hCXwP8CbAd0i6nX8l2wK+EHgzoPJ/UwN+A/hhSWv+F5Bk4K+B7wQu8n+fgEcCH2L7QVz1H+EvgXP87zIAfwnsctULQ/CfSFKTdFHSFwIvCXwVcBswctV/tQbsA08CPgx4ZUk/IumCpOSqq6666pkk3Q18PPDTwJL/+wbgj4APkPRLkgaueqEkpaQ9SZ8DvALwY8ABYK769zCwD/wF8J7AB0l6gqSJfyXbHfABwPsBhf+7/hr4OEkD/4tIasAPAb8MNP7vC+CtgPewveCqf68j4C/432UA/l6SueqFIfgvIuluSR8LvAXwTcAfA2e56j/bCngc8MPAhwGvIumbJR1x1VVXXfUCSHoa8BHAVwAX+L/rPuBbgXeR9Edc9a8m6YnA+wEfDfw2sMdV/1oG7gN+FfhI4DUl/bikNf8GtgvwWsDHApv833UH8CmSzvG/kKRLwNcAT+f/j48H3oSr/r1WwB/yv8sR8Dtc9S+h8l9M0t8CH2X74cBrAK8BvCbwECC46j/KvcDfAr8J/B7wD5J2ueqqq656EUm6w/YXA88A3gd4Vf7vmIDfA74b+BFJa676N5O0D3yH7d8E3hB4DeD1gWu56l/yZODPgF8BfhW4V5L5N7It4LHAJwAP5f+uA+BzJf0a/4tJ+hPbXwx8AzDj/75jwJfafoakv+Cqf6sB+AvgANjif4enSXoGV/1LqPw3kfQU208HfhZ4GPDqwFsCLwUc56p/ixH4I+CXgD8BngHcJmniqquuuurfQNIh8O22/wh4G+B9gYfwv5eBpwHfBfwE8CRJyVX/ISQ9HfgW2z8NvATwZsCbAw8FgqvuNwJ/Cvwq8MvAbcBZSY1/v03gg4DXBSr/d30j8MP83/CDwGsC78n/Dw8DvtD2e0m6h6v+1STZ9l3A04CX5H8+Az/LVS8KKv+NJDXgPHDe9l8B3wlcC7wT8HbAiwGFq16YNfCHwC8BPwWcA44kDVx11VVX/QeR9A+2nwL8HvA5wKsDhf99vhP4MuBWSWuu+k8h6V7b9wF/AHw+8HbABwAvz/9v54HfAr4L+FNgX9Ka/1ifALw/UPm/64+A75O0z/8Bkpa2PwN4BeAx/P/w2sBn2P44SSuu+re4A/hb4CX53+H3uepFQeV/CEkjsAvsAp8LfK7tRwGvB7wt8OLAHJgBPRD8/zICa2ANnAP+HPhZ4I8k3c7/bgnsAef432nJv04D9oCL/O/U+N9vDzjH/057/DeRtAZ+B3ht228BvD/wGsAW0PE/j4EVcAH4ceCLJd3Dv18DdoFz/O+wC0z8F5NkYAksgW+1/R3AiwFvB7wdcC2wCcyA4P+WBNbACtgDfh/4TuDPJO3zn8T2SwIfARwBR/zfdB74Gkl/z/8tdwKfA3wlsOD/h1cDXtP2r0kyz3YEnON/vz2g8Z/nIvC3wD1A5TmZ/1kuSfo9/nPtAmf5329P/C9h+1rgFYBXAB4N3AicAY4Dp4Hg/44G7AJngQPgHuDJwF8DTwT+UtLI/xG2Z8CNwCb/Oz1D0h4vItvbwIsBm/zv9JeSLvK/mO0HA9v873RJ0m38D2C7A14deFvgFYCbgRv475XAPnAX8GTg94BfBh4vqfEfwPYmcCMw43+HI+B2SQP/Q9ieAy8GvDbwssAtwGngWuAE//sMwCXgHHAWuBv4C+DPgL+RdJH/ArYfDdzI/237wD9IOuT/GNvbwIsBm/z/cQfwFEmNZ7J9LXAN//tdBO6W1PhPYvta4Br+5zuU9DT+E9l+NNDxv99Z8b+Q7QBuBh4C3AA8FLgZOAPcDJwErgM2+J8tgfPAeeBu4CxwB3AeuBN4OnAOeKqkNVddddVV/wPZrsCDgZcCXgl4FPBI4CHAjP98a+BO4GnA3wNPAv4W+HNJa676H812B1wLPBR4JHAL8HDgeuB64GZgg/85joCzwFngLPAU4HbgXuBpwNOAeyQlV1111VVXXfWvg/g/wvYxYBs4AWwCO8Ap4CbgBuAUcB1wPbADnAI2+c/TgH1gD7gH2AMuAmeBs8AdwN3AAXAIXAIOgF1JS6666qqr/heyPQOuBa4FbgQeCTwSeBDwMOAGYMa/zQrYB54CnAOeCjwVeBpwATgH3AMcSjJX/a9kO4AzwDHgGHACOAXcBNwA3AjcCBwDrgN2gI7/OIfAIXAWuBu4CJwFbgfOArcDB8A+cACclXTAVVddddVVV/37If4Psx1ABSoQQAUKEEABBNwAnAK2ueI0sODZjgE7XJHABWDJsyVwETgCzgFLYBfYBxJIYAIMNCCBCZgkNa666qqr/o+yLaADOqACPVCAHeDBwDZwDNjheR0CF4EJuAvYA3aBBEYggREYJE1c9X+a7QAqUIECVCCACgSwCZwAbuGKGXASqDx/CVwEjoAj4CIwAncBBhJoQAMakMAINEmNq6666qqrrvrPwT8C+aspDGemW1MAAAAASUVORK5CYII=","monochrome":true,"title":"SiriusXM · Symbol für US-Radiosender"},"airplay":{"label":"AirPlay","icon":"mdi:cast-audio"},"tv":{"label":"TV","icon":"mdi:television"},"line_in":{"label":"Line-in","icon":"mdi:audio-input-rca"},"unknown":{"label":"Keine Quelle"},"sonos":{"label":"Sonos"},"dab_plus":{"label":"DAB+","src":"https://upload.wikimedia.org/wikipedia/de/f/fb/DAB%2B_Logo_2017.svg","title":"DAB+ · Symbol für europäische Radiosender"},"audible":{"label":"Audible","url":"audible://","src":"https://upload.wikimedia.org/wikipedia/commons/d/d2/Audible_logo.svg","fallback":"https://images-na.ssl-images-amazon.com/images/G/01/Audible/en_US/audibleweb/audible_logo._CB312184037_.svg","externalMask":true}};
const MYHS_AIRPLAY_LOGO="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAABQCAQAAABcgmOuAAAK4UlEQVR42u1d25WjuhLdd1YnoBSUAinohKAJgQmBEwIdAh0CDgFCwCFACCaEvh/txpKo0gPwDD4jsVZ/0BhLql3vKhnII488/t7xv91vkJAQ97/ifm8CMGHChBlT3uT/JgAkCigUkAvZqTFjQo8eV8x5s/8rQ0CjxQ2fCdeIFipv3esPiRpjEunNa0DllRd5nJz4jZfvb8blkwUZBC9oAwiUJOFmXDHhignz/QIEBAQkBAoUKIi3TfgXl7z5rzMUBoLfG2jICLlBWwwdCY08TjgqgnhlohiXKFcguqHMm3t+vd+tiK92eA8uCJpsD5x5FI7FP0DvfmfpvLPLEDiv5rc1d30QqQQaB1Yyb/b5vACF1iD4hF/oPTHBYgkFz453QA9tCf8J/+SQ8Zm5v2V4X6Em/ANbwFeMtS+tT45ZEZzL9LtZhhodF+iiI4AdaTsI6w1DhsBZVICwfPR3/EsI8DpZb/d4J5RIY7iCF/zEUdkKU+rEJKIENASurJrzGcrCkwr7Do6FPz3jehZQtJbht55yxwZ5BwwYMLKhYEqVmN9WHbSC2vrWMsHbqXfJSjo8PrBqUBge0XgW8pde4V+SMb0a+m4EiiUQrNEQ9sG4Uga2IjgmYzg4XkbK8+pQAJjgl68AAHNBHSGw14kdGeCtdQKp8m6DOMCAdTe/2GnxHAGAT9xW4DohADpjutLDqZ8Yo8PBEvUqosD7HPXuNTSrra8TiFg9DQCf+HTk3+kAoFlR6JK/Sc4FtM7nOcVz25kkEkS9whgNmVuicWsDYHSuGyEFivMCwJxO4zHVxo0B4crLlZ2hLY8CcaxmF2ju5praoTJHxw4SkFAreTScFwAlq4nr6MCt8EoGO7xUOtbCMaZga/FjvGaXmwLSNgC4cNnIeCUnA8DAkEYHwzUSJRp0GO981KGBJp8sjA1zhX19gAwwCVIab7w9KcwkrfWIKEXRnRMAmkGyK+SonMGNsXobQp+bEBjYbSoOcGKl5Q/oPwgAe14PO+NUAOgY/m885plr2lEgWOcQNWtzN7t9gc7iM3ODW6/iksvlqgX3bgEFtdyJBYBtmupEAIj7tyooNvIomTVEPvdYiL0M5Ymo6UgXaFgBp2asbrkzHiBX0Iqz75ulmNWUcYVR5KoACFQLwb7nFwsAOuIZAwCN1rEh6BL7wZit9uzQaKxVUBZ6E2mblwS3c6HgdQhkZHi92yWyqxW5VVRIuCVhoiyz1HaE0wHQEB5QCADak2t1ayobK+oYo4pa2gAsSP53+adclXaZBaJylSt0IaCZbSs3RuTcVXTEFne7ANA6XJgKgJqIgvgBUAfVq2a8KF5+MmH3xzKGKJ2snCh3wbg/Ns9IZiqVpe1u0RH8tXlJcXsTERIOAeBGBMGfrQLqKPVaJGU0WKdVk3wnDLtAsgZNFR2W7RgQDQwwis05QI6Pq80SwCTzaOjPeAAMBDx5ACgi4VahQrOq0qQDbU0wSFbTW6fJx1sWm2VSalYzWyLJZZSb45gdc3/YDIDvbVX3Xugi0QsoSL7lAdCyRrRwZIMmTeAxKIUUxXU2pzck4WRy4qZlplWTpFYbrQDe3GuCojEOAHpHHKAlNTQHAGnFSoRXrjaMhi+8LLKwwo/7F2Jp5jZRS9WqPCJ8V6JWiBq/lrdKiwAXY6tB1O/IxBAQlvnadT0XCyZbx/uOZrbKAs8lWKFktty/E0+/W8/SK9WEFJLkkwbeWvJuxwhutcE9a0lE2igfN8TGhLeOYYgWjbwNICLMKq6l9pOMA/ISQEAvgR+RUEkk2Sgraw6/WXibyLTO1SkB/342vn7usjSWFhALomdM982Qxl3ger8rIKOLxc3Mw4WoRyyMTsUtnNxH1RWW1lPifoiGy73hNc2BOT52DhZAJvQL5xcoLMoJYyb94z9vzosp0TKRIjRlGx8Tk5DGtK7399k5xNmYdHwmg1MAXwuujCe3AGCKbHgJs8I7jkndUzQDLsZOKId1pbEfMAEgAgCYyS9Oq5+9LhMzAUCTek4mvzRMnp4gVo/r8oSypM3vHRf82kBqadUZfFFGMkzSG7JBWWDTtHyxATAxAieMvHgOSuF1sUEBIOA+Cmh8/BHyv0cazea6NGMF8MqhX9ZfWCpUGcw42QBIS7dsG/Puu3EK4GvTQk//bgDMuOAjse5fs8XkISlTGlr/w7AISOX9FsFx8y7i+IAjkvQbH2QpEiMG8kmdiD3RGDLhuuGMtGpzQtxWdx8r/p/XAAgJYlNrTxsMNJ6oYjewaI83/In3J5B/ws+DrAvtkP/7zMWvLqMZM2oP6HvC3lGcP/MWIYhprV0kmYEFaWeEDM3XAsBxo3bOU1o7oXPA6X4ogYtjJDs+0BsrqK+Buymb+PBBZyfW8BCVobs+gf6Y3cUbK5SMj4yTdWbLQOO88MrOK/plv78AoIxIT78GwIR5yW3Z+ks43AtcFw1TQEXLgIeV3luSpSBJTQemY/jf72VLwz/QTwCAOOxclsf4YPZABgxBZSkBzYehf9wBAAIAE9n/2huGSuzGVKSZ9AhNXC1YyKTgi2Ji4dS2cI4jTnYSaygAFXINe4OihdUrvWLZH9bXSEsrX8lm6w9jGmWkRfsgKZ2YuZKJkClRXPaBT5j+rzzxIXVhe6gOmqNXY4cKI6gfAIBN6p4MrUwGBJpVpFut7pQG/9uZLU3ikoZFnAJIibDrlwDAuv9SkH3G7qDZtA/3BNQRlcJ8zqld1d1Itk1bed8RVxFkZ+NlUs2AuaZwNrDe2ReAhPMBpFMLJL0H7Y3B7GhElzSX+m2ZDaBLyGqy+WlgugpCNYExheElW3CWUp1/NgDAKUC9oUODxigPH4MJbqpHuourp42rCq5X2f2KLVQaiXqawurgCZehIVjjWia3jrenBUCo6Vwb6xijT0mo4ir3agYYzcq0M1vES08nQIFuRR7uvW1CX4BkyizilYA8FADjYQBYn9HoErINAsBtkw/sUMEsQ0X17Cqyal1GNYpLcjtjNrNOVABwWlIePNGS84kDwOcuCWDKj5izmL4b2Dv2c1xhObNDb6vokbSyZb0RVWqY4xwLUlwLtPjJPF8z9TElGTDyWfXz/bsuCUlZtXzKtI6/Dro3Q1KT8f4rO4eP+/GY26oMPiCXb3ad1n+goFEsB3BecVnW2S9H88+eaECV4CMZQnzwnBokyG4zvn3J/zzfh5yPkndLQrCrUzpCRZo6Q7MC2yWpCJwU2nrPB1WMyOoy1XFkv3dkiX3FmjP8yYHh00L55ytW0uSfl8IBGYXP1DNXBNuza/J55fU1Oat1/YmWLc3O/H80/w9bjnEqSNHdJLcv0oEh98xQffhhkX+rvSAgnLbcpFb7gW1JEugs8pdJ5+Mp6z2tx5tuMxWxvZJoxLAyyrutmqNNPozN18teeFA75GPjDz/n0XeuU3R4pWJhcksEgG8i7dOPcvp7ATBucai7AATkxt8OpY+Yqzef05tHCADttjJ+6T0AQu746djOS/78kxHYXU3YYUCHDu3GrgJSxKuEwE/oalivY8w/HXVWYaLYTPWWq2ZO9crB35ONcnPgJz4q8A2oMZP/nBAYGX7de2kLApn8L1GgXB5G/rVdkccL2Jefh163bPLhpTJLt4MBkGN+eKWfkRwPJ3/+2egXsgOGp5A/J35ehPzd08ifg78vMKqnkj9n///4+HEqVzOP3z7egmXL4okkEoEjHfLII4888nji+D+9TuUhQlIHiAAAAABJRU5ErkJggg==";
// Radio artwork lookup is strictly optional. Share a bounded cache and a throttled
// request queue across all MYHS audio cards; send only public artist/title metadata.
const MYHS_RADIO_ART_CACHE=new Map();
let myhsRadioArtQueue=Promise.resolve(),myhsRadioArtNext=0;
const myhsArtText=v=>typeof v==="string"?v.trim():"";
const myhsArtNorm=v=>myhsArtText(v).normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const myhsArtUrl=v=>typeof v==="string"&&(v===MYHS_COVER_DEFAULT||/^(https?:\/\/|\/[^/])/.test(v));
function myhsRadioTrack(a){
  const uri=myhsArtText(a.media_content_id),type=myhsArtText(a.media_content_type);
  if(/^(x-(?:sonos|rincon)-(?:htastream|stream|airplay):|airplay:)/i.test(uri)||/^(tv|hdmi|line[ -]?in|airplay)$/i.test(myhsArtText(a.source)))return null;
  const radio=!!myhsArtText(a.media_channel)||/^(radio|channel|station|live|broadcast)$/i.test(type)||/^(x-rincon-mp3radio:|x-sonosapi-(?:stream|radio|hls):|hls-radio:)/i.test(uri);
  if(!radio&&!/^(music|track|song)$/i.test(type))return null;
  let title=myhsArtText(a.media_title),artist=myhsArtText(a.media_artist);
  const station=myhsArtNorm(a.media_channel||a.source),usable=v=>!!myhsArtNorm(v)&&myhsArtNorm(v)!==station&&!/^(unknown|unbekannt|various artists|n a)$/i.test(myhsArtNorm(v));
  // Some Sonos radio services return a combined ICY line instead of two fields.
  const split=title.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if(split&&(!usable(artist)||myhsArtNorm(split[1])===myhsArtNorm(artist))){artist=split[1].trim();title=split[2].trim();}
  if(!usable(title)&&radio){const combined=artist.match(/^(.+?)\s+[-–—]\s+(.+)$/);if(combined){artist=combined[1].trim();title=combined[2].trim();}}
  const t=myhsArtNorm(title),ar=myhsArtNorm(artist);
  if(!usable(title)||!usable(artist)||t===ar||title.length>180||artist.length>180)return {radio};
  const albumHint=myhsArtText(a.media_album_name),album=usable(albumHint)?albumHint:"";
  return {radio,title,artist,album,key:JSON.stringify([ar,t,myhsArtNorm(album)])};
}
function myhsRadioArtMatches(data,q){
  const norm=myhsArtNorm,uuid=v=>typeof v==="string"&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v),candidates=[];
  for(const rec of Array.isArray(data?.recordings)?data.recordings:[]){
    if(norm(rec.title)!==norm(q.title))continue;
    const credits=Array.isArray(rec["artist-credit"])?rec["artist-credit"]:[];
    const names=credits.flatMap(c=>[c.name,c.artist?.name]).filter(Boolean);
    const complete=credits.map(c=>(c.name||c.artist?.name||"")+(c.joinphrase||"")).join("");
    if(![complete,...names].some(n=>norm(n)===norm(q.artist)))continue;
    for(const release of Array.isArray(rec.releases)?rec.releases:[]){
      const group=release["release-group"]||{},groupTitle=group.title||release.title;
      const exactAlbum=!!q.album&&(norm(groupTitle)===norm(q.album)||norm(release.title)===norm(q.album));
      if(!exactAlbum&&Array.isArray(group["secondary-types"])&&group["secondary-types"].some(t=>/compilation|live|remix|dj-mix|soundtrack/i.test(t)))continue;
      const rank=(exactAlbum?100:0)+(norm(groupTitle)===norm(q.title)?20:0)+(/^(Album|Single|EP)$/.test(group["primary-type"]||"")?10:0)+(release.status==="Official"?3:0);
      if(uuid(group.id))candidates.push({rank:rank+1,url:"https://coverartarchive.org/release-group/"+group.id+"/front-500"});
      if(uuid(release.id))candidates.push({rank,url:"https://coverartarchive.org/release/"+release.id+"/front-500"});
    }
  }
  return [...new Set(candidates.sort((a,b)=>b.rank-a.rank).map(x=>x.url))].slice(0,6);
}
function myhsRadioArtEntry(q,hass){
  const backend=!!hass?.services?.rest_command?.myhs_cover_search&&typeof hass?.callWS==="function";
  if(!q?.key||(!backend&&typeof fetch!=="function"))return null;
  const key=(backend?"ha:":"web:")+q.key;
  let entry=MYHS_RADIO_ART_CACHE.get(key);
  if(entry&&(entry.pending||entry.expires>Date.now()))return entry;
  entry={urls:[],expires:0,pending:null};MYHS_RADIO_ART_CACHE.set(key,entry);
  for(const [key,value] of MYHS_RADIO_ART_CACHE){if(MYHS_RADIO_ART_CACHE.size<=100)break;if(!value.pending)MYHS_RADIO_ART_CACHE.delete(key);}
  // At most one MusicBrainz request per 1.2 seconds across cards on this page.
  const run=async()=>{
    const wait=Math.max(0,myhsRadioArtNext-Date.now());if(wait)await new Promise(r=>setTimeout(r,wait));
    myhsRadioArtNext=Date.now()+1200;
    const quoted=v=>'"'+v.replace(/["\\]/g,"\\$&")+'"';
    const query="recording:"+quoted(q.title)+" AND artist:"+quoted(q.artist);
    const url="https://musicbrainz.org/ws/2/recording/?fmt=json&limit=12&query="+encodeURIComponent(query);
    const controller=typeof AbortController==="function"?new AbortController():null,timer=controller?setTimeout(()=>controller.abort(),6500):null;
    try{
      let data;
      if(backend){
        // Fixed service with a fixed upstream URL; no arbitrary URLs or HA credentials leave HA.
        const result=await hass.callWS({type:"call_service",domain:"rest_command",service:"myhs_cover_search",service_data:{query},return_response:true});
        const reply=result?.response;
        if(Number(reply?.status)===200)data=typeof reply.content==="string"?JSON.parse(reply.content):reply.content;
      }else{
        const response=await fetch(url,{headers:{Accept:"application/json"},credentials:"omit",referrerPolicy:"no-referrer",...(controller?{signal:controller.signal}:{})});
        if(response.ok)data=await response.json();
      }
      if(data)entry.urls=myhsRadioArtMatches(data,q);
    }catch{}finally{if(timer!==null)clearTimeout(timer);entry.expires=Date.now()+(entry.urls.length?86400000:900000);}
  };
  entry.pending=myhsRadioArtQueue.then(run,run).finally(()=>{entry.pending=null;});
  myhsRadioArtQueue=entry.pending.catch(()=>{});return entry;
}
// Station logos: opt-in lookup in the free Radio Browser catalog; only the station name is sent.
const MYHS_STATION_LOGO_CACHE=new Map();
const myhsStationClean=v=>myhsArtNorm(myhsArtText(v).split(/\s+[•|]\s+|\s+[-–—]\s+/)[0].replace(/\([^)]*\)|\[[^\]]*\]/g," ").replace(/\b\d{2,3}[.,]\d{1,2}\b(?:\s*(?:fm|mhz))?/gi," ").replace(/\b(?:mp3|aac\+?|\d{2,3}\s*k(?:bps|bit\/s)?|livestream)\b/gi," "));
const myhsStationQuery=v=>myhsArtText(v).split(/\s+[•|]\s+|\s+[-–—]\s+/)[0].replace(/\([^)]*\)|\[[^\]]*\]/g," ").replace(/\b\d{2,3}[.,]\d{1,2}\b(?:\s*(?:fm|mhz))?/gi," ").replace(/\s+/g," ").trim();
function myhsStationLogos(data,name){
  const want=myhsStationClean(name);if(!want)return [];
  return [...new Set((Array.isArray(data)?data:[]).filter(x=>myhsStationClean(x?.name)===want).map(x=>myhsArtText(x.favicon)).filter(v=>/^https:\/\//i.test(v)))].slice(0,4);
}
function myhsStationLogoEntry(name,hass){
  const query=myhsStationQuery(name),clean=myhsStationClean(name);
  const backend=!!hass?.services?.rest_command?.myhs_station_logo&&typeof hass?.callWS==="function";
  if(clean.length<2||query.length>100||(!backend&&typeof fetch!=="function"))return null;
  const key=(backend?"ha:":"web:")+clean;let entry=MYHS_STATION_LOGO_CACHE.get(key);
  if(entry&&(entry.pending||entry.expires>Date.now()))return entry;
  entry={urls:[],expires:0,pending:null};MYHS_STATION_LOGO_CACHE.set(key,entry);
  for(const [k,v] of MYHS_STATION_LOGO_CACHE){if(MYHS_STATION_LOGO_CACHE.size<=100)break;if(!v.pending)MYHS_STATION_LOGO_CACHE.delete(k);}
  const run=async()=>{
    const controller=typeof AbortController==="function"?new AbortController():null,timer=controller?setTimeout(()=>controller.abort(),6500):null;
    try{
      let data;
      if(backend){
        const result=await hass.callWS({type:"call_service",domain:"rest_command",service:"myhs_station_logo",service_data:{name:query},return_response:true}),reply=result?.response;
        if(Number(reply?.status)===200)data=typeof reply.content==="string"?JSON.parse(reply.content):reply.content;
      }else{
        const response=await fetch("https://all.api.radio-browser.info/json/stations/search?order=clickcount&reverse=true&hidebroken=true&limit=30&name="+encodeURIComponent(query),{headers:{Accept:"application/json"},credentials:"omit",referrerPolicy:"no-referrer",...(controller?{signal:controller.signal}:{})});
        if(response.ok)data=await response.json();
      }
      entry.urls=myhsStationLogos(data,name);
    }catch{}finally{if(timer!==null)clearTimeout(timer);entry.expires=Date.now()+(entry.urls.length?86400000:900000);}
  };
  entry.pending=run().finally(()=>{entry.pending=null;});return entry;
}
// Sonos puts the numeric service id (sid) into its stream URIs.
const MYHS_SONOS_SERVICES={2:"deezer",9:"spotify",174:"tidal",201:"amazon_music",204:"apple_music",254:"tunein",284:"youtube_music",303:"sonos_radio",333:"tunein"};
function myhsServiceId(a){
  const uri=myhsArtText(a.media_content_id);
  return uri.match(/[?&](?:amp;)?sid=(\d+)/i)?.[1]||(/^(x-sonos-spotify:|spotify:|https:\/\/open\.spotify\.com\/)/i.test(uri)?"9":/^https:\/\/music\.apple\.com\//i.test(uri)?"204":"");
}
function myhsServiceImage(a,images){
  if(!images||typeof images!=="object")return "";
  const sid=myhsServiceId(a),url=sid?myhsArtText(images[sid]||images[MYHS_SONOS_SERVICES[sid]]):"";
  return myhsArtUrl(url)?url:"";
}
// Shared artwork without any card option: an optional local file (/config/www/myhs/cover/<service>
// or fallback as .png/.webp/.jpg) wins, otherwise the built-in music icon is used (part of this file, no download).
// Local files are probed once per page; missing files never reach a card.
const MYHS_COVER_DEFAULT="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' y1='0' x2='.7' y2='1'%3E%3Cstop offset='0' stop-color='%231d3a40'/%3E%3Cstop offset='.55' stop-color='%231c2426'/%3E%3Cstop offset='1' stop-color='%23171819'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='400' fill='url(%23g)'/%3E%3Cg fill='none' transform='translate(200 200) scale(.8) translate(-185 -203)' stroke='%23dfe5e6' stroke-width='8.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M163 259V143l92-20v116'/%3E%3Cpath d='M163 181l92-20'/%3E%3Ccircle cx='139' cy='259' r='24'/%3E%3Ccircle cx='231' cy='239' r='24'/%3E%3C/g%3E%3C/svg%3E";
const MYHS_COVER_ROOT="/local/myhs/cover/",MYHS_COVER_FILES=new Map();
function myhsCoverFile(name,hass,done){
  if(typeof Image!=="function")return {url:"",pending:false};
  let entry=MYHS_COVER_FILES.get(name);
  if(!entry){
    entry={url:"",pending:true,callbacks:new Set()};MYHS_COVER_FILES.set(name,entry);
    const finish=url=>{entry.url=url;entry.pending=false;const list=[...entry.callbacks];entry.callbacks.clear();for(const cb of list)cb();};
    const urls=[".png",".webp",".jpg"].map(type=>MYHS_COVER_ROOT+name+type),state=urls.map(()=>null);
    const check=()=>{if(!entry.pending)return;const hit=state.findIndex(v=>v!==false);if(hit<0)finish("");else if(state[hit])finish(urls[hit]);};
    urls.forEach((url,n)=>{const img=new Image();img.onload=()=>{state[n]=true;check();};img.onerror=()=>{state[n]=false;check();};img.src=hass?.hassUrl?hass.hassUrl(url):url;});
  }
  if(entry.pending&&done)entry.callbacks.add(done);
  return entry;
}
function myhsSharedCovers(a,c,radio,hass,done){
  const name=MYHS_SONOS_SERVICES[myhsServiceId(a)],own=myhsServiceImage(a,c?.service_images);
  const fixed=[myhsArtText(c?.fallback_image),radio?myhsArtText(c?.radio_fallback_image):""].filter(myhsArtUrl);
  const service=!own&&name?myhsCoverFile(name,hass,done):null,local=fixed.length?null:myhsCoverFile("fallback",hass,done);
  const waiting=service?.pending||local?.pending;
  return [own||service?.url,...fixed,local?.url,waiting?"":MYHS_COVER_DEFAULT].filter(Boolean);
}
const MYHS_AUDIO_SECTIONS = [{value:"recent",label:"Zuletzt gespielt"},{value:"radio",label:"Radio"},{value:"playlist",label:"Playlists"}];
const MYHS_SPOTIFY_TYPES = {track:["search_tracks","Titel"],album:["search_albums","Alben"],playlist:["search_playlists","Playlists"],own:["get_playlist_favorites","Meine"]};
// Accept only genuine Spotify catalog identifiers, never an arbitrary media URL.
function myhsSpotifyItem(item,kind){
  const type=kind==="own"?"playlist":kind;
  if(!["track","album","playlist"].includes(type)||!item||typeof item!=="object"||item.is_playable===false||item.is_local)return null;
  const uri=typeof item.uri==="string"?item.uri:"", match=uri.match(/^spotify:(track|album|playlist):([A-Za-z0-9]{22})$/);
  const id=match?.[1]===type?match[2]:!uri&&typeof item.id==="string"&&/^[A-Za-z0-9]{22}$/.test(item.id)?item.id:"";
  if(!id||typeof item.name!=="string"||!item.name.trim())return null;
  const images=type==="track"?item.album?.images:item.images;
  const image=Array.isArray(images)?images.find(x=>typeof x?.url==="string"&&/^https:\/\//i.test(x.url))?.url:"";
  const artists=Array.isArray(item.artists)?item.artists.map(x=>x?.name).filter(Boolean).join(", "):"";
  return {title:item.name,subtitle:artists||MYHS_SPOTIFY_TYPES[type][1],thumbnail:image||"",media_class:type,media_content_type:type,media_content_id:"https://open.spotify.com/"+type+"/"+id,_spotify:true,can_play:true};
}
// Apple public catalog metadata only; Sonos resolves the canonical share links.
const myhsAppleCache=new Map(),myhsAppleSaved=new Map(),myhsAppleWrites=new Map(),myhsApplePages=new Map(),myhsLastAudioSources=new Map(),myhsHomeLists=new Map();
const MYHS_APPLE_USER_KEY="myhs_apple_playlists_v2",MYHS_RECENT_USER_KEY="myhs_audio_recent_v1",myhsRecentSync=new Map(),myhsRecentWrites=new Map();
let myhsAppleLastRequest=0;
function myhsAppleLink(value){
  try{
    if(typeof value!=="string"||value.length>1000)return null;
    const u=new URL(value.trim());
    if(u.protocol!=="https:"||u.host!=="music.apple.com"||u.username||u.password)return null;
    const parts=u.pathname.split("/").filter(Boolean);
    if(parts.length!==4||! /^[a-z]{2}$/i.test(parts[0]))return null;
    const [country,category,slug,id]=parts,track=u.searchParams.get("i");
    if(category==="playlist"&&!/^pl\.[a-z0-9-]+$/i.test(id))return null;
    if(category==="album"&&(!/^\d+$/.test(id)||(track!==null&&!/^\d+$/.test(track))))return null;
    if(!["album","playlist"].includes(category)||!slug)return null;
    const type=category==="playlist"?"playlist":track?"track":"album";
    const title=(decodeURIComponent(slug).replace(/-/g," ").trim()||"Playlist").replace(/(^|\s)(\p{L})/gu,(_,a,b)=>a+b.toLocaleUpperCase());
    return {type,title,url:"https://music.apple.com/"+country.toLowerCase()+"/"+category+"/"+slug+"/"+id+(type==="track"?"?i="+track:"")};
  }catch{return null;}
}
function myhsAppleItem(i,kind,country){
  if(!i||typeof i!=="object"||!["track","album"].includes(kind))return null;
  if(kind==="track"&&i.kind!=="song"||kind==="album"&&i.wrapperType!=="collection")return null;
  const album=String(i.collectionId??""),track=String(i.trackId??""),title=kind==="track"?i.trackName:i.collectionName;
  if(!/^\d+$/.test(album)||kind==="track"&&!/^\d+$/.test(track)||typeof title!=="string"||!title.trim())return null;
  let thumbnail="";
  try{const u=new URL(i.artworkUrl100);if(u.protocol==="https:"&&u.hostname.endsWith(".mzstatic.com")&&!u.username&&!u.password)thumbnail=u.href;}catch{}
  const slug=encodeURIComponent(String(i.collectionName||"album").trim().replace(/\s+/g,"-")||"album");
  const link=myhsAppleLink("https://music.apple.com/"+country.toLowerCase()+"/album/"+slug+"/"+album+(kind==="track"?"?i="+track:""));
  if(!link)return null;
  return {title,subtitle:typeof i.artistName==="string"?i.artistName:"Apple Music",thumbnail,media_class:kind,media_content_type:kind,media_content_id:link.url,_apple:true,can_play:true};
}
// Read only public playlist metadata. Never execute remote markup or load its audio previews.
// Apple's share pictures (1200x630, "SC…" and "wp") show the cover in the middle of a wide light frame.
const myhsAppleFramed=v=>/^https:\/\/[^/]+\.mzstatic\.com\/.*\/1200x6[03]0(?:SC\.|wp)[^/]*$/.test(v);
function myhsAppleArtwork(value){
  try{const u=new URL(String(value||"").replaceAll("{w}","300").replaceAll("{h}","300").replaceAll("{f}","jpg"));return u.protocol==="https:"&&u.hostname.endsWith(".mzstatic.com")&&!u.username&&!u.password?u.href:"";}catch{return "";}
}
function myhsAppleHtmlText(value){
  return String(value||"").replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi,(all,x)=>{
    if(x[0]==="#"){const n=x[1].toLowerCase()==="x"?parseInt(x.slice(2),16):Number(x.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):all;}
    return ({amp:"&",quot:'"',apos:"'",lt:"<",gt:">",nbsp:" "})[x.toLowerCase()]||all;
  });
}
// Playlist name only, without the "by/von <curator>" that Apple adds to shared titles. The unquoted
// form is cut only where the rest matches the name in the link, so "Best of von Wegen" stays whole.
function myhsApplePlaylistTitle(value,link){
  const title=String(value||"").replace(/^[\u200e\u200f]+/,"").replace(/\s*[-–—]\s*Playlist\s*[-–—]\s*Apple\s*Music\s*$/i,"").replace(/\s+(?:on|auf|bei)\s+Apple\s*Music\s*$/i,"").replace(/\s*[-–—]\s*Apple\s*Music\s*$/i,"").trim();
  const quoted=title.match(/^[„“"«»](.+)[“”"«»](?:\s+(?:von|by)\s+.+)?$/i);if(quoted)return quoted[1].trim();
  const norm=v=>String(v||"").normalize("NFD").toLowerCase().replace(/[^\p{L}\p{N}]/gu,""),name=norm(link?.title);
  for(const m of title.matchAll(/\s+(?:von|by)\s+/gi)){const head=title.slice(0,m.index);if(name&&norm(head)===name)return head.trim();}
  return title;
}
function myhsApplePlaylistPage(html,link){
  if(typeof html!=="string"||html.length>8000000)return {title:link.title,thumbnail:"",tracks:[]};
  const meta=new Map();
  for(const tag of html.matchAll(/<meta\b[^>]*>/gi)){
    const attrs={};for(const m of tag[0].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))attrs[m[1].toLowerCase()]=myhsAppleHtmlText(m[2]??m[3]??m[4]);
    const key=attrs.property||attrs.name;if(key&&attrs.content&&!meta.has(key))meta.set(key,attrs.content);
  }
  let title=myhsApplePlaylistTitle(meta.get("og:title")||meta.get("twitter:title"),link),thumbnail=myhsAppleArtwork(meta.get("og:image")||meta.get("twitter:image"));
  const tracks=[],seen=new Set(),add=(name,url,artist,art)=>{
    const target=myhsAppleLink(typeof url==="string"&&url.startsWith("/")?"https://music.apple.com"+url:url);
    if(target?.type!=="track"||typeof name!=="string"||!name.trim()||seen.has(target.url)||tracks.length>=500)return;
    seen.add(target.url);tracks.push({title:name.trim(),subtitle:typeof artist==="string"?artist:"Apple Music",thumbnail:myhsAppleArtwork(art),media_class:"track",media_content_type:"track",media_content_id:target.url,_apple:true,can_play:true});
  };
  const str=v=>typeof v==="string"?v:typeof v?.text==="string"?v.text:Array.isArray(v)?v.map(str).filter(Boolean).join(" "):typeof v?.name==="string"?v.name:"";
  const art=v=>typeof v==="string"?v:v?.url||v?.image?.url||v?.artwork?.url||"";
  for(const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)){
    if(!/application\/ld\+json|serialized-server-data/i.test(script[1]))continue;
    let data;try{data=JSON.parse(script[2]);}catch{continue;}
    const walk=(o,depth=0)=>{
      if(!o||typeof o!=="object"||depth>32||tracks.length>=500)return;
      if(Array.isArray(o)){for(const v of o)walk(v,depth+1);return;}
      if(o["@type"]==="MusicPlaylist"){
        if(typeof o.name==="string"&&o.name.trim())title=myhsApplePlaylistTitle(o.name,link);
        thumbnail=myhsAppleArtwork(art(o.image))||thumbnail;
        for(const t of Array.isArray(o.track)?o.track:o.track?.itemListElement||[]){const x=t.item||t;add(x.name,x.url||x["@id"],str(x.byArtist),art(x.image));}
      }
      // Apple public page trackLockup rows can vary by storefront and page generation.
      if(o.kind==="trackLockup"||o.type==="trackLockup"||o.itemKind==="trackLockup"||o.trackLockup){
        const x=o.trackLockup||o.content||o.data||o;
        let u=x.url||x.shareUrl||x.link?.url||x.clickAction?.url||x.title?.action?.url||x.primaryTitle?.action?.url||x.primaryAction?.url||x.action?.url||x.navigationEndpoint?.url;const tid=String(x.trackId||x.adamId||x.id||""),aid=String(x.albumId||x.collectionId||"");if(!myhsAppleLink(u)&&/^\d+$/.test(tid)&&/^\d+$/.test(aid))u="https://music.apple.com/"+new URL(link.url).pathname.split("/")[1]+"/album/album/"+aid+"?i="+tid;
        add(str(x.title||x.primaryTitle||x.name),u,str(x.subtitle||x.secondaryTitle||x.artistName),art(x.artwork||x.image));
      }
      if(o.type==="songs"&&o.attributes){const a=o.attributes;add(a.name,a.url,a.artistName,art(a.artwork));}
      for(const v of Object.values(o))if(typeof v==="object")walk(v,depth+1);
    };
    walk(data);
  }
  if(!title||/^apple\s*music$/i.test(title))title=link.title;
  return {title,thumbnail,tracks};
}
// Shared geometry for native popup toolbar edges. The older 57px theme token
// was almost square at 54px height; keep a clearly rectangular shape instead.
const MYHS_POPUP_TOOLBAR_GEOMETRY = `
  --myhs-native-toolbar-edge:var(--myhs-popup-toolbar-edge-width,calc(var(--myhs-popup-toolbar-height,54px) + 12px));
`;
class MyhsAudioPlayer extends HTMLElement {
  static editorSections=[
    ["Gruppierung","mdi:speaker-multiple","group_entities group_switch group_switch_invert"],
    ["Quellen & Favoriten","mdi:playlist-music","favorites_sensor radio_sources playlist_sources include_sonos_playlists favorites source_order recent_limit show_source_bar"],
    ["Musiksuche","mdi:magnify","show_search show_service_tiles spotifyplus_entity show_apple_music apple_music_country"],
    ["Player & Bedienung","mdi:music","volume_step haptic animate_player show_audio_quality audio_quality_sensor cover_volume_gesture radio_cover_lookup station_logo_lookup bottom_space"],
    ["Eigene Symbole","mdi:palette","favorites_icon airplay_icon queue_icon previous_icon next_icon shuffle_icon repeat_icon"]];

  static editorDefaults={haptic:true,favorites_icon:"mdi:star-outline",airplay_icon:"mdi:apple-airplay",queue_icon:"mdi:menu",previous_icon:"mdi:skip-previous",next_icon:"mdi:skip-next",shuffle_icon:"mdi:shuffle",repeat_icon:"mdi:repeat",include_sonos_playlists:true,animate_player:true,discover_sonos:false,volume_step:3,recent_limit:12,show_source_bar:true,cover_volume_gesture:true,show_service_tiles:true,radio_cover_lookup:false,station_logo_lookup:false,show_search:true,show_apple_music:true,apple_music_country:"DE",show_audio_quality:true,source_order:["recent","radio","playlist"]};
  constructor(){
    super();this.attachShadow({mode:"open"});
    this._view="now";this._queue=[];this._queueOpen=false;this._queueEdit=false;this._queueBusy=false;this._queueDrag=null;this._recent=[];this._favs=[];this._sections={radio:[],playlist:[],inputs:[]};this._token=0;this._historyByPlayer=new Map();this._searchToken=0;this._searchOpen=false;
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;width:100%;min-width:0;font-family:var(--primary-font-family,system-ui,sans-serif);color:var(--primary-text-color);${MYHS_POPUP_TOOLBAR_GEOMETRY}--au-panel:var(--myhs-card-glass,var(--ha-card-background,var(--card-background-color,#202020)));--au-btn:color-mix(in srgb,var(--primary-text-color) 8%,transparent);--au-accent:var(--myhs-system-accent,var(--primary-color,#58a85e));--au-muted:var(--secondary-text-color);--au-bg:var(--primary-background-color,#121212);--au-control-radius:var(--myhs-audio-control-radius,12px);--au-toolbar-surface:var(--myhs-lx-popup-card-surface,var(--ha-card-background,var(--card-background-color,var(--au-panel))));--au-timeline:var(--myhs-audio-progress-color,#00cde7);--au-rail:color-mix(in srgb,var(--primary-text-color) 17%,transparent)}
      *{box-sizing:border-box}button,input,select{font:inherit;color:inherit}button{border:0;cursor:pointer;background:var(--au-btn);display:inline-flex;align-items:center;justify-content:center;gap:8px;min-width:0;padding:0 12px;border-radius:12px;min-height:44px;-webkit-tap-highlight-color:transparent}button:disabled{opacity:.42;cursor:default}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--au-accent);outline-offset:2px}
      ha-icon{--mdc-icon-size:24px;width:24px;height:24px;flex:none;display:inline-flex;align-items:center;justify-content:center}
      .shell{position:relative;display:flex;flex-direction:column;height:var(--myhs-audio-available-height,calc(100dvh - 135px));min-height:0;width:100%;min-width:0;overflow:hidden;container-type:size;container-name:myhs-audio-shell}.audio-head{display:flex;align-items:center;gap:10px;flex:0 0 auto;padding:0 0 10px;min-width:0}.audio-middle{display:flex;flex-direction:column;gap:16px;flex:1 1 0;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch}.audio-middle::-webkit-scrollbar{display:none}.audio-tail{flex:0 0 auto;min-width:0;padding-top:12px;background:transparent;border:0;box-shadow:none;position:relative;z-index:2}.audio-middle>*{flex-shrink:0}:host([popup-screen]){height:var(--myhs-audio-available-height,100%);min-height:0;--myhs-audio-available-height:100%}
      .round{width:44px;height:44px;min-height:44px;border-radius:50%;padding:0;flex:none}.heading-text{font-size:21px;line-height:1.25;font-weight:650;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.choice{width:100%;background:var(--au-panel);border:0;border-radius:12px;padding:10px;min-width:0}
      .home-head{padding-bottom:10px;justify-content:flex-start}.home-search{display:flex;justify-content:flex-start;gap:9px;min-height:44px;padding:0 14px;border:0;border-radius:var(--au-control-radius);background:var(--au-panel);flex:0 0 auto;font-size:15px}.home-head .choice{flex:1;min-width:0}
      .search-panel{display:flex;flex-direction:column;flex:1 1 0;min-height:0;gap:10px;min-width:0}.search-head{display:flex;align-items:center;gap:8px;flex:none;min-width:0}.search-field{display:flex;align-items:center;gap:8px;flex:1;min-width:0;border-radius:var(--au-control-radius);background:var(--au-panel);padding:0 10px;min-height:46px}.search-field input[type=search]{appearance:none;-webkit-appearance:none;display:block;flex:1 1 0;width:0;min-width:0;min-height:44px;margin:0;padding:10px 0;font-size:16px;line-height:1.35;color:inherit;caret-color:var(--primary-text-color);background:transparent!important;border:0!important;border-radius:0;outline:none!important;box-shadow:none!important;-webkit-tap-highlight-color:transparent}.search-field input[type=search]::placeholder{color:var(--au-muted);opacity:1}.search-field input[type=search]::-webkit-search-decoration,.search-field input[type=search]::-webkit-search-cancel-button{-webkit-appearance:none;appearance:none;display:none}.search-field{border:0;outline:0;box-shadow:none}.search-field:focus-within{background:color-mix(in srgb,var(--primary-text-color) 4%,var(--au-panel));outline:0;box-shadow:none}.search-field:focus-within>ha-icon{color:var(--primary-text-color)}.search-clear{flex:none;width:32px;height:40px;min-height:40px;padding:0;background:transparent;color:var(--au-muted);border-radius:8px}.search-clear>ha-icon{--mdc-icon-size:18px;width:18px;height:18px}.search-clear[hidden]{display:inline-flex!important;visibility:hidden}.search-head button,.search-tabs button,.search-kinds button,.home-search{-webkit-appearance:none;appearance:none;border:0;outline:none;box-shadow:none}.search-head button:focus-visible,.search-tabs button:focus-visible,.search-kinds button:focus-visible,.home-search:focus-visible{outline:none;box-shadow:none;background:color-mix(in srgb,var(--primary-text-color) 14%,var(--au-panel))}.search-cancel{min-height:44px;min-width:44px;background:transparent;padding:0 8px;color:var(--au-accent);font-weight:600}.search-tabs,.search-kinds{display:flex;gap:6px;flex:none;overflow-x:auto;scrollbar-width:none;min-width:0}.search-tabs button{flex:1 1 0;min-width:0;padding:0 4px;background:var(--au-panel);font-weight:600;font-size:clamp(11px,3.2vw,14px);white-space:normal;line-height:1.15}.audio-quality{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:3px}.track .audio-quality-label{display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border:1px solid color-mix(in srgb,var(--primary-text-color) 20%,transparent);border-radius:5px;font-size:11px;font-weight:600;line-height:1.2;color:var(--au-muted)}.track .audio-quality-label span{font-size:inherit;color:inherit;line-height:inherit}.audio-quality-label ha-icon{--mdc-icon-size:13px;width:13px;height:13px}.apple-save{flex:none;min-height:44px;background:var(--au-panel);justify-content:flex-start}.search-entry .apple-remove{flex:none;width:32px;padding:0;background:transparent;color:var(--au-muted)}.search-entry:has(.apple-remove){gap:4px}.search-entry:has(.apple-remove) .search-add{width:36px;min-width:36px}.search-entry .heading-text{align-self:center}.search-tabs button[aria-pressed=true],.search-kinds button[aria-pressed=true]{color:var(--primary-text-color);background:color-mix(in srgb,var(--au-accent) 24%,var(--au-panel));box-shadow:none}.search-tabs button[aria-pressed=true]:focus-visible,.search-kinds button[aria-pressed=true]:focus-visible{background:color-mix(in srgb,var(--au-accent) 36%,var(--au-panel))}.search-kinds button{white-space:nowrap;min-height:38px;flex:none;padding:0 12px;font-size:13px;border-radius:9px}.search-kinds[hidden],.search-kinds button[hidden]{display:none!important}.search-entry{display:flex;align-items:stretch;gap:6px;flex:none;min-width:0}.search-entry .search-result{flex:1 1 0;min-width:0;width:auto}.search-add{flex:none;width:44px;min-width:44px;padding:0;background:var(--au-panel);color:var(--au-muted)}.search-entry .search-add:focus-visible{outline:2px solid var(--au-timeline);outline-offset:-2px}.search-entry .search-add>ha-icon{--mdc-icon-size:22px;width:22px;height:22px}.search-message{color:var(--au-muted);font-size:13px;padding:5px 2px}.search-results{flex:1 1 0;overflow:auto;min-height:0;overscroll-behavior:contain;display:flex;flex-direction:column;gap:8px;padding:2px 0 8px}.search-result{display:flex;flex:0 0 auto;min-height:66px;gap:10px;width:100%;padding:8px;background:var(--au-panel);text-align:left;justify-content:flex-start;border-radius:10px}.search-result .cover{width:50px;flex:none;border-radius:7px}.search-result .cover>ha-icon{--mdc-icon-size:24px;width:24px;height:24px}.search-text{flex:1;min-width:0;display:grid;gap:3px}.search-text strong,.search-text span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.search-text strong{font-size:15px}.search-result>ha-icon{margin:0 3px;color:var(--au-accent)}.search-more{flex:none;align-self:center;min-height:44px}.search-status{font-size:14px;color:var(--au-muted);padding:8px 2px}
      .scroll{display:flex;flex-direction:column;gap:24px;padding-bottom:12px}.section-title{font-size:18px;font-weight:var(--myhs-font-weight-strong,600);margin:0 0 10px}.carousel{display:grid;grid-auto-flow:column;grid-auto-columns:clamp(120px,38vw,163px);gap:12px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scrollbar-width:none;padding-bottom:4px}.carousel::-webkit-scrollbar{display:none}.media{scroll-snap-align:start;min-width:0;display:flex;flex-direction:column;gap:7px}.cover{position:relative;width:100%;aspect-ratio:1;background:var(--au-panel);display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:12px}.cover>ha-icon{--mdc-icon-size:42px;width:42px;height:42px;color:var(--au-muted)}.cover img{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.cover img.framed{transform:scale(1.49)}.cover>.cover-open{position:absolute;inset:0;width:100%;height:100%;min-height:0;padding:0;border:0;border-radius:inherit;background:transparent}.cover>.play-cover{z-index:1}.cover .play-cover{position:absolute;right:7px;bottom:7px;background:#111c;color:white;z-index:1}.media-name{font-size:16px;font-weight:var(--myhs-font-weight-strong,600);line-height:1.3;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.media-type,.muted{color:var(--au-muted);font-size:13px;line-height:1.35}.hint{color:var(--au-muted);font-size:13px;line-height:1.45;padding:6px 0}.error{font-size:13px;color:var(--error-color,#e35e68);padding:4px 0}
      .footer{display:flex;flex-direction:column;gap:10px;background:transparent;border:0;box-shadow:none;padding-bottom:max(6px,env(safe-area-inset-bottom))}:host([popup-screen]) .footer{padding-bottom:6px}.mini{display:flex;align-items:center;gap:10px;background:var(--au-panel);border-radius:14px;padding:9px;min-height:64px;width:100%;text-align:left}.mini .cover{width:46px;flex:none;border-radius:8px}.mini .cover>ha-icon{--mdc-icon-size:26px;width:26px;height:26px}.mini .info{display:flex;flex:1;flex-direction:column;text-align:left;background:none;align-items:flex-start;padding:0;overflow:hidden;gap:3px}.mini .info span,.mini .info b{width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mini .info b{font-size:16px;line-height:1.2}
      .volume-line{display:flex;background:transparent;border:0;box-shadow:none;align-items:center;justify-content:space-between;gap:var(--myhs-popup-toolbar-gap,8px);min-width:0}.pill{display:flex;align-items:center;justify-content:space-between;gap:4px;background:var(--au-toolbar-surface);height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);max-height:var(--myhs-popup-toolbar-height,54px);border-radius:var(--myhs-menu-bar-radius,12px);padding:0 3px;flex:none}.pill button{background:transparent;min-width:44px;height:100%;padding:0;min-height:0;border-radius:inherit}.pill output{font-size:16px;font-weight:600;font-variant-numeric:tabular-nums;min-width:36px;text-align:center;line-height:1}.group-pill{border-radius:var(--myhs-menu-bar-radius,12px);background:var(--au-toolbar-surface);height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);max-height:var(--myhs-popup-toolbar-height,54px);min-width:var(--myhs-native-toolbar-edge);padding:0 12px;font-weight:600;line-height:1}.group-pill>ha-icon,.pill button>ha-icon{--mdc-icon-size:var(--myhs-popup-toolbar-icon-size,22px);width:var(--mdc-icon-size);height:var(--mdc-icon-size);margin:0;padding:0;display:grid;place-items:center;line-height:1;pointer-events:none}
      .now-body{flex:0 1 auto;justify-content:flex-start;gap:14px;padding:10px 0 0;overflow:hidden;overscroll-behavior:none}
      .now-body .track,.now-tail .progress,.now-tail .transport{margin-inline:4px}
      .now-art-slot{flex:0 1 auto!important;min-height:0;height:100cqw;max-height:100cqw;width:100%;display:grid;place-items:center;overflow:hidden;container-type:size}
      .now-body .track{flex:0 0 auto;min-height:0}
      .now-tail{padding-top:12px;flex:1 0 auto;display:flex;flex-direction:column}.now-footer{flex:1 0 auto;gap:12px}.now-footer .volume-line{margin-top:auto}
      .now-tail .transport,.now-tail .progress{margin-top:0}.now-head{justify-content:space-between;align-items:center;padding:0 0 10px;min-height:0;gap:var(--myhs-popup-toolbar-gap,8px)}:host([popup-screen]) :is(.audio-head,.search-head,.playlist-header){padding-top:var(--myhs-audio-toolbar-top-gap,10px)}.now-head .round{background:var(--au-toolbar-surface);width:var(--myhs-native-toolbar-edge);height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);max-height:var(--myhs-popup-toolbar-height,54px);border-radius:var(--myhs-menu-bar-radius,12px);padding:0;margin:0;flex:0 1 var(--myhs-native-toolbar-edge);min-width:40px;display:grid;place-items:center;line-height:1}.now-head .round>ha-icon{--mdc-icon-size:var(--myhs-popup-toolbar-icon-size,22px);width:var(--mdc-icon-size);height:var(--mdc-icon-size);margin:0;padding:0;display:grid;place-items:center;line-height:1;pointer-events:none}.now-cover img{border-radius:inherit}.now-source{text-align:center;color:var(--au-muted);font-size:14px}.queue-panel,.group-panel{flex:1 1 0;min-height:0;display:flex;flex-direction:column;background:transparent;border:0;box-shadow:none;padding:0;overflow:hidden}.queue-panel .group-list,.group-panel .group-list{overscroll-behavior:contain}.group-panel .group-list{display:flex;flex-direction:column;gap:12px;padding:4px 0}.group-card{display:flex;flex-direction:column;gap:8px;padding:10px 12px;border-radius:14px;background:var(--au-panel)}.group-card.selected{background:color-mix(in srgb,var(--au-accent) 18%,var(--au-panel))}.group-card-top,.group-card-controls{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}.group-card-top .name{display:flex;flex-direction:column;min-width:0;gap:2px;flex:1}.group-card-top .name strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}.group-card-top .name small{font-size:12px;color:var(--au-muted)}.group-card-top .joined{color:var(--au-timeline)}.group-actions{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 0 max(6px,env(safe-area-inset-bottom));background:transparent;flex-shrink:0}.group-actions>div{display:flex;gap:8px}.group-actions button{background:var(--au-toolbar-surface);height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);width:var(--myhs-native-toolbar-edge)}.group-actions>div:last-child .round{border-radius:var(--myhs-menu-bar-radius,12px);background:var(--au-toolbar-surface);height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);width:var(--myhs-native-toolbar-edge)}.group-actions>div:last-child .round>ha-icon{--mdc-icon-size:var(--myhs-popup-toolbar-icon-size,22px);width:var(--mdc-icon-size);height:var(--mdc-icon-size);display:grid;place-items:center}.group-card-top .round{border-radius:var(--au-control-radius)}.group-panel .choice{margin:0 0 10px}.room-switch-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;flex-shrink:0;margin:0 0 12px}.room-switch-grid .room-action{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;min-height:84px;padding:12px 8px;border-radius:14px;background:var(--au-panel);font-weight:600;white-space:normal;text-align:center}.room-switch-grid .room-action.active{background:color-mix(in srgb,var(--au-timeline) 17%,var(--au-panel));color:var(--primary-text-color)}.room-switch-grid .room-action.active ha-icon{color:var(--au-accent)}.room-switch-grid .room-action ha-icon{width:26px;height:26px;--mdc-icon-size:26px}.queue-row{display:flex;align-items:center;gap:12px;padding:12px;min-height:60px;background:var(--au-panel);border-radius:12px;width:100%;margin-bottom:8px;text-align:left}.queue-row .text{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}.queue-row .text>*{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.queue-row .index{color:var(--au-muted);font-variant-numeric:tabular-nums;min-width:22px}.now-cover{width:min(100%,100cqh);max-width:100%;max-height:100%;margin:0 auto;border-radius:14px;aspect-ratio:1;align-self:center;justify-self:center}.track{min-width:0;text-align:left;display:flex;flex-direction:column;gap:4px}.track strong{font-size:21px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.track span{font-size:14px;color:var(--au-muted);white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.progress{display:flex;flex-direction:column;gap:7px;font-size:12px;color:var(--au-muted);min-width:0}.times{display:flex;justify-content:space-between;font-variant-numeric:tabular-nums;min-height:16px}.progress input{appearance:none;-webkit-appearance:none;accent-color:var(--au-timeline);width:100%;min-width:0;height:22px;cursor:pointer;margin:0;background:transparent;--au-progress:0%;touch-action:pan-y}.progress input:disabled{cursor:default;opacity:.8}.progress input::-webkit-slider-runnable-track{height:4px;border-radius:4px;background:linear-gradient(to right,var(--au-timeline) 0%,var(--au-timeline) var(--au-progress),var(--au-rail) var(--au-progress),var(--au-rail) 100%)}.progress input::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:15px;height:15px;margin-top:-5.5px;border:0;border-radius:50%;background:var(--primary-text-color);box-shadow:none}.progress input::-moz-range-track{height:4px;border-radius:4px;background:var(--au-rail)}.progress input::-moz-range-progress{height:4px;border-radius:4px;background:var(--au-timeline)}.progress input::-moz-range-thumb{width:15px;height:15px;border:0;border-radius:50%;background:var(--primary-text-color)}.stream-rail{height:22px;display:flex;align-items:center;width:100%;min-width:0}.stream-track{position:relative;width:100%;height:4px;border-radius:4px;overflow:hidden;background:var(--au-rail)}.stream-segment{display:block;width:35%;height:100%;border-radius:4px;background:var(--au-timeline);opacity:.5}.stream-segment.running{opacity:1;animation:myhs-player-live 3.2s ease-in-out infinite alternate}@keyframes myhs-player-live{from{transform:translateX(0)}to{transform:translateX(186%)}}.stream-track.idle .stream-segment{display:none}@media(prefers-reduced-motion:reduce){.stream-segment.running{animation:none;width:35%;transform:none}}
      .source-bar{min-width:0}.source-bar .source-text{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.source-bar .source-logo,.source-bar .source-mask{width:min(100%,104px);max-width:100%;height:22px;min-width:0;margin-inline:auto;flex:0 1 104px}.source-bar .source-logo{display:block;object-fit:contain;object-position:50% 50%}.source-bar .source-mask{display:grid;place-items:center;overflow:hidden;white-space:nowrap}.source-bar .source-text[hidden],.source-bar img[hidden]{display:none!important}.source-bar>ha-icon{--mdc-icon-size:20px;width:20px;height:20px}.source-bar:focus-visible{outline:2px solid var(--au-accent);outline-offset:2px}.source-bar[href]:active{opacity:.75}@supports ((mask-image:url("")) or (-webkit-mask-image:url(""))){.source-bar .source-mask{font-size:0;background:currentColor;mask:var(--source-logo) center/contain no-repeat;-webkit-mask:var(--source-logo) center/contain no-repeat}}
      .source-bar [hidden]{display:none!important}
      .queue-panel .audio-head .round{border-radius:var(--myhs-menu-bar-radius,12px);background:var(--au-toolbar-surface);height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);width:var(--myhs-popup-toolbar-height,54px)}.queue-panel .audio-head .round.active{color:var(--au-timeline)}.queue-panel .queue-row.editable{gap:7px}.queue-row .queue-tools{display:flex;align-items:center;gap:2px;flex:none}.queue-row .queue-tool{flex:none;padding:0;width:40px;height:40px;min-height:40px;border-radius:9px;background:var(--au-btn)}.queue-row .queue-tool ha-icon{--mdc-icon-size:20px;width:20px;height:20px}.queue-row .queue-drag{touch-action:none;cursor:grab}.queue-row .queue-drag:active{cursor:grabbing}.queue-row.dragging{opacity:.55}.queue-row.drop-target{outline:2px solid var(--au-timeline);outline-offset:-2px}.queue-row.current .index,.queue-row.current .text strong{color:var(--au-timeline)}.queue-row .queue-delete{color:var(--error-color,#e35e5e)}.queue-notice{margin:0 0 8px;padding:8px 10px;border-radius:10px;background:var(--au-panel);font-size:13px;color:var(--au-muted)}.queue-notice.error{color:var(--error-color,#e35e5e)}.queue-clear{width:100%;margin-bottom:8px;flex:none;background:var(--au-panel);font-weight:600}.queue-clear-confirm{display:grid;gap:8px;flex:none;padding:12px;margin-bottom:8px;border-radius:var(--au-control-radius);background:var(--au-panel);font-size:14px}.queue-clear-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}.queue-clear-actions button{width:100%;min-width:0}.queue-clear-danger{color:var(--error-color,#e35e5e);font-weight:600}.queue-notice button{min-height:36px;margin-top:6px;display:flex;width:100%}.queue-row.editable .text{min-width:0}.queue-row.editable .queue-tool:disabled{opacity:.25}@media(max-width:350px){.queue-row.editable{padding:9px 7px;gap:4px}.queue-row .queue-tool{width:32px;height:32px;min-height:32px}.queue-row .queue-tools{gap:1px}}
      .transport{display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) minmax(0,68px) repeat(2,minmax(0,1fr));justify-items:center;align-items:center;gap:clamp(0px,1vw,10px);min-width:0;flex-wrap:nowrap}.transport .round{background:transparent!important;border:0;box-shadow:none;border-radius:0;width:min(44px,100%)}
      .transport [data-slot="shuffle"]{grid-column:1;grid-row:1}.transport [data-slot="previous"]{grid-column:2;grid-row:1}.transport .big{grid-column:3;grid-row:1}.transport [data-slot="next"]{grid-column:4;grid-row:1}.transport [data-slot="repeat"]{grid-column:5;grid-row:1}.transport .round:active:not(:disabled){opacity:.7}.transport .big{height:66px;width:min(66px,100%);border-radius:50%;padding:0;background:var(--au-panel);color:var(--primary-text-color);border:0;box-shadow:none}.transport .big ha-icon{--mdc-icon-size:30px;width:30px;height:30px}.transport .active{color:var(--au-timeline)}
      .inline-panel{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;background:var(--au-bg);border-radius:16px;padding:12px;box-shadow:0 4px 24px #0003}.group-list{flex:1 1 0;overflow:auto;min-height:0}.group-row{display:flex;align-items:center;gap:8px;min-height:58px}.group-row .name{font-size:15px;font-weight:600;min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis}.actionbar{display:flex;gap:8px;justify-content:space-between;padding-top:8px}.actionbar button{flex:1}.row{display:flex;align-items:center;width:100%;min-height:48px;background:var(--au-panel);padding:8px 12px;border-radius:12px;gap:10px;text-align:left;justify-content:flex-start}.row>span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.folder-line{display:flex;align-items:center;gap:8px;margin-bottom:8px}.folder-line span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .group-panel .audio-head .round,.group-panel .group-card .round,.group-panel .group-actions .round{box-sizing:border-box;display:grid;place-items:center;flex:0 0 auto;width:var(--myhs-popup-toolbar-height,54px);min-width:var(--myhs-popup-toolbar-height,54px);height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);max-height:var(--myhs-popup-toolbar-height,54px);padding:0;border-radius:var(--myhs-menu-bar-radius,12px);background:var(--au-toolbar-surface)}
      .group-panel .audio-head .round>ha-icon,.group-panel .group-card .round>ha-icon,.group-panel .group-actions .round>ha-icon{--mdc-icon-size:var(--myhs-popup-toolbar-icon-size,22px);width:var(--mdc-icon-size);height:var(--mdc-icon-size);margin:0;padding:0;display:grid;place-items:center}
      .group-panel .group-card.selected .round,.group-panel .group-card.selected .pill{background:color-mix(in srgb,var(--au-accent) 18%,var(--au-toolbar-surface))}
      /* Group volume reuses the same single surface with minus, value and plus as Now/Home. */
      .group-panel .room-action{border-radius:var(--myhs-menu-bar-radius,12px)}
      .now-cover.cover-rotatable{touch-action:pan-y;user-select:none;-webkit-user-select:none}.cover-rotatable img{-webkit-user-drag:none;pointer-events:none}
      .cover-volume-feedback{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(0,0,0,.68);color:white;pointer-events:none}
      .cover-volume-feedback[hidden]{display:none}.cover-volume-name{font-size:clamp(14px,4vw,20px);font-weight:600;max-width:85%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .cover-volume-ring{width:min(60%,100cqh);max-width:250px;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;position:relative;background:conic-gradient(var(--au-timeline) var(--volume-angle,0deg),rgba(255,255,255,.25) 0)}
      .cover-volume-ring:before{content:"";position:absolute;inset:7px;border-radius:50%;background:#151719}.cover-volume-value{position:relative;display:flex;align-items:baseline;gap:3px;color:#fff;font-variant-numeric:tabular-nums}.cover-volume-value strong{font-size:clamp(34px,10vw,62px);font-weight:650;line-height:1}.cover-volume-value small{font-size:18px;font-weight:500;opacity:.8}
      .transition-cover{position:absolute!important;z-index:9;transform-origin:top left;pointer-events:none;aspect-ratio:auto!important;margin:0!important}
      /* Fit the measured card area, not the physical screen width. Only Home/queue/group scroll. */
      @container myhs-audio-shell (max-height:580px){
        .now-body{gap:8px;padding:4px 0 0}
        .now-tail{padding-top:8px}.now-footer{gap:8px}
        .now-body .track strong{font-size:19px;line-height:1.2}
        .now-tail .transport .big{height:60px;width:min(60px,100%)}
        .now-tail .progress{gap:3px}
      }
      @container myhs-audio-shell (max-height:410px){
        .now-body{gap:5px;padding:2px 0 0}
        .now-body .track strong{font-size:17px;-webkit-line-clamp:1}
        .now-body .track span,.now-source{font-size:12px}
        .now-tail{padding-top:4px}.now-footer{gap:5px}
        .now-tail .transport .big{height:48px;width:min(48px,100%)}
        .now-tail .transport .big ha-icon{--mdc-icon-size:26px;width:26px;height:26px}
      }
      @container myhs-audio-shell (max-height:240px){
        .now-body .now-art-slot,.now-body .now-source{display:none}
        .now-body .track span{display:none}
      }
      @container myhs-audio-shell (max-width:300px){
        .now-tail .transport{gap:2px;grid-template-columns:repeat(2,minmax(0,1fr)) minmax(0,54px) repeat(2,minmax(0,1fr))}
        .now-tail .transport .big{width:min(54px,100%);height:54px}
        .now-tail .pill button{min-width:34px}.now-tail .pill output{min-width:27px}
      }
      @media(min-width:650px){.carousel{grid-auto-columns:170px}} @media(max-width:350px){.transport{gap:6px}.pill button{min-width:34px}.pill output{min-width:27px}.group-row{gap:5px}.group-row .round{width:40px;height:40px;min-height:40px}}
      @media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
.search-panel{gap:12px}.search-head{gap:10px}.search-field{min-height:var(--myhs-popup-toolbar-height,54px);border-radius:var(--myhs-menu-bar-radius,12px);padding:0 12px}.search-head .search-cancel{min-height:var(--myhs-popup-toolbar-height,54px);padding-inline:6px}.search-tabs{gap:6px}.search-tabs button{min-height:44px;border-radius:var(--myhs-menu-bar-radius,12px);font-size:clamp(11px,3.3vw,14px)}.search-kinds{padding:4px;gap:4px;background:var(--au-panel);border-radius:var(--au-control-radius)}.search-kinds button{flex:1 1 0;min-width:0;white-space:normal;padding:0 5px;background:transparent;font-size:clamp(11px,3.2vw,13px);line-height:1.15}.search-kinds button[aria-pressed=true]{background:var(--au-btn)}.search-tabs button[aria-pressed=true]{background:color-mix(in srgb,var(--au-timeline) 17%,var(--au-panel));color:var(--primary-text-color)}.search-results{gap:9px;padding:0 0 8px}.search-result{min-height:64px;border-radius:var(--au-control-radius);padding:8px 10px}.search-entry{align-items:center;padding:0 7px 0 0;background:var(--au-panel);border-radius:var(--au-control-radius);gap:5px}.search-entry .search-result{background:transparent;padding-right:2px}.search-entry .search-add{border-radius:var(--au-control-radius);background:var(--au-btn);min-height:40px;height:40px;width:40px;min-width:40px}.search-entry .search-result>ha-icon{color:var(--au-muted);--mdc-icon-size:20px;width:20px;height:20px;margin:0}.search-result .cover{width:48px}.search-text strong{font-size:16px;font-weight:var(--myhs-font-weight-strong,600)}.playlist-header{display:flex;align-items:center;gap:8px;flex:none;min-width:0;padding:0 0 3px}.playlist-header .search-add{height:var(--myhs-popup-toolbar-height,54px);width:var(--myhs-native-toolbar-edge);min-width:var(--myhs-native-toolbar-edge);border-radius:var(--myhs-menu-bar-radius,12px)}.playlist-header .heading-text{font-size:18px}.playlist-header[hidden],.search-head[hidden],.search-tabs[hidden]{display:none!important}.search-entry .search-add:focus-visible{outline:none;background:color-mix(in srgb,var(--au-timeline) 20%,var(--au-panel))}
.search-tabs button{flex:1 1 auto;padding:0 5px;font-size:clamp(11px,3.2vw,14px)}
.home-head{flex-wrap:wrap}.audio-head.home-head .choice{flex:1 1 100%}.audio-head.home-head .home-search:not(.icon-only){flex:1 1 0}
.home-head .home-airplay{flex:1 1 0;min-width:54px;padding:0 7px;gap:3px;font-size:13px;font-weight:600;line-height:1;white-space:nowrap}
.audio-head .home-search.icon-only,.home-head .home-player{flex:0 0 var(--myhs-popup-toolbar-height,54px);padding:0}
.home-head :is(.home-player,.home-airplay){height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);border-radius:var(--myhs-menu-bar-radius,12px);background:var(--au-toolbar-surface)}
.home-airplay>.airplay-logo{display:block;flex:none;width:64px;height:20px;background:currentColor;-webkit-mask:var(--airplay-logo) center/contain no-repeat;mask:var(--airplay-logo) center/contain no-repeat;pointer-events:none}
.home-head .home-airplay>ha-icon{--mdc-icon-size:16px;width:16px;height:16px;display:grid;place-items:center}
.waves{display:flex;align-items:center;justify-content:center;gap:3px;height:24px;pointer-events:none}
.waves>i{display:block;width:2.5px;border-radius:2px;background:currentColor;transform:scaleY(.45)}
.waves.playing>i{animation:myhs-waves 1s ease-in-out infinite alternate}
.waves.playing{color:var(--au-timeline)}
@keyframes myhs-waves{from{transform:scaleY(.3)}to{transform:scaleY(1)}}
@media(prefers-reduced-motion:reduce){.waves.playing>i{animation:none;transform:none}}
.home-service{display:flex;align-items:center;justify-content:center;flex:1 1 0;min-width:54px;box-sizing:border-box;height:var(--myhs-popup-toolbar-height,54px);padding:0 7px;border-radius:var(--myhs-menu-bar-radius,12px);background:var(--au-toolbar-surface);color:var(--primary-text-color);text-decoration:none!important;-webkit-tap-highlight-color:transparent}
.home-service:is(.source-bar) :is(.source-logo,.source-mask){width:min(100%,84px);height:22px;flex:0 1 84px}
.search-group{display:flex;align-items:center;justify-content:space-between;gap:8px;flex:none;min-height:28px;padding:0 2px;font-size:14px;color:var(--au-muted)}.search-group strong{font-weight:600}
.search-group-more{background:transparent;min-height:28px;padding:0 4px;color:var(--au-timeline);font-size:13px;font-weight:600}
/* Search: low field, sources and type switch; the results keep their full size. */
.search-panel{gap:8px}
.search-panel :is(.search-field,.search-head .search-cancel){height:50px;min-height:50px;max-height:50px}
.search-panel .search-tabs button{height:44px;min-height:44px;max-height:44px}
.search-panel .search-kinds{box-sizing:border-box;height:44px;min-height:44px;max-height:44px;padding:3px}.search-panel .search-kinds button{height:38px;min-height:38px}
/* Keep iPad geometry stable while title length, format flags and playback state change. */
:host{-webkit-text-size-adjust:100%;text-size-adjust:100%}
.now-body .track{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:27px 20px 20px;align-items:center;gap:1px 8px;padding-bottom:3px}
.now-body .track>strong{grid-column:1/-1;grid-row:1;display:block;overflow:hidden;white-space:nowrap}
.now-body .track>strong>b{display:inline-block;font-weight:inherit;max-width:none}
.now-body .track>strong.scrolls>b{animation:myhs-title 8s ease-in-out infinite alternate}
@keyframes myhs-title{0%,15%{transform:none}85%,100%{transform:translateX(var(--title-shift,0))}}
@media(prefers-reduced-motion:reduce){.now-body .track>strong.scrolls>b{animation:none}.now-body .track>strong{text-overflow:ellipsis}.now-body .track>strong>b{display:inline}}
.now-body .track>span{min-width:0;line-height:20px;grid-column:1}
.now-body .track>:is(.track-artist,.track-more){font-size:15px;color:color-mix(in srgb,var(--primary-text-color) 80%,transparent)}.now-body .track>.track-artist~.track-more{color:color-mix(in srgb,var(--primary-text-color) 62%,transparent)}
.now-body .track .audio-quality{grid-column:2;grid-row:2/4;margin-top:0;flex-wrap:nowrap}
/* Small service logo in the artist row; the tap area is larger than the mark. */
.audio-head.now-head .home-search,.now-head .head-space{flex:1 1 0;min-width:0}
.track .source-mini{display:flex;align-items:center;justify-content:flex-end;gap:4px;flex:none;max-width:84px;padding:9px 0 9px 6px;margin:-9px 0;color:var(--au-muted);font-size:12px;font-weight:600;line-height:1;text-decoration:none!important;-webkit-tap-highlight-color:transparent}
.track .source-mini .source-logo{width:auto;max-width:64px;height:14px;flex:none;margin:0;object-position:100% 50%}
.track .source-mini .source-mask{width:58px;height:14px;flex:none;margin:0;color:var(--au-muted);-webkit-mask-position:100% 50%;mask-position:100% 50%}
.track .source-mini .source-text{font-size:12px}
.track .source-mini>ha-icon{--mdc-icon-size:15px;width:15px;height:15px}
.track .source-mini[data-source=tv]{max-width:none;font-size:13px;line-height:1.35;gap:5px;white-space:nowrap}.track .source-mini[data-source=tv]>ha-icon{--mdc-icon-size:20px;width:20px;height:20px}
.now-body .track .audio-quality-label{white-space:nowrap;max-width:100%}
@container myhs-audio-shell (max-height:410px){.now-body .track{grid-template-rows:24px 18px 18px;gap:1px 8px}.now-body .track>span{line-height:18px}}
@container myhs-audio-shell (max-height:240px){.now-body .track{grid-template-rows:24px}.now-body .track .audio-quality{display:none}}
    /* All top-level audio controls follow the native MYHS toolbar. The central play button
   and small actions nested inside a media row are intentionally separate controls. */
.audio-head,.search-head,.group-actions,.group-actions>div,.search-tabs{gap:var(--myhs-popup-toolbar-gap,8px)}
.audio-head .home-search,.choice,.search-field,.search-tabs button,.search-head .search-cancel{
  height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);max-height:var(--myhs-popup-toolbar-height,54px);box-sizing:border-box;
  border-radius:var(--myhs-menu-bar-radius,12px);
}
.audio-head .home-search,.choice,.search-field,.search-tabs button{background:var(--au-toolbar-surface)}
.audio-head .home-search{padding:0 12px;justify-content:center;flex:0 0 auto}
.audio-head .home-search>ha-icon,.search-field>ha-icon,.queue-panel .audio-head .round>ha-icon,.playlist-header .search-add>ha-icon{
  --mdc-icon-size:var(--myhs-popup-toolbar-icon-size,22px);width:var(--mdc-icon-size);height:var(--mdc-icon-size);margin:0;padding:0;display:grid;place-items:center;
}
.choice{padding:0 12px;line-height:normal;font-size:15px;min-width:0;border:0}
.home-head .choice{flex:1 1 0}
/* Queue and group icon-only buttons are square. Room switches and the
   combined volume control keep their label-friendly wide shape. */
.queue-panel .audio-head .round,.group-panel .audio-head .round,.group-panel .group-card .round,.group-panel .group-actions .round{
  width:var(--myhs-popup-toolbar-height,54px);min-width:var(--myhs-popup-toolbar-height,54px);max-width:var(--myhs-popup-toolbar-height,54px);flex:0 0 var(--myhs-popup-toolbar-height,54px);height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);max-height:var(--myhs-popup-toolbar-height,54px);border-radius:var(--myhs-menu-bar-radius,12px);background:var(--au-toolbar-surface);padding:0
}
.queue-panel + .audio-tail .group-pill{min-width:var(--myhs-popup-toolbar-height,54px);padding:0 9px}
.queue-panel + .audio-tail .group-pill:not(:has(span)){width:var(--myhs-popup-toolbar-height,54px)}
/* One symbol style per result row: same size, same colour, no tile behind a single symbol. */
.search-entry{gap:0;padding-right:5px}.search-entry .search-result{padding-right:0}
.search-entry .search-add{width:38px;min-width:38px;height:48px;min-height:48px;padding:0;background:transparent;color:var(--au-muted)}
.search-entry .search-add>ha-icon{--mdc-icon-size:20px;width:20px;height:20px;margin:0;display:grid;place-items:center}
.search-entry .search-result>ha-icon{margin:0 9px}
.search-results>.search-result>ha-icon{--mdc-icon-size:20px;width:20px;height:20px;margin:0 4px 0 0;color:var(--au-muted)}
.queue-panel .queue-row>ha-icon{--mdc-icon-size:20px;width:20px;height:20px;margin-right:2px;color:var(--au-muted)}
.queue-panel .queue-row.current>ha-icon{color:var(--au-timeline)}
/* Icon-only toolbar buttons are square in every view of this card. */
.audio-head.now-head .round{width:var(--myhs-popup-toolbar-height,54px);min-width:var(--myhs-popup-toolbar-height,54px);flex:0 0 var(--myhs-popup-toolbar-height,54px)}
.section-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px}.section-more{min-height:28px;margin:0 0 10px;padding:0 2px;background:transparent;color:var(--au-timeline);font-size:14px;font-weight:600}
.audio-head.home-head{padding-bottom:16px}.audio-head.now-head{padding-bottom:6px}
/* One control size for every view of this card. */
.shell>*{--myhs-popup-toolbar-height:51px;--myhs-popup-toolbar-icon-size:22px;${MYHS_POPUP_TOOLBAR_GEOMETRY}}
.shell .pill>button,.group-panel .group-actions .pill>button{min-width:45px;width:45px}
.mini>.round,.cover>.play-cover{width:43px;height:43px;min-width:43px;min-height:43px;padding:0}
.mini>.round>ha-icon,.cover>.play-cover>ha-icon{--mdc-icon-size:22px;width:22px;height:22px}
.shell .mini{min-height:68px;padding:9px 11px}.shell .mini .cover{width:49px}
/* Some air between the search bar and the filters that belong to the list below it. */
/* Spotify and Apple Music carry the same logos as in the favorites. */
.search-panel .search-tabs button{flex:1 1 0}
.search-tabs .logo-tab{display:flex;align-items:center;justify-content:center;padding:0 5px}
.search-tabs .logo-tab>:is(.source-logo,.source-mask){width:min(100%,60px);height:16px;flex:0 1 60px;pointer-events:none}
.logo-tab>.source-logo{display:block;object-fit:contain}
@supports ((mask-image:url("")) or (-webkit-mask-image:url(""))){.logo-tab>.source-mask{display:block;font-size:0;background:currentColor;mask:var(--source-logo) center/contain no-repeat;-webkit-mask:var(--source-logo) center/contain no-repeat}}
.search-panel>.search-tabs{margin-top:8px}.search-panel>.search-kinds{margin-top:6px}.search-panel>.search-results{margin-top:8px}
.search-panel .search-result{min-height:70px}.search-panel .search-result .cover{width:52px}
.playlist-header .search-add{color:var(--primary-text-color)}
/* The field never changes its layout while typing; progress shows only in the search icon. */
.search-field.busy>ha-icon{animation:myhs-search-busy .7s ease-in-out infinite alternate}
@keyframes myhs-search-busy{from{opacity:1}to{opacity:.3}}
@media(prefers-reduced-motion:reduce){.search-field.busy>ha-icon{animation:none;opacity:.5}}
.search-results,.group-list{touch-action:pan-y;-webkit-overflow-scrolling:touch}
.search-tabs button,.search-kinds button{transition:background-color .22s ease-out,color .22s ease-out}
@media(prefers-reduced-motion:reduce){.search-tabs button,.search-kinds button{transition:none}}
.group-panel .group-actions .pill>button{width:45px;background:transparent}
.queue-add{display:block;width:20px;height:20px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 6h14M3 11.5h14M3 17h7M17 14v7M13.5 17.5h7'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3 6h14M3 11.5h14M3 17h7M17 14v7M13.5 17.5h7'/%3E%3C/svg%3E") center/contain no-repeat;pointer-events:none}
.playlist-header .search-add{
  width:var(--myhs-popup-toolbar-height,54px);min-width:var(--myhs-popup-toolbar-height,54px);flex:0 0 var(--myhs-popup-toolbar-height,54px);height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);max-height:var(--myhs-popup-toolbar-height,54px);border-radius:var(--myhs-menu-bar-radius,12px);background:var(--au-toolbar-surface);padding:0
}
.group-actions>div{min-width:0;flex:0 1 auto}
.group-card-controls .pill{min-width:0}
.search-kinds{height:var(--myhs-popup-toolbar-height,54px);min-height:var(--myhs-popup-toolbar-height,54px);background:var(--au-toolbar-surface);border-radius:var(--myhs-menu-bar-radius,12px)}
.search-kinds button{height:100%;min-height:0;border-radius:calc(var(--myhs-menu-bar-radius,12px) - 4px)}
.search-tabs button[aria-pressed=true]{background:color-mix(in srgb,var(--au-timeline) 17%,var(--au-toolbar-surface))}
.search-field:focus-within{background:color-mix(in srgb,var(--primary-text-color) 4%,var(--au-toolbar-surface))}
@container myhs-audio-shell (max-height:240px){
  /* For extremely short panels, compact the whole audio toolbar together. */
  :is(.audio-head,.audio-tail,.group-panel,.queue-panel,.search-panel){--myhs-popup-toolbar-height:44px;${MYHS_POPUP_TOOLBAR_GEOMETRY}}
  :host([popup-screen]) :is(.audio-head,.search-head,.playlist-header){padding-top:0}
}
    </style><div id="audio" class="shell"></div>`;this._el=this.shadowRoot.getElementById("audio");this._guardScroll();
  }
  static getStubConfig(hass){const entity=Object.entries(hass?.entities||{}).find(([id,e])=>id.startsWith("media_player.")&&e.platform==="sonos")?.[0];return entity?{entity,discover_sonos:true}:{discover_sonos:true};}
  static getConfigElement(){return adaptiveEditor(this);}
  static getConfigForm(c={}){const sources=()=>({select:{multiple:true,custom_value:true,options:[]}});return {schema:[
    {name:"entity",selector:{entity:{domain:"media_player"}}},{name:"entities",selector:{entity:{domain:"media_player",multiple:true}}},{name:"discover_sonos",selector:{boolean:{}}},{name:"group_entities",selector:{entity:{domain:"media_player",multiple:true}}},{name:"group_switch",selector:{entity:{domain:["switch","input_boolean"]}}},...(c.group_switch?[{name:"group_switch_invert",selector:{boolean:{}}}]:[]),
    {name:"favorites_sensor",selector:{entity:{domain:"sensor"}}},{name:"radio_sources",selector:sources()},{name:"playlist_sources",selector:sources()},{name:"include_sonos_playlists",selector:{boolean:{}}},{name:"favorites",selector:sources()},
    {name:"source_order",selector:{select:{multiple:true,reorder:true,mode:"dropdown",options:MYHS_AUDIO_SECTIONS}}},{name:"show_search",selector:{boolean:{}}},{name:"show_service_tiles",selector:{boolean:{}}},...(c.show_search!==false?[{name:"spotifyplus_entity",selector:{entity:{domain:"media_player",integration:"spotifyplus"}}},{name:"show_apple_music",selector:{boolean:{}}},...(c.show_apple_music!==false?[{name:"apple_music_country",selector:{text:{}}}]:[])]:[]),
    {name:"bottom_space",selector:{number:{min:0,max:160,step:1,mode:"box",unit_of_measurement:"px"}}},{name:"volume_step",selector:{number:{min:1,max:10,step:1,mode:"box",unit_of_measurement:"%"}}},{name:"recent_limit",selector:{number:{min:3,max:24,step:1,mode:"box"}}},{name:"haptic",selector:{boolean:{}}},{name:"animate_player",selector:{boolean:{}}},{name:"show_source_bar",selector:{boolean:{}}},{name:"show_audio_quality",selector:{boolean:{}}},...(c.show_audio_quality!==false?[{name:"audio_quality_sensor",selector:{entity:{domain:"sensor"}}}]:[]),{name:"cover_volume_gesture",selector:{boolean:{}}},{name:"radio_cover_lookup",selector:{boolean:{}}},{name:"station_logo_lookup",selector:{boolean:{}}},{name:"favorites_icon",selector:{icon:{}}},{name:"airplay_icon",selector:{icon:{}}},{name:"queue_icon",selector:{icon:{}}},{name:"previous_icon",selector:{icon:{}}},{name:"next_icon",selector:{icon:{}}},{name:"shuffle_icon",selector:{icon:{}}},{name:"repeat_icon",selector:{icon:{}}}
  ],computeLabel:f=>({entity:"Hauptlautsprecher",entities:"Weitere Lautsprecher",discover_sonos:"Sonos automatisch erkennen",group_entities:"Lautsprecher in Gruppierung (optional)",group_switch:"Schalter für Raumlautsprecher verbinden / trennen",group_switch_invert:"Schalterlogik umkehren (Aus = verbunden)",favorites_sensor:"Sonos-Favoritensensor (optional)",radio_sources:"Sonos-Radiofavoriten (exakte Namen, optional)",playlist_sources:"Sonos-Playlistfavoriten (exakte Namen, optional)",include_sonos_playlists:"Sonos-eigene Playlists zusätzlich anzeigen (Standard: an)",favorites:"Priorität der Sonos-Favoriten",source_order:"Reihenfolge der Quellenbereiche",show_search:"Suchbutton in der Quellenansicht",show_service_tiles:"Kacheln für Spotify, Apple Music und AirPlay in den Favoriten",spotifyplus_entity:"SpotifyPlus-Konto für Katalogsuche (optional)",show_apple_music:"Apple-Music-Suche (Standard: an)",apple_music_country:"Apple-Music-Land (z. B. DE, AT, US)",show_audio_quality:"Lossless / Dolby Atmos anzeigen (wenn gemeldet)",audio_quality_sensor:"Musikformat-Sensor des Hauptlautsprechers (optional)",bottom_space:"Platz für die Navigation unten",volume_step:"Lautstärkeschritte",recent_limit:"Anzahl zuletzt gespielt",haptic:"Haptisches Feedback (Standard: an)",animate_player:"Player animiert minimieren",show_source_bar:"Kleines Dienstlogo neben dem Künstler (Standard: an)",cover_volume_gesture:"Lautstärke per Zwei-Finger-Drehgeste über dem Cover, in Gruppen für alle (Standard: an)",radio_cover_lookup:"Albumcover online suchen (Radio / fehlende Musikcover; via HA wenn eingerichtet, sonst Browser; Standard: aus)",station_logo_lookup:"Senderlogo online suchen, wenn keines vorhanden ist (Radio Browser; Standard: aus)",favorites_icon:"Icon Favoriten",airplay_icon:"Icon AirPlay",queue_icon:"Icon Wiedergabeliste",previous_icon:"Icon vorheriger Titel",next_icon:"Icon nächster Titel",shuffle_icon:"Icon Zufallswiedergabe",repeat_icon:"Icon Wiederholung"})[f.name]||f.name};}
  getGridOptions(){return {columns:12,rows:"auto",min_columns:6};}getCardSize(){return 9;}
  setConfig(c){if(!c.entity&&!c.entities?.length&&!c.discover_sonos)throw Error("MYHS Audio: Lautsprecher auswählen oder Sonos-Erkennung aktivieren");this._cancelCoverVolume();this._resetSearch();this._c={...c};this._selected=c.entity||null;this._view="now";this._groupOpen=false;this._queueOpen=false;this._queueEdit=false;this._queueBusy=false;this._queueDrag=null;this._queueToken=(this._queueToken||0)+1;this._rootKey=null;this._favs=[];this._recent=[];this._sections={radio:[],playlist:[],inputs:[]};this._token++;this._signature=null;this._render();}
  set hass(h){this._h=h;if(!this._c)return;myhsPreloadCovers(h);const ids=this._ids();if(!this._selected||!ids.includes(this._selected)){const next=ids.find(i=>h.states[i]?.state==="playing")||ids[0];if(next!==this._selected&&this._searchOpen)this._resetSearch();this._selected=next;}const watch=[...new Set([...ids,...this._groupDisplayIds(),...this._group(),this._coordinator(),this._c.group_switch,this._c.audio_quality_sensor,this._tvFormatId()].filter(Boolean))];const sig=JSON.stringify([this._selected,this._spotifyAccount(),this._sensorItems(),...watch.map(i=>[i,h.states[i]?.state,h.states[i]?.attributes])]);if(sig!==this._signature){this._signature=sig;this._noteAudioSource();if(this._rootKey===this._selected)this._sections=this._buildSections();const a=this.shadowRoot.activeElement;if(a?.tagName==="INPUT"&&!this._searchOpen)this._updateOutputs();else this._render();}if(this._selected&&this._rootKey!==this._selected)this._loadRoot();}
  connectedCallback(){
    this._view="now";this._groupOpen=false;this._queueOpen=false;this._render();this._clock=setInterval(()=>this._updateTime(),1000);
    this._lastObservedWidth=null;this._resize=()=>this._queueScreenMeasure();this._resizeObserver=typeof ResizeObserver==="function"?new ResizeObserver(entries=>{
      const width=entries[0]?.contentRect?.width;
      // Changing our own height must never trigger another measurement.
      if(Number.isFinite(width)&&(this._lastObservedWidth===null||Math.abs(width-this._lastObservedWidth)>2)){this._lastObservedWidth=width;this._queueScreenMeasure();}
    }):null;
    this._resizeObserver?.observe(this);window.addEventListener?.("resize",this._resize);window.visualViewport?.addEventListener("resize",this._resize);
    requestAnimationFrame(()=>this._measureScreen());this._settleResize=setTimeout(()=>this._measureScreen(),400);
  }
  _queueScreenMeasure(){clearTimeout(this._screenMeasureTimer);this._screenMeasureTimer=setTimeout(()=>{if(this.isConnected)this._measureScreen();},120);}
  _measureScreen(){
    if(!this.isConnected||!this.getClientRects().length)return;
    const popup=inPopup(this);this.toggleAttribute("popup-screen",popup);
    const viewport=window.visualViewport;if(viewport?.scale&&Math.abs(viewport.scale-1)>.02)return;const viewTop=Number(viewport?.offsetTop)||0,viewBottom=viewTop+(viewport?.height||window.innerHeight||0);
    const top=Math.max(viewTop,this.getBoundingClientRect().top);
    let bottom=viewBottom-(popup?0:Math.max(0,Number(this._c?.bottom_space??parseFloat(getComputedStyle(this).getPropertyValue("--myhs-audio-bottom")))||0));
    if(popup)for(let n=this;n;n=n.parentNode||n.host)if(n.classList?.contains("bubble-pop-up-container")||n.localName==="myhs-popup-flaeche"){
      const padding=parseFloat(getComputedStyle(n).paddingBottom)||0;
      const paneBottom=n.getBoundingClientRect().bottom-padding;
      if(Number.isFinite(paneBottom))bottom=Math.min(bottom,paneBottom);
      break;
    }
    const size=Math.max(0,Math.floor(bottom-top));
    const previous=parseFloat(this.style.getPropertyValue("--myhs-audio-available-height"));if(size>0&&(!Number.isFinite(previous)||Math.abs(previous-size)>2))this.style.setProperty("--myhs-audio-available-height",size+"px");
  }
  disconnectedCallback(){this._cancelCoverVolume();this._resetSearch();this._queueToken=(this._queueToken||0)+1;this._queueDrag=null;this._queueBusy=false;clearInterval(this._clock);this._clock=null;this._finishTransition();this._resizeObserver?.disconnect();clearTimeout(this._settleResize);clearTimeout(this._screenMeasureTimer);window.removeEventListener?.("resize",this._resize);window.visualViewport?.removeEventListener("resize",this._resize);}
  _ids(){const h=this._h;if(!h)return [this._c?.entity,...(this._c?.entities||[])].filter(Boolean);let ids=[this._c.entity,...(this._c.entities||[])];if(this._c.discover_sonos)ids.push(...Object.entries(h.entities||{}).filter(([id,e])=>id.startsWith("media_player.")&&e.platform==="sonos").map(([id])=>id));return [...new Set(ids.filter(i=>typeof i==="string"&&h.states[i]&&this._isSonos(i)))];}
  _state(i=this._selected){return this._h?.states?.[i];}
  _attrs(i=this._selected){return this._state(i)?.attributes||{};}
  _name(i){return this._attrs(i).friendly_name||i||"Audio";}
  _ready(i=this._selected){return !!this._state(i)&&!["unavailable","unknown"].includes(this._state(i).state);}
  _supports(n,i=this._selected){return !!((this._attrs(i).supported_features||0)&n);}
  _playing(i=this._selected){return this._state(i)?.state==="playing";}
  _group(){return [...new Set([this._selected,...(this._attrs().group_members||[])])].filter(i=>this._h?.states?.[i]);}
  _coordinator(){const group=this._attrs().group_members;return group?.[0]&&this._h?.states?.[group[0]]?group[0]:this._selected;}
  // "@group": Mittelwert aller erreichbaren Lautsprecher der aktuellen Gruppe.
  _groupReady(){return this._group().filter(i=>this._ready(i)&&(this._supports(4,i)||this._supports(512,i)||this._supports(1024,i)));}
  _volume(i=this._selected){if(i==="@group"){const all=this._groupReady().map(x=>this._volume(x)).filter(x=>x!==null);return all.length?Math.round(all.reduce((a,b)=>a+b,0)/all.length):null;}const v=this._attrs(i).volume_level;return typeof v==="number"?Math.round(v*100):null;}
  async _service(domain,service,data={},id=this._selected){if(!this._ready(id))return false;try{await this._h.callService(domain,service,data,{entity_id:id});this._error="";return true;}catch(e){this._haptic("failure");this._error=e.message||String(e);this._render();return false;}}
  _toggle(i=this._selected){return this._service("media_player",this._playing(i)?"media_pause":"media_play",{},i);}
  _step(i,delta){if(this._coverVolumeJob?.id===i)this._cancelCoverVolume();if(delta>0&&myhsCanMute(this._state(i))&&this._attrs(i).is_volume_muted===true)return this._service("media_player","volume_mute",{is_volume_muted:false},i);const v=this._volume(i);return v!==null&&this._supports(4,i)?this._service("media_player","volume_set",{volume_level:Math.max(0,Math.min(100,v+delta))/100},i):this._service("media_player",delta>0?"volume_up":"volume_down",{},i);}
  _wireCoverVolume(art){
    if(this._c?.cover_volume_gesture===false||!this._ready()||!this._supports(4)||this._volume()===null)return;
    art.classList.add("cover-rotatable");
    art.title="Lautstärke mit zwei Fingern drehen";
    const overlay=this._make("div","cover-volume-feedback");
    overlay.hidden=true;overlay.setAttribute("aria-hidden","true");
    const ring=this._make("div","cover-volume-ring"),inner=this._make("div","cover-volume-value"),value=this._make("strong","","0"),unit=this._make("small","","%");
    inner.append(value,unit);ring.append(inner);const more=this._coverVolumeMembers().length-1;overlay.append(this._make("span","cover-volume-name",this._name(this._selected)+(more>0?" +"+more:"")),ring);art.append(overlay);
    art.addEventListener("touchstart",e=>this._coverTouchStart(e,overlay,ring,value),{passive:false});
    art.addEventListener("touchmove",e=>this._coverTouchMove(e),{passive:false});
    art.addEventListener("touchend",e=>this._coverTouchEnd(e),{passive:false});
    art.addEventListener("touchcancel",()=>{if(this._coverGesture){this._cancelCoverVolume();this._render();}},{passive:true});
  }
  // In a group the gesture turns every speaker that accepts a volume; the number is their average.
  _coverVolumeMembers(){const ids=this._groupReady().filter(i=>this._supports(4,i)&&this._volume(i)!==null);return (ids.includes(this._selected)?ids:[this._selected]).map(id=>({id,base:this._volume(id)??0,sent:null}));}
  // Louder and quieter keep the balance between the rooms: all of them meet only at 0 and at 100.
  // Always calculated from the start of the gesture, so turning back restores the former levels.
  _coverMemberVolume(g,m,target){const from=g.average;return Math.round(Math.max(0,Math.min(100,target<=from?from>0?m.base*target/from:target:m.base+(100-m.base)*(target-from)/(100-from))));}
  _coverTouchStart(e,overlay,ring,value){
    const ts=Array.from(e.targetTouches||e.touches||[]);
    if(ts.length!==2||Array.from(e.touches||ts).length!==2){if(this._coverGesture){this._cancelCoverVolume();this._render();}return;}
    if(this._coverGesture)return;
    if(this._c?.cover_volume_gesture===false||!this._ready()||!this._supports(4)||this._volume()===null)return;
    const [a,b]=ts,dx=b.clientX-a.clientX,dy=b.clientY-a.clientY;if(Math.hypot(dx,dy)<20)return;
    const id=this._selected,previous=this._coverVolumeJob,resume=previous?.id===id&&!previous.failed&&!previous.cancelled&&(previous.inFlight||previous.timer);
    const members=resume?previous.members:this._coverVolumeMembers(),average=resume?previous.average:members.reduce((sum,m)=>sum+m.base,0)/members.length,base=resume?previous.target:Math.round(average);
    this._cancelCoverVolume();
    const g={id,members,average,ids:[a.identifier,b.identifier],angle:Math.atan2(dy,dx),volume:base,target:base,sent:base,lastSentAt:0,overlay,ring,value};
    this._coverGesture=this._coverVolumeJob=g;this._showCoverVolume(g);this._haptic("medium");if(e.cancelable)e.preventDefault();
  }
  _showCoverVolume(g){g.overlay.hidden=false;g.value.textContent=String(g.target);g.ring.style.setProperty("--volume-angle",g.target*3.6+"deg");}
  _coverTouchMove(e){
    const g=this._coverGesture;if(!g)return;
    const ts=Array.from(e.touches||[]),a=ts.find(t=>t.identifier===g.ids[0]),b=ts.find(t=>t.identifier===g.ids[1]);
    if(ts.length!==2||!a||!b||g.id!==this._selected||!this._ready(g.id)){this._cancelCoverVolume();this._render();return;}
    if(e.cancelable)e.preventDefault();
    const dx=b.clientX-a.clientX,dy=b.clientY-a.clientY;if(Math.hypot(dx,dy)<20){g.angle=null;return;}
    const angle=Math.atan2(dy,dx);if(g.angle===null){g.angle=angle;return;}
    const delta=Math.atan2(Math.sin(angle-g.angle),Math.cos(angle-g.angle));g.angle=angle;
    g.volume=Math.max(0,Math.min(100,g.volume+delta*100/(2*Math.PI)));
    const target=Math.round(g.volume);if(target===g.target)return;if(Math.floor(target/5)!==Math.floor(g.target/5))this._haptic("selection");g.target=target;this._showCoverVolume(g);this._flushCoverVolume(g);
  }
  _coverTouchEnd(e){
    const g=this._coverGesture;if(!g)return;
    if(Array.from(e.touches||[]).length===2)return;
    if(e.cancelable)e.preventDefault();this._coverGesture=null;g.ended=true;g.overlay.hidden=true;
    this._flushCoverVolume(g,true);this._render();
  }
  _cancelCoverVolume(){
    const g=this._coverVolumeJob;if(g){g.cancelled=true;clearTimeout(g.timer);g.timer=null;if(g.overlay)g.overlay.hidden=true;}
    this._coverGesture=null;this._coverVolumeJob=null;
  }
  async _writeCoverVolume(g,target){
    const due=g.members.map(m=>({m,value:this._coverMemberVolume(g,m,target)})).filter(x=>x.value!==x.m.sent);if(!due.length)return true;
    const done=await Promise.all(due.map(({m,value})=>{m.sent=value;return this._service("media_player","volume_set",{volume_level:value/100},m.id);}));
    return done.some(Boolean);
  }
  _flushCoverVolume(g,force=false){
    if(this._coverVolumeJob!==g||g.cancelled||g.failed||g.id!==this._selected||!this._ready(g.id)||!this._supports(4,g.id))return;
    if(force&&g.timer){clearTimeout(g.timer);g.timer=null;}
    if(g.inFlight||g.timer||g.target===g.sent)return;
    const delay=140-(Date.now()-g.lastSentAt);
    if(!force&&delay>0){g.timer=setTimeout(()=>{g.timer=null;this._flushCoverVolume(g,g.ended);},delay);return;}
    g.sent=g.target;g.lastSentAt=Date.now();g.inFlight=true;
    const write=()=>this._coverVolumeJob===g&&!g.cancelled&&g.id===this._selected&&this._ready(g.id)?this._writeCoverVolume(g,g.sent):false;
    const request=this._coverWrite?this._coverWrite.then(write,write):Promise.resolve(write());
    this._coverWrite=request;
    request.then(ok=>{if(!ok)g.failed=true;},()=>{g.failed=true;}).finally(()=>{if(this._coverWrite===request)this._coverWrite=null;g.inFlight=false;if(this._coverVolumeJob===g&&!g.cancelled&&!g.failed&&g.target!==g.sent)this._flushCoverVolume(g,g.ended);});
  }
  _muteTargets(ids){return [...new Set(ids)].filter(id=>myhsCanMute(this._state(id)));}
  _allMuted(ids){const targets=this._muteTargets(ids);return targets.length>0&&targets.every(id=>this._attrs(id).is_volume_muted===true);}
  _toggleMute(ids){const targets=this._muteTargets(ids),is_volume_muted=!this._allMuted(targets);if(!targets.length)return;return Promise.all(targets.map(id=>this._service("media_player","volume_mute",{is_volume_muted},id)));}
  _leiser(ids,tap,cls="",disabled=false,label="Leiser"){
    const canMute=this._muteTargets(ids).length>0,muted=this._allMuted(ids);
    const title=canMute?label+(muted?" (halten: Ton einschalten)":" (halten: stummschalten)"):label;
    return this._button("mdi:volume-minus",title,tap,cls,disabled&&!canMute,canMute?()=>this._toggleMute(ids):undefined);
  }
  _groupAction(action){const ids=this._group();if(action==="play"||action==="pause")return this._service("media_player",action==="play"?"media_play":"media_pause",{},this._coordinator());const ready=this._groupReady(),muted=action==="up"?this._muteTargets(ids).filter(i=>this._attrs(i).is_volume_muted===true):[];if(muted.length)return Promise.all(muted.map(i=>this._service("media_player","volume_mute",{is_volume_muted:false},i)));return Promise.all(ready.map(i=>this._step(i,action==="up"?this._volumeStep():-this._volumeStep())));}
  _make(tag,cls="",value){const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=String(value);return e;}
  _icon(icon){const n=this._make("ha-icon"),overrides={"mdi:star-outline":this._c?.favorites_icon,"mdi:apple-airplay":this._c?.airplay_icon,"mdi:menu":this._c?.queue_icon,"mdi:skip-previous":this._c?.previous_icon,"mdi:skip-next":this._c?.next_icon,"mdi:shuffle":this._c?.shuffle_icon,"mdi:repeat":this._c?.repeat_icon};let resolved;resolved=overrides[icon]||preferredMyhsIcon(icon,true,extra=>{if(n.getAttribute("icon")===resolved)n.setAttribute("icon",extra);});n.setAttribute("icon",resolved);return n;}
  // Light for a tap, medium for holding or picking something up, selection for each step while moving.
  _haptic(type="light"){
    if(this._c?.haptic===false||typeof Event!=="function"||typeof window.dispatchEvent!=="function")return;
    const ev=new Event("haptic",{bubbles:true,composed:true});ev.detail=type;window.dispatchEvent(ev);
  }
  _button(icon,label,fn,cls="",disabled=false,hold){
    const b=this._make("button",cls);b.type="button";b.setAttribute("aria-label",label);b.title=label;b.disabled=disabled;if(icon)b.append(this._icon(icon));
    if(hold){
      b.style.touchAction="manipulation";b.style.webkitTouchCallout="none";b.style.userSelect="none";
      KachelBase.prototype._press.call(this,b,()=>{if(!b.disabled){this._haptic();fn?.();}},()=>{if(!b.disabled&&b.isConnected!==false){this._haptic("medium");hold();}},()=>!b.disabled);
    }else b.addEventListener("click",e=>{e.stopPropagation();if(!b.disabled){this._haptic();fn?.();}});
    return b;
  }
  _art(url,icon="mdi:music-note",fallback=[],eager=false,options={}){
    const d=this._make("div","cover");d.append(this._icon(icon));
    const failed=this._artFailures||(this._artFailures=new Map()),now=Date.now();
    const urls=[...new Set([url,...fallback].filter(myhsArtUrl))].filter(v=>(failed.get(v)||0)<=now);
    if(urls.length){
      const img=this._make("img");img.alt="";img.loading=eager?"eager":"lazy";img.referrerPolicy="no-referrer";let n=0;
      const show=()=>{const v=urls[n];img.className=myhsAppleFramed(v)?"framed":"";img.src=v.startsWith("/")&&this._h?.hassUrl?this._h.hassUrl(v):v;};
      img.addEventListener("error",()=>{const v=urls[n];if(!v)return;failed.set(v,Date.now()+(options.catalogUrls?.includes(v)?900000:60000));while(failed.size>100)failed.delete(failed.keys().next().value);if(++n<urls.length)show();else img.remove();options.onError?.(v);});
      d.append(img);show();
    }
    return d;
  }
  _currentMediaAttrs(){
    const a=this._attrs(),coord=this._coordinator();
    return coord!==this._selected&&this._ready(coord)?this._attrs(coord):a;
  }
  _radioArtCandidates(a){
    const radio=myhsRadioTrack(a);
    const native=[a.media_album_art_uri,a.media_album_art_url,a.media_album_cover,a.album_art_uri,a.track_artwork_url,a.track_image_url].filter(myhsArtUrl);
    const ordinary=[a.entity_picture_local,a.entity_picture,a.media_image_url].filter(myhsArtUrl);
    if(!radio)return {radio:false,urls:[...native,...ordinary]};
    const shared=myhsSharedCovers(a,this._c,radio.radio,this._h,this._artReady);
    const normStation=v=>myhsArtNorm(v).replace(/^w /,"");
    const names=[a.media_channel,a.source].map(normStation).filter(Boolean);
    const station=[a.media_station_logo,a.station_logo,a.radio_station_logo,a.media_channel_logo,a.channel_logo].filter(myhsArtUrl);
    for(const fav of [...this._favs,...this._recent]){
      if(!names.includes(normStation(fav.title)))continue;
      station.push(...[fav.thumbnail,fav.artwork,fav.image_url,fav.album_art_uri].filter(myhsArtUrl));
    }
    // A real track-specific image from Sonos wins. When it cannot be loaded,
    // continue through the free MusicBrainz catalog and then the station image.
    const available=v=>(this._artFailures?.get(v)||0)<=Date.now()&&MYHS_PICS.get(myhsPicUrls([v],this._h)[0])?.state!=="fail";
    let online=[];
    if(this._c?.radio_cover_lookup===true&&radio.key&&!native.some(available)&&(radio.radio||!ordinary.some(available))&&["playing","paused","buffering"].includes(this._state(this._coordinator())?.state||this._state()?.state)){
      const entry=myhsRadioArtEntry(radio,this._h);online=entry?.urls||[];
      if(entry?.pending&&this._radioArtPending!==entry.pending){
        this._radioArtPending=entry.pending;const key=radio.key;
        entry.pending.then(()=>{
          if(this._c?.radio_cover_lookup===true&&myhsRadioTrack(this._currentMediaAttrs())?.key===key&&this.isConnected&&!this._queueOpen&&!this._groupOpen)this._render();
        });
      }
    }
    const name=myhsArtText(a.media_channel)||myhsArtText(a.source);let logos=[];
    if(radio.radio&&name&&this._c?.station_logo_lookup===true&&![...native,...online,...ordinary,...station].some(available)&&["playing","paused","buffering"].includes(this._state(this._coordinator())?.state||this._state()?.state)){
      const entry=myhsStationLogoEntry(name,this._h);logos=entry?.urls||[];
      if(entry?.pending&&this._stationLogoPending!==entry.pending){
        this._stationLogoPending=entry.pending;
        entry.pending.then(()=>{
          const now=this._currentMediaAttrs();
          if(this._c?.station_logo_lookup===true&&(myhsArtText(now.media_channel)||myhsArtText(now.source))===name&&this.isConnected&&!this._queueOpen&&!this._groupOpen)this._render();
        });
      }
    }
    return {radio:radio.radio,urls:[...native,...online,...ordinary,...(radio.radio?[...station,...logos]:[]),...shared],catalogUrls:online};
  }
  // Nur neu zeichnen, wenn inzwischen ein anderes Bild an der Reihe ist.
  get _artReady(){return this._artReadyFn||=()=>{if(!this.isConnected||this._queueOpen||this._groupOpen)return;const old=this._artShown;if(this._artOrder(this._radioArtCandidates(this._currentMediaAttrs()).urls)[0]!==old)this._render();};}
  _artOrder(urls){
    if(typeof Image!=="function")return urls;
    const key=v=>myhsPicUrls([v],this._h)[0],list=[...new Set(urls)];
    const pick=myhsPickPic(list.map(key),this._artShown?key(this._artShown):"",this._artReady);
    const first=list.find(v=>key(v)===pick)||(pick&&this._artShown&&key(this._artShown)===pick?this._artShown:"");
    if(first&&MYHS_PICS.get(pick)?.state==="ok")this._artFailures?.delete(first);
    return [first,...list.filter(v=>v!==first&&MYHS_PICS.get(key(v))?.state!=="fail")].filter(Boolean);
  }
  _currentArt(){
    const attrs=this._currentMediaAttrs(),key=myhsRadioTrack(attrs)?.key,{radio,urls:all,catalogUrls}=this._radioArtCandidates(attrs),urls=this._artOrder(all);this._artShown=urls[0];
    return this._art(urls[0],radio?"mdi:radio-tower":"mdi:music-note",urls.slice(1),true,{catalogUrls,onError:()=>{
      if(!(key&&this._c?.radio_cover_lookup===true)&&!(radio&&this._c?.station_logo_lookup===true)||myhsRadioTrack(this._currentMediaAttrs())?.key!==key||this._queueOpen||this._groupOpen)return;
      const next=this._radioArtCandidates(this._currentMediaAttrs());
      // A cached cover can become eligible immediately when the native image fails.
      if(this.isConnected&&next.urls.some(v=>!all.includes(v)&&(this._artFailures?.get(v)||0)<=Date.now()))this._render();
    }});
  }
  _browseCall(item={}){return this._h.callWS({type:"media_player/browse_media",entity_id:this._selected,...(item.media_content_id!==undefined?{media_content_id:item.media_content_id,media_content_type:item.media_content_type}: {})});}
  _duration(){const a=this._attrs(),d=Number(a.media_duration);return Number.isFinite(d)&&d>0&&!/^(radio|channel|station|live|broadcast)$/i.test(String(a.media_content_type||""))?d:0;}
  _position(){const a=this._attrs(),p=Math.max(0,Number(a.media_position)||0),dt=this._playing()&&a.media_position_updated_at?Math.max(0,(Date.now()-Date.parse(a.media_position_updated_at))/1000):0;return Math.min(this._duration()||Infinity,p+(Number.isFinite(dt)?dt:0));}
  _time(n){n=Math.max(0,Math.floor(Number(n)||0));return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");}
  _paintSeek(input,p,d){if(!input)return;const pos=Math.max(0,Math.min(d||0,Number(p)||0));input.value=pos;input.style.setProperty?.("--au-progress",d>0?(100*pos/d)+"%":"0%");}
  _updateTime(){const range=this.shadowRoot.querySelector("[data-seek]"),p=this._position();if(range&&this.shadowRoot.activeElement!==range){this._paintSeek(range,p,this._duration());const n=this.shadowRoot.querySelector("[data-position]");if(n)n.textContent=this._time(p);}}
  _timeline(){const p=this._make("div","progress"),times=this._make("div","times"),d=this._duration(),state=this._state()?.state,active=["playing","paused","buffering"].includes(state);if(d>0){this._liveSince=null;const pos=this._make("span","",this._time(this._position()));pos.dataset.position="";const input=this._make("input");input.type="range";input.min=0;input.max=d;input.step=1;input.dataset.seek="";input.setAttribute("aria-label","Wiedergabeposition");input.disabled=!this._supports(2)||!this._ready();this._paintSeek(input,this._position(),d);input.oninput=()=>{this._paintSeek(input,Number(input.value),d);pos.textContent=this._time(input.value);};input.onchange=()=>{this._haptic();return this._service("media_player","media_seek",{seek_position:Number(input.value)});};times.append(pos,this._make("span","",this._time(d)));p.append(input,times);}
    else{const running=state==="playing"||state==="buffering",key=this._selected+"|"+(this._attrs().media_channel||this._attrs().source||this._attrs().media_content_id||"");if(running&&(this._liveSince==null||this._liveKey!==key)){this._liveSince=Date.now();this._liveKey=key;}if(!running)this._liveSince=null;const rail=this._make("div","stream-rail"),track=this._make("div","stream-track"+(active?"":" idle")),seg=this._make("span","stream-segment"+(running?" running":""));track.setAttribute("role","progressbar");track.setAttribute("aria-label",active?"Live-Wiedergabe":"Keine Wiedergabe");if(running)seg.style.animationDelay="-"+((Date.now()-this._liveSince)%6400)+"ms";track.append(seg);rail.append(track);times.append(this._make("span","",active?"Live":"Keine Wiedergabe"));p.append(rail,times);}return p;}
  _updateOutputs(){this.shadowRoot.querySelectorAll("output[data-volume]").forEach(n=>n.textContent=this._volume(n.dataset.volume)??"–");this._updateTime();}
  _isSonos(id){const p=this._h?.entities?.[id]?.platform;return !!id&&(p?p==="sonos":[this._c?.entity,...(this._c?.entities||[]),...(this._c?.group_entities||[])].includes(id)||/^media_player\.sonos(?:_|$)/.test(id));}
  _recentLimit(){return Math.max(3,Math.min(24,Number(this._c?.recent_limit)||12));}
  // "Zuletzt gespielt" belongs to the signed-in Home Assistant user and the speaker. This device keeps a
  // copy for an instant start; the user's own storage in Home Assistant carries it to other devices.
  _historyKey(){return "myhs-sonos-recent-v2:"+(this._h?.user?.id||"local")+":"+this._selected;}
  _validRecent(list){return (Array.isArray(list)?list:[]).filter(i=>(i?._sonosFavorite||i?._sonosPlaylist||this._validSpotify(i)||this._validApple(i))&&typeof i.title==="string"&&i.media_content_id!==undefined).slice(0,this._recentLimit());}
  _readRecent(key){
    let list=this._historyByPlayer.get(key);if(list)return list;
    try{
      const own=globalThis.localStorage?.getItem(key);list=JSON.parse(own||"null");
      // The former list had no owner: the first user who opens this speaker here takes it over.
      if(!Array.isArray(list)){const old="myhs-sonos-recent-v1:"+this._selected;list=JSON.parse(globalThis.localStorage?.getItem(old)||"[]");if(Array.isArray(list)&&list.length&&this._h?.user?.id){globalThis.localStorage.setItem(key,JSON.stringify(list));globalThis.localStorage.removeItem?.(old);}}
    }catch{list=[];}
    return Array.isArray(list)?list:[];
  }
  _storeRecent(key,list){this._historyByPlayer.set(key,list);try{globalThis.localStorage?.setItem(key,JSON.stringify(list));}catch{}}
  _loadRecent(){this._recent=this._validRecent(this._readRecent(this._historyKey()));void this._syncRecent();}
  async _syncRecent(item=null){
    const h=this._h,user=h?.user?.id,player=this._selected,key=this._historyKey();
    if(!user||!player||typeof h.callWS!=="function")return false;
    if(!item&&Date.now()-(myhsRecentSync.get(key)||0)<30000)return false;
    myhsRecentSync.set(key,Date.now());
    const same=(a,b)=>a.title===b.title||a.media_content_id===b.media_content_id;
    const run=async()=>{
      try{
        const result=await h.callWS({type:"frontend/get_user_data",key:MYHS_RECENT_USER_KEY});
        if(!result||!("value" in result))return false;
        const all=result.value&&typeof result.value==="object"&&!Array.isArray(result.value)?result.value:{};
        let list=Array.isArray(all[player])?this._validRecent(all[player]):null;const missing=!list;
        if(missing)list=this._validRecent(this._readRecent(key));
        if(item)list=[item,...list.filter(x=>!same(x,item))].slice(0,this._recentLimit());
        if(item||missing&&list.length)await h.callWS({type:"frontend/set_user_data",key:MYHS_RECENT_USER_KEY,value:{...all,[player]:list}});
        this._storeRecent(key,list);
        if(key===this._historyKey()&&JSON.stringify(list.map(x=>x.media_content_id))!==JSON.stringify(this._recent.map(x=>x.media_content_id))){this._recent=list;this._sections=this._buildSections();if(this._view==="home"&&!this._searchOpen)this._render();}
        return true;
      }catch{return false;}
    };
    // One after the other, so two quick starts never overwrite each other.
    const pending=(myhsRecentWrites.get(user)||Promise.resolve()).then(run,run);myhsRecentWrites.set(user,pending);return pending;
  }
  _remember(i){if(!i._sonosFavorite&&!i._sonosPlaylist&&!this._validSpotify(i)&&!this._validApple(i))return;const item={title:i.title,media_class:i.media_class,media_content_id:i.media_content_id,media_content_type:i.media_content_type,can_play:true,_sonosFavorite:!!i._sonosFavorite,_sonosPlaylist:!!i._sonosPlaylist,_spotify:!!i._spotify,_apple:!!i._apple,subtitle:i.subtitle||""};if(i.thumbnail||i.artwork)item.thumbnail=i.thumbnail||i.artwork;const key=this._historyKey();this._recent=[item,...this._recent.filter(x=>x.title!==item.title&&x.media_content_id!==item.media_content_id)].slice(0,this._recentLimit());this._storeRecent(key,this._recent);void this._syncRecent(item);}
  _sensorItems(){return this._h?.states?.[this._c?.favorites_sensor||"sensor.sonos_favorites"]?.attributes?.items||{};}
  _sensorFavorites(){return Object.entries(this._sensorItems()).filter(([id,title])=>/^FV:/i.test(id)&&typeof title==="string"&&title.trim()).map(([id,title])=>({title,media_content_id:id,media_content_type:"favorite_item_id",can_play:true,_sonosFavorite:true}));}
  _sourceType(i){const n=String(i.title||""),m=String(i.media_class||"")+" "+String(i.media_content_type||"");if((this._c.playlist_sources||[]).includes(n))return "playlist";if((this._c.radio_sources||[]).includes(n))return "radio";if(i._category)return i._category;if(/radio|channel|station|broadcast|tunein|genre/i.test(m))return "radio";if(/playlist|wiedergabeliste|album|track|song/i.test(m)||/playlist|wiedergabeliste|\bmix\b/i.test(n))return "playlist";return "radio";}
  _sources(){if(!this._isSonos(this._selected))return [];const names=this._attrs().source_list||[];return names.filter(title=>typeof title==="string"&&/^tv$/i.test(title.trim())).slice(0,1).map(title=>({title,source:true,can_play:true,_sonosInput:true}));}
  _favorites(){if(!this._isSonos(this._selected))return [];const all=[...this._favs];for(const i of this._sensorFavorites())if(!all.some(x=>x.title===i.title||x.media_content_id===i.media_content_id)){const a=this._attrs();if(i.title===a.media_channel||i.title===a.source)i.thumbnail=a.entity_picture_local||a.entity_picture;all.push(i);}const order=this._c.favorites||[];return all.sort((a,b)=>(order.indexOf(a.title)<0?999:order.indexOf(a.title))-(order.indexOf(b.title)<0?999:order.indexOf(b.title)));}
  _buildSections(){const out={radio:[],playlist:[],inputs:this._sources()};const favs=this._favorites();for(const i of favs)out[this._sourceType(i)].push(i);this._recent=this._recent.map(i=>{if(i._spotify||i._apple)return i;const f=favs.find(x=>x.title===i.title||x.media_content_id===i.media_content_id);return f?{...i,...f}:i;});return out;}
  async _loadRoot(){const key=this._selected,t=++this._token;this._rootKey=key;this._loadRecent();this._favs=[];this._sections=this._buildSections();this._loading=true;this._render();
    const favs=[],visited=new Set(),normalize=(i,category)=>({...i,thumbnail:i.thumbnail||i.artwork||i.image_url||i.album_art_uri,_sonosFavorite:true,_category:category||undefined});
    const add=(i,category)=>{if(i?.title&&i.can_play&&i.media_content_id!==undefined&&i.media_content_type==="favorite_item_id")favs.push(normalize(i,category));};
    const category=i=>/broadcast|radio|station|channel|genre/i.test([i.media_content_id,i.title,i.media_class].join(" "))?"radio":/playlist|album|track|music|artist/i.test([i.media_content_id,i.title,i.media_class].join(" "))?"playlist":undefined;
    const walk=async(node,cat,depth=0)=>{if(t!==this._token||depth>5)return;for(const item of node?.children||[]){if(t!==this._token)return;add(item,cat);if(item.can_expand&&item.media_content_type==="favorites_folder"){const visit=String(item.media_content_id);if(visited.has(visit))continue;visited.add(visit);try{const next=await this._browseCall(item);await walk(next,category(item)||cat,depth+1);}catch{}}}};
    try{if(!this._isSonos(key))return;
      // Sonos' own favorite endpoint returns typed folders, not the playable entries themselves.
      let root;try{root=await this._browseCall({media_content_id:"",media_content_type:"favorites"});}catch{}
      if(!root){try{const main=await this._browseCall();if(t!==this._token)return;const folder=(main?.children||[]).find(i=>i.can_expand&&(i.media_content_type==="favorites"||/^(?:sonos )?favou?rites$|^favoriten$/i.test(i.title||"")));root=folder?await this._browseCall(folder):main;}catch{}}
      if(t!==this._token)return;await walk(root);
      if(t!==this._token)return;
      // Only the explicit Sonos saved-playlist container, never the HA media library.
      if(this._c.include_sonos_playlists!==false){try{const lists=await this._browseCall({media_content_type:"playlist",media_content_id:"A:PLAYLISTS"});if(t!==this._token)return;for(const i of lists?.children||[])if(i.title&&i.media_content_type==="playlist"&&(i.can_play||i.can_expand)&&!favs.some(x=>x.title===i.title))favs.push({...normalize(i,"playlist"),_sonosPlaylist:true,_sonosFavorite:false,can_play:true});}catch{}}
      this._favs=favs.filter((i,n,a)=>a.findIndex(x=>x.title===i.title||(x.media_content_type===i.media_content_type&&x.media_content_id===i.media_content_id))===n);
    }finally{if(t===this._token){this._sections=this._buildSections();this._loading=false;this._render();}}}
  _validApple(i){const link=myhsAppleLink(i?.media_content_id);return !!i?._apple&&!!link&&link.url===i.media_content_id&&link.type===i.media_content_type;}
  _validSpotify(i){return !!i?._spotify&&["track","album","playlist"].includes(i.media_content_type)&&/^https:\/\/open\.spotify\.com\/(track|album|playlist)\/[A-Za-z0-9]{22}$/.exec(i.media_content_id)?.[1]===i.media_content_type;}
  async _activate(i){const key=this._selected;if(!this._isSonos(key))return false;let ok=false;
    if(this._validSpotify(i)||this._validApple(i))ok=await this._service("media_player","play_media",{media_content_id:i.media_content_id,media_content_type:i.media_content_type,enqueue:"play"},key);
    else if(i._sonosLibrary&&this._nativeLibraryId(i.media_content_type,i.media_content_id))ok=await this._service("media_player","play_media",{media_content_id:i.media_content_id,media_content_type:i.media_content_type,enqueue:"play"},key);else if(i._sonosInput&&this._sources().some(x=>x.title===i.title))ok=await this._service("media_player","select_source",{source:i.title},key);else if(i._sonosPlaylist&&i.can_play)ok=await this._service("media_player","play_media",{media_content_id:i.title,media_content_type:"playlist"},key);else if(i._sonosFavorite&&i.can_play&&i.media_content_id!==undefined)ok=await this._service("media_player","play_media",{media_content_id:i.media_content_id,media_content_type:i.media_content_type},key);if(ok&&key===this._selected){const tab=i._spotify?"spotify":i._apple?"apple":i._sonosPlaylist||i._sonosLibrary?"library":i._sonosFavorite?(this._sourceType(i)==="radio"?"radio":"library"):"";if(tab)this._rememberAudioSource(tab,i.media_content_type==="playlist"?"playlist":"track");this._remember(i);this._render();}return ok;}
  _go(view){if(this._searchOpen)this._resetSearch();view=view==="now"?"now":"home";if(view===this._view)return;this._finishTransition();this._groupOpen=false;this._queueOpen=false;this._queueToken=(this._queueToken||0)+1;const old=this.shadowRoot.querySelector(this._view==="now"?".now-cover":".mini .cover");const rect=old?.getBoundingClientRect?.(),clone=old?.cloneNode?.(true);this._view=view;this._render();if(view==="home")void this._syncRecent();const dest=this.shadowRoot.querySelector(view==="now"?".now-cover":".mini .cover");this._animateCover(clone,rect,dest);}
  _finishTransition(){if(this._transition){this._transition.cancel?.();this._transition=null;}this._ghost?.remove?.();if(this._transitionTarget)this._transitionTarget.style.visibility="";this._ghost=null;this._transitionTarget=null;this._animating=false;}
  _animateCover(clone,from,dest){if(this._c.animate_player===false||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||!clone?.animate||!from?.width||!dest?.getBoundingClientRect)return;const to=dest.getBoundingClientRect(),base=this._el.getBoundingClientRect();if(!to.width||!to.height)return;clone.classList.add("transition-cover");Object.assign(clone.style,{left:(from.left-base.left)+"px",top:(from.top-base.top)+"px",width:from.width+"px",height:from.height+"px"});dest.style.visibility="hidden";this._el.append(clone);this._ghost=clone;this._transitionTarget=dest;this._animating=true;const animation=clone.animate([{transform:"translate(0,0) scale(1,1)",borderRadius:"16px"},{transform:`translate(${to.left-from.left}px,${to.top-from.top}px) scale(${to.width/from.width},${to.height/from.height})`,borderRadius:"8px"}],{duration:340,easing:"cubic-bezier(.22,.75,.2,1)",fill:"both"});this._transition=animation;this.shadowRoot.querySelector(".audio-middle")?.animate?.([{opacity:0},{opacity:1}],{duration:260,easing:"ease-out"});const done=()=>{if(this._transition!==animation)return;this._finishTransition();if(this._pendingRender){this._pendingRender=false;this._render();}};if(animation.finished?.then)animation.finished.then(done,done);else animation.onfinish=done;}
  _hint(t){return this._make("div","hint",t);}
  _tile(i,cat){const d=this._make("div","media"),a=this._art(i.thumbnail||i.artwork||i.image_url||i.album_art_uri,i._sonosInput?"mdi:television":"mdi:music-note");if(this._c.show_search!==false&&i.media_content_type==="playlist"&&(this._validSpotify(i)||this._validApple(i)))a.append(this._button(null,(i.title||"Playlist")+": Titel anzeigen",()=>this._showPlaylist(i),"cover-open"));a.append(this._button("mdi:play",i.title,()=>this._activate(i),"round play-cover"));d.append(a,this._make("div","media-name",i.title||"Medium"));return d;}
  _section(title,cat,items){const s=this._make("section","media-section");s.append(this._make("h3","section-title",title));const r=this._make("div","carousel");r.dataset.scroll=cat;items.forEach(i=>r.append(this._tile(i,cat)));if(items.length)s.append(r);else s.append(this._hint(this._loading?"Wird geladen …":cat==="recent"?"Hier erscheinen deine zuletzt gestarteten Medien.":cat==="inputs"?"Keine Sonos-Eingänge verfügbar.":"Keine passenden Sonos-Favoriten verfügbar."));return s;}
  _volumeStep(){return Math.max(1,Math.min(10,Number(this._c.volume_step)||3));}
  _volumePill(id){const e=this._make("div","pill"),disabled=!this._ready(id)||(!this._supports(4,id)&&!this._supports(512,id)),step=this._volumeStep(),v=this._make("output","",this._volume(id)??"–");v.dataset.volume=id||"";e.append(this._leiser([id],()=>{if(!disabled)this._step(id,-step);},"",disabled),v,this._button("mdi:volume-plus","Lauter",()=>this._step(id,step),"",disabled));return e;}
  _volumeLine(){const e=this._make("div","volume-line"),n=this._group().length-1,b=this._button("mdi:speaker-multiple","Lautsprecher gruppieren",()=>{this._groupOpen=true;this._render();},"group-pill",!!this._queueBusy);if(n>0)b.append(this._make("span","", "+"+n));e.append(b,n>0?this._groupVolumePill():this._volumePill(this._selected));return e;}
  // Gruppiert: Leiser, Lauter und Stumm wirken auf alle Lautsprecher der Gruppe.
  _groupVolumePill(){const e=this._make("div","pill"),ids=this._groupReady(),disabled=!ids.length,v=this._make("output","",this._volume("@group")??"–");v.dataset.volume="@group";v.title="Durchschnitt der Gruppe";e.append(this._leiser(ids,()=>this._groupAction("down"),"",disabled,"Gruppe leiser"),v,this._button("mdi:volume-plus","Gruppe lauter",()=>this._groupAction("up"),"",disabled));return e;}
  _mini(){const m=this._make("div","mini"),a=this._attrs(),info=this._button(null,"Wiedergabe öffnen",()=>this._go("now"),"info");info.append(this._make("b","",a.media_title||a.media_channel||a.source||"Keine Wiedergabe"),this._make("span","muted",a.media_artist||a.media_channel||this._name(this._selected)));const art=this._currentArt();m.addEventListener("click",()=>this._go("now"));m.style.cursor="pointer";m.append(art,info,this._button(this._playing()?"mdi:pause":"mdi:play","Wiedergabe / Pause",()=>this._toggle(),"round",!this._ready()));return m;}
  _sourceBrand(){
    if(!this._ready())return "unknown";
    const coord=this._coordinator(),a=this._ready(coord)?this._attrs(coord):this._attrs();
    const st=this._state(coord)?.state||this._state()?.state;
    if(["idle","off","standby","unknown","unavailable"].includes(st))return "unknown";
    let uri=String(a.media_content_id||"");
    for(let i=0;i<2;i++){try{const decoded=decodeURIComponent(uri);if(decoded===uri)break;uri=decoded;}catch{break;}}
    uri=uri.toLowerCase();
    const provider=[a.app_name,a.app_id,a.source,a.media_service,a.service_name,a.media_content_provider].filter(Boolean).join(" ").toLowerCase();
    const sid=uri.match(/(?:[?&]|\b)sid=(\d+)(?:\D|$)/)?.[1]||String(a.service_id||"");
    if(/^(x-sonos-htastream:|x-rincon-htastream:)/.test(uri)||/^(tv|hdmi|optical|fernseher)$/i.test(String(a.source||"").trim()))return "tv";
    if(/air[ -]?play/.test(provider)||/^(x-sonos-airplay:|x-rincon-airplay:|airplay:|x-sonos-vli:.*,airplay:)/.test(uri))return "airplay";
    if(/^(x-rincon-stream:|x-sonos-linein:)/.test(uri)||/\b(line[ -]?in|line input|line-eingang|aux)\b/i.test(provider))return "line_in";
    if(sid==="9"||/\bspotify\b/.test(provider)||/spotify:|spotify\.com|x-sonos-spotify/.test(uri))return "spotify";
    if(sid==="204"||/apple[ _-]?music|com\.apple\.music/.test(provider)||/music\.apple\.com|itunes\.apple\.com|x-sonos-apple|applemusic:/.test(uri))return "apple_music";
    if(sid==="239"||/\baudible\b/.test(provider)||/audible:|audible\.(?:com|de|co\.uk)|x-sonos-audible/.test(uri))return "audible";
    if(sid==="37"||/sirius\s*xm|siriusxm\.com/.test(provider+" "+uri))return "siriusxm";
    if(sid==="6"||/iheart(?:radio)?\b|iheart\.com/.test(provider+" "+uri))return "siriusxm";
    const radio=/^(x-rincon-mp3radio:|x-sonosapi-(stream|radio|hls):|x-sonos-http:sonos|aac:|hls-radio:)/.test(uri)||/^(radio|channel|station|live|broadcast)$/i.test(String(a.media_content_type||""))||!!a.media_channel||["232","254","264","268","269","303"].includes(sid)||/\b(radio|tunein|mytuner|radioplayer|radio[ -]?player)\b/.test(provider);
    const regionFlag=/🇺🇸|🇪🇺|🇦🇹|🇧🇪|🇧🇦|🇧🇬|🇨🇭|🇨🇾|🇨🇿|🇩🇪|🇩🇰|🇪🇪|🇪🇸|🇫🇮|🇫🇷|🇬🇧|🇬🇷|🇭🇷|🇭🇺|🇮🇪|🇮🇸|🇮🇹|🇱🇮|🇱🇹|🇱🇺|🇱🇻|🇲🇨|🇲🇩|🇲🇪|🇲🇰|🇲🇹|🇳🇱|🇳🇴|🇵🇱|🇵🇹|🇷🇴|🇷🇸|🇸🇪|🇸🇮|🇸🇰|🇺🇦|🇦🇱|🇦🇩|🇸🇲|🇻🇦/;
    const title=String(a.media_title||"");
    const station=String(a.media_channel||((!a.source||/^(radio|radioplayer|tunein|mytuner radio)$/i.test(a.source))&&(radio||regionFlag.test(title))?title:"")||a.source||"").trim();
    // Recover country prefixes from the exact current favorite when HA supplies
    // only the unprefixed station name. Never infer from unrelated favorites.
    const normalized=v=>String(v||"").replace(/^\s*[wW](?=[\u{1F1E6}-\u{1F1FF}])/u,"").replace(/[\u{1F1E6}-\u{1F1FF}]/gu,"").replace(/\s+/g," ").trim().toLowerCase();
    const stationKey=normalized(station),matched=stationKey&&Array.isArray(a.source_list)?a.source_list.find(v=>normalized(v)===stationKey):"";
    const name=station+" "+String(matched||"");
    if(radio||regionFlag.test(name)){
      if(/\bapple music (?:1|hits|country|club|chill)\b/i.test(name))return "apple_music";
      if(/sirius\s*xm|iheart/i.test(name)||/🇺🇸/.test(name)||/^(us|usa|united states(?: of america)?)$/i.test(String(a.media_country||a.country_code||"").trim()))return "siriusxm";
      return "dab_plus";
    }
    return "sonos";
  }
  // Sonos home theater speakers report what the TV sends in their own "Audio input format" sensor.
  _tvFormatId(){
    const own=this._c?.tv_format_sensor;if(typeof own==="string"&&own.startsWith("sensor."))return own;
    const entities=this._h?.entities||{},device=entities[this._coordinator()]?.device_id;if(!device)return null;
    return Object.keys(entities).find(id=>{const e=entities[id];return id.startsWith("sensor.")&&e.device_id===device&&e.platform==="sonos"&&(e.translation_key==="audio_input_format"||/audio_(?:input_format|eingangsformat)/.test(id));})||null;
  }
  _tvBrand(){
    const id=this._tvFormatId(),raw=String((id&&this._state(id)?.state)||"").trim(),tv=MYHS_AUDIO_SOURCE_BRANDS.tv;
    if(!raw||/^(?:unknown|unavailable|none|silence|no (?:input|signal|audio).*)$/i.test(raw))return tv;
    const channels=raw.match(/\b\d\.\d(?:\.\d)?\b/)?.[0]||"";
    if(/dolby|atmos|truehd/i.test(raw)){
      const kind=/atmos/i.test(raw)?"Atmos":/truehd/i.test(raw)?"TrueHD":/multichannel|pcm/i.test(raw)?"PCM":/plus|dd\+/i.test(raw)?"Digital+":"Digital";
      return {label:kind,icon:"mdi:dolby",title:"TV-Ton: "+(/dolby/i.test(raw)?"":"Dolby ")+raw};
    }
    if(/dts/i.test(raw))return {...tv,label:"DTS",title:"TV-Ton: "+raw};
    if(/stereo/i.test(raw))return {...tv,label:"Stereo",title:"TV-Ton: "+raw};
    if(/pcm/i.test(raw))return {...tv,label:("PCM "+channels).trim(),title:"TV-Ton: "+raw};
    return {...tv,title:"TV-Ton: "+raw};
  }
  _sourceBar(key=this._sourceBrand(),current=true){
    const brand=current&&key==="tv"?this._tvBrand():MYHS_AUDIO_SOURCE_BRANDS[key],bar=this._make(brand.url?"a":"div","source-bar");
    bar.dataset.source=key;
    bar.setAttribute("aria-label",brand.label+(brand.url?" öffnen":""));
    if(brand.title)bar.title=brand.title;
    if(brand.url){
      let url=brand.url;
      if(current&&key==="spotify"){
        const raw=String(this._attrs(this._coordinator()).media_content_id||"");let decoded=raw;try{decoded=decodeURIComponent(raw);}catch{}
        const match=decoded.match(/spotify:(track|album|playlist):([A-Za-z0-9]{22})/i)||decoded.match(/open\.spotify\.com\/(track|album|playlist)\/([A-Za-z0-9]{22})/i);
        if(match)url="spotify:"+match[1].toLowerCase()+":"+match[2];
      }
      bar.setAttribute("href",url);
      // Request the native URL directly in the trusted tap, rather than relying
      // on Home Assistant's navigation handling. Retain the real link for
      // keyboard, modified clicks, and browsers without location.assign.
      bar.onclick=e=>{
        e.stopPropagation();
        if(e.button>0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
        this._haptic();
        // The Home Assistant iOS app hands foreign schemes to iOS only for new windows; the same
        // address opened in place is dropped silently by its web view.
        const ios=window.webkit?.messageHandlers;
        if((ios?.getExternalAuth||ios?.externalBus)&&typeof window.open==="function"){e.preventDefault();window.open(url,"_blank");return;}
        try{if(typeof window.location?.assign==="function"){window.location.assign(url);e.preventDefault();}}catch{/* normal anchor action remains available */}
      };
    }
    if(brand.externalMask){
      const mark=this._make("span","source-mask",brand.label),fallback=this._make("span","source-text",brand.label),probe=this._make("img");
      mark.hidden=true;probe.hidden=true;probe.alt="";probe.crossOrigin="anonymous";probe.referrerPolicy="no-referrer";
      probe.onload=()=>{mark.style.setProperty("--source-logo",'url("'+probe.src+'")');mark.hidden=false;fallback.hidden=true;};
      probe.onerror=()=>{if(brand.fallback&&!probe.dataset.retried){probe.dataset.retried="1";probe.src=brand.fallback;}};
      bar.append(mark,fallback,probe);probe.src=brand.src;
    }else if(brand.src&&brand.monochrome){
      const mark=this._make("span","source-mask",brand.label);mark.style.setProperty("--source-logo",'url("'+brand.src+'")');bar.append(mark);
    }else if(brand.src){
      const mark=this._make("img","source-logo"),fallback=this._make("span","source-text",brand.label);
      mark.alt=brand.label;mark.referrerPolicy="no-referrer";fallback.hidden=true;
      mark.onerror=()=>{if(brand.fallback&&!mark.dataset.retried){mark.dataset.retried="1";mark.src=brand.fallback;return;}mark.hidden=true;fallback.hidden=false;};
      mark.src=brand.src;bar.append(mark,fallback);
    }else{if(brand.icon)bar.append(this._icon(brand.icon));bar.append(this._make("span","source-text",brand.label));}
    return bar;
  }
  _head(){const h=this._make("div","audio-head now-head");h.append(this._button("mdi:star-outline","Favoriten",()=>this._go("home"),"round"));h.append(this._c?.show_search!==false?this._searchButton():this._make("div","head-space"));h.append(this._button("mdi:menu","Wiedergabeliste",()=>this._openQueue(),"round"));return h;}
  _playerChoice(){if(this._c.entity||this._ids().length<2)return null;const select=this._make("select","choice");select.setAttribute("aria-label","Audioplayer auswählen");for(const id of this._ids()){const o=this._make("option","",this._name(id));o.value=id;select.append(o);}select.value=this._selected;select.onchange=()=>{this._haptic();this._selected=select.value;this._rootKey=null;this._groupOpen=false;this._queueOpen=false;this._queueToken=(this._queueToken||0)+1;this._loadRoot();};return select;}
  _sourceOrder(){
    const keys=MYHS_AUDIO_SECTIONS.map(x=>x.value),configured=Array.isArray(this._c?.source_order)?this._c.source_order:[];
    return [...new Set([...configured.filter(k=>keys.includes(k)),...keys]),"inputs"];
  }
  _searchButton(text=true){const b=this._button("mdi:magnify","Quellen durchsuchen",()=>this._openSearch(),"home-search"+(text?"":" icon-only"));if(text)b.append(this._make("span","","Suchen"));return b;}
  // Sound waves: moving while music plays, at rest otherwise. Negative delays keep the beat
  // running through re-renders instead of restarting it.
  _waves(){
    const e=this._make("span","waves"+(this._playing(this._coordinator())?" playing":"")),now=Date.now();e.setAttribute("aria-hidden","true");
    for(const [height,ms] of [[8,1100],[14,900],[22,1250],[14,1000],[8,1150]]){const bar=this._make("i");bar.style.height=height+"px";bar.style.animationDuration=ms+"ms";bar.style.animationDelay="-"+(now%(ms*2))+"ms";e.append(bar);}
    return e;
  }
  // WebKit only (Safari, Home Assistant app on iPhone/iPad): a silent, never playing audio element
  // is enough to ask iOS for its own AirPlay sheet. It must be called directly from the tap.
  _airplaySupported(){return typeof HTMLMediaElement==="function"&&typeof HTMLMediaElement.prototype.webkitShowPlaybackTargetPicker==="function";}
  _openAirplay(){
    const a=this._airplay||=Object.assign(document.createElement("audio"),{preload:"none"});
    a.setAttribute("x-webkit-airplay","allow");
    try{a.webkitShowPlaybackTargetPicker();}catch{}
  }
  // Player left, services in the middle, search right; a speaker selector gets its own row.
  _homeHead(){
    const h=this._make("div","audio-head home-head"),tiles=this._c.show_service_tiles!==false;
    const player=this._button(null,"Player öffnen",()=>this._go("now"),"home-player");player.append(this._waves());h.append(player);
    // Logo tiles open the service's own app.
    if(tiles)for(const key of ["spotify",...(this._c.show_apple_music!==false?["apple_music"]:[])]){const tile=this._sourceBar(key,false);tile.classList.add("home-service");h.append(tile);}
    if(tiles&&this._airplaySupported()){const b=this._button("mdi:apple-airplay","AirPlay-Menü öffnen",()=>this._openAirplay(),"home-airplay");b.append(this._make("span","","AirPlay"));if(!this._c.airplay_icon){const logo=this._make("i","airplay-logo");logo.setAttribute("aria-hidden","true");logo.style.setProperty("--airplay-logo",'url("'+MYHS_AIRPLAY_LOGO+'")');b.replaceChildren(logo);}h.append(b);}
    if(this._c.show_search!==false)h.append(this._searchButton(!tiles));
    const choice=this._playerChoice();if(choice)h.append(choice);
    return h;
  }
  _home(middle,tail){const e=this._make("div","scroll"),labels={...Object.fromEntries(MYHS_AUDIO_SECTIONS.map(x=>[x.value,x.label])),inputs:"Eingänge"};
    for(const key of this._sourceOrder()){
      e.append(this._section(labels[key],key,key==="recent"?this._recent:this._sections[key]||[]));
      if(key==="playlist")e.append(...this._serviceRows());
    }
    middle.append(e);const f=this._make("div","footer");f.append(this._mini(),this._volumeLine());tail.append(f);
  }
  // Favorites: the own Spotify and the saved Apple Music playlists, each in a row below "Playlists".
  _serviceRows(){
    if(this._c.show_service_playlists===false)return [];
    const rows=[],account=this._spotifyAccount(),row=(key,label,tab,kind,items,hint)=>{
      // The row keeps its element while its content is the same, so covers do not reload on every update.
      const sig=JSON.stringify([items.map(i=>[i.title,i.thumbnail,i.media_content_id]),hint,this._c.show_search]),cache=this._homeRows||(this._homeRows=new Map()),hit=cache.get(key);
      if(hit?.sig===sig){rows.push(hit.node);return;}
      const s=this._make("section","media-section"),head=this._make("div","section-head");head.append(this._make("h3","section-title",label));
      if(items.length&&this._c.show_search!==false){const b=this._button(null,label+": alle Playlists anzeigen",()=>this._openPlaylists(tab,kind),"section-more");b.textContent="Alle";head.append(b);}
      s.append(head);
      if(items.length){const r=this._make("div","carousel");r.dataset.scroll=key;for(const i of items.slice(0,20))r.append(this._tile(i,key));s.append(r);}else s.append(this._hint(hint));
      cache.set(key,{sig,node:s});rows.push(s);
    };
    if(account&&this._h?.services?.spotifyplus?.get_playlist_favorites){
      const list=this._homeList("spotify:"+account,async()=>{
        const r=await this._h.callWS({type:"call_service",domain:"spotifyplus",service:"get_playlist_favorites",service_data:{entity_id:account,limit:50,offset:0,sort_result:false},return_response:true}),result=r?.response?.result||r?.result;
        if(!Array.isArray(result?.items))throw Error("Spotify-Playlists nicht verfügbar");
        return result.items.map(i=>myhsSpotifyItem(i,"own")).filter(Boolean);
      });
      row("spotify","Spotify","spotify","own",list.items,list.pending?"Wird geladen …":list.error?"Spotify-Playlists sind gerade nicht verfügbar.":"Keine eigenen Spotify-Playlists vorhanden.");
    }
    if(this._c.show_apple_music!==false&&this._h){
      const list=this._homeList("apple:"+this._appleStorageKey(),async()=>{await this._syncApplePlaylists();return [];}),items=this._applePlaylists();
      row("apple","Apple Music","apple","playlist",items,list.pending?"Wird geladen …":"Füge in der Suche unter Apple Music einen Playlist-Link ein, dann erscheint sie hier.");
    }
    return rows;
  }
  // One request per source and page for ten minutes; after a failure the next try follows a minute later.
  _homeList(key,load){
    let entry=myhsHomeLists.get(key);
    if(entry&&(entry.pending||entry.expires>Date.now()))  {if(entry.pending)entry.waiting.add(this);return entry;}
    entry={items:entry?.items||[],error:false,pending:true,expires:0,waiting:new Set([this])};myhsHomeLists.set(key,entry);
    Promise.resolve().then(load).then(items=>{entry.items=items;entry.expires=Date.now()+600000;},()=>{entry.error=true;entry.expires=Date.now()+60000;}).then(()=>{
      entry.pending=false;const cards=[...entry.waiting];entry.waiting.clear();for(const card of cards)if(card._view==="home"&&!card._searchOpen&&card.isConnected!==false)card._render();
    });
    return entry;
  }
  // From the favorites straight to the titles; going back leads to the favorites again.
  _showPlaylist(i){
    const apple=this._validApple(i);this._openPlaylists(apple?"apple":"spotify",apple?"playlist":"own");
    if(this._searchOpen){const opened=this._openPlaylist(i);if(this._playlistDetail)this._playlistDetail.home=true;return opened;}
  }
  _openPlaylists(tab,kind){
    this._openSearch();if(!this._searchOpen)return;
    this._searchInput?.blur?.();this._searchChange("",tab,kind,true);
  }
  _spotifyAccount(){
    const id=this._c?.spotifyplus_entity;
    if(id){const platform=this._h?.entities?.[id]?.platform;return this._h?.states?.[id]&&(!platform||platform==="spotifyplus")?id:null;}
    const accounts=Object.entries(this._h?.entities||{}).filter(([id,e])=>id.startsWith("media_player.")&&e.platform==="spotifyplus"&&this._h.states?.[id]);
    return accounts.length===1?accounts[0][0]:null;
  }
  _audioSourceKey(){return "myhs-audio-source-v1:"+(this._h?.user?.id||"local")+":"+this._selected;}
  // The Sonos library is not part of the search unless the card asks for it in YAML (show_library: true).
  _libraryOn(){return this._c?.show_library===true;}
  _rememberAudioSource(tab,kind){
    if(!this._selected||tab==="library"&&!this._libraryOn()||!["radio","spotify","apple","library"].includes(tab))return;
    const key=this._audioSourceKey();let old=myhsLastAudioSources.get(key);if(!old)try{old=JSON.parse(globalThis.localStorage?.getItem(key)||"null");}catch{}
    if(old?.tab===tab&&(!kind||old.kind===kind)){myhsLastAudioSources.set(key,old);return;}
    const value={tab,kind:kind||(old?.tab===tab&&old.kind)|| (tab==="apple"||tab==="library"?"playlist":"track")};myhsLastAudioSources.set(key,value);
    try{globalThis.localStorage?.setItem(key,JSON.stringify(value));}catch{}
  }
  _noteAudioSource(){
    if(!this._selected||!this._h)return;
    const a=this._attrs(this._coordinator()),brand=this._sourceBrand();
    const tab=brand==="spotify"?"spotify":brand==="apple_music"?"apple":["dab_plus","siriusxm"].includes(brand)?"radio":brand==="sonos"&&/^(?:x-file-cifs:|file:|smb:|A:|S:|SQ:)/i.test(String(a.media_content_id||""))?"library":"";
    if(tab)this._rememberAudioSource(tab);
  }
  _lastAudioSource(){
    const key=this._audioSourceKey();let prev=myhsLastAudioSources.get(key);if(!prev)try{prev=JSON.parse(globalThis.localStorage?.getItem(key)||"null");}catch{}
    this._noteAudioSource();prev=myhsLastAudioSources.get(key)||prev;
    const tab=prev?.tab;if(["radio","spotify","apple","library"].includes(tab)&&!(tab==="apple"&&this._c.show_apple_music===false)&&!(tab==="library"&&!this._libraryOn()))return {tab,kind:["track","album","playlist","own"].includes(prev.kind)?prev.kind:"track"};
    return {tab:this._spotifyAccount()?"spotify":"radio",kind:"track"};
  }
  _resetSearch(){
    clearTimeout(this._searchDebounce);this._appleAbort?.abort();this._searchToken=(this._searchToken||0)+1;
    clearTimeout(this._searchClosing);this._searchClosing=null;this._showPopupHeader();this._cancelAllSearch();this._playlistDetail=null;this._searchOpen=false;this._searchPanel=null;this._searchInput=null;this._searchClear=null;this._searchFieldEl=null;this._searchRows=null;this._searchHeld=null;this._searchRowsView=null;this._searchPending=false;this._searchResultsEl=null;this._searchBusy=false;this._searchPlaying=false;this._searchItems=[];this._searchNext=null;this._searchError="";this._searchMessage="";this._searchQuery="";
  }
  _openSearch(){
    if(this._c.show_search===false||this._searchClosing)return;
    const from=this._searchMotionOn()?this.shadowRoot.querySelector(".home-search")?.getBoundingClientRect?.():null;
    const middle=this.shadowRoot.querySelector(".audio-middle");this._homeBeforeSearch=middle?.scrollTop||0;this._homeCarousels=new Map([...this.shadowRoot.querySelectorAll("[data-scroll]")].map(x=>[x.dataset.scroll,x.scrollLeft]));
    this._resetSearch();this._hidePopupHeader();this._searchOpen=true;const last=this._lastAudioSource(),all=this._searchAllPreferred();this._searchTab=all?"all":last.tab;this._searchKind=all?"track":last.kind;this._searchQuery="";this._error="";
    this._render();if(all)this._searchChange("","all","track",true);else if(last.tab==="library"||last.kind==="playlist"&&last.tab==="apple"||last.tab==="spotify"&&last.kind==="own")this._searchChange("",last.tab,last.kind,true);this._searchInput?.focus?.();this._searchSlideIn(from);
  }
  // While searching, the MYHS popup header above this card makes room. The first row takes the
  // place of its buttons, 8 px lower, to keep clear of the status bar / Dynamic Island.
  _hidePopupHeader(){
    if(!inPopup(this))return;
    for(let n=this;n;n=n.parentNode||n.host){
      const header=[...(n.parentNode?.children||[])].find(x=>x!==n&&x.classList?.contains("lx-header"));
      if(!header)continue;
      const tops=[...header.querySelectorAll("*")].flatMap(x=>x.shadowRoot?[...x.shadowRoot.querySelectorAll("button,.links>*,.rechts>*,.titel")]:[]).map(x=>x.getBoundingClientRect()).filter(x=>x.width&&x.height).map(x=>x.top);
      if(!tops.length)return;
      const inset=Math.max(0,Math.round(Math.min(...tops)-header.getBoundingClientRect().top)-2);
      this._popupHeader={header,body:n,display:header.style.display,position:header.style.position,width:header.style.width,margin:n.style.marginTop};
      n.style.marginTop=inset+"px";
      if(this._searchMotionOn()){
        // Out of the layout at once, but fading at its old place.
        header.style.width=header.offsetWidth+"px";header.style.position="absolute";
        const saved=this._popupHeader,done=()=>{if(this._popupHeader===saved)header.style.display="none";};
        header.animate([{opacity:1},{opacity:0}],{duration:160,easing:"ease-out",fill:"forwards"}).finished.then(a=>{done();a.cancel();},()=>{});
      }else header.style.display="none";
      this._measureScreen();return;
    }
  }
  _showPopupHeader(){
    const h=this._popupHeader;if(!h)return;this._popupHeader=null;
    for(const a of h.header.getAnimations?.()||[])a.cancel();h.header.style.display=h.display;h.header.style.position=h.position;h.header.style.width=h.width;if(this._searchMotionOn())h.header.animate([{opacity:0},{opacity:1}],{duration:200,easing:"ease-out"});h.body.style.marginTop=h.margin;if(this.isConnected)this._measureScreen();
  }
  _searchTouch(){return typeof window.matchMedia==="function"&&window.matchMedia("(pointer: coarse)").matches;}
  // The search bar slides from its place in the player to the top and back; everything else fades.
  _searchMotionOn(){return this._c?.animate_player!==false&&typeof Element==="function"&&typeof Element.prototype.animate==="function"&&!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;}
  _searchSlideIn(from){
    this._searchShift=null;const p=this._searchPanel,head=this._searchHead,field=head?.querySelector?.(".search-field");if(!from?.height||!field)return;
    const to=field.getBoundingClientRect(),ease="cubic-bezier(.22,.8,.25,1)",shift=this._searchShift={y:from.top-to.top};
    // Also morph the box itself; a negative right margin lets it reach over the fading "Abbrechen".
    const box=(l,r,h)=>({marginLeft:l+"px",marginRight:r+"px",height:h+"px",minHeight:h+"px",maxHeight:h+"px"});
    shift.start=box(from.left-to.left,to.right-from.right,from.height);shift.end=box(0,0,to.height);
    head.animate([{transform:"translateY("+shift.y+"px)"},{transform:"none"}],{duration:320,easing:ease});
    field.animate([shift.start,shift.end],{duration:320,easing:ease});
    for(const x of [head.querySelector(".search-cancel"),...[...p.children].filter(x=>x!==head)])x?.animate([{opacity:0},{opacity:1}],{duration:240,delay:80,easing:"ease-out",fill:"backwards"});
  }
  _closeSearch(){
    const p=this._searchPanel,head=this._searchHead,shift=this._searchShift;
    if(this._searchClosing)return;
    if(!p||!shift||head.hidden||!this.isConnected||!this._searchMotionOn()){this._finishCloseSearch();return;}
    // Slide first, then swap the view: the bar never leaves the card and is not clipped.
    this._searchInput?.blur?.();p.style.pointerEvents="none";const ease="cubic-bezier(.3,.1,.25,1)",field=head.querySelector(".search-field");
    for(const x of [head.querySelector(".search-cancel"),...[...p.children].filter(x=>x!==head)])x?.animate([{opacity:1},{opacity:0}],{duration:150,easing:"ease-out",fill:"forwards"});
    field.animate([shift.end,shift.start],{duration:260,easing:ease,fill:"forwards"});
    head.animate([{transform:"none"},{transform:"translateY("+shift.y+"px)"}],{duration:260,easing:ease,fill:"forwards"});
    this._searchClosing=setTimeout(()=>{
      this._searchClosing=null;if(!this._searchOpen||this._searchPanel!==p)return;
      this._finishCloseSearch();
      for(const x of this.shadowRoot.querySelectorAll(".now-head .round,.home-head>:not(.home-search),.audio-middle,.audio-tail"))x.animate([{opacity:0},{opacity:1}],{duration:200,easing:"ease-out"});
    },260);
  }
  _finishCloseSearch(){
    this._resetSearch();this._render();const middle=this.shadowRoot.querySelector(".audio-middle");if(middle)middle.scrollTop=this._homeBeforeSearch||0;for(const x of this.shadowRoot.querySelectorAll("[data-scroll]"))x.scrollLeft=this._homeCarousels?.get(x.dataset.scroll)||0;
  }
  _searchChange(query,tab=this._searchTab,kind=this._searchKind,immediate=false){
    // A space at the end or an unchanged text is no new search.
    if(!immediate&&tab===this._searchTab&&kind===this._searchKind&&!this._playlistDetail&&this._searchQuery&&String(query||"").trim()===this._searchQuery.trim()){this._searchQuery=String(query||"");return;}
    this._playlistDetail=null;clearTimeout(this._searchDebounce);this._appleAbort?.abort();this._searchToken++;this._searchQuery=String(query||"").slice(0,tab==="apple"?1000:200);this._searchTab=tab;this._searchKind=tab==="apple"&&kind==="own"?"track":kind;if(tab==="apple"&&myhsAppleLink(this._searchQuery)?.type==="playlist")this._searchKind="playlist";kind=this._searchKind;
    this._searchItems=[];this._searchNext=null;this._searchBusy=false;this._searchPending=tab==="all"||tab==="library"||tab==="spotify"&&!!(this._searchQuery.trim()||kind==="own")||tab==="apple"&&!!(this._searchQuery.trim()||kind==="playlist");this._searchError="";this._searchMessage="";this._searchResultKey=null;
    this._cancelAllSearch();
    this._refreshSearch();
    if(tab==="all"){if(immediate)this._allSearch();else this._searchDebounce=setTimeout(()=>this._allSearch(),450);}
    else if(tab==="spotify"&&(this._searchQuery.trim()||kind==="own")){
      if(immediate)void this._spotifySearch();else this._searchDebounce=setTimeout(()=>this._spotifySearch(),350);
    }else if(tab==="library"){if(immediate)void this._librarySearch();else this._searchDebounce=setTimeout(()=>this._librarySearch(),350);}else if(tab==="apple"&&(this._searchQuery.trim()||kind==="playlist")){if(immediate||kind==="playlist")void this._appleSearch();else this._searchDebounce=setTimeout(()=>this._appleSearch(),500);}
  }
  _appleCountry(){const c=String(this._c.apple_music_country||"DE").trim().toUpperCase();return /^[A-Z]{2}$/.test(c)?c:"DE";}
  _appleStorageKey(){return "myhs-apple-playlists-v1:"+(this._h?.user?.id||"local");}
  _normalizeApplePlaylists(list){
    return (Array.isArray(list)?list:[]).filter(i=>this._validApple(i)&&i.media_content_type==="playlist"&&typeof i.title==="string").slice(0,200).map(i=>({...i,title:i.thumbnail||i._appleMetadata?myhsApplePlaylistTitle(i.title,myhsAppleLink(i.media_content_id)):myhsAppleLink(i.media_content_id).title,thumbnail:myhsAppleArtwork(i.thumbnail),_appleSaved:true,can_play:true}));
  }
  _applePlaylists(){
    const key=this._appleStorageKey();let list=myhsAppleSaved.get(key);
    if(!list){try{list=JSON.parse(globalThis.localStorage?.getItem(key)||"[]");}catch{list=[];}}
    return this._normalizeApplePlaylists(list);
  }
  _cacheApplePlaylists(list){
    const key=this._appleStorageKey();myhsAppleSaved.set(key,list);
    try{globalThis.localStorage?.setItem(key,JSON.stringify(list));}catch{}
  }
  // One list for everybody: Home Assistant's system storage can be read by every user but written only by
  // administrators. What another user imports stays in that user's own list, on top of the common one.
  async _commonApplePlaylists(h,mutate){
    let result;try{result=await h.callWS({type:"frontend/get_system_data",key:MYHS_APPLE_USER_KEY});}catch{return null;}
    if(!result||!("value" in result)||result.value!==null&&!Array.isArray(result.value))return null;
    const personal=await h.callWS({type:"frontend/get_user_data",key:MYHS_APPLE_USER_KEY});
    if(!personal||!("value" in personal))throw Error("Speicher nicht verfügbar");
    const plain=list=>this._normalizeApplePlaylists(list).map(({_appleShared,...i})=>i),id=i=>i.media_content_id,admin=h.user?.is_admin===true;
    const common=plain(result.value),own=plain(Array.isArray(personal.value)?personal.value:result.value===null?this._applePlaylists():[]),known=new Set(common.map(id));
    const before=[...own.filter(i=>!known.has(id(i))),...common],after=mutate?plain(mutate(before)):before;
    if(admin){
      if(JSON.stringify(after)!==JSON.stringify(common))await h.callWS({type:"frontend/set_system_data",key:MYHS_APPLE_USER_KEY,value:after});
      if(personal.value?.length)await h.callWS({type:"frontend/set_user_data",key:MYHS_APPLE_USER_KEY,value:[]});
      return after.map(i=>({...i,_appleShared:true}));
    }
    const mine=after.filter(i=>!known.has(id(i)));
    if(JSON.stringify(mine)!==JSON.stringify(personal.value||[]))await h.callWS({type:"frontend/set_user_data",key:MYHS_APPLE_USER_KEY,value:mine});
    return [...mine,...common.map(i=>({...i,_appleShared:true}))];
  }
  async _syncApplePlaylists(mutate=null){
    const key=this._appleStorageKey(),h=this._h;
    const run=async()=>{
      if(key!==this._appleStorageKey())return false;
      let list=this._applePlaylists(),remote=false,mutated=false;
      try{
        const common=await this._commonApplePlaylists(h,mutate);
        if(common){if(key===this._appleStorageKey())this._cacheApplePlaylists(common);return true;}
        const result=await h.callWS({type:"frontend/get_user_data",key:MYHS_APPLE_USER_KEY});
        if(key!==this._appleStorageKey())return false;
        if(!result||!("value" in result))throw Error("Speicher nicht verfügbar");
        if(Array.isArray(result.value))list=this._normalizeApplePlaylists(result.value);
        else if(result.value!==null)throw Error("Unerwartetes Speicherformat");
        if(mutate||result.value===null&&list.length){
          list=this._normalizeApplePlaylists(mutate?mutate(list):list);mutated=!!mutate;
          await h.callWS({type:"frontend/set_user_data",key:MYHS_APPLE_USER_KEY,value:list});
        }
        remote=true;
      }catch{if(mutate&&!mutated)list=this._normalizeApplePlaylists(mutate(list));}
      if(key===this._appleStorageKey())this._cacheApplePlaylists(list);
      return remote;
    };
    const pending=(myhsAppleWrites.get(key)||Promise.resolve()).catch(()=>{}).then(run);
    myhsAppleWrites.set(key,pending);try{return await pending;}finally{if(myhsAppleWrites.get(key)===pending)myhsAppleWrites.delete(key);}
  }
  async _fetchApplePlaylistPage(link){
    const cached=myhsApplePages.get(link.url);
    if(cached&&Date.now()-cached.time<300000)return cached.data;
    const path=new URL(link.url).pathname,parts=path.split("/").filter(Boolean);
    let timer,controller;
    try{
      const load=async()=>{
        if(this._h?.services?.rest_command?.myhs_apple_playlist_metadata){
          const res=await this._h.callWS({type:"call_service",domain:"rest_command",service:"myhs_apple_playlist_metadata",service_data:{country:parts[0],slug:parts[2],playlist_id:parts[3]},return_response:true});
          const r=res?.response;if(Number(r?.status)!==200||typeof r.content!=="string")throw Error("Apple-Playlist nicht verfügbar");return r.content;
        }
        controller=typeof AbortController==="function"?new AbortController():null;
        const r=await fetch(link.url,{credentials:"omit",referrerPolicy:"no-referrer",headers:{Accept:"text/html"},signal:controller?.signal});
        if(!r.ok)throw Error("Apple-Playlist nicht verfügbar");return r.text();
      };
      const html=await Promise.race([load(),new Promise((_,reject)=>{timer=setTimeout(()=>{controller?.abort();reject(Error("Apple-Playlist: Zeitüberschreitung"));},8000);})]);
      const data=myhsApplePlaylistPage(html,link);
      if(myhsApplePages.size>=30)myhsApplePages.delete(myhsApplePages.keys().next().value);
      myhsApplePages.set(link.url,{time:Date.now(),data});return data;
    }finally{clearTimeout(timer);}
  }
  _showApplePlaylists(){
    const query=this._searchQuery.trim(),link=myhsAppleLink(query);
    this._searchItems=this._applePlaylists().filter(i=>!query||i.media_content_id===link?.url||i.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  }
  async _saveApplePlaylist(value){
    const link=myhsAppleLink(value);if(link?.type!=="playlist"||this._appleImporting)return false;
    const key=this._appleStorageKey(),panel=this._searchPanel;
    this._appleImporting=true;this._refreshSearch();
    try{
      let metadata;try{metadata=await this._fetchApplePlaylistPage(link);}catch{}
      if(key!==this._appleStorageKey())return false;
      const item={title:metadata?.title||link.title,thumbnail:metadata?.thumbnail||"",_appleMetadata:!!metadata,subtitle:"Apple Music · Playlist",media_class:"playlist",media_content_type:"playlist",media_content_id:link.url,_apple:true,_appleSaved:true,can_play:true};
      const shared=await this._syncApplePlaylists(list=>[item,...list.filter(i=>i.media_content_id!==link.url)].slice(0,200));
      if(this._searchOpen&&panel===this._searchPanel&&this._searchTab==="apple"){
        if(this._searchInput)this._searchInput.value="";
        this._searchQuery="";this._searchKind="playlist";this._showApplePlaylists();
        this._searchMessage=(shared?this._applePlaylists().find(i=>i.media_content_id===link.url)?._appleShared?"Playlist für alle Benutzer gespeichert.":"Playlist für alle Player gespeichert.":"Playlist lokal gespeichert; HA-Speicher nicht erreichbar.")+(!metadata?.thumbnail?" Cover nicht öffentlich erreichbar; siehe README.":"");
      }
      return true;
    }finally{this._appleImporting=false;this._refreshSearch();}
  }
  async _removeApplePlaylist(item){
    const panel=this._searchPanel;await this._syncApplePlaylists(list=>list.filter(i=>i.media_content_id!==item.media_content_id));
    if(panel===this._searchPanel&&this._searchTab==="apple"){this._showApplePlaylists();this._refreshSearch();}
  }
  async _upgradeApplePlaylist(item){
    const link=myhsAppleLink(item.media_content_id);if(link?.type!=="playlist")return;
    let metadata;try{metadata=await this._fetchApplePlaylistPage(link);}catch{return;}
    if(!metadata.thumbnail&&metadata.title===item.title)return;
    const panel=this._searchPanel;
    await this._syncApplePlaylists(list=>list.map(i=>i.media_content_id===item.media_content_id?{...i,title:metadata.title||i.title,thumbnail:metadata.thumbnail||i.thumbnail,_appleMetadata:true}:i));
    if(panel===this._searchPanel&&this._searchTab==="apple"){this._showApplePlaylists();this._refreshSearch();}
  }
  async _appleSearch(){
    if(!this._searchOpen||this._searchTab!=="apple"||this._searchBusy||this._c.show_apple_music===false)return false;
    const kind=this._searchKind,query=this._searchQuery.trim(),country=this._appleCountry();
    this._searchPending=false;
    if(kind==="playlist"){
      const token=this._searchToken,panel=this._searchPanel;
      this._showApplePlaylists();this._refreshSearch();
      await this._syncApplePlaylists();
      if(token!==this._searchToken||panel!==this._searchPanel||this._searchKind!=="playlist")return false;
      this._showApplePlaylists();this._refreshSearch();
      // Refresh existing imports gradually, without requiring the user to paste every link again.
      const missing=this._searchItems.filter(i=>!i.thumbnail||!i._appleMetadata).slice(0,2);
      for(const item of missing){if(token!==this._searchToken||panel!==this._searchPanel)break;await this._upgradeApplePlaylist(item);}
      return true;
    }
    if(!query||!["track","album"].includes(kind))return false;
    const token=++this._searchToken,player=this._selected,key=JSON.stringify([country,kind,query.toLocaleLowerCase()]);
    const current=()=>this._searchOpen&&this._searchToken===token&&this._selected===player&&this._searchTab==="apple";
    this._searchBusy=true;this._searchError="";this._refreshSearch();
    let timeout,controller;
    try{
      const cached=myhsAppleCache.get(key);
      if(cached&&Date.now()-cached.time<300000){this._searchItems=cached.items;return true;}
      // Bound the public search rate; a superseded request never starts after waiting.
      while(Date.now()-myhsAppleLastRequest<3100){
        await new Promise(resolve=>setTimeout(resolve,Math.max(1,3100-(Date.now()-myhsAppleLastRequest))));
        if(!current())return false;
      }
      if(!current())return false;
      myhsAppleLastRequest=Date.now();
      const entity=kind==="track"?"song":"album",hasRest=!!this._h?.services?.rest_command?.myhs_apple_music_search;
      const request=async()=>{
        if(hasRest){
          const reply=await this._h.callWS({type:"call_service",domain:"rest_command",service:"myhs_apple_music_search",service_data:{query:query.slice(0,200),country,entity},return_response:true});
          const r=reply?.response;if(!r||Number(r.status)!==200)throw Error("Apple-Suchdienst antwortet nicht.");
          return typeof r.content==="string"?JSON.parse(r.content):r.content;
        }
        controller=typeof AbortController==="function"?new AbortController():null;this._appleAbort=controller;
        const url="https://itunes.apple.com/search?"+new URLSearchParams({term:query.slice(0,200),country,media:"music",entity,limit:"25"});
        const r=await fetch(url,{credentials:"omit",referrerPolicy:"no-referrer",headers:{Accept:"application/json"},signal:controller?.signal});
        if(!r.ok)throw Error("Apple-Suche nicht erreichbar.");
        return r.json();
      };
      const result=await Promise.race([request(),new Promise((_,reject)=>{timeout=setTimeout(()=>{controller?.abort();reject(Error("Zeitüberschreitung der Apple-Suche."));},10000);})]);
      if(!current())return false;
      if(!Array.isArray(result?.results))throw Error("Apple hat keine gültige Ergebnisliste geliefert.");
      const items=[...new Map(result.results.slice(0,25).map(i=>myhsAppleItem(i,kind,country)).filter(Boolean).map(i=>[i.media_content_id,i])).values()];
      if(myhsAppleCache.size>=50)myhsAppleCache.delete(myhsAppleCache.keys().next().value);
      myhsAppleCache.set(key,{time:Date.now(),items});this._searchItems=items;return true;
    }catch(e){if(current())this._searchError=this._h?.services?.rest_command?.myhs_apple_music_search?(e.message||"Apple-Suche fehlgeschlagen."):"Apple-Suche nicht erreichbar. Falls der Browser sie blockiert, richte optional rest_command.myhs_apple_music_search ein (README).";return false;}
    finally{clearTimeout(timeout);if(this._appleAbort===controller)this._appleAbort=null;if(current()){this._searchBusy=false;this._refreshSearch();}}
  }
  async _spotifySearch(more=false){
    if(!this._searchOpen||this._searchTab!=="spotify"||this._searchBusy)return false;
    const account=this._spotifyAccount(),kind=this._searchKind,query=this._searchQuery.trim(),type=MYHS_SPOTIFY_TYPES[kind],offset=more?this._searchNext:0;
    if(!type||offset==null||(!query&&kind!=="own"))return false;
    this._searchPending=false;
    if(!account||!this._h?.services?.spotifyplus?.[type[0]]){this._searchError="SpotifyPlus-Konto bzw. Suchdienst fehlt. Wähle das Konto im Karteneditor.";this._refreshSearch();return false;}
    const token=++this._searchToken,player=this._selected,limit=kind==="own"?50:10;
    this._searchBusy=true;this._searchError="";this._refreshSearch();
    try{
      let cursor=offset,items=[],next=null;
      // SpotifyPlus applies its personal-playlist name filter AFTER fetching each page.
      // Continue across empty pages so searching finds playlists outside the first page.
      do {
        const data={entity_id:account,limit,offset:cursor,...(kind==="own"?{sort_result:false,...(query?{filter_criteria:query}:{})}:{criteria:query})};
        const response=await this._h.callWS({type:"call_service",domain:"spotifyplus",service:type[0],service_data:data,return_response:true});
        if(!this._searchOpen||token!==this._searchToken||player!==this._selected||account!==this._spotifyAccount())return false;
        const result=response?.response?.result||response?.result;
        if(!result||!Array.isArray(result.items))throw Error("SpotifyPlus hat keine verwertbare Ergebnisliste zurückgegeben.");
        items.push(...result.items.map(i=>myhsSpotifyItem(i,kind)).filter(Boolean));
        const nextOffset=cursor+limit,total=result.total==null?NaN:Number(result.total),maxOffset=kind==="own"?10000:1000;
        next=nextOffset<=maxOffset&&(result.next||Number.isFinite(total)&&nextOffset<total||!Number.isFinite(total)&&result.items.length===limit)?nextOffset:null;
        cursor=next;
      }while(kind==="own"&&query&&next!==null&&items.length<10);
      this._searchItems=[...new Map([...(more?this._searchItems:[]),...items].map(i=>[i.media_content_id,i])).values()];
      this._searchNext=next;
      return true;
    }catch(e){if(token===this._searchToken)this._searchError=e?.message||"Spotify-Suche fehlgeschlagen.";return false;}
    finally{if(token===this._searchToken){this._searchBusy=false;this._refreshSearch();}}
  }
  // "Alle": every source runs its normal search on its own state, so a slow or missing one never blocks the others.
  _searchAllKey(){return "myhs-audio-search-all-v1";}
  _searchAllPreferred(){try{return globalThis.localStorage?.getItem(this._searchAllKey())==="1";}catch{return false;}}
  _rememberSearchAll(on){try{globalThis.localStorage?.setItem(this._searchAllKey(),on?"1":"0");}catch{}}
  _cancelAllSearch(){for(const x of this._searchAll||[]){x._searchToken++;x._searchBusy=false;x._appleAbort?.abort();}this._searchAll=[];}
  _allSearch(){
    if(!this._searchOpen||this._searchTab!=="all")return false;
    this._cancelAllSearch();this._searchPending=false;
    const query=this._searchQuery.trim(),main=this,start=(tab,kind,run)=>{
      const sub=Object.create(main);
      Object.assign(sub,{_searchTab:tab,_searchKind:kind,_searchQuery:query,_searchToken:0,_searchItems:[],_searchNext:null,_searchBusy:false,_searchPending:true,_searchError:"",_searchMessage:"",_appleAbort:null,_refreshSearch:()=>{if(main._searchAll?.includes(sub))main._refreshSearch();}});
      this._searchAll.push(sub);return ()=>sub[run]();
    };
    const jobs=this._libraryOn()?[start("library",query?"all":"playlist","_librarySearch")]:[];
    if(query){
      const account=this._spotifyAccount(),has=x=>!!account&&!!this._h?.services?.spotifyplus?.[x];
      if(has("search_tracks"))jobs.push(start("spotify","track","_spotifySearch"));
      if(has("search_playlists"))jobs.push(start("spotify","playlist","_spotifySearch"));
      if(this._c.show_apple_music!==false)jobs.push(start("apple","track","_appleSearch"));
    }
    for(const run of jobs)void run();
    this._refreshSearch();return true;
  }
  _allGroups(q){
    const pick=(tab,kind)=>(this._searchAll||[]).filter(x=>x._searchTab===tab&&(!kind||x._searchKind===kind)),state=list=>({busy:list.some(x=>x._searchBusy||x._searchPending),error:list.map(x=>x._searchError).find(Boolean)||""});
    const radio=(this._sections.radio||[]).filter(i=>String(i.title||"").toLocaleLowerCase().includes(q)),library=pick("library"),tracks=pick("spotify","track"),lists=pick("spotify","playlist"),apple=pick("apple");
    const found=list=>list.flatMap(x=>x._searchItems),group=(tab,label,items,limit,list)=>({tab,label,items:items.slice(0,limit),more:items.length>limit,...state(list)});
    const spotify=[...found(tracks).slice(0,4),...found(lists).slice(0,2)];
    return [group("radio","Radio",radio,4,[]),group("library","Bibliothek",found(library),4,library),{...group("spotify","Spotify",spotify,6,[...tracks,...lists]),more:!!spotify.length},group("apple","Apple Music",found(apple),4,apple)].filter(g=>g.items.length||g.busy||g.error);
  }
  _libraryItem(i){
    const type=i?.media_content_type,id=i?.media_content_id;
    if(!i?.title||typeof id!=="string"||!id||id.startsWith("media-source:")||id.startsWith("/")||!["track","album","artist","playlist"].includes(type))return null;
    if(type==="playlist"&&(i.can_play||i.can_expand))return {...i,_sonosPlaylist:true,_sonosFavorite:false,can_play:true,subtitle:"Playlist"};
    if(!i.can_play||!this._nativeLibraryId(type,id))return null;
    return {...i,_sonosLibrary:true,subtitle:({track:"Titel",album:"Album",artist:"Künstler"})[type]};
  }
  _nativeLibraryId(type,id){
    if(typeof id!=="string"||!id)return false;
    return type==="track"?/^(?:x-(?:file-cifs|sonos-http|sonos-spotify):|smb:|spotify:)/i.test(id):["album","artist"].includes(type)&&/^A:/i.test(id);
  }
  async _librarySearch(){
    if(!this._searchOpen||this._searchTab!=="library"||this._searchBusy)return false;
    const player=this._selected,token=++this._searchToken,kind=this._searchKind,q=this._searchQuery.trim(),needle=q.toLocaleLowerCase();
    const current=()=>this._searchOpen&&this._searchTab==="library"&&token===this._searchToken&&player===this._selected;
    const matches=i=>String(i.title||"").toLocaleLowerCase().includes(needle),filter=i=>kind==="playlist"?i._sonosPlaylist||i._sonosFavorite&&(/playlist/i.test(i.media_class||"")||!["album","track","artist"].includes(i.media_class)):kind==="all"||i.media_class===kind||i.media_content_type===kind;
    let items=[],nativeOK=false;this._searchPending=false;this._searchBusy=true;this._refreshSearch();
    try{
      if(!this._isSonos(player))throw Error("Kein Sonos-Lautsprecher ausgewählt.");
      // Explicit Sonos favorites and saved playlists only, never the global HA media browser.
      items=(this._sections.playlist||[]).filter(i=>matches(i)&&filter(i));
      if(kind==="playlist"||kind==="all"){
        try{
          const lists=await this._browseCall({media_content_type:"playlist",media_content_id:"A:PLAYLISTS"});
          if(!current())return false;
          items.push(...(lists?.children||[]).map(i=>this._libraryItem(i)).filter(i=>i&&matches(i)&&filter(i)));
        }catch{}
      }
      if(q){
        try{
          const r=await this._h.callWS({type:"media_player/search_media",entity_id:player,search_query:q,media_filter_classes:kind==="all"?["track","album","artist","playlist"]:[kind]});
          if(!current())return false;if(!Array.isArray(r?.result))throw Error("Sonos-Suchergebnis nicht verfügbar");
          nativeOK=true;items.push(...r.result.map(i=>this._libraryItem(i)).filter(i=>i&&filter(i)));
        }catch{
          if(!current())return false;
          // Older Sonos integrations: browse only native local-library containers.
          try{
            const root=await this._browseCall();if(!current())return false;
            const folders=(root?.children||[]).filter(i=>i.can_expand&&/^A:/i.test(String(i.media_content_id))&&["track","album","artist","playlist"].includes(i.media_content_type)&&(kind==="all"||i.media_content_type===kind)).slice(0,4);
            for(const folder of folders){if(!current())return false;try{const node=await this._browseCall(folder);if(!current())return false;items.push(...(node?.children||[]).map(i=>this._libraryItem(i)).filter(i=>i&&matches(i)&&filter(i)));}catch{}}
          }catch{}
        }
      }
      if(!current())return false;
      this._searchItems=[...new Map(items.map(i=>[i.media_content_type+":"+i.media_content_id,i])).values()].slice(0,300);
      if(q&&!nativeOK)this._searchMessage="Verfügbare Sonos-Favoriten und Bibliothekseinträge; die Sonos-Volltextsuche ist hier nicht verfügbar.";
      return true;
    }catch(e){if(current())this._searchError=e.message||"Sonos-Bibliothek nicht verfügbar.";return false;}
    finally{if(current()){this._searchBusy=false;this._refreshSearch();}}
  }
  _canSearchAdd(item){
    return item?.media_content_type==="track"&&item.can_play!==false&&
      (this._validSpotify(item)||this._validApple(item)||!!item._sonosLibrary&&this._nativeLibraryId("track",item.media_content_id));
  }
  async _searchAdd(item){
    if(this._searchPlaying||!this._canSearchAdd(item)||!this._isSonos(this._selected))return false;
    const player=this._selected,coord=this._coordinator(),panel=this._searchPanel,token=this._searchToken;
    const current=()=>this._searchOpen&&panel===this._searchPanel&&token===this._searchToken&&player===this._selected&&coord===this._coordinator();
    this._searchPlaying=true;this._searchError="";this._searchMessage="";this._refreshSearch();
    let ok=false;
    try{
      if(!current())return false;
      await this._h.callService("media_player","play_media",{media_content_type:"track",media_content_id:item.media_content_id,enqueue:"add"},{entity_id:coord});
      ok=true;if(current())this._searchMessage="Zur Warteschlange hinzugefügt.";
    }catch(e){if(current())this._searchError=e.message||"Hinzufügen fehlgeschlagen.";}
    finally{if(panel===this._searchPanel){this._searchPlaying=false;this._refreshSearch();}}
    return ok;
  }
  async _searchPlay(item){
    if(this._searchPlaying)return;
    const player=this._selected,token=this._searchToken,panel=this._searchPanel;this._searchPlaying=true;this._error="";this._refreshSearch();
    const ok=await this._activate(item);
    if(!this._searchOpen||panel!==this._searchPanel)return;
    this._searchPlaying=false;if(token!==this._searchToken||player!==this._selected){this._refreshSearch();return;}
    if(ok)this._closeSearch();else {this._searchError=this._error||"Wiedergabe konnte nicht gestartet werden.";this._refreshSearch();}
  }
  _canOpenPlaylist(i){return i?.media_content_type==="playlist"&&(this._validApple(i)||this._validSpotify(i)||!!i._sonosPlaylist);}
  async _openPlaylist(i,more=false){
    if(!this._searchOpen||!this._canOpenPlaylist(i))return false;
    const detail=more?this._playlistDetail:{item:i,items:[],next:0,error:"",busy:false};
    if(!detail||detail.busy||more&&detail.next===null)return false;
    this._playlistDetail=detail;detail.busy=true;detail.error="";this._searchResultKey=null;this._refreshSearch();
    const current=()=>this._searchOpen&&this._playlistDetail===detail;
    try{
      let items=[],next=null;
      if(this._validSpotify(i)){
        const account=this._spotifyAccount();
        if(!account||!this._h?.services?.spotifyplus?.get_playlist_items)throw Error("SpotifyPlus unterstützt diese Titelliste nicht.");
        const offset=detail.next||0,limit=50;
        const reply=await this._h.callWS({type:"call_service",domain:"spotifyplus",service:"get_playlist_items",service_data:{entity_id:account,playlist_id:i.media_content_id.split("/").pop(),limit,offset},return_response:true});
        const r=reply?.response?.result||reply?.result;
        if(!Array.isArray(r?.items))throw Error("Spotify hat keine Titelliste geliefert.");
        items=r.items.map(t=>myhsSpotifyItem(t?.track||t?.item||t,"track")).filter(Boolean);
        if(r.next||Number(r.total)>offset+r.items.length)next=r.items.length?offset+r.items.length:null;
      }else if(this._validApple(i)){
        const metadata=await this._fetchApplePlaylistPage(myhsAppleLink(i.media_content_id));
        items=metadata.tracks;
        if(!items.length)throw Error("Apple stellt die Titel dieser Playlist nicht öffentlich bereit.");
      }else{
        const result=await this._browseCall(i);items=(result?.children||[]).map(t=>this._libraryItem(t)).filter(t=>t?.media_content_type==="track");
      }
      if(!current())return false;
      detail.items=more?[...detail.items,...items]:items;detail.next=next;
      return true;
    }catch(e){if(current())detail.error=e.message||"Titelliste nicht verfügbar.";return false;}
    finally{if(current()){detail.busy=false;this._searchResultKey=null;this._refreshSearch();}}
  }
  _closePlaylist(){if(this._playlistDetail?.home){this._closeSearch();return;}this._playlistDetail=null;this._searchResultKey=null;this._refreshSearch();}
  _renderSearch(){
    // The input is created once. Playback updates and search results never replace it.
    if(!this._searchPanel){
      const p=this._make("div","search-panel"),h=this._make("div","search-head"),field=this._make("div","search-field"),input=this._make("input");
      input.type="search";input.placeholder="Suchen";input.value=this._searchQuery;input.autocomplete="off";input.setAttribute("aria-label","Medien suchen");input.setAttribute("enterkeyhint","search");input.setAttribute("autocorrect","off");input.setAttribute("autocapitalize","off");input.setAttribute("spellcheck","false");this._searchFieldEl=field;
      input.addEventListener("input",()=>this._searchChange(input.value));
      input.addEventListener("keydown",ev=>{if(ev.key==="Escape"){ev.preventDefault();this._closeSearch();}else if(ev.key==="Enter"){ev.preventDefault();this._searchChange(input.value,this._searchTab,this._searchKind,true);}});
      const clear=this._button("mdi:close","Suchtext löschen",()=>{input.value="";this._searchChange("",this._searchTab,this._searchKind,true);input.focus?.();},"search-clear");clear.hidden=!input.value;field.append(this._icon("mdi:magnify"),input,clear);this._searchClear=clear;const cancel=this._button(null,"Suche schließen",()=>this._closeSearch(),"search-cancel");cancel.textContent="Abbrechen";h.append(field,cancel);
      const tabs=this._make("div","search-tabs"),kinds=this._make("div","search-kinds"),results=this._make("div","search-results");
      tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Suchquelle");kinds.setAttribute("role","group");kinds.setAttribute("aria-label","Spotify-Medientyp");results.setAttribute("aria-live","polite");
      this._searchTabButtons=new Map();this._searchKindButtons=new Map();
      for(const [key,label] of [["all","Alle"],["radio","Radio"],["spotify","Spotify"],...(this._c.show_apple_music!==false?[["apple","Apple Music"]]:[]),...(this._libraryOn()?[["library","Bibliothek"]]:[])]){const b=this._button(null,label,()=>{this._rememberSearchAll(key==="all");this._searchChange(input.value,key,key==="library"?(!input.value.trim()?"playlist":["track","album","playlist"].includes(this._searchKind)?this._searchKind:"playlist"):MYHS_SPOTIFY_TYPES[this._searchKind]?this._searchKind:"track",true);});const logo={spotify:"spotify",apple:"apple_music"}[key];if(logo){b.classList.add("logo-tab");b.append(...this._sourceBar(logo,false).children);}else b.textContent=label;tabs.append(b);this._searchTabButtons.set(key,b);}
      for(const [key,[,label]] of Object.entries(MYHS_SPOTIFY_TYPES)){const b=this._button(null,key==="own"?"Meine Playlists":label,()=>this._searchChange(input.value,this._searchTab,key,true));b.textContent=label;kinds.append(b);this._searchKindButtons.set(key,b);}
      // Touch: browsing (scrolling, or switching with an empty field) closes it.
      if(this._searchTouch()){
        const browse=()=>{if(this.shadowRoot.activeElement===input)input.blur?.();},idle=()=>{if(!input.value.trim())browse();};
        results.addEventListener("touchmove",browse,{passive:true});tabs.addEventListener("click",idle);kinds.addEventListener("click",idle);
      }
      const playlistHead=this._make("div","playlist-header");playlistHead.hidden=true;p.append(h,tabs,kinds,playlistHead,results);this._searchHead=h;this._searchTabs=tabs;this._playlistHead=playlistHead;this._searchPanel=p;this._searchInput=input;this._searchKinds=kinds;this._searchResultsEl=results;this._searchResultKey=null;this._el.replaceChildren(p);
    }
    this._refreshSearch();
  }
  _refreshSearch(){
    if(!this._searchOpen||!this._searchResultsEl)return;
    if(this._searchClear)this._searchClear.hidden=!this._searchQuery;
    for(const [key,b] of this._searchTabButtons)b.setAttribute("aria-pressed",String(key===this._searchTab));
    for(const [key,b] of this._searchKindButtons)b.setAttribute("aria-pressed",String(key===this._searchKind));
    const all=this._searchTab==="all";this._searchKinds.hidden=all||this._searchTab==="radio";this._searchKindButtons.get("own").hidden=["library","apple"].includes(this._searchTab);this._searchKinds.setAttribute("aria-label",this._searchTab==="library"?"Bibliothek-Medientyp":this._searchTab==="apple"?"Apple Music-Medientyp":"Spotify-Medientyp");
    const q=this._searchQuery.trim().toLocaleLowerCase(),spotify=this._searchTab==="spotify",library=this._searchTab==="library",apple=this._searchTab==="apple",account=this._spotifyAccount();
    const detail=this._playlistDetail;this._searchHead.hidden=!!detail;this._searchTabs.hidden=!!detail;this._searchKinds.hidden=!!detail||all||this._searchTab==="radio";this._playlistHead.hidden=!detail;let groups=all&&!detail?this._allGroups(q):[],items=detail?detail.items:all?groups.flatMap(g=>g.items):spotify||library||apple?this._searchItems:(this._sections.radio||[]).filter(i=>String(i.title||"").toLocaleLowerCase().includes(q));
    let stale=false;if(!detail)({groups,items,stale}=this._holdResults(q,groups,items));if(this._searchFieldEl)this._searchFieldEl.className="search-field"+(q&&(this._searchBusy||this._searchPending||groups.some(g=>g.busy))?" busy":"");
    const key=JSON.stringify([this._searchTab,this._searchKind,q,stale,groups.map(g=>[g.tab,g.items.length,g.busy,g.error,g.more,g.stale]),items.map(i=>[i.media_content_id,i.media_content_type,i.can_play,i.title,i.subtitle,i.thumbnail,this._canSearchAdd(i),this._canOpenPlaylist(i)]),this._searchBusy,this._searchPending,this._searchPlaying,this._searchError,this._searchMessage,this._searchNext,account,this._ready(),this._appleImporting,detail?.item?.media_content_id,detail?.busy,detail?.error,detail?.next]);
    if(key===this._searchResultKey)return;this._searchResultKey=key;
    const out=this._searchResultsEl,children=[],cache=this._searchRows||new Map(),rows=new Map(),fresh=[];
    // A row whose content did not change keeps its element, so covers never load or blink twice.
    const reuse=(id,sig,build)=>{let key=id,n=1;while(rows.has(key))key=id+"#"+n++;const hit=cache.get(key),entry=hit?.sig===sig?hit:{sig,node:build()};if(entry!==hit)fresh.push(entry.node);rows.set(key,entry);children.push(entry.node);};
    if(detail){
      const head=this._playlistHead;
      head.replaceChildren(this._button("mdi:chevron-left",detail.home?"Zurück zu den Favoriten":"Zurück zur Suche",()=>this._closePlaylist(),"search-add"),this._make("strong","heading-text",detail.item.title),this._button("mdi:play","Ganze Playlist abspielen",()=>this._searchPlay(detail.item),"search-add",this._searchPlaying||!this._ready()));
      if(detail.item._appleSaved&&(!detail.item._appleShared||this._h?.user?.is_admin===true))head.append(this._button("mdi:delete-outline","Gespeicherten Playlist-Link entfernen",async()=>{await this._removeApplePlaylist(detail.item);this._closePlaylist();},"search-add"));
      if(detail.error)children.push(this._make("div","error",detail.error));
    }else if(spotify&&!account)children.push(this._make("div","search-status","Für Spotify bitte SpotifyPlus in Home Assistant verbinden und das Konto im Karteneditor auswählen."));
    else if(spotify&&!q&&this._searchKind!=="own")children.push(this._make("div","search-status","Suche im Spotify-Katalog nach Titeln, Alben oder Playlists."));
    if(!detail&&apple&&this._searchKind==="playlist"){
      const link=myhsAppleLink(this._searchQuery);
      if(link?.type==="playlist"&&!this._applePlaylists().some(i=>i.media_content_id===link.url)){
        const save=this._button("mdi:plus","Apple-Music-Playlist importieren",()=>this._saveApplePlaylist(this._searchQuery),"apple-save",this._appleImporting);save.append(this._make("span","",this._appleImporting?"Wird importiert …":"Playlist importieren: "+link.title));children.push(save);
      }else if(!this._applePlaylists().length)children.push(this._make("div","search-status","Apple-Music-Playlist-Link in das Suchfeld einfügen, um ihn zu importieren."));
    }else if(!detail&&apple&&!q)children.push(this._make("div","search-status","Suche nach Titel, Künstler oder Album."));
    if(this._searchError)children.push(this._make("div","error",this._searchError));if(this._searchMessage)children.push(this._make("div","search-message",this._searchMessage));
    const addRow=(i,spotify,apple,library)=>{
      const from=spotify?"s":apple?"a":library?"l":"r";
      reuse((detail?"d":"")+from+":"+i.media_content_type+":"+(i.media_content_id??i.title),JSON.stringify([i.title,i.subtitle,i.thumbnail||i.artwork||i.image_url,i.can_play,i.media_class,this._canOpenPlaylist(i),this._canSearchAdd(i),!!this._searchPlaying,this._ready(),this._selected]),()=>buildRow(i,spotify,apple,library));
    };
    const buildRow=(i,spotify,apple,library)=>{
      const browse=!detail&&this._canOpenPlaylist(i);const row=this._button(null,(i.title||"Medium")+(browse?" öffnen":" abspielen"),()=>browse?this._openPlaylist(i):this._searchPlay(i),"search-result",this._searchPlaying||!this._ready()||!i.can_play);
      const text=this._make("div","search-text");text.append(this._make("strong","",i.title));if(i.media_content_type!=="playlist"&&!i._sonosPlaylist)text.append(this._make("span","muted",i.subtitle||(spotify?"Spotify":apple?"Apple Music":library?(i._sonosPlaylist?"Playlist":i.media_class==="album"?"Album":i.media_class==="track"?"Titel":"Favorit"):"Radiosender")));
      const art=this._art(i.thumbnail||i.artwork||i.image_url,spotify||library||apple?"mdi:music-note":"mdi:radio");this._fadeArt(art);row.append(art,text);
      // Play is always the last symbol, in the same column; opening or queueing sits to its left.
      const canAdd=this._canSearchAdd(i);if(!browse&&!canAdd){row.append(this._icon("mdi:play"));return row;}
      const entry=this._make("div","search-entry"),off=this._searchPlaying||!this._ready();entry.append(row);if(browse)row.append(this._icon("mdi:chevron-right"));
      if(canAdd){const add=this._button(null,(i.title||"Medium")+" zur Warteschlange hinzufügen",()=>this._searchAdd(i),"search-add",off),symbol=this._make("i","queue-add");symbol.setAttribute("aria-hidden","true");add.append(symbol);entry.append(add);}
      entry.append(this._button("mdi:play",(i.title||"Medium")+" abspielen",()=>this._searchPlay(i),"search-add",off||!i.can_play));return entry;
    };
    if(groups.length)for(const g of groups){
      reuse("head:"+g.tab,JSON.stringify([g.label,!!g.more,!q]),()=>{const head=this._make("div","search-group");head.append(this._make("strong","",g.label));
      if(g.more){const b=this._button(null,g.label+": alle Treffer anzeigen",()=>this._searchChange(this._searchInput?.value??this._searchQuery,g.tab,g.tab==="library"&&!q?"playlist":"track",true),"search-group-more");b.textContent="Mehr";head.append(b);}return head;});
      for(const i of g.items)addRow(i,g.tab==="spotify",g.tab==="apple",g.tab==="library");
      if(g.busy){if(!g.items.length)children.push(this._make("div","search-status","Wird geladen …"));}else if(g.error&&!g.items.length)children.push(this._make("div","search-message",g.error));
    }else for(const i of items)addRow(i,spotify,apple,library);
    if(detail){if(detail.busy)children.push(this._make("div","search-status","Wird geladen …"));else if(!detail.error&&!items.length)children.push(this._make("div","search-status","Keine verfügbaren Titel."));
      if(detail.next!==null&&!detail.busy&&!detail.error){const b=this._button(null,"Weitere Titel laden",()=>this._openPlaylist(detail.item,true),"search-more");b.textContent="Weitere Titel";children.push(b);}
    }else if(stale){/* earlier results stay visible; the search icon shows the progress */}
    else if(this._searchBusy||this._searchPending)children.push(this._make("div","search-status","Wird geladen …"));
    else if(all){if(!groups.length)children.push(this._make("div","search-status",q?"Keine Ergebnisse.":"Suche in "+(this._libraryOn()?"Radio, Bibliothek":"Radio")+(this._c.show_apple_music!==false?", Spotify und Apple Music.":" und Spotify.")));}
    else if(!items.length&&!this._searchError&&(apple?!!q&&this._searchKind!=="playlist":library||!spotify||account&&(q||this._searchKind==="own")))children.push(this._make("div","search-status",spotify||library||apple?"Keine Ergebnisse.":"Keine passenden Radio-Favoriten."));
    if(!detail&&spotify&&this._searchNext!==null&&!this._searchBusy){const b=this._button(null,"Weitere Ergebnisse laden",()=>this._spotifySearch(true),"search-more");b.textContent="Weitere Ergebnisse";children.push(b);}
    const scroll=out.scrollTop,hadRows=!!out.querySelector?.(".search-result");const view=JSON.stringify([this._searchTab,this._searchKind,q,detail?.item?.media_content_id]),same=this._searchRowsView===view;this._searchRowsView=view;this._searchRows=rows;
    this._placeChildren(out,children);out.scrollTop=same?scroll||0:0;this._searchMove(hadRows);
    if(hadRows&&!out.getAnimations?.().length)this._enter(fresh.filter(x=>x.className!=="search-group"),0,0,180);
  }
  _qualityBadges(){
    const coord=this._coordinator(),a=this._attrs(coord),st=this._state(coord)?.state;
    if(this._c.show_audio_quality===false||!["playing","paused","buffering"].includes(st))return [];
    const source=this._sourceBrand();
    if(["tv","line_in"].includes(source))return [];
    // The native integration generally does not publish music stream quality.
    // Only use explicit current-format metadata, never source, album, catalog, or a guessed bitrate.
    const values=[a.media_audio_quality,a.audio_quality,a.media_audio_format,a.audio_format,a.media_audio_codec,a.audio_codec].filter(x=>typeof x==="string");
    if(this._c.audio_quality_sensor&&coord===this._c.entity){
      const sensor=this._state(this._c.audio_quality_sensor);
      if(sensor&&!["unknown","unavailable"].includes(sensor.state)&&sensor.attributes?.media_content_id&&sensor.attributes.media_content_id===a.media_content_id)values.push(sensor.state);
    }
    const normalized=values.join(" ").toLowerCase(),out=[];
    if(!/\b(?:not|no|non)[\s_-]+(?:dolby[\s_-]+)?atmos\b/.test(normalized)&&/\b(?:dolby[\s_-]+atmos|atmos)\b/.test(normalized))out.push(["Dolby Atmos","mdi:surround-sound"]);
    if(!/\b(?:lossy|not[ -]lossless|non[ -]lossless|aac|mp3|opus)\b/.test(normalized)&&/\b(?:lossless|flac|alac|truehd)\b/.test(normalized))out.push(["Lossless","mdi:waveform"]);
    return out;
  }
  // Title, then artist, then album (radio: the station). Nothing is shown twice.
  _trackLines(a){
    const text=v=>typeof v==="string"?v.trim():"",same=(x,y)=>myhsArtNorm(x)===myhsArtNorm(y),station=text(a.media_channel);
    const radio=myhsRadioTrack(a),parsed=radio?.radio&&radio.key?radio:null;
    const title=parsed?.title||text(a.media_title)||station||text(a.source)||"Keine Wiedergabe",lines=[title];
    const artist=parsed?.artist||text(a.media_artist),add=x=>{const ok=!!x&&!lines.some(y=>same(x,y));if(ok)lines.push(x);return ok;};
    lines.artist=add(artist);add(station||text(a.media_album_name));
    return lines;
  }
  // A title that does not fit moves slowly back and forth; the clock keeps it steady across re-renders.
  _scrollTitle(el){
    if(typeof requestAnimationFrame!=="function")return;
    requestAnimationFrame(()=>{
      const text=el.firstElementChild,more=(text?.scrollWidth||0)-(el.clientWidth||0);if(!el.isConnected||!(more>2))return;
      const ms=4000+more*45;el.classList.add("scrolls");text.style.setProperty("--title-shift",-more+"px");text.style.animationDuration=ms+"ms";text.style.animationDelay="-"+(Date.now()%(ms*2))+"ms";
    });
  }
  _now(middle,tail){
    const a=this._attrs();middle.classList.add("now-body");tail.classList.add("now-tail");
    const slot=this._make("div","now-art-slot"),art=this._currentArt();art.classList.add("now-cover");
    this._wireCoverVolume(art);slot.append(art);middle.append(slot);
    if(this._c?.show_source_bar===false&&(a.source||a.app_name))middle.append(this._make("span","now-source",a.app_name||a.source));
    const track=this._make("div","track"),all=this._trackLines(a),[title,...lines]=all,name=this._make("strong");name.append(this._make("b","",title));track.append(name,...lines.map((x,n)=>this._make("span",n===0&&all.artist?"track-artist":"track-more",x)));this._scrollTitle(name);const formats=this._qualityBadges(),logo=this._c?.show_source_bar!==false&&this._sourceBrand()!=="unknown"?this._sourceBar():null;if(formats.length||logo){const badges=this._make("div","audio-quality");for(const [label,icon] of formats){const badge=this._make("span","audio-quality-label");badge.append(this._icon(icon),this._make("span","",label));badges.append(badge);}if(logo){logo.classList.add("source-mini");badges.append(logo);}track.append(badges);}middle.append(track);
    // Keep playback controls completely outside the scrollable browser area.
    const controls=this._make("div","transport");
    const add=(slot,icon,label,action,cls,disabled=false)=>{const button=this._button(icon,label,action,cls,disabled);button.dataset.slot=slot;controls.append(button);};
    if(this._supports(32768))add("shuffle","mdi:shuffle","Zufallswiedergabe",()=>this._service("media_player","shuffle_set",{shuffle:!a.shuffle}),"round"+(a.shuffle?" active":""));
    if(this._supports(16))add("previous","mdi:skip-previous","Vorheriger Titel",()=>this._service("media_player","media_previous_track"),"round");
    add("play",this._playing()?"mdi:pause":"mdi:play","Wiedergabe / Pause",()=>this._toggle(),"big",!this._ready());
    if(this._supports(32))add("next","mdi:skip-next","Nächster Titel",()=>this._service("media_player","media_next_track"),"round");
    if(this._supports(262144))add("repeat","mdi:repeat","Wiederholung",()=>this._service("media_player","repeat_set",{repeat:["all","one"].includes(a.repeat)?"off":"all"}),"round"+(["all","one"].includes(a.repeat)?" active":""));
    const f=this._make("div","footer now-footer");f.append(this._timeline(),controls,this._volumeLine());tail.append(f);
  }
  async _queueRead(id){
    const r=await this._h.callWS({type:"call_service",domain:"sonos",service:"get_queue",service_data:{},target:{entity_id:id},return_response:true});
    const v=r?.response?.[id]??r?.response??r;
    const items=Array.isArray(v)?v:Array.isArray(v?.items)?v.items:Array.isArray(v?.children)?v.children:null;
    if(!items)throw Error("Sonos hat keine gültige Wiedergabeliste zurückgegeben.");
    return items;
  }
  async _openQueue(){this._queueClearConfirm=null;this._queueEdit=false;this._queueOpen=true;this._groupOpen=false;this._queue=[];await this._reloadQueue();}
  async _reloadQueue(){
    if(this._queueBusy)return;this._queueClearConfirm=null;const id=this._coordinator(),token=(this._queueToken||0)+1;this._queueToken=token;this._queueError="";this._queueLoading=true;this._queueOwner=id;this._render();
    try{const items=await this._queueRead(id);if(token===this._queueToken)this._queue=items;}
    catch(e){if(token===this._queueToken){this._queue=[];this._queueError=e.message||"Wiedergabeliste nicht verfügbar.";}}
    finally{if(token===this._queueToken){this._queueLoading=false;this._render();}}
  }
  _queueCurrent(id=this._coordinator()){
    const n=Number(this._attrs(id).queue_position);return Number.isInteger(n)&&n>=1?n-1:-1;
  }
  _queueUri(item){
    const original=String(item?.media_content_id||"").trim();let decoded=original;
    for(let i=0;i<2;i++){try{const next=decodeURIComponent(decoded);if(next===decoded)break;decoded=next;}catch{break;}}
    const spotify=decoded.match(/spotify:track:[a-z0-9]+/i)?.[0];
    return {play:spotify||original,key:spotify||decoded};
  }
  _queueKey(item){
    const uri=this._queueUri(item).key;return uri?"uri:"+uri:JSON.stringify([item?.media_title||item?.title,item?.media_artist,item?.media_album_name]);
  }
  _queueMatches(a,b){return a.length===b.length&&a.every((v,i)=>this._queueKey(v)===this._queueKey(b[i]));}
  _queueCanClear(){
    const owner=this._queueOwner;
    return this._queueOpen&&!this._queueBusy&&!this._queueLoading&&this._queue.length>0&&owner===this._coordinator()&&this._isSonos(owner)&&this._ready(owner)&&this._supports(8192,owner)&&!!this._h.services?.media_player?.clear_playlist;
  }
  _requestQueueClear(){if(!this._queueCanClear())return;this._queueEdit=false;this._queueClearConfirm={id:this._queueOwner,token:this._queueToken};this._render();}
  async _clearQueue(){
    const confirm=this._queueClearConfirm;this._queueClearConfirm=null;
    if(!confirm||!this._queueCanClear()||confirm.id!==this._queueOwner||confirm.token!==this._queueToken){this._render();return false;}
    const ok=await this._queueChange("Wiedergabeliste wird geleert …",async(actual,id,token)=>{
      this._queueGuard(id,token);
      await this._h.callService("media_player","clear_playlist",{},{entity_id:id});
      await this._queueExpected(id,[],token);
    });
    if(ok){this._queueEdit=false;this._render();}return ok;
  }
  _queueCanRemove(index){
    return !this._queueBusy&&!this._queueLoading&&this._queueOwner===this._coordinator()&&this._ready(this._queueOwner)&&!!this._h.services?.sonos?.remove_from_queue&&index>=0&&index<this._queue.length&&index!==this._queueCurrent();
  }
  _queueCanMove(index,to){
    const cur=this._queueCurrent(),brand=this._sourceBrand();
    return this._queueCanRemove(index)&&!!this._h.services?.media_player?.play_media&&!this._attrs(this._coordinator()).media_channel&&cur>=0&&cur<this._queue.length&&!["dab_plus","siriusxm","airplay","tv","line_in","unknown"].includes(brand)&&index>cur&&to>cur&&to<this._queue.length&&index!==to&&!!this._queueUri(this._queue[index]).play;
  }
  _queueGuard(id,token,current=null){
    if(this._queueToken!==token||this._queueOwner!==id||this._coordinator()!==id||!this._ready(id))throw Error("Sonos-Gruppe oder Warteschlange wurde geändert. Bitte neu laden.");
    if(current!==null&&this._queueCurrent(id)!==current)throw Error("Der laufende Titel hat sich geändert. Verschieben wurde abgebrochen.");
  }
  async _queueExpected(id,expected,token,current=null){
    for(let i=0;i<3;i++){this._queueGuard(id,token,current);const actual=await this._queueRead(id);if(this._queueMatches(actual,expected))return actual;if(i<2)await new Promise(r=>setTimeout(r,200));}
    throw Error("Sonos hat die erwartete Warteschlange nicht bestätigt. Kein weiterer Titel wird entfernt.");
  }
  async _queueChange(description,fn){
    if(this._queueBusy||this._queueLoading)return false;const id=this._coordinator(),token=this._queueToken,old=this._queue.slice();
    this._queueBusy=true;this._queueError="";this._queueProgress=description;this._render();let ok=false;
    try{
      this._queueGuard(id,token);
      const actual=await this._queueRead(id);
      if(!this._queueMatches(actual,old))throw Error("Die Wiedergabeliste wurde inzwischen geändert. Bitte erneut versuchen.");
      await fn(actual,id,token);
      ok=true;
    }catch(e){if(token===this._queueToken)this._queueError=e.message||"Wiedergabeliste konnte nicht bearbeitet werden.";}
    finally{
      if(token===this._queueToken){
        try{this._queue=await this._queueRead(id);}
        catch{this._queue=[];this._queueError=(this._queueError?this._queueError+" ":"")+"Wiedergabeliste konnte nicht neu geladen werden.";}
        this._queueBusy=false;this._queueProgress="";this._render();
      }
    }
    return ok;
  }
  async _removeQueueTrack(index){
    if(!this._queueCanRemove(index))return false;
    return this._queueChange("Titel wird entfernt …",async(actual,id,token)=>{
      this._queueGuard(id,token);if(index===this._queueCurrent(id))throw Error("Der laufende Titel wird nicht entfernt.");
      await this._h.callService("sonos","remove_from_queue",{queue_position:index},{entity_id:id});
      const remaining=actual.slice();remaining.splice(index,1);await this._queueExpected(id,remaining,token);
    });
  }
  // Home Assistant supports enqueue next/add and remove_from_queue, not a
  // native move service. Insert and verify the copy before deleting the original.
  async _moveQueueTrack(from,to){
    if(!this._queueCanMove(from,to))return false;
    const current=this._queueCurrent();
    return this._queueChange("Titel wird verschoben …",async(actual,id,token)=>{
      this._queueGuard(id,token,current);
      let model=actual.slice();const desired=model.slice();const [moved]=desired.splice(from,1);desired.splice(to,0,moved);
      const headEnd=Math.max(from,to),tailStart=Math.min(from,to);
      const prefix=to===current+1?[moved]:desired.slice(current+1,headEnd+1).reverse();
      const suffix=to===model.length-1?[moved]:desired.slice(tailStart);
      const mode=to===model.length-1||suffix.length<prefix.length?"add":"next",plan=mode==="add"?suffix:prefix;
      if(plan.length>40)throw Error("Dieser Zug erfordert sehr viele Sonos-Schritte. Bitte näher an den Anfang oder das Ende verschieben.");
      if(plan.some(item=>!this._queueUri(item).play))throw Error("Mindestens ein Titel besitzt keine von Sonos nutzbare Medienadresse.");
      for(const item of plan){
        this._queueGuard(id,token,current);
        const index=model.indexOf(item);if(index<=current)throw Error("Der laufende oder bereits gespielte Titel wird nicht verschoben.");
        const insert=mode==="add"?model.length:current+1;
        if((mode==="add"&&index===model.length-1)||(mode==="next"&&index===current+1))continue;
        // Reconfirm the ordering immediately before touching a positional index.
        await this._queueExpected(id,model,token,current);
        await this._h.callService("media_player","play_media",{media_content_type:"music",media_content_id:this._queueUri(item).play,enqueue:mode},{entity_id:id});
        const added=model.slice();added.splice(insert,0,item);
        try{await this._queueExpected(id,added,token,current);}
        catch{throw Error("Sonos konnte die Titelkopie nicht eindeutig bestätigen. Das Original wurde nicht gelöscht; ggf. bleibt eine zusätzliche Kopie.");}
        const removeIndex=index+(insert<=index?1:0);
        this._queueGuard(id,token,current);
        await this._h.callService("sonos","remove_from_queue",{queue_position:removeIndex},{entity_id:id});
        added.splice(removeIndex,1);model=added;
        await this._queueExpected(id,model,token,current);
      }
      if(!this._queueMatches(model,desired))throw Error("Sonos hat die gewünschte Reihenfolge nicht bestätigt.");
    });
  }
  _startQueueDrag(event,index,row,list){
    if(!this._queueCanMove(index,index-1)&&!this._queueCanMove(index,index+1))return;
    if(event.button!==undefined&&event.button!==0)return;event.preventDefault();event.stopPropagation();
    const handle=event.currentTarget;this._queueDrag={from:index,to:index,pointer:event.pointerId,row,list,handle,target:null};
    this._haptic("medium");row.classList.add("dragging");handle.setPointerCapture?.(event.pointerId);
  }
  _moveQueueDrag(event){
    const d=this._queueDrag;if(!d||event.pointerId!==d.pointer)return;event.preventDefault();
    let target=this.shadowRoot.elementFromPoint?.(event.clientX,event.clientY)?.closest?.("[data-queue-index]");
    const bounds=d.list.getBoundingClientRect?.();
    if(bounds&&event.clientY<bounds.top+28)d.list.scrollTop-=14;
    if(bounds&&event.clientY>bounds.bottom-28)d.list.scrollTop+=14;
    if(!target||!d.list.contains?.(target))return;
    const to=Number(target.dataset.queueIndex);if(to!==d.from&&!this._queueCanMove(d.from,to))return;if(to!==d.to)this._haptic("selection");
    d.target?.classList.remove("drop-target");d.target=target;d.to=to;if(to!==d.from)target.classList.add("drop-target");
  }
  _endQueueDrag(event,cancel=false){
    const d=this._queueDrag;if(!d||event.pointerId!==d.pointer)return;
    d.row.classList.remove("dragging");d.target?.classList.remove("drop-target");this._queueDrag=null;
    try{d.handle.releasePointerCapture?.(event.pointerId);}catch{}
    if(!cancel&&d.from!==d.to)void this._moveQueueTrack(d.from,d.to);else this._render();
  }
  _queuePanel(){
    const p=this._make("div","queue-panel");p.setAttribute("role","region");p.setAttribute("aria-label","Wiedergabeliste");
    const h=this._make("div","audio-head");
    h.append(this._button("mdi:chevron-left","Zurück zum Player",()=>{this._queueClearConfirm=null;this._queueOpen=false;this._queueToken++;this._render();},"round",this._queueBusy),this._make("strong","heading-text","Wiedergabeliste"));
    const edit=this._button(this._queueEdit?"mdi:check":"mdi:pencil-outline",this._queueEdit?"Bearbeiten beenden":"Wiedergabeliste bearbeiten",()=>{this._queueEdit=!this._queueEdit;this._queueError="";this._render();},"round"+(this._queueEdit?" active":""),this._queueBusy||this._queueLoading||!!this._queueClearConfirm||!this._queue.length||!this._h.services?.sonos?.remove_from_queue);
    edit.setAttribute("aria-pressed",String(this._queueEdit));h.append(edit);p.append(h);
    if(this._queueClearConfirm){
      const confirm=this._make("div","queue-clear-confirm");confirm.setAttribute("role","group");confirm.setAttribute("aria-label","Wiedergabeliste leeren bestätigen");
      confirm.append(this._make("strong","","Wiedergabeliste leeren?"),this._make("span","","Alle Titel dieser Sonos-Warteschlange werden entfernt. Die laufende Wiedergabe kann stoppen."));
      const actions=this._make("div","queue-clear-actions"),cancel=this._button(null,"Abbrechen",()=>{this._queueClearConfirm=null;this._render();}),clear=this._button(null,"Jetzt leeren",()=>this._clearQueue(),"queue-clear-danger",!this._queueCanClear());
      cancel.textContent="Abbrechen";clear.textContent="Leeren";actions.append(cancel,clear);confirm.append(actions);p.append(confirm);
    }else if(this._queueEdit&&this._queueCanClear()){
      const clear=this._button("mdi:trash-can-outline","Wiedergabeliste leeren",()=>this._requestQueueClear(),"queue-clear");clear.append(this._make("span","","Wiedergabeliste leeren"));p.append(clear);
    }
    if(this._queueError){const note=this._make("div","queue-notice error",this._queueError);note.setAttribute("role","alert");note.append(this._button("mdi:refresh","Wiedergabeliste neu laden",()=>this._reloadQueue()));p.append(note);}
    if(this._queueBusy){const note=this._make("div","queue-notice",this._queueProgress||"Wird bearbeitet …");note.setAttribute("role","status");p.append(note);}
    const list=this._make("div","group-list"),current=this._queueCurrent();
    if(!this._queue.length)list.append(this._hint(this._queueLoading?"Wird geladen …":"Keine Titel in der Wiedergabeliste."));
    for(const [n,i] of this._queue.entries()){
      const title=i.media_title||i.title||"Titel "+(n+1),isCurrent=n===current;
      const row=this._queueEdit?this._make("div","queue-row editable"+(isCurrent?" current":"")):this._button(null,title,()=>this._service("sonos","play_queue",{queue_position:n},this._coordinator()),"queue-row"+(isCurrent?" current":""),!this._h.services?.sonos?.play_queue||this._queueBusy||!!this._queueClearConfirm||this._queueOwner!==this._coordinator());
      row.dataset.queueIndex=String(n);
      const labels=this._make("span","text");labels.append(this._make("strong","",title),this._make("span","muted",[i.media_artist,i.media_album_name].filter(Boolean).join(" · ")));
      if(this._queueEdit){
        const movable=this._queueCanMove(n,n-1)||this._queueCanMove(n,n+1);
        const drag=this._button("mdi:drag-vertical","Titel ziehen: "+title,()=>{},"queue-tool queue-drag",!movable);
        drag.onkeydown=e=>{if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();void this._moveQueueTrack(n,n+(e.key==="ArrowUp"?-1:1));}};drag.onpointerdown=e=>this._startQueueDrag(e,n,row,list);drag.onpointermove=e=>this._moveQueueDrag(e);drag.onpointerup=e=>this._endQueueDrag(e);drag.onpointercancel=e=>this._endQueueDrag(e,true);
        const controls=this._make("div","queue-tools");
        controls.append(this._button("mdi:chevron-up","Titel nach oben: "+title,()=>this._moveQueueTrack(n,n-1),"queue-tool",!this._queueCanMove(n,n-1)),this._button("mdi:chevron-down","Titel nach unten: "+title,()=>this._moveQueueTrack(n,n+1),"queue-tool",!this._queueCanMove(n,n+1)),this._button("mdi:trash-can-outline","Titel entfernen: "+title,()=>this._removeQueueTrack(n),"queue-tool queue-delete",!this._queueCanRemove(n)));
        row.append(drag,labels,controls);
      }else row.append(this._make("span","index",n+1),labels,this._icon(isCurrent?"mdi:play-circle-outline":"mdi:play"));
      list.append(row);
    }
    p.append(list);return p;
  }
  // Quelle der Gruppe zuerst, dann der eigene Lautsprecher, die festgelegten, zuletzt alles, was gerade sonst noch in der Gruppe ist.
  _groupDisplayIds(){const explicit=this._c?.group_entities,fixed=Array.isArray(explicit)?explicit.filter(id=>typeof id==="string"&&id.startsWith("media_player.")&&this._isSonos(id)):this._ids();return [...new Set([this._coordinator(),this._selected,...fixed,...this._group()])].filter(Boolean);}
  _roomSwitchId(){const id=this._c?.group_switch;return typeof id==="string"&&/^(switch|input_boolean)\./.test(id)?id:null;}
  async _setRoomConnected(connected){const id=this._roomSwitchId();if(!id||this._roomSwitchBusy||!["on","off"].includes(this._state(id)?.state))return;const on=this._c.group_switch_invert?!connected:connected;this._roomSwitchBusy=true;this._error="";this._render();try{await this._service(id.split(".")[0],on?"turn_on":"turn_off",{},id);}finally{this._roomSwitchBusy=false;this._render();}}
  _roomSwitchTiles(){const id=this._roomSwitchId();if(!id)return null;const el=this._make("div","room-switch-grid"),state=this._state(id)?.state,valid=["on","off"].includes(state),connected=valid&&(this._c.group_switch_invert?state==="off":state==="on");for(const [connect,icon,label] of [[true,"mdi:link-variant","Verbinden"],[false,"mdi:link-variant-off","Trennen"]]){const active=valid&&connect===connected;const button=this._button(icon,label,()=>this._setRoomConnected(connect),"room-action"+(active?" active":""),!valid||!!this._roomSwitchBusy);button.append(this._make("span","",label));button.setAttribute("aria-pressed",String(active));el.append(button);}return el;}
  _groupPanel(){const p=this._make("div","group-panel");p.setAttribute("role","region");p.setAttribute("aria-label","Lautsprecher und Gruppen");const h=this._make("div","audio-head");h.append(this._button("mdi:chevron-left","Zurück",()=>{this._groupOpen=false;this._render();},"round"),this._make("strong","heading-text","Gruppieren"),this._button("mdi:menu","Wiedergabeliste",()=>this._openQueue(),"round"));p.append(h);const tiles=this._roomSwitchTiles();if(tiles)p.append(tiles);if(this._error)p.append(this._make("div","error",this._error));const choice=this._playerChoice();if(choice)p.append(choice);const list=this._make("div","group-list"),members=this._group(),ids=this._groupDisplayIds(),coordinator=this._coordinator();const grouped=members.length>1;if(!ids.length)list.append(this._hint("Keine Lautsprecher für die Gruppierungsansicht ausgewählt."));
    for(const id of ids){const row=this._make("div","group-card"+(members.includes(id)?" selected":"")),joined=members.includes(id),ready=this._ready(id),top=this._make("div","group-card-top"),label=this._make("div","name"),controls=this._make("div","group-card-controls");label.append(this._make("strong","",this._name(id)),this._make("small","",!ready?"Nicht verfügbar":grouped&&id===coordinator?"Hauptlautsprecher":id===this._selected?"Ausgewählt":joined?"In Gruppe":"Nicht gruppiert"));const leave=joined&&grouped&&id!==coordinator,membership=this._button(joined?"mdi:check-circle-outline":"mdi:plus-circle-outline",grouped&&id===coordinator?"Hauptlautsprecher der Gruppe":joined?"Aus Gruppe entfernen":"Zur Gruppe hinzufügen",()=>joined?this._service("media_player","unjoin",{},id):this._service("media_player","join",{group_members:[id]},coordinator),"round"+(joined?" joined":""),!ready||(joined?!leave:id===this._selected)||!this._supports(524288,leave?id:coordinator));membership.setAttribute("aria-pressed",String(joined));top.append(label,membership);controls.append(this._button(this._playing(id)?"mdi:pause":"mdi:play","Wiedergabe / Pause – "+this._name(id),()=>this._toggle(id),"round",!ready),this._volumePill(id));row.append(top,controls);list.append(row);}
    p.append(list);const bar=this._make("div","group-actions"),play=this._make("div"),volume=this._make("div");const on=this._playing(coordinator);play.append(this._button(on?"mdi:pause":"mdi:play",on?"Gruppe pausieren":"Gruppe abspielen",()=>this._groupAction(on?"pause":"play"),"round",!this._ready(coordinator)));volume.append(this._groupVolumePill());bar.append(play,volume);p.append(bar);return p;}
  // Page changes slide in gently. Home Assistant updates rebuild the page at any moment, so a running
  // change continues from its elapsed time instead of jumping to the end or starting again.
  _screenName(){return this._searchOpen?"search":this._groupOpen?"group":this._queueOpen?"queue":this._view;}
  // The Home Assistant app reloads the page when the page itself is pulled down. A list that already
  // rests at its edge would hand the pull over to the page, so keep every such gesture inside.
  _guardScroll(){
    const el=this._el;if(!el?.addEventListener)return;
    let x=0,y=0,list=null,inside=false,decided=false,top=false,held=false;
    const end=()=>{this._touchDown=false;list=null;inside=false;};
    el.addEventListener("touchstart",e=>{
      const t=e.touches?.[0];decided=false;list=null;inside=false;if(!t||e.touches.length>1)return;
      x=t.clientX;y=t.clientY;const path=e.composedPath?.()||[],stop=path.indexOf(el),own=(stop<0?path:path.slice(0,stop)).filter(n=>n?.classList);
      list=own.find(n=>n.classList.contains("search-results")||n.classList.contains("group-list")||n.classList.contains("audio-middle")&&this._view==="home")||null;
      inside=!!list||own.some(n=>n.classList.contains("search-panel"));this._touchDown=!!list;
      top=!!list&&list.scrollTop<=1;held=false;
    },{passive:true});
    el.addEventListener("touchmove",e=>{
      const t=e.touches?.[0];if(!inside||!t||e.touches.length>1)return;
      const dx=t.clientX-x,dy=t.clientY-y;if(!decided&&Math.abs(dx)>Math.abs(dy)){if(Math.abs(dx)>6)inside=false;return;}
      // Pulled down from the very top: nothing to scroll there, so the whole gesture stays here. Turning
      // back up within the same gesture still moves the list with the finger.
      const room=list&&list.scrollHeight>list.clientHeight+1;if(!decided)held=dy>0&&(!room||top);decided=true;
      if(list)this._touchScroll=true;
      if((held||!room)&&e.cancelable&&e.target?.tagName!=="INPUT"){e.preventDefault();if(held&&room)list.scrollTop=Math.max(0,-dy);}
    },{passive:false});
    el.addEventListener("touchend",end,{passive:true});el.addEventListener("touchcancel",end,{passive:true});
    el.addEventListener("scroll",()=>{if(this._touchScroll)this._scrolledAt=Date.now();},{capture:true,passive:true});
  }
  // Rebuilding a list under the finger would stop its movement; updates wait until it rests.
  _scrollBusy(){
    if(!this._touchScroll)return false;
    if(this._touchDown||Date.now()-(this._scrolledAt||0)<160)return true;
    this._touchScroll=false;return false;
  }
  _render(){
    if(!this._searchOpen&&this._screenShown===this._screenName()&&this._scrollBusy()){clearTimeout(this._scrollWait);this._scrollWait=setTimeout(()=>{if(this.isConnected)this._render();},120);return;}
    this._draw();if(!this._el||!this._c||!this._selected||this._queueDrag)return;
    const name=this._screenName(),from=this._screenShown,now=Date.now();this._screenShown=name;
    if(from&&from!==name)this._screenMove=from==="search"||name==="search"?null:{from,name,start:now};
    const move=this._screenMove;if(!move)return;
    const elapsed=now-move.start;if(elapsed>=260||!this._searchMotionOn()){this._screenMove=null;return;}
    const sub=x=>x==="group"||x==="queue",query=x=>[...this._el.querySelectorAll(x)];
    // Favorites and player keep their flying cover; only what surrounds it fades in.
    if(!sub(move.from)&&!sub(name)){this._enter(query(".audio-head,.now-tail .progress,.now-tail .transport,.mini .info,.mini .round"),0,elapsed);return;}
    this._enter(query(name==="group"?".group-panel":name==="queue"?".queue-panel":".audio-head,.audio-middle,.now-tail .progress,.now-tail .transport,.mini"),sub(name)?28:-28,elapsed);
  }
  _enter(nodes,x=0,elapsed=0,duration=260){
    if(!this._searchMotionOn())return;
    for(const n of nodes){if(!n?.animate||n.hidden)continue;const a=n.animate([{opacity:0,transform:x?"translateX("+x+"px)":"none"},{opacity:1,transform:"none"}],{duration,easing:"cubic-bezier(.22,.75,.2,1)"});if(elapsed>0)a.currentTime=elapsed;}
  }
  // While a new search runs, the previous results of the same tab stay where they are.
  _holdResults(q,groups,items){
    const view=this._searchTab+":"+this._searchKind;let held=this._searchHeld;
    if(!q||held?.view!==view||held.panel!==this._searchPanel)held=this._searchHeld={view,panel:this._searchPanel,lists:{}};
    if(!q)return {groups,items,stale:false};
    const waiting=this._searchBusy||this._searchPending;let stale=false;
    if(this._searchTab==="all"){
      const names={radio:"Radio",library:"Bibliothek",spotify:"Spotify",apple:"Apple Music"},result=[];
      for(const tab of Object.keys(names)){
        const g=groups.find(x=>x.tab===tab),old=held.lists[tab];
        if(!g?.items.length&&(g?.busy||waiting&&tab!=="radio")&&old){stale=true;result.push({...old,busy:true,error:"",stale:true});continue;}
        if(g?.items.length)held.lists[tab]=g;else if(!g?.busy&&!waiting)delete held.lists[tab];
        if(g)result.push(g);
      }
      return {groups:result,items:result.flatMap(g=>g.items),stale};
    }
    if(items.length)held.lists.items=items;
    else if(waiting&&held.lists.items&&this._searchTab!=="radio")return {groups,items:held.lists.items,stale:true};
    else if(!waiting)delete held.lists.items;
    return {groups,items,stale};
  }
  // Move only what changed: elements that stay keep their image, focus and running touch.
  _placeChildren(out,children){
    if(typeof out.insertBefore!=="function"||typeof Node!=="function"){out.replaceChildren(...children);return;}
    const keep=new Set(children);for(const x of [...out.children])if(!keep.has(x))x.remove();
    children.forEach((x,n)=>{if(out.children[n]!==x)out.insertBefore(x,out.children[n]||null);});
  }
  _fadeArt(art){
    const img=this._searchMotionOn()?art.querySelector("img"):null;if(!img||img.complete&&img.naturalWidth)return;
    img.style.opacity="0";img.style.transition="opacity .2s ease-out";img.addEventListener("load",()=>{img.style.opacity="1";},{once:true});
  }
  // Search: the lists slide towards the chosen tab; late results fade in where they belong.
  _searchMove(hadRows){
    const order=["all","radio","spotify","apple","library"],kinds=["track","album","playlist","own"],open=!!this._playlistDetail,now={tab:order.indexOf(this._searchTab),kind:kinds.indexOf(this._searchKind),open,kindsHidden:this._searchKinds.hidden},old=this._searchShown;this._searchShown=now;
    const list=this._searchResultsEl;if(!old||old.panel!==this._searchPanel){now.panel=this._searchPanel;return;}now.panel=old.panel;
    if(old.open!==open){const x=open?28:-28;this._enter(open?[this._playlistHead,list]:[this._searchHead,this._searchTabs,this._searchKinds,list],x);return;}
    if(!open&&old.kindsHidden&&!now.kindsHidden)this._enter([this._searchKinds],0);
    const step=now.tab!==old.tab?now.tab-old.tab:now.kind-old.kind;
    if(step)this._enter([list],step>0?24:-24);
    else if(!hadRows&&list.querySelector?.(".search-result")&&!list.getAnimations?.().length)this._enter([list],0,0,200);
  }
  _draw(){if(!this._el||!this._c||this._queueDrag)return;if(this._coverGesture){if(this._coverGesture.id===this._selected&&this._ready()&&this._view==="now"&&!this._groupOpen&&!this._queueOpen){this._updateOutputs();return;}this._cancelCoverVolume();}if(this._animating){this._pendingRender=true;return;}if(this._searchOpen){this._renderSearch();return;}const oldPanel=this.shadowRoot.querySelector(".group-panel")||this.shadowRoot.querySelector(".queue-panel"),panelScroll=oldPanel?.querySelector(".group-list")?.scrollTop||0;const oldMid=this.shadowRoot.querySelector(".audio-middle"),scroll=this._renderedView===this._view?(oldMid?.scrollTop||0):0;this._renderedView=this._view;const old=new Map([...this.shadowRoot.querySelectorAll("[data-scroll]")].map(x=>[x.dataset.scroll,x.scrollLeft]));this._el.replaceChildren();if(!this._h){this._el.append(this._hint("Warte auf Home Assistant …"));return;}if(!this._selected){this._el.append(this._hint("Kein konfigurierter Audioplayer gefunden."));return;}if(this._groupOpen){const panel=this._groupPanel();this._el.append(panel);if(oldPanel?.className==="group-panel")panel.querySelector(".group-list").scrollTop=panelScroll;return;}const tail=this._make("div","audio-tail");if(this._queueOpen){const f=this._make("div","footer");f.append(this._volumeLine());tail.append(f);const panel=this._queuePanel();this._el.append(panel,tail);if(oldPanel?.className==="queue-panel")panel.querySelector(".group-list").scrollTop=panelScroll;return;}const middle=this._make("div","audio-middle");if(this._view==="now")this._el.append(this._head());else {const head=this._homeHead();if(head)this._el.append(head);}if(this._error)this._el.append(this._make("div","error",this._error));if(this._view==="now")this._now(middle,tail);else this._home(middle,tail);this._el.append(middle,tail);middle.scrollTop=this._view==="home"?scroll:0;for(const x of this.shadowRoot.querySelectorAll("[data-scroll]"))x.scrollLeft=old.get(x.dataset.scroll)||0;}
}
define("myhs-audio-player-card",MyhsAudioPlayer);
if(!window.customCards.some(c=>c.type==="myhs-audio-player-card"))window.customCards.push({type:"myhs-audio-player-card",name:"MYHS Audio Player",description:"Wiedergabe, zuletzt gespielt, Radio, Playlist, Inputs und Gruppierung",preview:false});

/* Native MYHS toolbar: the hit area and icon share the same actual button box. */
const MYHS_LIGHT_COLOUR_CSS = `
  :host{font-family:"MYHS Loxone Reference",var(--primary-font-family,system-ui,sans-serif);color:var(--primary-text-color);display:block;min-width:0}
  .colour-section-heading{position:absolute;top:0;left:5px;right:5px;font-size:var(--myhs-popup-section-title-size,14px);font-weight:var(--myhs-popup-section-title-weight,600);line-height:var(--myhs-popup-section-title-line-height,20px);color:var(--myhs-popup-section-text,var(--secondary-text-color));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .light-colour-panel{
    --colour-surface:var(--myhs-colour-scene-surface,var(--myhs-lx-popup-card-surface,var(--myhs-menu-card,var(--ha-card-background,var(--card-background-color,#202020)))));
    --colour-radius:var(--myhs-colour-scene-radius,var(--myhs-popup-scene-radius,20px));
    --colour-accent:var(--custom_yellow,#ffe342);
    --colour-gap:var(--myhs-colour-grid-gap,var(--myhs-lx-grid-gap,12px));
    display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr);gap:10px;margin:12px 0 0;padding:14px;background:var(--colour-surface);border:0;box-shadow:none;border-radius:var(--colour-radius);box-sizing:border-box;min-width:0;color:var(--myhs-lx-on-surface,var(--primary-text-color));pointer-events:auto;font-synthesis:none;
  }
  .light-colour-panel[data-reserved]{position:absolute;left:0;right:0;bottom:0;top:var(--myhs-colour-tile-top,0px);margin:0;min-height:0;overflow:hidden}
  .light-colour-panel[hidden],.light-colour-panel [hidden]{display:none!important}
  .colour-palette{display:contents}
  .colour-meta{grid-row:1;display:flex;align-items:center;gap:8px;font-size:var(--myhs-colour-scene-font-size,var(--myhs-popup-scene-font-size,16px));font-weight:600;min-height:26px;min-width:0;line-height:1.2}
  .colour-swatch{flex:0 0 24px;width:24px;height:24px;border-radius:50%;border:2px solid color-mix(in srgb,var(--primary-text-color) 25%,transparent);box-sizing:border-box}
  .colour-value{margin-left:auto;color:var(--secondary-text-color);font-variant-numeric:tabular-nums;font-size:14px;font-weight:600;white-space:nowrap}
  .colour-modes{grid-row:2;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;min-width:0}
  .colour-mode{appearance:none;display:flex;align-items:center;justify-content:center;min-height:42px;padding:0 8px;background:var(--myhs-popup-button-fill,color-mix(in srgb,var(--primary-text-color) 7%,transparent));border:0;border-radius:var(--myhs-menu-bar-radius,12px);color:inherit;font:inherit;font-size:var(--myhs-colour-scene-font-size,var(--myhs-popup-scene-font-size,16px));font-weight:600;cursor:pointer;min-width:0;white-space:nowrap}
  .colour-mode ha-icon{display:none;pointer-events:none}
  .colour-mode[aria-pressed="true"]{background:color-mix(in srgb,var(--colour-accent) 17%,var(--myhs-popup-selected-neutral,rgba(255,255,255,.16)));box-shadow:none}
  .colour-mode[aria-pressed="true"] ha-icon{color:var(--colour-accent)}
  .colour-plane,.white-plane{grid-row:3;grid-column:1;position:relative;border-radius:var(--myhs-menu-bar-radius,12px);overflow:hidden;min-width:0;box-sizing:border-box}
  .colour-plane{min-height:110px;height:clamp(128px,38vw,204px);background:linear-gradient(to bottom,#fff,transparent),linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);touch-action:none;cursor:crosshair;outline:none}
  .colour-plane:focus-visible,.colour-mode:focus-visible{outline:2px solid var(--primary-color);outline-offset:-2px}
  .colour-handle{position:absolute;left:clamp(11px,var(--hue,50%),calc(100% - 11px));top:clamp(11px,var(--sat,100%),calc(100% - 11px));width:22px;height:22px;border:2px solid white;box-sizing:border-box;border-radius:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 1px #0005,0 1px 5px #0004;pointer-events:none}
  .white-plane{min-height:80px;height:clamp(85px,24vw,128px);background:linear-gradient(to right,#ff9e43,#fff1d2 48%,#c2e0ff);display:flex;align-items:center;padding:0 12px}
  .white-plane input{width:100%;accent-color:white;cursor:pointer;margin:0}
  .light-colour-panel[data-reserved] .colour-plane,.light-colour-panel[data-reserved] .white-plane{min-height:0;height:auto;align-self:stretch}
  .light-colour-panel[data-single-mode]{grid-template-rows:auto minmax(0,1fr)}.light-colour-panel[data-single-mode] .colour-plane,.light-colour-panel[data-single-mode] .white-plane{grid-row:2}
  /* For one short scene row, retain a single full-width surface and compact mode buttons. */
  .light-colour-panel[data-compact]{padding:10px;gap:8px;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);grid-template-rows:minmax(32px,auto) minmax(0,1fr)}
  .light-colour-panel[data-compact] .colour-meta{grid-column:1;gap:6px;min-height:32px}
  .light-colour-panel[data-compact] .colour-meta .colour-label{display:none}
  .light-colour-panel[data-compact] .colour-swatch{width:22px;height:22px;flex-basis:22px}
  .light-colour-panel[data-compact] .colour-value{margin-left:0;font-size:13px}
  .light-colour-panel[data-compact] .colour-modes{grid-column:2;grid-row:1;gap:4px}
  .light-colour-panel[data-compact] .colour-mode{font-size:13px;min-height:32px;padding:0 5px}
  .light-colour-panel[data-compact] .colour-plane,.light-colour-panel[data-compact] .white-plane{grid-row:2;grid-column:1 / -1}
  .light-colour-panel[data-compact][data-single-mode] .colour-meta{grid-column:1 / -1}
  .light-colour-panel[data-compact][data-single-mode] .colour-label{display:inline}
  /* In larger scene regions use actual scene-sized mode cards followed by a matching palette card.
     No outer dialog, border, or extra grid line. The colour and white modes occupy identical geometry. */
  .light-colour-panel[data-roomy]:not([data-single-mode]){
    padding:0;background:transparent;gap:var(--colour-gap);grid-template-columns:minmax(0,1fr);
    grid-template-rows:min(var(--myhs-colour-scene-height,112px),calc(100% - 96px - var(--colour-gap))) minmax(0,1fr);
  }
  .light-colour-panel[data-roomy]:not([data-single-mode]) .colour-modes{grid-row:1;grid-column:1;gap:var(--colour-gap)}
  .light-colour-panel[data-roomy]:not([data-single-mode]) .colour-mode{
    position:relative;box-sizing:border-box;overflow:hidden;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:0;background:var(--colour-surface);border-radius:var(--colour-radius);min-height:0;
  }
  .light-colour-panel[data-roomy]:not([data-single-mode]) .colour-mode[aria-pressed="true"]{background:color-mix(in srgb,var(--colour-accent) 17%,var(--myhs-popup-selected-neutral,rgba(255,255,255,.16)))}
  /* Use the actual scene's icon and text centre positions, independently of native button line boxes. */
  .light-colour-panel[data-roomy]:not([data-single-mode]) .colour-mode ha-icon{
    position:absolute;display:flex;align-items:center;justify-content:center;left:50%;top:calc(50% + var(--myhs-colour-scene-icon-offset,-14.5px));transform:translate(-50%,-50%);
    margin:0;width:var(--myhs-colour-scene-icon-box-width,var(--myhs-colour-scene-icon,32px));height:var(--myhs-colour-scene-icon-box-height,36px);--mdc-icon-size:var(--myhs-colour-scene-icon,32px);flex:none;
  }
  .light-colour-panel[data-roomy]:not([data-single-mode]) .colour-mode-label{
    position:absolute;left:50%;top:calc(50% + var(--myhs-colour-scene-label-offset,22px));transform:translate(-50%,-50%);margin:0;padding:0;max-width:calc(100% - 16px);
    font-size:var(--myhs-colour-scene-font-size,var(--myhs-popup-scene-font-size,16px));font-weight:var(--myhs-colour-scene-font-weight,600);line-height:var(--myhs-colour-scene-line-height,21px);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  }
  .light-colour-panel[data-roomy]:not([data-single-mode]) .colour-palette{
    display:grid;grid-row:2;grid-column:1;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:10px;
    min-height:0;min-width:0;padding:12px;background:var(--colour-surface);border-radius:var(--colour-radius);box-sizing:border-box;overflow:hidden;
  }
  .light-colour-panel[data-roomy]:not([data-single-mode]) .colour-palette .colour-meta{grid-row:1}
  .light-colour-panel[data-roomy]:not([data-single-mode]) .colour-palette :is(.colour-plane,.white-plane){grid-row:2;grid-column:1}
  .colour-error{font-size:13px;color:var(--error-color,#e35b64)}
  .light-colour-panel[data-reserved] .colour-error{position:absolute;bottom:12px;left:16px;right:16px;background:var(--ha-card-background,var(--card-background-color,#202020));padding:6px;border-radius:8px}

`;
class MyhsPopupToolbar extends HTMLElement {
  static editorSections=[["Licht-Farbauswahl","mdi:palette","light_color_picker light_color_entity light_scene_icon"]];
  static editorDefaults={light_color_picker:true};
  static getStubConfig(){return {chips:[{icon:preferredMyhsIcon("mdi:power"),tap_action:{action:"none"}}]};}
  static getConfigElement(){return adaptiveEditor(this);}
  static editorData(c){
    const list=v=>v===undefined?undefined:Array.isArray(v)?v:[String(v)];
    const adaptCond=w=>({...w,state:list(w.state),state_not:list(w.state_not),...(Array.isArray(w.conditions)?{conditions:w.conditions.map(adaptCond)}:{})});
    return Array.isArray(c.chips)?{chips:c.chips.map(t=>({...t,...(Array.isArray(t.conditions)?{conditions:t.conditions.map(adaptCond)}:{})}))}:{};
  }
  static getConfigForm(c={}){
    const states={select:{multiple:true,custom_value:true,options:[]}};
    const conditionSelector=(depth=0)=>({object:{multiple:true,label_field:"condition",description_field:"entity",fields:{
      condition:{label:"Verknüpfung",required:true,selector:{select:{options:[{value:"state",label:"Entitätszustand"},{value:"and",label:"Alle"},{value:"or",label:"Mindestens eine"},{value:"not",label:"Nicht"}]}}},
      entity:{label:"Entität",selector:{entity:{}}},state:{label:"Zustand",selector:states},state_not:{label:"Nicht dieser Zustand",selector:states},
      ...(depth<3?{conditions:{label:"Unterbedingungen",selector:conditionSelector(depth+1)}}:{conditions:{label:"Weitere Bedingungen",selector:{object:{}}}})
    }}});
    const chip={entity:{label:"Entität",selector:{entity:{}}},icon:{label:"Symbol",selector:{icon:{}}},content:{label:"Text / Template",selector:{text:{}}},tap_action:{label:"Tippen",selector:{ui_action:{}}},hold_action:{label:"Halten",selector:{ui_action:{}}},double_tap_action:{label:"Doppeltippen",selector:{ui_action:{}}},appearance:{label:"Darstellung / Template (default, muted, Farbe, active:Farbe)",selector:{text:{multiline:true}}},slot:{label:"Position in verbundener Leiste",selector:{select:{options:["start","decrease","value","increase","end"]}}},small_icon:{label:"Kleines Icon",selector:{boolean:{}}},native_control:{label:"Native Entitätsbedienung",selector:{select:{options:[{value:"climate_down",label:"Temperatur senken"},{value:"climate_value",label:"Solltemperatur"},{value:"climate_up",label:"Temperatur erhöhen"},{value:"cover_up",label:"Beschattung hoch / Stopp"},{value:"cover_value",label:"Beschattungsposition"},{value:"cover_down",label:"Beschattung runter / Stopp"}]}}}};
    return {schema:[
      {name:"toolbar_layout",selector:{select:{options:[{value:"equal",label:"Gleich breit / automatisch"},{value:"joined",label:"Zusammengefasst"},{value:"single",label:"Einzelne Leiste"},{value:"state",label:"Mit Zustandsanzeige"},{value:"central",label:"Zentral"}]}}},
      {name:"chips",selector:{object:{multiple:true,label_field:"icon",description_field:"entity",fields:{...chip,type:{label:"Typ",selector:{select:{options:["template","conditional"]}}},conditions:{label:"Bedingungen (nur bedingte Taste)",selector:conditionSelector()},chip:{label:"Innere bedingte Taste",selector:{object:{fields:chip}}}}}}},
      {name:"light_color_picker",selector:{boolean:{}}},
      ...(c.light_color_picker!==false?[{name:"light_color_entity",selector:{entity:{domain:"light"}}},
      {name:"light_scene_icon",selector:{icon:{}}}]:[]),
    ],computeLabel:f=>({toolbar_layout:"Tastenlayout",chips:"Bedientasten",light_color_picker:"Farbauswahl im Licht-Popup (automatisch)",light_color_entity:"Licht für die Farbauswahl (optional; letzte Taste)",light_scene_icon:"Symbol zurück zu Stimmungen (optional)"})[f.name]||f.name};
  }
  constructor() {
    super();this.attachShadow({mode:"open"});this._subscriptions=new Map();this._values=new Map();this._colourHidden=[];
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;width:100%;min-width:0;font-family:"MYHS Loxone Reference",var(--primary-font-family,system-ui,sans-serif);color:var(--primary-text-color);--myhs-menu-bar:var(--myhs-popup-toolbar-height,54px);${MYHS_POPUP_TOOLBAR_GEOMETRY}}
      ha-card{display:block;padding:0;min-width:0;border:0;box-shadow:none;background:transparent;overflow:visible}
      .chip-container{display:flex;align-items:center;gap:7px;min-width:0;flex-wrap:nowrap;position:relative}
      .chip-container>button{appearance:none;-webkit-appearance:none;box-sizing:border-box;position:relative;display:grid;place-items:center;min-width:0;flex:1 1 0;height:var(--myhs-menu-bar,54px);max-height:var(--myhs-menu-bar,54px);border:0;border-radius:var(--myhs-menu-bar-radius,12px);padding:0;background:var(--myhs-menu-card,var(--ha-card-background,rgba(128,128,128,.1)));color:var(--color,var(--primary-text-color));font-family:inherit;font-size:var(--chip-font-size,18px);font-weight:var(--chip-font-weight,600);line-height:1;text-align:center;cursor:pointer;overflow:hidden;-webkit-tap-highlight-color:transparent}
      .chip-container>button[hidden]{display:none!important}
      .chip-container>button:disabled{cursor:default}
      .chip-container>button:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
      .chip-container>button>ha-icon{display:block;position:static;inset:auto;transform:none;margin:0;padding:0;justify-self:center;align-self:center;--mdc-icon-size:var(--chip-icon-size,var(--myhs-popup-toolbar-icon-size,24px));height:var(--mdc-icon-size);width:var(--mdc-icon-size);line-height:1;flex:none;pointer-events:none}
      .chip-container>button>span{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none}
    </style><style id="theme-style"></style><style>
      /* Last rule after saved theme style: native button contents cannot drift into HA/Mushroom padding. */
      .chip-container>button{display:grid!important;grid-auto-flow:column;place-content:center!important;place-items:center!important;padding:0!important;align-items:center!important;justify-content:center!important;gap:5px!important}
      .chip-container>button[hidden]{display:none!important}
      .chip-container>button>ha-icon{margin:0!important;position:static!important;transform:none!important;align-self:center!important;justify-self:center!important}
      /* The central toolbar keeps its icons centered, with consistent gaps and hit areas even after a saved template style. */
      :host([central-layout="true"]) ha-card{margin:0!important}
      :host([central-layout="true"]) .chip-container{gap:var(--myhs-central-toolbar-gap,8px)!important;flex-wrap:wrap!important;height:auto!important;align-items:stretch!important}
      :host([central-layout="true"]) .chip-container>button{flex:1 1 54px!important;min-width:44px!important;height:var(--myhs-central-toolbar-height,54px)!important;max-height:none!important;border-radius:12px!important}
      :host([toolbar-layout="joined"]) .chip-container>:nth-child(2),
      :host([toolbar-layout="joined"]) .chip-container>:nth-child(3),
      :host([toolbar-layout="joined"]) .chip-container>:nth-child(4){background:transparent}
      :host([toolbar-layout="joined"]) .chip-container>:nth-child(2),:host([toolbar-layout="joined"]) .chip-container>:nth-child(4){flex:0 1 60px!important}
      :host([toolbar-layout="single"]) .chip-container>button,:host([toolbar-layout="state"]) .chip-container>:nth-child(2){background:transparent}
      /* Native geometry: all surfaces have a common height and text baseline. */
      :host([native-layout="true"]) .chip-container{gap:var(--myhs-popup-toolbar-gap,8px);height:auto;align-items:stretch}
      :host([native-layout="true"]) .chip-container>button{height:var(--myhs-popup-toolbar-height,54px);max-height:none;min-width:0;border-radius:var(--myhs-menu-bar-radius,12px);background:var(--myhs-popup-toolbar-surface,var(--myhs-lx-popup-card-surface,var(--ha-card-background,var(--card-background-color,rgba(128,128,128,.1)))));color:var(--myhs-toolbar-ink,var(--primary-text-color));font-size:var(--myhs-popup-toolbar-font-size,18px)}
      :host([native-layout="true"]) .chip-container>button[data-small-icon]{--chip-icon-size:16px}
      :host([native-layout="true"]) .chip-container>button[data-active]{background:color-mix(in srgb,var(--myhs-toolbar-ink,var(--primary-text-color)) 15%,var(--myhs-lx-popup-card-surface,var(--ha-card-background,var(--card-background-color,#242424))))}
      :host([native-layout="true"][toolbar-layout="joined"]) .chip-container{gap:0;flex-wrap:nowrap}
      :host([native-layout="true"][toolbar-layout="joined"]) .chip-container>button[data-slot="start"],
      :host([native-layout="true"][toolbar-layout="joined"]) .chip-container>button[data-slot="end"],
      :host([native-layout="true"][toolbar-layout="state"]) .chip-container>button[data-slot="start"],
      :host([native-layout="true"][toolbar-layout="state"]) .chip-container>button[data-slot="end"]{flex:0 1 var(--myhs-native-toolbar-edge)!important;width:var(--myhs-native-toolbar-edge);min-width:40px}
      :host([native-layout="true"][toolbar-layout="joined"]) .chip-container>button[data-slot="start"]{margin-right:var(--myhs-popup-toolbar-gap,8px)}
      :host([native-layout="true"][toolbar-layout="joined"]) .chip-container>button[data-slot="end"]{margin-left:var(--myhs-popup-toolbar-gap,8px)}
      :host([native-layout="true"][toolbar-layout="joined"]) .chip-container>button[data-slot="decrease"],
      :host([native-layout="true"][toolbar-layout="joined"]) .chip-container>button[data-slot="increase"]{flex:1 1 36px!important;min-width:32px;background:var(--myhs-popup-toolbar-surface,var(--myhs-lx-popup-card-surface,var(--ha-card-background,var(--card-background-color,rgba(128,128,128,.1)))))}
      :host([native-layout="true"][toolbar-layout="joined"]) .chip-container>button[data-slot="decrease"]{border-radius:var(--myhs-menu-bar-radius,12px) 0 0 var(--myhs-menu-bar-radius,12px)}
      :host([native-layout="true"][toolbar-layout="joined"]) .chip-container>button[data-slot="increase"]{border-radius:0 var(--myhs-menu-bar-radius,12px) var(--myhs-menu-bar-radius,12px) 0}
      :host([native-layout="true"][toolbar-layout="joined"]) .chip-container>button[data-slot="value"]{flex:2 1 54px!important;border-radius:0;background:var(--myhs-popup-toolbar-surface,var(--myhs-lx-popup-card-surface,var(--ha-card-background,var(--card-background-color,rgba(128,128,128,.1)))))}
      :host([native-layout="true"][toolbar-layout="state"]) .chip-container>button[data-slot="value"]{flex:1 1 0;background:var(--myhs-popup-toolbar-surface,var(--myhs-lx-popup-card-surface,var(--ha-card-background,var(--card-background-color,rgba(128,128,128,.1)))))}
      :host([native-layout="true"][toolbar-layout="single"]) .chip-container>button{background:var(--myhs-popup-toolbar-surface,var(--myhs-lx-popup-card-surface,var(--ha-card-background,var(--card-background-color,rgba(128,128,128,.1)))))}
      :host([native-layout="true"]) .chip-container>button[data-slot="start"]{color:var(--myhs-popup-power-ink,var(--myhs-toolbar-ink,var(--primary-text-color)));}
      /* Temperature target: power/mode actions above a separate +/- panel, using the existing actions only. */
      :host([temperature-layout="true"][native-layout="true"]) .chip-container{display:grid!important;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px!important;padding:0 12px 12px;background:transparent;border-radius:14px;position:relative;}
      :host([temperature-layout="true"][native-layout="true"]) .chip-container::before{content:"";grid-column:1/-1;grid-row:2;background:var(--myhs-lx-popup-card-surface,var(--ha-card-background));border-radius:14px;margin:-8px -12px -12px;pointer-events:none;}
      :host([temperature-layout="true"][native-layout="true"]) .chip-container>button{z-index:1;}
      :host([temperature-layout="true"][native-layout="true"]) .chip-container>button[data-slot="start"]{grid-column:1/4;grid-row:1;}
      :host([temperature-layout="true"][native-layout="true"]) .chip-container>button[data-slot="end"]{grid-column:4/7;grid-row:1;}
      :host([temperature-layout="true"][native-layout="true"]) .chip-container>button:is([data-slot="start"],[data-slot="end"]){height:41px!important;width:100%!important;margin:0!important;border-radius:8px!important;background:var(--myhs-popup-toolbar-surface,var(--myhs-lx-popup-card-surface))!important;}
      :host([temperature-layout="true"][native-layout="true"]) .chip-container>button[data-slot="decrease"]{grid-column:1/3;grid-row:2;}
      :host([temperature-layout="true"][native-layout="true"]) .chip-container>button[data-slot="value"]{grid-column:3/5;grid-row:2;font-size:32px!important;font-weight:400!important;background:transparent!important;}
      :host([temperature-layout="true"][native-layout="true"]) .chip-container>button[data-slot="increase"]{grid-column:5/7;grid-row:2;}
      :host([temperature-layout="true"][native-layout="true"]) .chip-container>button:is([data-slot="decrease"],[data-slot="value"],[data-slot="increase"]){height:64px!important;width:100%!important;border-radius:14px!important;}
      :host([temperature-layout="true"][native-layout="true"]) .chip-container>button:is([data-slot="decrease"],[data-slot="increase"]){background:var(--myhs-popup-button-fill)!important;--chip-icon-size:26px;}
      /* The reference detail has its OWN flow layout; legacy chip-grid selectors never match it. */
      .thermal-layout{display:flex;flex-direction:column;gap:var(--myhs-thermal-stack-gap,10px);min-width:0;width:100%;box-sizing:border-box;}
      .thermal-layout button{box-sizing:border-box;appearance:none;-webkit-appearance:none;min-width:0;border:0;border-radius:8px;display:flex;align-items:center;justify-content:center;gap:6px;padding:0;background:var(--myhs-popup-toolbar-surface,var(--myhs-lx-popup-card-surface));color:var(--primary-text-color);font:inherit;line-height:1.15;cursor:pointer;-webkit-tap-highlight-color:transparent;}
      .thermal-layout button[hidden]{display:none!important;}
      .thermal-layout button:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px;}
      .thermal-layout button:disabled{color:color-mix(in srgb,var(--primary-text-color) 36%,transparent);cursor:default;}
      .thermal-layout ha-icon{display:block;flex:none;width:var(--mdc-icon-size,20px);height:var(--mdc-icon-size,20px);line-height:1;pointer-events:none;}
      .thermal-top{display:flex;gap:8px;box-sizing:border-box;padding-right:var(--myhs-thermal-top-end,46px);min-width:0;}
      :host([data-thermal-kind="climate"]) .thermal-top{--myhs-thermal-top-end:34px;}
      .thermal-top button{flex:1 1 0;height:var(--myhs-thermal-top-height,41px);justify-content:flex-start;padding:0 12px;font-size:14px;font-weight:600;--mdc-icon-size:18px;}
      .thermal-top button[data-slot="start"]{flex:1.15 1 0;color:var(--myhs-heating-accent,#ff7d30);background:color-mix(in srgb,var(--myhs-heating-accent,#ff7d30) 18%,transparent);}
      :host([data-thermal-kind="climate"]) .thermal-top button[data-slot="start"]{flex:1.23 1 0;}
      .thermal-top button[data-slot="end"]{font-size:15px;font-weight:400;}
      .thermal-top button[data-slot="end"]>ha-icon{color:var(--myhs-toolbar-ink,var(--primary-text-color));}
      .thermal-top button[data-slot="end"]:disabled{font-weight:400;}
      .thermal-top button:after{content:"";flex:none;width:7px;height:7px;border-top:1.5px solid currentColor;border-right:1.5px solid currentColor;transform:rotate(45deg);margin:0 2px 0 auto;}
      .thermal-top .thermal-chip-label{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
      .thermal-layout .thermal-info{display:flex;justify-content:flex-start;width:100%;min-height:var(--myhs-thermal-status-height,48px);padding:10px 12px;gap:8px;border-radius:14px;text-align:left;color:var(--myhs-heating-accent,#ff7d30);background:color-mix(in srgb,var(--myhs-heating-accent,#ff7d30) 12%,transparent);font-size:14px;font-weight:400;--mdc-icon-size:18px;}
      .thermal-info .thermal-status-text{flex:1 1 auto;min-width:0;white-space:normal;line-height:1.3;}
      .thermal-info .thermal-details{flex:none;white-space:nowrap;}
      .thermal-info ha-icon:last-child{--mdc-icon-size:16px;}
      .thermal-panel{height:var(--myhs-thermal-panel-height,150px);box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;gap:6px;padding:var(--myhs-thermal-panel-inset,12px) 12px var(--myhs-thermal-panel-bottom,17px);border-radius:14px;background:var(--myhs-lx-popup-card-surface,var(--ha-card-background));min-width:0;}
      .thermal-stepper{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:stretch;min-width:0;height:var(--myhs-thermal-step-height,64px);}
      .thermal-stepper>button{width:100%;height:100%;border-radius:14px;background:var(--myhs-popup-button-fill);--mdc-icon-size:26px;}
      .thermal-stepper>button[data-slot="value"]{background:transparent;flex-direction:column;gap:5px;font-size:32px;font-weight:400;line-height:1;}
      .thermal-stepper>button[data-slot="value"][data-target-label]:not([data-target-label=""])::after{content:attr(data-target-label);font-size:11px;line-height:12px;font-weight:400;color:var(--secondary-text-color);}
      .thermal-panel-footer{min-width:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding-right:4px;}
      .thermal-panel-footer .thermal-footer{display:flex;align-items:center;gap:6px;min-width:0;font-size:14px;line-height:1.3;}
      .thermal-panel-footer .thermal-footer:before{content:"";width:14px;height:14px;flex:none;border-radius:50%;background:var(--myhs-thermal-dot,#91ff6c);}
      .thermal-panel-footer .thermal-footer[data-idle]:before{background:var(--secondary-text-color);}
      .thermal-panel-footer .thermal-edit{flex:0 0 36px;width:36px;height:36px;border-radius:12px;background:var(--myhs-popup-button-fill);--mdc-icon-size:24px;}
      :host([thermal-off]) .thermal-top button[data-slot="start"],:host([thermal-off]) .thermal-layout .thermal-info{color:var(--secondary-text-color);}
      @media(max-width:370px){.thermal-top{padding-right:0;}.thermal-top button{padding:0 8px;font-size:12px;}}
      :is(.chip-container,.thermal-stepper)>button>span.temp-set-value{display:grid;grid-template-columns:max-content max-content;grid-template-rows:16px 16px;align-items:start;line-height:1;overflow:visible;font-size:32px;font-weight:400;}
      .temp-set-value .temp-set-whole{grid-column:1;grid-row:1/3;line-height:32px;}
      .temp-set-value .temp-set-degree{grid-column:2;grid-row:1;line-height:16px;font-size:18px;}
      .temp-set-value .temp-set-decimal{grid-column:2;grid-row:2;font-size:16px;line-height:16px;opacity:.6;}
      .chip-container>button[data-myhs-rainbow]:not([aria-expanded="true"]):after{content:"";position:absolute;inset:auto;top:50%;left:50%;transform:translate(-50%,-50%);width:var(--myhs-popup-toolbar-color-size,24px);height:var(--myhs-popup-toolbar-color-size,24px);border-radius:50%;pointer-events:none;background:radial-gradient(circle,#fff 0%,transparent 65%),conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)}
      /* The existing rainbow pseudo-element stays in the same toolbar slot. */
      .chip-container>button[data-myhs-colour-button]:after{content:"";position:absolute;inset:auto;top:50%;left:50%;transform:translate(-50%,-50%);width:var(--myhs-popup-toolbar-color-size,24px);height:var(--myhs-popup-toolbar-color-size,24px);border-radius:50%;background:radial-gradient(circle,#fff 0%,transparent 65%),conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);pointer-events:none}
      .chip-container>button[data-myhs-colour-button][aria-expanded="true"]:after{content:none!important;display:none!important}
      .chip-container>button[data-myhs-colour-button]>ha-icon:not(.myhs-scene-symbol),.chip-container>button[data-myhs-colour-button]>.myhs-scene-symbol[hidden]{display:none!important}
      ${MYHS_LIGHT_COLOUR_CSS}
    </style><ha-card id="toolbar-card"><div class="chip-container" id="buttons"></div><div class="light-colour-panel" id="light-colour-panel" hidden></div></ha-card>`;
    this._container=this.shadowRoot.getElementById("buttons");this._themeStyle=this.shadowRoot.getElementById("theme-style");this._colourPanel=this.shadowRoot.getElementById("light-colour-panel");this._colourPanelHome=this.shadowRoot.getElementById("toolbar-card");
  }
  static getStubConfig(){return {chips:[{type:"template",icon:preferredMyhsIcon("mdi:power"),tap_action:{action:"none"}}]};}
  getGridOptions(){return {columns:12,rows:"auto",min_columns:1};} getCardSize(){return 1;}
  setConfig(config){
    if(!Array.isArray(config.chips)||!config.chips.length)throw Error("MYHS Toolbar: chips muss eine Liste sein");
    this._resetColour();this._unbindColourPopup();this._reset();this._c=config;this.setAttribute("toolbar-layout",config.toolbar_layout||"equal");this.setAttribute("native-layout",String(!config.toolbar_style));this._syncCentralLayout();
    this._themeStyle.textContent=this._staticCSS(config.toolbar_style||"");
    this._buttons=config.chips.map((source,index)=>this._build(source,index));
    if(config.light_color_entity&&!config.toolbar_style&&config.light_color_picker!==false)this._buttons.at(-1)?.button.setAttribute("data-myhs-rainbow","");
    this._thermalUI=null;this._container.className="chip-container";this._container.replaceChildren(...this._buttons.map(x=>x.button));this._update();this._syncColourPopup();this._ensureSubscriptions();
  }
  set hass(h){if(this._h?.connection&&this._h.connection!==h?.connection)this._reset();this._h=h;this._syncCentralLayout();this._update();this._syncColourPopup();this._ensureSubscriptions();}
  connectedCallback(){this._syncCentralLayout();this._update();this._syncColourPopup();this._ensureSubscriptions();} disconnectedCallback(){this._resetColour();this._unbindColourPopup();this._reset();}
  _ownPopup(){for(let n=this;n;n=n.parentNode||n.host)if(n.localName==="myhs-popup-flaeche")return n;return null;}
  _colourCandidate(){
    if(!this._c||this._c.light_color_picker===false||!this._ownPopup())return null;
    const explicit=this._c.light_color_entity,entry=this._buttons?.at(-1);
    if(!entry)return null;
    // Existing MYHS dashboards paint the last, more-info chip with a rainbow CSS gradient.
    if(!explicit&&(!(this._c.toolbar_style||"").includes("conic-gradient")||entry.chip.tap_action?.action!=="more-info"||domainOf(entry.chip.entity||"")!=="light"))return null;
    const id=explicit||entry.chip.entity;
    return domainOf(id||"")==="light"?{entry,id}:null;
  }
  _colourCapabilities(id){
    const st=this._h?.states?.[id],a=st?.attributes||{},m=Array.isArray(a.supported_color_modes)?a.supported_color_modes:[];
    return {ready:!!st&&!["unknown","unavailable"].includes(st.state),colour:m.some(v=>["hs","rgb","rgbw","rgbww","xy"].includes(v))||(!m.length&&!!(a.hs_color||a.rgb_color||a.xy_color)),white:m.includes("color_temp")||(!m.length&&(a.color_temp_kelvin!=null||a.min_color_temp_kelvin!=null||a.color_temp!=null))};
  }
  _syncColourPopup(){
    const popup=this._ownPopup();if(popup!==this._colourPopup){this._resetColour();this._unbindColourPopup();this._colourPopup=popup;
      if(popup&&typeof MutationObserver==="function"){this._colourObserver=new MutationObserver(records=>{if(popup.hidden||popup.style?.pointerEvents==="none"||records.some(r=>r.attributeName==="hidden"&&r.oldValue!==null||r.attributeName==="style"&&/pointer-events:\s*none/i.test(r.oldValue||"")))this._resetColour();});this._colourObserver.observe(popup,{attributes:true,attributeFilter:["hidden","style"],attributeOldValue:true});}
    }
    const candidate=this._colourCandidate(),cap=candidate?this._colourCapabilities(candidate.id):null;
    const enabled=!!(candidate&&cap.ready&&(cap.colour||cap.white));
    if(this._colourEntry&&(!enabled||this._colourEntry!==candidate.entry)){this._resetColour();this._clearColourEntry();}
    if(!enabled)return;
    const {entry,id}=candidate;
    if(this._colourEntry!==entry){this._colourEntry=entry;this._colourId=id;const icon=document.createElement("ha-icon");icon.className="myhs-scene-symbol";icon.setAttribute("icon",this._c.light_scene_icon||preferredMyhsIcon("mdi:circle-multiple-outline"));icon.hidden=true;entry.button.append(icon);entry.sceneSymbol=icon;entry.button.setAttribute("data-myhs-colour-button","");this._syncColourButton();}
    if(this._colourOpen&&!this._colourDragging&&!this._colourPending){const state=this._h?.states?.[this._colourId];if(state!==this._colourLastState){this._readColourState();this._paintColour();}}
  }
  _clearColourEntry(){const entry=this._colourEntry;if(!entry)return;entry.button.removeAttribute("data-myhs-colour-button");entry.button.removeAttribute("aria-expanded");entry.button.setAttribute("aria-label",entry.chip.entity||entry.chip.icon||"Bedienung");entry.button.title=entry.chip.entity||entry.chip.icon||"Bedienung";entry.sceneSymbol?.remove();entry.sceneSymbol=null;this._colourEntry=null;}
  _unbindColourPopup(){this._colourObserver?.disconnect();this._colourObserver=null;this._colourPopup=null;this._clearColourEntry();}
  _syncColourButton(){const entry=this._colourEntry;if(!entry)return;entry.button.setAttribute("aria-expanded",String(!!this._colourOpen));entry.button.setAttribute("aria-label",this._colourOpen?"Stimmungen anzeigen":"Lichtfarbe einstellen");entry.button.title=this._colourOpen?"Stimmungen anzeigen":"Lichtfarbe einstellen";if(entry.sceneSymbol)entry.sceneSymbol.hidden=!this._colourOpen;}
  _colourWrapper(){
    for(let n=this;n&&n!==this._colourPopup;n=n.parentNode||n.host)if(n.classList?.contains("card")&&n.parentNode?.classList?.contains("bubble-cards-container"))return n;
    return null;
  }
  _sceneWrappers(){
    // Traverse only our own siblings; never hide a different popup or unrelated section.
    const wrapper=this._colourWrapper();if(!wrapper)return [];
    const siblings=Array.from(wrapper.parentNode.children),index=siblings.indexOf(wrapper);
    const config=w=>w.querySelector?.("hui-card")?.config||w.querySelector?.("hui-card")?._config||{};
    const heading=c=>["heading","custom:myhs-heading-card"].includes(c.type);
    const sceneType=c=>["custom:myhs-custom-control-card","custom:myhs-light-control-card","custom:myhs-scene-card","custom:kachel-stimmungen","custom:myhs-stimmungen-card","custom:control-tiles-licht"].includes(c.type);
    // Only the first known mood section after this toolbar can be replaced.
    let i=index+1;const next=config(siblings[i]||{});let header=null;
    if(heading(next)){if(!/^(stimmungen|szenen|moods|scenes|modus|mode|modes)$/i.test(String(next.heading||next.title||"").trim()))return [];header=siblings[i++];}
    const found=[];while(i<siblings.length&&sceneType(config(siblings[i])))found.push(siblings[i++]);
    return found.length?(header?[header,...found]:found):[];
  }
  _findColourNodes(root,match){
    // Home Assistant mounts the actual card inside one or more open shadow roots.
    const seen=new Set(),out=[],queue=[root];
    while(queue.length&&seen.size<500){const n=queue.shift();if(!n||seen.has(n))continue;seen.add(n);if(match(n))out.push(n);
      if(n.shadowRoot)queue.push(n.shadowRoot);for(const child of n.children||[])queue.push(child);}
    return out;
  }
  _colourSceneGeometry(wrappers,hasHeading){
    const cards=wrappers.slice(hasHeading?1:0).flatMap(w=>this._findColourNodes(w,n=>n.localName==="ha-card"&&!n.hidden))
      .filter(n=>{const r=n.getBoundingClientRect?.();return r&&r.width>0&&r.height>0;});
    const tile=cards.find(n=>!n.classList?.contains("on"))||cards[0],result={height:112,gap:12};
    if(!tile)return result;
    result.height=tile.getBoundingClientRect().height;
    // The real scene surface/radius, not an unrelated dialog/theme colour.
    if(typeof getComputedStyle==="function"){
      const cs=getComputedStyle(tile),parent=tile.parentElement||tile.parentNode,gs=parent?.nodeType===1?getComputedStyle(parent):null;
      const gap=parseFloat(gs?.rowGap);if(Number.isFinite(gap)&&gap>=0)result.gap=gap;
      const panel=this._colourPanel;
      if(cs.borderRadius)panel.style.setProperty("--myhs-colour-scene-radius",cs.borderRadius);
      if(!tile.classList?.contains("on")&&cs.backgroundColor&&cs.backgroundColor!=="transparent"&&cs.backgroundColor!=="rgba(0, 0, 0, 0)")panel.style.setProperty("--myhs-colour-scene-surface",cs.backgroundColor);
      // Prefer a scene with a one-line label: both colour-mode names fit on one line.
      // Measure the centres relative to the tile centre, so a change of viewport or
      // explicit scene height does not introduce an offset from button defaults.
      const candidates=[tile,...cards.filter(n=>n!==tile)].map(card=>{
        const content=this._findColourNodes(card,n=>n.classList?.contains("in"))[0];
        const label=content?this._findColourNodes(content,n=>n.localName==="span")[0]:null;
        const icon=content?this._findColourNodes(content,n=>n.localName==="ha-icon")[0]:null;
        const tr=card.getBoundingClientRect(),lr=label?.getBoundingClientRect?.(),ir=icon?.getBoundingClientRect?.();
        const ls=label?getComputedStyle(label):null,is=icon?getComputedStyle(icon):null;
        return {tr,lr,ir,ls,is};
      }).filter(c=>c.lr?.height>0&&c.ir?.height>0);
      const aligned=candidates.find(c=>c.lr.height<=(parseFloat(c.ls?.lineHeight)||21)*1.3);
      if(aligned){
        const {tr,lr,ir,ls,is}=aligned,centre=tr.top+tr.height/2;
        for(const [key,value] of Object.entries({
          "--myhs-colour-scene-icon-offset":(ir.top+ir.height/2-centre)+"px",
          "--myhs-colour-scene-label-offset":(lr.top+lr.height/2-centre)+"px",
          "--myhs-colour-scene-icon-box-width":ir.width+"px",
          "--myhs-colour-scene-icon-box-height":ir.height+"px",
          "--myhs-colour-scene-font-size":ls?.fontSize,
          "--myhs-colour-scene-font-weight":ls?.fontWeight,
          "--myhs-colour-scene-line-height":ls?.lineHeight,
          "--myhs-colour-scene-icon":is?.getPropertyValue("--mdc-icon-size").trim()
        }))if(value)panel.style.setProperty(key,value);
      }
    }
    return result;
  }
  _reserveSceneWrappers(){
    const wrappers=this._sceneWrappers();if(!wrappers.length)return false;
    const rects=wrappers.map(w=>w.getBoundingClientRect?.());
    if(rects.some(r=>!r||!Number.isFinite(r.width)||r.width<=0||!Number.isFinite(r.height)||r.height<=0))return false;
    const first=wrappers[0],cfg=first.querySelector?.("hui-card")?.config||first.querySelector?.("hui-card")?._config||{};
    const hasHeading=["heading","custom:myhs-heading-card"].includes(cfg.type);
    // Keep the real grid items and their size entirely untouched. Only make their
    // contents invisible/inert; an out-of-flow sibling overlay cannot resize the grid.
    const host=document.createElement("div");host.className="myhs-light-colour-overlay";
    for(const [k,v] of Object.entries({position:"absolute","z-index":"3",visibility:"visible","pointer-events":"none","box-sizing":"border-box",margin:"0",padding:"0",overflow:"visible"}))host.style.setProperty(k,v,"important");
    const root=host.attachShadow({mode:"open"}),style=document.createElement("style");style.textContent=MYHS_LIGHT_COLOUR_CSS;root.append(style);
    let headingText=null,label=null;
    if(hasHeading){
      headingText=this._findColourNodes(first,n=>n.classList?.contains("text")&&String(n.textContent||"").trim()===String(cfg.heading||cfg.title||"").trim())[0]||null;
      label=this._makeColour("div","colour-section-heading","FARBE");root.append(label);
    }
    root.append(this._colourPanel);this._colourPanel.setAttribute("data-reserved","");
    this._colourOverlay={host,wrappers,hasHeading,headingText,label};first.append(host);
    for(const w of wrappers){
      const child=w.querySelector?.("hui-card");if(!child)continue;
      const props={};for(const key of ["opacity","pointer-events"])props[key]={value:child.style.getPropertyValue(key),priority:child.style.getPropertyPriority(key)};
      const aria=child.getAttribute?.("aria-hidden"),inert=child.inert;
      this._colourHidden.push({child,props,aria,inert});
      child.style.setProperty("opacity","0","important");child.style.setProperty("pointer-events","none","important");
      child.inert=true;child.setAttribute("aria-hidden","true");
    }
    this._layoutColourOverlay();
    if(typeof ResizeObserver==="function"){this._colourResize=new ResizeObserver(()=>this._layoutColourOverlay());for(const w of wrappers)this._colourResize.observe(w);}
    return true;
  }
  _layoutColourOverlay(){
    const overlay=this._colourOverlay;if(!overlay||!this._colourOpen)return;
    const {host,wrappers,hasHeading,headingText,label}=overlay,rects=wrappers.map(w=>w.getBoundingClientRect?.());
    if(rects.some(r=>!r||r.width<=0||r.height<=0))return;
    const base=rects[0],tiles=hasHeading?rects.slice(1):rects,top=Math.min(...tiles.map(r=>r.top)),left=Math.min(...tiles.map(r=>r.left)),right=Math.max(...tiles.map(r=>r.right)),bottom=Math.max(...tiles.map(r=>r.bottom));
    for(const [k,v] of Object.entries({left:(left-base.left)+"px",top:"0px",width:(right-left)+"px",height:(bottom-base.top)+"px"}))host.style.setProperty(k,v,"important");
    const panel=this._colourPanel,geometry=this._colourSceneGeometry(wrappers,hasHeading),height=bottom-top;
    panel.style.setProperty("--myhs-colour-tile-top",Math.max(0,top-base.top)+"px");
    panel.style.setProperty("--myhs-colour-scene-height",geometry.height+"px");
    panel.style.setProperty("--myhs-colour-grid-gap",geometry.gap+"px");
    const roomy=height>=geometry.height+geometry.gap+96&&right-left>=260;
    if(roomy)panel.setAttribute("data-roomy","");else panel.removeAttribute("data-roomy");
    if(height<180)panel.setAttribute("data-compact","");else panel.removeAttribute("data-compact");
    if(label&&headingText&&typeof getComputedStyle==="function"){
      const r=headingText.getBoundingClientRect?.(),cs=getComputedStyle(headingText);
      if(r){label.style.setProperty("left",r.left-left+"px");label.style.setProperty("top",r.top-base.top+"px");}
      for(const key of ["font-family","font-size","font-weight","line-height","color"])if(cs.getPropertyValue(key))label.style.setProperty(key,cs.getPropertyValue(key));
    }
  }
  _restoreSceneWrappers(){
    this._colourResize?.disconnect();this._colourResize=null;
    if(this._colourOverlay){this._colourPanelHome.append(this._colourPanel);this._colourOverlay.host.remove();this._colourOverlay=null;}
    if(this._colourPanel){for(const key of ["data-reserved","data-compact","data-roomy","data-single-mode"])this._colourPanel.removeAttribute(key);
      for(const key of ["--myhs-colour-tile-top","--myhs-colour-scene-height","--myhs-colour-grid-gap","--myhs-colour-scene-radius","--myhs-colour-scene-surface","--myhs-colour-scene-font-size","--myhs-colour-scene-icon","--myhs-colour-scene-icon-offset","--myhs-colour-scene-label-offset","--myhs-colour-scene-icon-box-width","--myhs-colour-scene-icon-box-height","--myhs-colour-scene-font-weight","--myhs-colour-scene-line-height"])this._colourPanel.style.removeProperty(key);}
    for(const {props,child,aria,inert} of this._colourHidden||[]){for(const [key,{value,priority}] of Object.entries(props)){if(value)child.style.setProperty(key,value,priority);else child.style.removeProperty(key);}child.inert=!!inert;if(aria==null)child.removeAttribute("aria-hidden");else child.setAttribute("aria-hidden",aria);}
    this._colourHidden=[];
  }
  _resetColour(){this._colourOpen=false;this._colourDragging=false;this._colourPending=false;this._colourGeneration=(this._colourGeneration||0)+1;this._hue=undefined;this._sat=undefined;this._colourUI=null;clearTimeout(this._colourTimer);this._colourTimer=null;this._colourPointer=null;this._restoreSceneWrappers();if(this._colourPanel){this._colourPanel.hidden=true;this._colourPanel.replaceChildren();}this._syncColourButton();}
  _toggleColour(entry){
    if(entry!==this._colourEntry)return false;
    const caps=this._colourCapabilities(this._colourId);if(!caps.ready||(!caps.colour&&!caps.white))return false;
    if(this._colourOpen){this._resetColour();return true;}
    this._colourOpen=true;this._colourCaps=caps;this._colourMode=caps.white&&(!caps.colour||this._h.states[this._colourId]?.attributes?.color_mode==="color_temp")?"white":"colour";this._readColourState();
    if(!this._reserveSceneWrappers()){
      // A standalone light can use the inline field; before other cards it would
      // push them down, so retain the original HA more-info action instead.
      const wrapper=this._colourWrapper(),siblings=wrapper?Array.from(wrapper.parentNode.children):[];
      if(wrapper&&siblings.indexOf(wrapper)<siblings.length-1){this._resetColour();return false;}
    }
    this._buildColourPanel();this._syncColourButton();return true;
  }
  _readColourState(){
    const state=this._colourLastState=this._h?.states?.[this._colourId],a=state?.attributes||{},hs=a.hs_color;
    if(Array.isArray(hs)&&hs.length>=2){this._hue=Math.max(0,Math.min(360,Number(hs[0])||0));this._sat=Math.max(0,Math.min(100,Number(hs[1])||0));}
    else if(Array.isArray(a.rgb_color)){const [r,g,b]=a.rgb_color.map(v=>Number(v)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;this._sat=max?d/max*100:0;this._hue=d?(((max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360):0;}
    else if(this._hue===undefined){this._hue=0;this._sat=0;}
    const min=Number(a.min_color_temp_kelvin)||(a.max_mireds?Math.round(1e6/a.max_mireds):2000),max=Number(a.max_color_temp_kelvin)||(a.min_mireds?Math.round(1e6/a.min_mireds):6500);
    this._kelvinMin=Math.max(1000,Math.min(min,max));this._kelvinMax=Math.max(this._kelvinMin,Math.max(min,max));
    this._kelvin=Math.round(Math.max(this._kelvinMin,Math.min(this._kelvinMax,Number(a.color_temp_kelvin)||(a.color_temp?1e6/a.color_temp:(this._kelvinMin+this._kelvinMax)/2))));
  }
  _makeColour(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
  _buildColourPanel(){
    const panel=this._colourPanel;panel.hidden=false;panel.replaceChildren();
    const palette=this._makeColour("div","colour-palette");
    const meta=this._makeColour("div","colour-meta"),swatch=this._makeColour("span","colour-swatch"),label=this._makeColour("span","colour-label","Lichtfarbe"),value=this._makeColour("span","colour-value");meta.append(swatch,label,value);palette.append(meta);
    const tabs=this._makeColour("div","colour-modes"),white=this._makeColour("button","colour-mode"),colour=this._makeColour("button","colour-mode");
    for(const [button,icon,title] of [[white,"mdi:brightness-6","Weiß"],[colour,"mdi:palette-outline","Farben"]]){
      button.type="button";const glyph=this._makeColour("ha-icon");glyph.setAttribute("icon",preferredMyhsIcon(icon));glyph.setAttribute("aria-hidden","true");button.append(glyph,this._makeColour("span","colour-mode-label",title));
    }
    white.onclick=()=>this._setColourMode("white");colour.onclick=()=>this._setColourMode("colour");tabs.append(white,colour);tabs.hidden=!(this._colourCaps.colour&&this._colourCaps.white);if(tabs.hidden)panel.setAttribute("data-single-mode","");else panel.removeAttribute("data-single-mode");panel.append(tabs,palette);
    const plane=this._makeColour("div","colour-plane"),handle=this._makeColour("span","colour-handle");plane.tabIndex=0;plane.setAttribute("role","slider");plane.setAttribute("aria-label","Farbton und Sättigung (Pfeile links/rechts: Farbton, hoch/runter: Sättigung)");plane.setAttribute("aria-valuemin","0");plane.setAttribute("aria-valuemax","360");plane.append(handle);palette.append(plane);
    const whitePlane=this._makeColour("div","white-plane"),range=this._makeColour("input");range.type="range";range.min=this._kelvinMin;range.max=this._kelvinMax;range.step="1";range.setAttribute("aria-label","Farbtemperatur in Kelvin");whitePlane.append(range);palette.append(whitePlane);
    const error=this._makeColour("div","colour-error");error.hidden=true;error.setAttribute("role","status");panel.append(error);
    this._colourUI={swatch,value,white,colour,plane,range,whitePlane,error};
    const pick=e=>{const r=plane.getBoundingClientRect();if(!r.width||!r.height)return;this._hue=Math.max(0,Math.min(360,(e.clientX-r.left)/r.width*360));this._sat=Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100));this._paintColour();};
    plane.addEventListener("pointerdown",e=>{if(e.button!==undefined&&e.button!==0)return;e.preventDefault();this._colourDragging=true;this._colourPointer=e.pointerId;plane.setPointerCapture?.(e.pointerId);pick(e);});
    plane.addEventListener("pointermove",e=>{if(this._colourDragging&&e.pointerId===this._colourPointer)pick(e);});
    plane.addEventListener("pointerup",e=>{if(this._colourDragging&&e.pointerId===this._colourPointer){pick(e);this._colourDragging=false;this._colourPointer=null;this._applyColour();}});
    plane.addEventListener("pointercancel",()=>{this._colourDragging=false;this._colourPointer=null;this._readColourState();this._paintColour();});
    plane.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();if(e.key==="ArrowLeft")this._hue=Math.max(0,this._hue-5);if(e.key==="ArrowRight")this._hue=Math.min(360,this._hue+5);if(e.key==="ArrowUp")this._sat=Math.max(0,this._sat-5);if(e.key==="ArrowDown")this._sat=Math.min(100,this._sat+5);this._paintColour();this._colourPending=true;clearTimeout(this._colourTimer);this._colourTimer=setTimeout(()=>this._applyColour(),120);});
    range.addEventListener("pointerdown",()=>{this._colourDragging=true;});range.addEventListener("pointercancel",()=>{this._colourDragging=false;this._readColourState();this._paintColour();});
    range.addEventListener("input",()=>{this._kelvin=Number(range.value);this._paintColour();});range.addEventListener("change",()=>{this._colourDragging=false;this._kelvin=Number(range.value);this._applyColour();});
    this._paintColour();
  }
  _setColourMode(mode){if(mode==="white"&&!this._colourCaps.white||mode==="colour"&&!this._colourCaps.colour)return;clearTimeout(this._colourTimer);this._colourPending=false;this._colourMode=mode;this._paintColour();}
  _colourHex(){const h=((this._hue%360)+360)%360/60,s=this._sat/100,c=s,x=c*(1-Math.abs(h%2-1)),m=1-c;const rgb=h<1?[c,x,0]:h<2?[x,c,0]:h<3?[0,c,x]:h<4?[0,x,c]:h<5?[x,0,c]:[c,0,x];return "#"+rgb.map(v=>Math.round((v+m)*255).toString(16).padStart(2,"0")).join("").toUpperCase();}
  _paintColour(){const u=this._colourUI;if(!this._colourOpen||!u)return;const white=this._colourMode==="white",hex=this._colourHex();u.plane.hidden=white;u.whitePlane.hidden=!white;u.white.setAttribute("aria-pressed",String(white));u.colour.setAttribute("aria-pressed",String(!white));u.plane.style.setProperty("--hue",this._hue/360*100+"%");u.plane.style.setProperty("--sat",this._sat+"%");u.plane.setAttribute("aria-valuenow",String(Math.round(this._hue)));u.plane.setAttribute("aria-valuetext",Math.round(this._hue)+"° · "+Math.round(this._sat)+"% Sättigung");u.range.value=String(this._kelvin);u.value.textContent=white?this._kelvin+" K":hex;u.swatch.style.background=white?"color-mix(in srgb,#ffab54 "+(100*(1-(this._kelvin-this._kelvinMin)/Math.max(1,this._kelvinMax-this._kelvinMin)))+"%,#d1e5ff)":hex;}
  async _applyColour(){
    if(!this._colourOpen||!this._colourId)return;clearTimeout(this._colourTimer);this._colourTimer=null;const generation=this._colourGeneration,id=this._colourId,mode=this._colourMode,cap=this._colourCapabilities(id);
    if(!cap.ready||mode==="white"&&!cap.white||mode==="colour"&&!cap.colour){this._colourPending=false;return;}
    const data=mode==="white"?{color_temp_kelvin:Math.round(this._kelvin)}:{hs_color:[Math.round(this._hue%360*10)/10,Math.round(this._sat*10)/10]};
    // Serialize writes so fast successive taps cannot make an earlier choice win.
    this._colourPending=true;const serial=this._colourWrite?.catch(()=>{} )||Promise.resolve(),token=(this._colourApplyToken||0)+1;this._colourApplyToken=token;
    const write=serial.then(()=>{if(generation!==this._colourGeneration||token!==this._colourApplyToken)return;return this._h.callService("light","turn_on",data,{entity_id:id});});this._colourWrite=write;
    try{await write;if(generation===this._colourGeneration&&token===this._colourApplyToken&&this._colourUI)this._colourUI.error.hidden=true;}
    catch(e){if(generation===this._colourGeneration&&this._colourUI){this._colourUI.error.hidden=false;this._colourUI.error.textContent="Farbe konnte nicht gesetzt werden.";}}
    finally{if(this._colourWrite===write)this._colourWrite=null;if(generation===this._colourGeneration&&token===this._colourApplyToken){this._colourPending=false;}}
  }
  _syncCentralLayout(){this.setAttribute("central-layout",String(this._c?.toolbar_layout==="central" || (inCentralPopup(this)&&(!this._c?.toolbar_layout||this._c.toolbar_layout==="equal"))));
    const kind=this._ownPopup()?.getAttribute?.("data-myhs-popup-kind"), chips=this._c?.chips||[];
    const slots=chips.map(c=>(c.type==="conditional"?c.chip:c)?.slot);
    const layout=["heating","climate"].includes(kind)&&slots.length>=5&&["start","decrease","value","increase"].every((slot,i)=>slots[i]===slot)&&slots.slice(4).every(slot=>slot==="end");
    this.setAttribute("temperature-layout",String(layout));
    this.setAttribute("reference-thermal",String(layout&&!this._c?.toolbar_style&&this._c?.thermal_detail?.kind===kind));}
  _staticCSS(css){
    // Retain unconditional CSS while HA renders conditionally selected colors on the server.
    return css.replace(/\{%\s*if\b[\s\S]*?\{%\s*endif\s*%\}/g,"").replace(/\{%[\s\S]*?%\}/g,"").replace(/\{\{[\s\S]*?\}\}/g,"");
  }
  _isTemplated(s){return typeof s==="string"&&/\{[{%]/.test(s);}
  _reset(){for(const entry of this._subscriptions.values()){entry.active=false;if(entry.stop)try{entry.stop();}catch{};}this._subscriptions.clear();this._values.clear();}
  _subscribe(key,source,callback,variables={}){
    if(!this.isConnected||!this._isTemplated(source)||!this._h?.connection?.subscribeMessage||this._subscriptions.has(key))return;
    const entry={active:true};this._subscriptions.set(key,entry);
    Promise.resolve().then(()=>this._h.connection.subscribeMessage(msg=>{if(!entry.active)return;const value=msg?.result;if(value!==undefined){this._values.set(key,value);callback(value);}}, {type:"render_template",template:source,variables})).then(stop=>{if(!entry.active){if(typeof stop==="function")stop();}else entry.stop=stop;}).catch(e=>{if(entry.active){this._subscriptions.delete(key);console.warn("MYHS Toolbar template",e);}});
  }
  _ensureSubscriptions(){
    if(!this._c||!this._h)return;
    const css=this._c.toolbar_style||"";this._subscribe("style",css,v=>{this._themeStyle.textContent=String(v);});
    (this._buttons||[]).forEach((entry,i)=>{const {chip,text}=entry;if(text&&chip.native_control===undefined)this._subscribe("text"+i,chip.content,v=>{text.textContent=String(v);},{config:chip,entity:chip.entity});this._subscribe("appearance"+i,chip.appearance,v=>this._appearance(entry,v),{config:chip,entity:chip.entity});});
  }
  _eligible(source,h=this._h){if(source.type!=="conditional")return true;return (source.conditions||[]).every(c=>this._condition(c,h));}
  _condition(c,h){
    if(c.condition==="or")return (c.conditions||[]).some(a=>this._condition(a,h));
    if(c.condition==="and")return (c.conditions||[]).every(a=>this._condition(a,h));
    if(c.condition==="not")return !(c.conditions||[]).every(a=>this._condition(a,h));
    if(c.condition==="state"){const st=h?.states?.[c.entity]?.state;if(st===undefined)return false;
      const eq=v=>Array.isArray(v)?v.includes(st):v===st;return (c.state===undefined||eq(c.state))&&(c.state_not===undefined||!eq(c.state_not));}
    return false;
  }
  _appearance(entry,value){
    const {button}=entry,raw=String(value??"default").trim().toLowerCase(),active=raw.startsWith("active:"),ink=active?raw.slice(7):raw;
    if(active)button.setAttribute("data-active","");else button.removeAttribute("data-active");
    const color=ink==="muted"?"color-mix(in srgb,var(--primary-text-color) 35%,transparent)":COLORS[ink]?colorOf(ink):"var(--primary-text-color)";
    button.style.setProperty("--myhs-toolbar-ink",color);
  }
  _nativeState(chip){
    const st=this._h?.states?.[chip.entity],mode=chip.native_control,a=st?.attributes||{},missing=!st||["unknown","unavailable"].includes(st.state);
    if(mode?.startsWith("climate_")){
      const t=a.temperature,off=st?.state==="off",disabled=missing||off||typeof t!=="number";
      if(mode==="climate_value")return {text:missing?"–":off?"Aus":typeof t==="number"?t.toLocaleString("de-DE",{maximumFractionDigits:1})+"°":"–"};
      return {disabled,service:"set_temperature",domain:"climate",data:disabled?{}:{temperature:Math.max(a.min_temp??-Infinity,Math.min(a.max_temp??Infinity,Math.round((t+(mode==="climate_down"?-1:1)*(Number(a.target_temp_step)||0.5))*10)/10))}};
    }
    if(mode?.startsWith("cover_")){
      const moving=["opening","closing"].includes(st?.state),p=a.current_position;
      if(mode==="cover_value")return {text:missing?"–":(moving?(st.state==="opening"?"Öffnet":"Schließt"):st.state==="closed"?"Geschlossen":st.state==="open"?"Offen":st.state)+(p!=null?" · "+p+" %":"")};
      const up=mode==="cover_up",disabled=missing||(!moving&&(up?st.state==="open"&&(p==null||p>=100):st.state==="closed"));
      return {disabled,domain:"cover",service:moving?"stop_cover":up?"open_cover":"close_cover",data:{}};
    }
    return {};
  }
  _build(source,index){
    const chip=source.type==="conditional"?source.chip:source,button=document.createElement("button");
    button.type="button";const layout=this._c.toolbar_layout,slots=layout==="joined"?["start","decrease","value","increase","end"]:layout==="state"?["start","value","end"]:[];const slot=chip.slot||slots[index];if(slot)button.setAttribute("data-slot",slot);if(chip.small_icon)button.setAttribute("data-small-icon","");
    const label=chip.entity||chip.icon||"Bedienung";button.title=label;button.setAttribute("aria-label",label);let text=null;
    if(chip.icon){const icon=document.createElement("ha-icon");icon.setAttribute("icon",chip.icon);button.append(icon);}
    if(chip.content!==undefined||chip.native_control?.endsWith("_value")){text=document.createElement("span");text.textContent=chip.content===undefined||this._isTemplated(chip.content)?"–":String(chip.content);button.append(text);}
    const run=(kind)=>{if(kind==="tap"&&chip.native_control&&!chip.native_control.endsWith("_value")){const n=this._nativeState(chip);if(!n.disabled&&n.service)this._h?.callService(n.domain,n.service,n.data,{entity_id:chip.entity});return;}const a=chip[kind+"_action"];if(!a||a.action==="none")return;fire(this,"hass-action",{config:{entity:chip.entity,tap_action:chip.tap_action,hold_action:chip.hold_action,double_tap_action:chip.double_tap_action},action:kind});};
    let timer,held=false,x=0,y=0;
    const stop=()=>{clearTimeout(timer);timer=undefined;};
    const canHold=()=>chip.hold_action?.action&&chip.hold_action.action!=="none";
    button.addEventListener("pointerdown",e=>{held=false;x=e.clientX;y=e.clientY;stop();if(e.button===0&&canHold())timer=setTimeout(()=>{held=true;run("hold");},500);});
    button.addEventListener("pointermove",e=>{if(timer&&Math.hypot(e.clientX-x,e.clientY-y)>10)stop();});
    for(const ev of ["pointerup","pointercancel","pointerleave"])button.addEventListener(ev,stop);
    button.addEventListener("contextmenu",e=>{if(canHold())e.preventDefault();});
    let tapTimer;
    button.addEventListener("click",e=>{e.stopPropagation();if(held){held=false;return;}if(this._toggleColour(entry))return;if(chip.double_tap_action?.action&&chip.double_tap_action.action!=="none"){if(tapTimer){clearTimeout(tapTimer);tapTimer=undefined;run("double_tap");}else tapTimer=setTimeout(()=>{tapTimer=undefined;if(this.isConnected&&this._buttons?.includes(entry))run("tap");},260);}else run("tap");});
    button.disabled=!chip.native_control&&![chip.tap_action,chip.hold_action,chip.double_tap_action].some(a=>a?.action&&a.action!=="none");
    const entry={source,chip,button,text};if(!this._isTemplated(chip.appearance))this._appearance(entry,chip.appearance);return entry;
  }
  _syncThermalDecoration(){
    if(this.getAttribute("reference-thermal")!=="true"){
      if(this._thermalUI){for(const e of this._thermalUI.labels)e.label.remove();this._container.className="chip-container";this._container.replaceChildren(...this._buttons.map(e=>e.button));this._thermalUI=null;}
      this.removeAttribute("data-thermal-kind");
      return;
    }
    const value=this._buttons.find(e=>e.chip.native_control==="climate_value");
    if(!value)return;
    const cfg=this._c.thermal_detail,st=this._h?.states?.[value.chip.entity],a=st?.attributes||{},missing=!st||["unknown","unavailable"].includes(st.state),off=missing||st.state==="off";
    const heat=cfg.kind==="heating"||st?.state==="heat",fan=st?.state==="fan_only";
    const category=heat?"HEIZUNG":fan?"LÜFTUNG":"KÜHLUNG";
    this.setAttribute("data-thermal-kind",cfg.kind);
    if(!this._thermalUI){
      const make=(tag,cls,txt)=>{const el=document.createElement(tag);el.className=cls;if(txt)el.textContent=txt;return el;};
      const icon=name=>{const el=make("ha-icon","");el.setAttribute("icon",preferredMyhsIcon(name));return el;};
      const info=make("button","thermal-info"),status=make("span","thermal-status-text"),detail=make("span","thermal-details","Details");
      info.type="button";info.append(icon("mdi:information-outline"),status,detail,icon("mdi:chevron-right"));
      const footer=make("div","thermal-footer"),edit=make("button","thermal-edit");
      edit.type="button";edit.setAttribute("aria-label","Solltemperatur bearbeiten");edit.append(icon("mdi:pencil-outline"));
      const open=e=>{e.stopPropagation();fire(this,"hass-action",{config:{entity:value.chip.entity,tap_action:{action:"more-info"}},action:"tap"});};
      info.addEventListener("click",open);edit.addEventListener("click",open);
      const labels=this._buttons.filter(e=>["start","end"].includes(e.chip.slot)).map(e=>{const label=make("span","thermal-chip-label");e.button.append(label);return {entry:e,label};});
      // Move the existing live buttons, including listeners and conditional visibility,
      // into three independent, in-flow groups. There is no shared grid or pseudo-card.
      const top=make("div","thermal-top"),panel=make("div","thermal-panel"),stepper=make("div","thermal-stepper"),bottom=make("div","thermal-panel-footer");
      top.append(...this._buttons.filter(e=>["start","end"].includes(e.chip.slot)).map(e=>e.button));
      stepper.append(...["decrease","value","increase"].map(slot=>this._buttons.find(e=>e.chip.slot===slot).button));
      bottom.append(footer,edit);panel.append(stepper,bottom);
      this._container.className="thermal-layout";
      this._container.replaceChildren(top,info,panel);
      const nodes=[info,footer,edit];
      this._thermalUI={nodes,labels,status,footer,top,panel,stepper,bottom};
    }
    const ui=this._thermalUI;
    if(off)this.setAttribute("thermal-off","");else this.removeAttribute("thermal-off");
    const device=cfg.kind==="heating"?"Heizung":heat?"Heizung":fan?"Lüftung":"Kühlung";
    const action=a.hvac_action;
    ui.status.textContent=missing?"Nicht verfügbar":off?device+" aus":["heating","cooling","fan","preheating","drying"].includes(action)?device+" aktiv":action==="idle"?device+" wartet":device+" eingeschaltet";
    for(const {entry,label} of ui.labels){
      const start=entry.chip.slot==="start";
      label.textContent=start?category:entry.chip.tap_action?.action==="more-info"?"Details":"Modus";
      entry.button.setAttribute("aria-label",start?device+" ein- oder ausschalten":entry.chip.tap_action?.action==="more-info"?"Details anzeigen":"Betriebsart wechseln");
    }
    const conditions=(c,entity)=>{const state=this._h?.states?.[c.entity||entity]?.state;return state!==undefined&&(c.state===undefined||(Array.isArray(c.state)?c.state.includes(state):c.state===state))&&(c.not===undefined||(Array.isArray(c.not)?!c.not.includes(state):c.not!==state));};
    const selected=!off&&(cfg.modes||[]).find(m=>Array.isArray(m.active_when)&&m.active_when.length&&m.active_when.every(c=>conditions(c,m.entity)));
    ui.footer.textContent=missing?"Nicht verfügbar":off?device+" aus":selected?.name||"Solltemperatur";
    if(off||!selected)ui.footer.setAttribute("data-idle","");else ui.footer.removeAttribute("data-idle");
    value.button.setAttribute("data-target-label",off?"":st.state==="heat"?"MIN":st.state==="cool"?"MAX":"SOLL");
  }
  _paintTemperatureValue(text,value,chip){
    const match=chip.native_control==="climate_value"&&this.getAttribute("temperature-layout")==="true"&&/^(-?\d+)(?:[,.](\d))?°$/.exec(value);
    text.className=match?"temp-set-value":"";
    if(!match){text.textContent=value;return;}
    if(text.getAttribute("data-temperature-value")===value&&text.children.length===3)return;
    text.setAttribute("data-temperature-value",value);const pieces=[["temp-set-whole",match[1]],["temp-set-degree","°"],["temp-set-decimal",match[2]?"."+match[2]:""]].map(([cls,v])=>{const el=document.createElement("span");el.className=cls;el.textContent=v;return el;});text.replaceChildren(...pieces);
  }
  _update(){if(!this._buttons)return;for(const [i,entry] of this._buttons.entries()){const {source,button,chip,text}=entry;button.hidden=!this._eligible(source);if(chip.native_control){const n=this._nativeState(chip);if(n.text!==undefined&&text)this._paintTemperatureValue(text,n.text,chip);if(n.disabled!==undefined){button.disabled=n.disabled;this._appearance(entry,n.disabled?"muted":chip.appearance||"default");}}else if(this._isTemplated(chip.appearance)){const v=this._values.get("appearance"+i);if(v!==undefined)this._appearance(entry,v);}}this._syncThermalDecoration();}
}
define("myhs-popup-toolbar-card",MyhsPopupToolbar);
if(!window.customCards.some(c=>c.type==="myhs-popup-toolbar-card"))window.customCards.push({type:"myhs-popup-toolbar-card",name:"MYHS Popup Toolbar",description:"Zentrierte eigene Buttons mit Home-Assistant-Aktionen und Templates",preview:false});

/* Native thermal detail card: independent temperature, mode row and setpoint surfaces.
 * No dashboard CSS, no overlay grid, and no dependency on the legacy chip layout.
 */
class MyhsThermalDetailCard extends HTMLElement {
  static editorDefaults={kind:"climate",haptic:true};
  static getStubConfig(hass){return {entity:Object.keys(hass?.states||{}).find(id=>id.startsWith("climate."))||"climate.living_room",kind:"climate",modes:[]};}
  static getConfigElement(){return adaptiveEditor(this);}
  static editorData(c){
    const states=v=>v===undefined?undefined:Array.isArray(v)?v:[String(v)];
    return Array.isArray(c.modes)?{modes:c.modes.map(m=>({...m,state:states(m.state),...(Array.isArray(m.active_when)?{active_when:m.active_when.map(w=>({...w,state:states(w.state),not:states(w.not)}))}:{})}))}:{};
  }
  static getConfigForm(){
    const stateList={select:{multiple:true,custom_value:true,options:[]}};
    const condition={entity:{label:"Entität (leer = Modus-Entität)",selector:{entity:{}}},attribute:{label:"Attribut (optional)",selector:{text:{}}},state:{label:"Zustand",selector:stateList},not:{label:"Nicht diese Zustände",selector:stateList},above:{label:"Ab Wert",selector:{number:{mode:"box"}}},below:{label:"Bis Wert",selector:{number:{mode:"box"}}},missing:{label:"Fehlendes Attribut zulassen",selector:{boolean:{}}}};
    return {schema:[
      {name:"entity",required:true,selector:{entity:{domain:"climate"}}},
      {name:"room",selector:{text:{}}},
      {name:"kind",selector:{select:{mode:"box",options:[{value:"climate",label:"Klima"},{value:"heating",label:"Heizung"}]}}},
      {name:"modes",selector:{object:{multiple:true,label_field:"name",description_field:"entity",fields:{
        name:{label:"Name des Modus",selector:{text:{}}},entity:{label:"Entität / Skript",required:true,selector:{entity:{}}},
        option:{label:"Option (bei Auswahlfeld)",selector:{text:{}}},state:{label:"Aktiv bei Zustand (optional)",selector:stateList},
        active_when:{label:"Aktiv-Bedingungen (alle müssen stimmen)",selector:{object:{multiple:true,label_field:"entity",description_field:"attribute",fields:condition}}},
        tap_action:{label:"Eigene Aktion (optional)",selector:{ui_action:{}}}
      }}}},
      {name:"haptic",selector:{boolean:{}}}
    ],computeLabel:f=>({entity:"Heizung / Klimagerät",room:"Raum",kind:"Gerätetyp",modes:"Betriebsmodi (Aus wird automatisch ergänzt)",haptic:"Haptisches Feedback"})[f.name]||f.name};
  }
  constructor(){
    super();this.attachShadow({mode:"open"});
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;width:100%;min-width:0;color:var(--primary-text-color);font-family:"MYHS Loxone Reference",var(--primary-font-family,system-ui,sans-serif);--thermal-accent:var(--myhs-heating-accent,#ff7d30);--thermal-surface:var(--myhs-lx-popup-card-surface,var(--ha-card-background,#1c1c1c));--thermal-button:var(--myhs-popup-button-fill,rgba(0,0,0,.28));}
      :host([kind="climate"]){--thermal-accent:#0ba5f5;}
      :host([kind="climate"][fan-mode]){--thermal-accent:var(--custom_light_green,#B9F542);}
      :host([kind="heating"]){--thermal-accent:#ff7d30;}
      .thermal-native{display:flex;flex-direction:column;gap:12px;min-width:0;}
      .reading-card{background:transparent!important;border:0;box-shadow:none;padding:1px 0 0;}
      .room{text-align:left;color:var(--secondary-text-color);font-size:15px;line-height:20px;}
      .room:empty{display:none;}
      .reading{--temp-size:clamp(84px,12.55dvh,120px);display:grid;grid-template-columns:max-content max-content;grid-template-rows:repeat(2,calc(var(--temp-size)/2));justify-content:start;align-items:start;color:var(--thermal-accent);font-variant-numeric:proportional-nums;font-size:var(--temp-size);font-weight:400;line-height:1;height:var(--temp-size);margin:2px 0 4px;min-width:0;}
      .reading[data-inactive]{color:var(--secondary-text-color);}
      /* The number starts at the card edge on purpose; -4px evens out the space a digit brings along. */
      .reading .whole{grid-column:1;grid-row:1/3;line-height:var(--temp-size);letter-spacing:-.045em;transform:translateX(-4px);}
      .reading .degree{grid-column:2;grid-row:1;margin-top:calc(var(--temp-size) * .183);font-size:0;}
      .reading .degree:not(:empty)::before{content:"";display:block;width:calc(var(--temp-size)*.267);height:calc(var(--temp-size)*.267);box-sizing:border-box;border:calc(var(--temp-size)*.05) solid currentColor;border-radius:50%;}
      .reading .fraction{grid-column:2;grid-row:2;font-size:calc(var(--temp-size)*.4);line-height:1;align-self:end;margin-bottom:calc(var(--temp-size)*.1);opacity:.65;letter-spacing:-.04em;}
      .modes{display:flex;gap:8px;align-items:stretch;min-width:0;width:100%;}
      button{appearance:none;-webkit-appearance:none;box-sizing:border-box;min-width:0;border:0;border-radius:10px;font:inherit;line-height:1.1;cursor:pointer;background:var(--thermal-surface);color:var(--primary-text-color);-webkit-tap-highlight-color:transparent;}
      button:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px;}
      button:disabled{opacity:.42;cursor:default;}
      button[hidden],.additional[hidden]{display:none!important;}
      .mode{flex:1 1 0;min-height:40px;padding:0 6px;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
      .mode[data-active]{background:var(--thermal-accent);color:#101010;}
      .mode[data-off][data-active]{background:var(--secondary-text-color);color:#111;}
      .additional{display:flex;gap:8px;flex-wrap:wrap;background:transparent;}
      .additional button{flex:1 0 28%;min-height:40px;padding:6px 8px;font-size:14px;}
      .target-panel{box-sizing:border-box;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;align-items:stretch;padding:12px;background:var(--thermal-surface);border:0;border-radius:14px;box-shadow:none;height:88px;}
      .target-panel button{height:64px;border-radius:14px;background:var(--thermal-button);display:flex;align-items:center;justify-content:center;padding:0;min-width:0;}
      .target-panel button:disabled{opacity:1;color:color-mix(in srgb,var(--primary-text-color) 36%,transparent);}
      .target-panel button ha-icon{--mdc-icon-size:26px;width:26px;height:26px;pointer-events:none;}
      .target-panel .target{background:transparent;color:var(--primary-text-color);font-size:32px;font-weight:400;}
      .target-number{display:grid;grid-template-columns:max-content max-content;grid-template-rows:16px 16px;align-items:start;line-height:1;white-space:nowrap;}
      .target-number .whole{grid-column:1;grid-row:1/3;line-height:32px;}
      .target-number .degree{grid-column:2;grid-row:1;font-size:18px;line-height:16px;}
      .target-number .fraction{grid-column:2;grid-row:2;font-size:16px;line-height:16px;opacity:.65;transform:translateY(-3px);}
      @media(max-width:370px){.modes{gap:5px;}.mode{font-size:12px;padding:0 4px;}.target-panel{padding:10px;height:78px;}.target-panel button{height:58px;}}
      @media(max-height:740px){.thermal-native{gap:9px;}.reading-card{padding-bottom:0;}.reading{--temp-size:88px;}.mode{min-height:36px;}.target-panel{padding:9px;height:72px;}.target-panel button{height:54px;}}
    </style>
    <div class="thermal-native">
      <ha-card class="reading-card"><div class="room"></div><div class="reading" aria-label="Aktuelle Temperatur"><span class="whole"></span><span class="degree"></span><span class="fraction"></span></div></ha-card>
      <div class="modes" role="group" aria-label="Betriebsmodus"></div>
      <div class="additional" role="group" aria-label="Weitere Modi" hidden></div>
      <ha-card class="target-panel" aria-label="Solltemperatur"><button type="button" class="minus" aria-label="Temperatur senken"><ha-icon icon="local:substract-1"></ha-icon></button><button type="button" class="target" aria-label="Solltemperatur bearbeiten"><span></span></button><button type="button" class="plus" aria-label="Temperatur erhöhen"><ha-icon icon="local:add-1"></ha-icon></button></ha-card>
    </div>`;
    this._q=n=>this.shadowRoot.querySelector(n);
    this._q(".minus").addEventListener("click",()=>this._adjust("climate_down"));
    this._q(".plus").addEventListener("click",()=>this._adjust("climate_up"));
    this._q(".target").addEventListener("click",()=>this._more());
  }
  getGridOptions(){return {columns:12,rows:"auto",min_columns:1};} getCardSize(){return 4;}
  setConfig(c){
    if(!/^climate\./.test(c.entity||""))throw Error("MYHS Temperatur: climate-Entität erforderlich");
    this._c={...c,modes:Array.isArray(c.modes)?c.modes.filter(t=>t?.entity):[]};
    this.setAttribute("kind",c.kind==="heating"?"heating":"climate");
    this._q(".room").textContent=c.room||"";
    this._modeSignature=null;this._createModes();this._paint();
  }
  set hass(h){this._h=h;this._paint();}
  _state(){return this._h?.states?.[this._c?.entity];}
  _native(mode){return MyhsPopupToolbar.prototype._nativeState.call(this,{entity:this._c.entity,native_control:mode});}
  _haptic(){if(this._c?.haptic===false)return;const ev=new Event("haptic",{bubbles:true,composed:true});ev.detail="light";window.dispatchEvent(ev);}
  _adjust(mode){const n=this._native(mode);if(!n.disabled&&n.service){this._haptic();this._h.callService(n.domain,n.service,n.data,{entity_id:this._c.entity});}}
  _more(){fire(this,"hass-more-info",{entityId:this._c.entity});}
  static modeHit(w,own,hass){
    const st=hass?.states?.[w?.entity||own];if(!st)return false;
    const v=w.attribute?st.attributes?.[w.attribute]:st.state;
    if(v===undefined||v===null||v==="")return !!w.missing;
    const arr=x=>Array.isArray(x)?x:x===undefined?[]:[x],flat=x=>slug(String(x)).replace(/_/g,""),is=x=>/^\*.*\*$/.test(String(x))?flat(v).includes(flat(x)):flat(v)===flat(x);
    return (w.state===undefined||arr(w.state).some(is))&&!arr(w.not).some(is)&&(w.above===undefined||+v>=+w.above)&&(w.below===undefined||+v<=+w.below);
  }
  static modeActive(t,st,hass){if(t.off)return st?.state==="off";if(!st||["off","unknown","unavailable"].includes(st.state))return false;
    if(Array.isArray(t.active_when))return !!t.active_when.length&&t.active_when.every(w=>this.modeHit(w,t.entity,hass));
    const own=hass?.states?.[t.entity];return !!own&&(t.state!==undefined?[t.state].flat().includes(own.state):t.option!==undefined?own.state===String(t.option):own.state==="on");
  }
  _active(t){return MyhsThermalDetailCard.modeActive(t,this._state(),this._h);}
  static isFanMode(c,hass){
    const st=hass?.states?.[c?.entity];
    if(c?.kind==="heating"||!st||["off","standby","unknown","unavailable"].includes(st.state))return false;
    if(st.state==="fan_only")return true;
    return (c.modes||[]).some(t=>["reinigen","luftreinigung","luften","lufter","luftermodus","fan","fan_only","clean","cleaning","purify"].includes(slug(t.name||t.option||""))&&this.modeActive(t,st,hass));
  }
  _run(t){
    if(t.off){if(this._state()?.state!=="off")this._h?.callService("climate","turn_off",{},{entity_id:this._c.entity});return;}
    if(t.tap_action){if(t.tap_action.action!=="none")fire(this,"hass-action",{config:{entity:t.entity,tap_action:t.tap_action},action:"tap"});return;}
    const domain=domainOf(t.entity);
    if(t.option!==undefined)this._h?.callService(domain,"select_option",{option:String(t.option)},{entity_id:t.entity});
    else if(["script","scene"].includes(domain))this._h?.callService(domain,"turn_on",{},{entity_id:t.entity});
    else if(["button","input_button"].includes(domain))this._h?.callService(domain,"press",{},{entity_id:t.entity});
    else if(["switch","input_boolean","light","fan","automation","cover","siren","humidifier"].includes(domain))this._h?.callService(domain,"toggle",{},{entity_id:t.entity});
    else fire(this,"hass-more-info",{entityId:t.entity});
  }
  _createModes(){
    const modes=this._c.modes,preferred=this._c.kind==="heating"?["komfort","eco","nacht"]:["komfort","eco","reinigen"],selected=[];
    const name=t=>String(t.name||t.option||t.entity).toLowerCase();
    for(const n of preferred){const t=modes.find(t=>name(t)===n);if(t&&!selected.includes(t))selected.push(t);}
    for(const t of modes){if(selected.length>=3)break;if(!selected.includes(t))selected.push(t);}
    // If a less common mode is active, show it in the third slot so the current mode is always highlighted.
    const activeExtra=modes.find(t=>!selected.includes(t)&&this._active(t));
    if(activeExtra&&selected.length===3)selected[2]=activeExtra;
    const signature=selected.map(t=>modes.indexOf(t)).join(",");
    if(this._modeSignature===signature)return;
    this._modeSignature=signature;
    const extra=modes.filter(t=>!selected.includes(t)),row=this._q(".modes"),more=this._q(".additional");
    more.hidden=true;this._modeButtons=[];
    const make=(t,additional=false)=>{
      const b=document.createElement("button");b.type="button";b.className="mode";b.textContent=t.off?"Aus":t.name||t.option||t.entity;b.setAttribute("aria-pressed","false");
      if(t.off)b.setAttribute("data-off","");
      let held=false,timer;
      const stop=()=>{clearTimeout(timer);timer=undefined;};
      if(!additional&&extra.length&&!t.off){
        b.title="Lange drücken für weitere Modi";b.setAttribute("aria-description","Lange drücken oder Umschalt+F10 für weitere Modi");
        const reveal=e=>{e?.preventDefault?.();held=true;more.hidden=!more.hidden;};
        b.addEventListener("pointerdown",()=>{held=false;stop();timer=setTimeout(()=>reveal(),480);});
        for(const ev of ["pointerup","pointercancel","pointerleave"])b.addEventListener(ev,stop);
        b.addEventListener("contextmenu",reveal);
        b.addEventListener("keydown",e=>{if(e.shiftKey&&e.key==="F10")reveal(e);});
      }
      b.addEventListener("click",e=>{e.stopPropagation();if(held){held=false;return;}if(b.disabled)return;this._haptic();this._run(t);if(additional)more.hidden=true;});
      this._modeButtons.push({t,b});return b;
    };
    row.replaceChildren(...selected.map(t=>make(t)),make({off:true,entity:this._c.entity}));
    more.replaceChildren(...extra.map(t=>make(t,true)));
  }
  _paint(){
    if(!this._c||!this._modeButtons)return;
    this._createModes();
    const st=this._state(),a=st?.attributes||{},missing=!st||["unknown","unavailable"].includes(st.state),off=missing||st.state==="off";
    const value=a.current_temperature,available=!missing&&typeof value==="number"&&Number.isFinite(value),parts=available?value.toFixed(1).split("."):["–",""];
    this.toggleAttribute("fan-mode",MyhsThermalDetailCard.isFanMode(this._c,this._h));
    const reading=this._q(".reading");reading.toggleAttribute("data-inactive",off);
    this._q(".reading .whole").textContent=parts[0];this._q(".reading .degree").textContent=available?"°":"";this._q(".reading .fraction").textContent=available?"."+parts[1]:"";
    for(const {t,b} of this._modeButtons){const active=this._active(t);b.toggleAttribute("data-active",active);b.setAttribute("aria-pressed",String(active));b.disabled=missing||(!t.off&&(!this._h?.states?.[t.entity]||this._h.states[t.entity].state==="unavailable"));}
    const text=this._q(".target span"),target=this._native("climate_value").text;
    if(text.getAttribute("data-value")!==target){text.setAttribute("data-value",target);const m=/^(-?\d+)(?:[,.](\d))?°$/.exec(target);text.className=m?"target-number":"";
      if(m){text.replaceChildren(...[["whole",m[1]],["degree","°"],["fraction",m[2]?"."+m[2]:""]].map(([cls,v])=>{const el=document.createElement("span");el.className=cls;el.textContent=v;return el;}));}
      else text.textContent=target;}
    this._q(".minus").disabled=this._native("climate_down").disabled;this._q(".plus").disabled=this._native("climate_up").disabled;
  }
}
define("myhs-thermal-detail-card",MyhsThermalDetailCard);
if(!window.customCards.some(c=>c.type==="myhs-thermal-detail-card"))window.customCards.push({type:"myhs-thermal-detail-card",name:"MYHS Temperatur & Modus",description:"Isttemperatur, Modusleiste und Solltemperatur",preview:false});

class MyhsThermalLogLinkCard extends HTMLElement{
  static getStubConfig(){return {name:"Aktivitätsprotokoll",navigation_path:"#aktivitaetsprotokoll"};}
  static getConfigElement(){return adaptiveEditor(this);}
  static getConfigForm(){return {schema:[{name:"name",selector:{text:{}}},{name:"navigation_path",required:true,selector:{text:{}}}],computeLabel:f=>({name:"Bezeichnung",navigation_path:"Ziel (Popup-Hash oder Navigationspfad)"})[f.name]||f.name};}
  constructor(){super();this.attachShadow({mode:"open"});this.shadowRoot.innerHTML=`<style>
  :host{display:block;width:100%;color:var(--primary-text-color);font-family:"MYHS Loxone Reference",var(--primary-font-family,system-ui,sans-serif);}
  button{appearance:none;-webkit-appearance:none;width:100%;height:var(--myhs-popup-row-height,65px);box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:0 16px;border:0;border-radius:14px;background:var(--myhs-lx-popup-card-surface,var(--ha-card-background,#1c1c1c));color:inherit;font:inherit;font-size:16px;text-align:left;cursor:pointer;}
  button:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px;}button ha-icon{--mdc-icon-size:24px;width:24px;height:24px;flex:none;}button .label{flex:1;min-width:0;}button ha-icon:last-child{--mdc-icon-size:20px;width:20px;height:20px;}
  </style><button type="button"><ha-icon icon="mdi:clock-outline"></ha-icon><span class="label">Aktivitätsprotokoll</span><ha-icon icon="mdi:chevron-right"></ha-icon></button>`;this.shadowRoot.querySelector("button").addEventListener("click",()=>{if(this._c?.navigation_path)fire(this,"hass-action",{config:{tap_action:{action:"navigate",navigation_path:this._c.navigation_path}},action:"tap"});});}
  setConfig(c){if(!c.navigation_path)throw Error("MYHS Protokoll: navigation_path erforderlich");this._c=c;this.shadowRoot.querySelector(".label").textContent=c.name||"Aktivitätsprotokoll";}
  getGridOptions(){return {columns:12,rows:"auto",min_columns:1};}getCardSize(){return 1;}
}
define("myhs-thermal-log-link-card",MyhsThermalLogLinkCard);
if(!window.customCards.some(c=>c.type==="myhs-thermal-log-link-card"))window.customCards.push({type:"myhs-thermal-log-link-card",name:"MYHS Aktivitätsprotokoll-Link",description:"Navigiert zum vorhandenen Protokoll",preview:false});

/* Configurable MYHS home-screen information pills. State comes only from Home Assistant. */
const MYHS_PILL_WEATHER_ICONS = {
  sunny:"mdi:weather-sunny",clear_night:"mdi:weather-night",cloudy:"mdi:weather-cloudy",
  partlycloudy:"mdi:weather-partly-cloudy",rainy:"mdi:weather-rainy",pouring:"mdi:weather-pouring",
  snowy:"mdi:weather-snowy","snowy-rainy":"mdi:weather-snowy-rainy",fog:"mdi:weather-fog",
  hail:"mdi:weather-hail",lightning:"mdi:weather-lightning","lightning-rainy":"mdi:weather-lightning-rainy",
  windy:"mdi:weather-windy","windy-variant":"mdi:weather-windy-variant",exceptional:"mdi:alert-circle-outline"
};
const myhsPillUnknown = st => !st || ["unknown","unavailable"].includes(st.state);
function myhsPillColor(color) {
  if (!color || color==="default") return "var(--primary-text-color)";
  if (color==="accent") return "var(--myhs-accent-color,var(--primary-color))";
  if (COLORS[color]) return colorOf(color);
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)) return color;
  return "var(--primary-text-color)";
}
function myhsPillInfo(p,h) {
  const st=h?.states?.[p.entity], mode=p.mode || (domainOf(p.entity||"")==="weather" ? "weather" : p.entity ? "state" : "label");
  const unavailable=!!p.entity && myhsPillUnknown(st);
  const a=st?.attributes||{}, label=p.name ?? a.friendly_name ?? (p.entity||"Info");
  const valueSt=p.value_entity?h?.states?.[p.value_entity]:null;
  const format=(raw,unit)=>{
    if (raw===null || raw===undefined || raw==="" || ["unknown","unavailable"].includes(String(raw))) return "–";
    let x=String(raw);
    if (typeof raw==="number" || (typeof raw==="string"&&raw.trim()!==""&&Number.isFinite(Number(raw)))){
      const digits=p.decimals===undefined?undefined:Math.min(3,Math.max(0,Number(p.decimals)||0));
      try{x=Number(raw).toLocaleString(h?.locale?.language||"de",digits===undefined?{maximumFractionDigits:2}:{minimumFractionDigits:digits,maximumFractionDigits:digits});}catch{}
    }
    return x+(unit?(String(unit).startsWith("°")?"":" ")+unit:"");
  };
  let value="";
  if (mode==="custom") value=String(p.value??"");
  else if (mode==="weather"){
    const fallbackUnit=a.temperature_unit||h?.config?.unit_system?.temperature||"°C";
    const raw=valueSt&&!myhsPillUnknown(valueSt)?valueSt.state:unavailable?undefined:a.temperature;
    const unit=p.unit??(valueSt&&!myhsPillUnknown(valueSt)?valueSt.attributes?.unit_of_measurement||fallbackUnit:fallbackUnit);
    value=format(raw,unit);
  } else if (mode==="attribute") {
    const raw=unavailable?undefined:a[p.attribute];
    value=format(typeof raw==="object"&&raw!==null?undefined:raw,p.unit);
  } else if(mode==="state"){
    if(unavailable) value="–";
    else if(p.unit!==undefined||p.decimals!==undefined) value=format(st.state,p.unit??a.unit_of_measurement);
    else {
      try { value=h?.formatEntityState?.(st)||format(st.state,a.unit_of_measurement); } catch { value=format(st.state,a.unit_of_measurement); }
    }
  }
  const action=p.tap_action||(p.entity?{action:"more-info"}:{action:"none"});
  const weatherIcon=MYHS_PILL_WEATHER_ICONS[st?.state==="clear-night"?"clear_night":st?.state]||"mdi:weather-cloudy";
  const icon=p.icon==="none"?"":p.icon||((mode==="weather")?weatherIcon:a.icon||(p.entity?"mdi:information-outline":"mdi:circle-small"));
  return {label,value,action,icon,unavailable,hidden:!!(p.hide_unavailable&&unavailable),showLabel:p.show_name!==false,autoStateIcon:!!(p.entity&&!p.icon&&mode!=="weather"&&st),st,condition:mode==="weather"&&!unavailable&&p.show_condition?st.state:""};
}
class MyhsInfoPills extends HTMLElement {
  constructor(){
    super();this.attachShadow({mode:"open"});
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;width:100%;min-width:0;color:var(--primary-text-color);font-family:var(--ha-font-family-body,var(--primary-font-family,system-ui,sans-serif))}
      .pills{display:flex;align-items:center;gap:var(--pill-gap,8px);padding:calc(3px + var(--pill-top,0px)) 1px 5px;min-width:0;max-width:100%;box-sizing:border-box;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-inline:contain}
      .pills::-webkit-scrollbar{display:none}.pills.wrap{flex-wrap:wrap;overflow:visible}
      .pill{appearance:none;-webkit-appearance:none;display:inline-flex;flex:0 0 auto;align-items:center;justify-content:center;gap:8px;min-width:0;max-width:min(100%,var(--pill-max,260px));min-height:var(--pill-height,40px);box-sizing:border-box;padding:7px 13px;border:1px solid var(--myhs-pill-border,transparent);border-radius:999px;background:var(--myhs-pill-background,var(--myhs-card-flat,var(--ha-card-background,var(--card-background-color,#242424))));color:inherit;font:inherit;font-size:var(--myhs-pill-font-size,14px);line-height:1.25;text-align:left;white-space:nowrap;cursor:pointer;box-shadow:none;-webkit-tap-highlight-color:transparent}
      .pill:focus-visible{outline:2px solid var(--myhs-accent-color,var(--primary-color));outline-offset:1px}.pill:active:not(:disabled){filter:brightness(.93)}.pill:disabled{cursor:default}
      .pill[hidden]{display:none!important}.pill ha-icon,.pill ha-state-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;--mdc-icon-size:20px;color:var(--pill-color);margin:0}
      .pill-name,.pill-value,.pill-condition{min-width:0;text-overflow:ellipsis;overflow:hidden}.pill-name{font-weight:500}.pill-value{font-weight:650;font-variant-numeric:tabular-nums;max-width:14ch}.pill-condition{color:var(--secondary-text-color);font-size:.87em;max-width:12ch}.pill.unavailable .pill-value{color:var(--secondary-text-color)}
      @media(prefers-reduced-motion:no-preference){.pill{transition:filter .12s}}
    </style><div class="pills" role="group" aria-label="Informationen" id="pills"></div>`;
    this._root=this.shadowRoot.getElementById("pills");this._entries=[];
  }
  static getStubConfig(hass){
    const weather=Object.keys(hass?.states||{}).find(id=>id.startsWith("weather."));
    return {layout:"scroll",pills:[weather?{entity:weather,name:"Wetter",mode:"weather",color:"blue",decimals:0}:{name:"Wetter",icon:"mdi:weather-partly-cloudy",mode:"label",color:"blue"},{name:"News",icon:"mdi:newspaper-variant-outline",mode:"label",color:"accent",tap_action:{action:"none"}}]};
  }
  static getConfigElement(){return document.createElement("myhs-info-pills-editor");}
  getGridOptions(){return {columns:12,rows:"auto",min_columns:4};}
  getCardSize(){return 1;}
  setConfig(config){
    if(!Array.isArray(config?.pills))throw Error("MYHS Info-Pillen: pills muss eine Liste sein");
    if(config.pills.some(p=>!p||typeof p!=="object"||Array.isArray(p)))throw Error("MYHS Info-Pillen: Jede Pille benötigt eine Konfiguration");
    this._c={...config,pills:config.pills.map(p=>({...p}))};
    this._root.classList.toggle("wrap",config.layout==="wrap");
    const clamp=(val,d,lo,hi)=>Number.isFinite(Number(val))?Math.max(lo,Math.min(hi,Number(val))):d;
    this.style.setProperty("--pill-height",clamp(config.height,40,36,72)+"px");
    this.style.setProperty("--pill-top",clamp(config.top_spacing,0,0,48)+"px");
    this.style.setProperty("--pill-gap",clamp(config.gap,8,2,24)+"px");
    this.style.setProperty("--pill-max",clamp(config.max_width,260,100,500)+"px");
    const scroll=this._root.scrollLeft;
    this._entries=this._c.pills.map((p,i)=>{
      const b=document.createElement("button");b.type="button";b.className="pill";
      const label=document.createElement("span");label.className="pill-name";
      const value=document.createElement("span");value.className="pill-value";
      const condition=document.createElement("span");condition.className="pill-condition";
      b.append(label,value,condition);
      b.addEventListener("click",ev=>{
        ev.stopPropagation();const current=this._c.pills[i],info=myhsPillInfo(current,this._h);
        if(info.action.action==="none")return;
        if(this._c.haptic!==false){const e=new Event("haptic",{bubbles:true,composed:true});e.detail="light";window.dispatchEvent(e);}
        fire(this,"hass-action",{config:{entity:current.entity,tap_action:info.action},action:"tap"});
      });
      return {b,label,value,condition,icon:null,iconType:null};
    });
    this._root.replaceChildren(...this._entries.map(x=>x.b));this._update();this._root.scrollLeft=scroll;
  }
  set hass(h){this._h=h;this._update();}
  _update(){
    if(!this._c)return;
    for(let i=0;i<this._entries.length;i++){
      const p=this._c.pills[i],e=this._entries[i],info=myhsPillInfo(p,this._h);
      const kind=info.icon?(info.autoStateIcon?"ha-state-icon":"ha-icon"):"";
      if(kind!==e.iconType){
        e.icon?.remove();e.icon=kind?document.createElement(kind):null;e.iconType=kind;
        if(e.icon)e.b.prepend(e.icon);
      }
      if(e.icon){
        if(kind==="ha-state-icon")Object.assign(e.icon,{hass:this._h,stateObj:info.st});
        else {let v;const node=e.icon;v=p.icon||preferredMyhsIcon(info.icon,true,extra=>{if(node.getAttribute("icon")===v)node.setAttribute("icon",extra);});if(node.getAttribute("icon")!==v)node.setAttribute("icon",v);}
      }
      e.b.style.setProperty("--pill-color",myhsPillColor(p.color));e.b.hidden=info.hidden;
      e.b.classList.toggle("unavailable",info.unavailable);e.b.disabled=info.action.action==="none";
      e.label.hidden=!info.showLabel||!info.label;e.label.textContent=info.label;
      e.value.hidden=!info.value;e.value.textContent=info.value;
      let condition=info.condition;
      if(condition)try{condition=this._h?.formatEntityState?.(info.st)||condition;}catch{}
      e.condition.hidden=!condition;e.condition.textContent=condition;
      const title=[info.label,info.value,condition].filter(Boolean).join(" · ");e.b.title=title;e.b.setAttribute("aria-label",title);
    }
  }
}
class MyhsInfoPillsEditor extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this.shadowRoot.innerHTML=`<style>:host{display:block}#form{display:grid;gap:12px}.item{border:1px solid var(--divider-color,#8886);border-radius:12px;padding:12px;min-width:0}.head{display:flex;gap:6px;align-items:center;margin-bottom:12px}.head strong{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.head button,.add{font:inherit;color:var(--primary-text-color);border:1px solid var(--divider-color,#8886);background:var(--card-background-color);border-radius:8px;min-height:40px;padding:6px 10px;cursor:pointer}.head button:disabled{opacity:.35}.add{color:var(--primary-color);font-weight:600}.note{font-size:13px;color:var(--secondary-text-color);margin:0}</style><div id="form"></div>`;this._root=this.shadowRoot.getElementById("form");}
  setConfig(c){const sig=JSON.stringify(c);if(sig===this._sig)return;this._c={...c,pills:Array.isArray(c.pills)?c.pills.map(p=>({...p})):[]};this._sig=sig;this._render();}
  set hass(h){this._h=h;for(const f of this._forms||[])f.hass=h;if(!this._forms)this._render();}
  connectedCallback(){this._render();}
  _emit(c,rebuild=false){
    this._c=c;this._sig=JSON.stringify(c);fire(this,"config-changed",{config:c});if(rebuild)this._render();
  }
  _btn(text,title,fn,disabled=false){const b=document.createElement("button");b.type="button";b.textContent=text;b.title=title;b.setAttribute("aria-label",title);b.disabled=disabled;b.addEventListener("click",fn);return b;}
  _move(i,d){const a=[...this._c.pills];if(i+d<0||i+d>=a.length)return;[a[i],a[i+d]]=[a[i+d],a[i]];this._emit({...this._c,pills:a},true);}
  _form(schema,data,fn){
    const f=document.createElement("ha-form");f.hass=this._h;f.schema=schema;f.data=data;
    const labels={layout:"Anordnung",height:"Höhe (px)",top_spacing:"Abstand nach oben",gap:"Abstand (px)",max_width:"Max. Breite (px)",haptic:"Haptik",name:"Bezeichnung",entity:"Entität",value_entity:"Alternative Temperatur-Entität",icon:"Icon (auch local:)",color:"Icon-Farbe",mode:"Anzeige",attribute:"Attributname",value:"Fester Text",unit:"Einheit (optional)",decimals:"Nachkommastellen",show_name:"Bezeichnung anzeigen",show_condition:"Wetterzustand anzeigen",hide_unavailable:"Bei Nichtverfügbarkeit ausblenden",tap_action:"Aktion beim Tippen (z. B. Pop-up / Navigation)"};
    f.computeLabel=x=>labels[x.name]||x.name;f.addEventListener("value-changed",ev=>{ev.stopPropagation();fn(ev.detail.value||{});});this._forms.push(f);return f;
  }
  async _render(){
    if(!this.isConnected||!this._c||!this._h)return;
    const generation=(this._gen||0)+1;this._gen=generation;await loadForm();if(this._gen!==generation||!this.isConnected)return;
    this._forms=[];const select=options=>({select:{mode:"dropdown",options:options.map(([value,label])=>({value,label}))}}),num=(min,max)=>({number:{min,max,step:1,mode:"box"}});
    const gs=[{name:"layout",selector:select([["scroll","Horizontal scrollen"],["wrap","Umbrechen"]])},{name:"height",selector:num(36,72)},{name:"top_spacing",selector:{number:{min:0,max:48,step:1,mode:"slider",unit_of_measurement:"px"}}},{name:"gap",selector:num(2,24)},{name:"max_width",selector:num(100,500)},{name:"haptic",selector:{boolean:{}}}];
    const gdata={layout:this._c.layout||"scroll",height:this._c.height??40,top_spacing:this._c.top_spacing??0,gap:this._c.gap??8,max_width:this._c.max_width??260,haptic:this._c.haptic!==false};
    const global=this._form(gs,gdata,v=>this._emit({...this._c,...v}));
    const schema=[{name:"name",selector:{text:{}}},{name:"entity",selector:{entity:{}}},{name:"icon",selector:{icon:{}}},{name:"color",selector:select([["default","Textfarbe"],["accent","Theme-Akzent"],...Object.entries(COLORS).map(([v,[l]])=>[v,l])])},{name:"mode",selector:select([["label","Nur Bezeichnung"],["state","Entitätswert"],["weather","Wettertemperatur"],["attribute","Attribut"],["custom","Fester Text"]])},{name:"value_entity",selector:{entity:{}}},{name:"attribute",selector:{text:{}}},{name:"value",selector:{text:{}}},{name:"unit",selector:{text:{}}},{name:"decimals",selector:num(0,3)},{name:"show_name",selector:{boolean:{}}},{name:"show_condition",selector:{boolean:{}}},{name:"hide_unavailable",selector:{boolean:{}}},{name:"tap_action",selector:{ui_action:{default_action:"none"}}}];
    const children=[global];this._c.pills.forEach((p,i)=>{
      const item=document.createElement("div");item.className="item";const head=document.createElement("div");head.className="head";const title=document.createElement("strong");title.textContent=p.name||p.entity||"Pille "+(i+1);
      const del=()=>this._emit({...this._c,pills:this._c.pills.filter((_,n)=>n!==i)},true);
      head.append(title,this._btn("↑","Nach links / oben verschieben",()=>this._move(i,-1),i===0),this._btn("↓","Nach rechts / unten verschieben",()=>this._move(i,1),i===this._c.pills.length-1),this._btn("×","Pille entfernen",del));
      const data={...p,mode:p.mode||(domainOf(p.entity||"")==="weather"?"weather":p.entity?"state":"label"),color:p.color||"default",show_name:p.show_name!==false,show_condition:!!p.show_condition,hide_unavailable:!!p.hide_unavailable,tap_action:p.tap_action||(p.entity?{action:"more-info"}:{action:"none"})};
      // Show only options relevant to the selected display mode. Retain the hidden YAML values.
      const fields=schema.filter(f=>{
        if(f.name==="value_entity"||f.name==="show_condition")return data.mode==="weather";
        if(f.name==="attribute")return data.mode==="attribute";
        if(f.name==="value")return data.mode==="custom";
        if(f.name==="unit"||f.name==="decimals")return ["weather","state","attribute"].includes(data.mode);
        if(f.name==="hide_unavailable")return !!data.entity;
        return true;
      }).map(f=>f.name==="color"&&!f.selector.select.options.some(o=>o.value===data.color)?{...f,selector:select([...[...f.selector.select.options].map(x=>[x.value,x.label]),[data.color,data.color]])}:f);
      const form=this._form(fields,data,v=>{
        const a=[...this._c.pills],next={...a[i]};
        for(const field of fields){const k=field.name;if(k in v)next[k]=v[k];else delete next[k];}
        const rebuild=(next.mode||"label")!==data.mode||!!next.entity!==!!data.entity;
        a[i]=next;title.textContent=next.name||next.entity||"Pille "+(i+1);this._emit({...this._c,pills:a},rebuild);
      });
      item.append(head,form);children.push(item);
    });
    const add=this._btn("+ Pille hinzufügen","Pille hinzufügen",()=>this._emit({...this._c,pills:[...this._c.pills,{name:"Neue Pille",mode:"label",color:"default",tap_action:{action:"none"}}]},true));add.className="add";
    const note=document.createElement("p");note.className="note";note.textContent="Für ein MYHS-Pop-up als Aktion „Navigieren“ wählen und den Hash des Pop-ups eintragen. Werte und Nachrichten stammen aus deinen HA-Entitäten.";
    this._root.replaceChildren(...children,add,note);
  }
}
define("myhs-info-pills-editor",MyhsInfoPillsEditor);
define("myhs-info-pills-card",MyhsInfoPills);
if(!window.customCards.some(c=>c.type==="myhs-info-pills-card"))window.customCards.push({type:"myhs-info-pills-card",name:"MYHS Info-Pillen",description:"Individuelle Wetter-, News- und Sensor-Pillen mit Pop-up-Aktionen",preview:true});

/* MYHS weather dashboard: HA state and forecast subscriptions, no external weather calls. */
const MYHS_WEATHER_LABELS = {
  sunny:"Sonnig","clear-night":"Klar",cloudy:"Bewölkt",partlycloudy:"Teilweise bewölkt",rainy:"Regen",
  pouring:"Starkregen",snowy:"Schnee","snowy-rainy":"Schneeregen",fog:"Nebel",hail:"Hagel",
  lightning:"Gewitter","lightning-rainy":"Gewitter mit Regen",windy:"Windig","windy-variant":"Windig",exceptional:"Unwetter"
};
const MYHS_WEATHER_MODES = [["hourly","Stündlich",2],["daily","Täglich",1],["twice_daily","Tag / Nacht",4]];
function myhsWeatherNumber(v){return v===null||v===undefined||typeof v==="boolean"||String(v).trim()===""||!Number.isFinite(Number(v))?null:Number(v);}
function myhsWeatherNumeric(v,locale="de",digits=0){
  const n=myhsWeatherNumber(v);if(n===null)return "–";
  try{return n.toLocaleString(locale,{minimumFractionDigits:digits,maximumFractionDigits:digits});}catch{return String(n);}
}
function myhsWeatherCondition(condition,h,st){
  if(!condition||["unavailable","unknown"].includes(condition))return "Wetterzustand nicht verfügbar";
  try{
    if(st&&h?.formatEntityState){const x=h.formatEntityState(st);if(x&&x!==condition)return x;}
    const x=h?.localize?.("component.weather.entity_component._.state."+condition);if(x)return x;
  }catch{}
  return MYHS_WEATHER_LABELS[condition]||String(condition);
}
function myhsWeatherIcon(condition,onReady){
  if(condition==="sunny"&&(window.customIcons?.local||window.customIconsets?.local))return "local:sun";
  return preferredMyhsIcon(MYHS_PILL_WEATHER_ICONS[condition==="clear-night"?"clear_night":condition]||"mdi:weather-cloudy",true,onReady);
}
function myhsWeatherAccent(condition){
  if(condition==="sunny")return "var(--custom_yellow,#F0B936)";
  if(condition==="clear-night")return "var(--custom_purple,#A990F4)";
  if(/rain|pouring|thunder|lightning|hail/.test(condition||""))return "var(--custom_blue,#3497E7)";
  if(/snow/.test(condition||""))return "var(--custom_cyan,#5DCCE4)";
  return "var(--secondary-text-color,var(--primary-text-color))";
}
function myhsWeatherCurrent(c,h){
  const st=h?.states?.[c.entity],a=st?.attributes||{},valid=!myhsPillUnknown(st);
  const ts=h?.states?.[c.temperature_entity],fs=h?.states?.[c.feels_like_entity];
  const unit=a.temperature_unit||h?.config?.unit_system?.temperature||"";
  const useTemp=!myhsPillUnknown(ts)&&myhsWeatherNumber(ts.state)!==null;
  const useFeels=!myhsPillUnknown(fs)&&myhsWeatherNumber(fs.state)!==null;
  const condition=valid?st.state:"";
  return {
    name:c.name||a.friendly_name||"Wetter",condition,
    conditionText:myhsWeatherCondition(condition,h,valid?st:null),
    temperature:useTemp?myhsWeatherNumber(ts.state):(valid?myhsWeatherNumber(a.temperature):null),
    unit:useTemp?ts.attributes?.unit_of_measurement||unit:unit,
    feelsLike:useFeels?myhsWeatherNumber(fs.state):(valid?myhsWeatherNumber(a.apparent_temperature):null),
    feelsUnit:useFeels?fs.attributes?.unit_of_measurement||unit:unit,
    feelsEntity:useFeels?c.feels_like_entity:null,
    icon:c.icon||myhsWeatherIcon(condition),accent:c.color?myhsPillColor(c.color):myhsWeatherAccent(condition)
  };
}
function myhsWeatherForecastModes(state){
  const features=myhsWeatherNumber(state?.attributes?.supported_features);
  if(!features)return MYHS_WEATHER_MODES.slice(0,2).map(([v])=>v);
  const supported=MYHS_WEATHER_MODES.filter(([, ,flag])=>features&flag).map(([v])=>v);
  return supported.length?supported:MYHS_WEATHER_MODES.slice(0,2).map(([v])=>v);
}
function myhsWeatherForecastData(forecast,count){
  if(!Array.isArray(forecast))return [];
  return forecast.filter(x=>x&&Number.isFinite(Date.parse(x.datetime))).slice().sort((a,b)=>Date.parse(a.datetime)-Date.parse(b.datetime)).slice(0,count);
}
function myhsWeatherTime(datetime,mode,h){
  const d=new Date(datetime),loc=h?.locale?.language||"de",zone=h?.config?.time_zone;
  try{
    const options=mode==="hourly"?{hour:"2-digit",minute:"2-digit"}:{weekday:"short",day:"2-digit",month:"2-digit"};
    return new Intl.DateTimeFormat(loc,{...options,...(zone?{timeZone:zone}:{})}).format(d);
  }catch{return d.toLocaleString();}
}
class MyhsWeatherCard extends HTMLElement {
  static editorSections=[
    ["Aktuelles Wetter","mdi:weather-partly-cloudy","show_current temperature_entity show_feels_like feels_like_entity decimals"],
    ["Vorhersage","mdi:weather-cloudy-clock","show_forecast forecast_entity forecast_type hourly_count daily_count forecast_action"],
    ["Aussehen & Aktion","mdi:palette","icon color tap_action"]];
  static editorDefaults={show_current:true,show_forecast:true,show_feels_like:true,forecast_type:"hourly",hourly_count:24,daily_count:7};
  constructor(){
    super();this.attachShadow({mode:"open"});
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;width:100%;min-width:0;color:var(--primary-text-color);font-family:var(--ha-font-family-body,var(--primary-font-family,system-ui,sans-serif))}
      .shell{display:grid;gap:12px;min-width:0}.panel{display:block;width:100%;box-sizing:border-box;min-width:0;border:0;border-radius:var(--myhs-weather-radius,18px);background:var(--myhs-card-flat,var(--ha-card-background,var(--card-background-color,#282828)));box-shadow:var(--ha-card-box-shadow,none);color:inherit;overflow:hidden}
      [hidden]{display:none!important}.current{padding:18px 18px 16px}.current-action{appearance:none;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center;text-align:left;width:100%;padding:0;border:none;background:none;color:inherit;font:inherit;cursor:pointer}
      .current-action:disabled{cursor:default}.current-action:focus-visible,.link:focus-visible,.tab:focus-visible,.feels-action:focus-visible{outline:2px solid var(--myhs-accent-color,var(--primary-color));outline-offset:3px}
      .place{font-size:var(--myhs-card-title-size,18px);font-weight:550;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.reading{display:flex;align-items:flex-start;line-height:1;gap:3px;margin:9px 0 7px;min-width:0;font-variant-numeric:tabular-nums;white-space:nowrap}.number{font-size:clamp(44px,13vw,60px);font-weight:500;letter-spacing:-.055em;overflow:hidden;text-overflow:ellipsis}.unit{font-size:25px;line-height:1.2;font-weight:450;margin-top:3px;color:var(--secondary-text-color,var(--primary-text-color))}
      .condition{font-weight:500;font-size:16px;line-height:1.4;overflow-wrap:anywhere}.weather-icon{display:inline-flex;align-items:center;justify-content:center;--mdc-icon-size:clamp(54px,17vw,72px);width:var(--mdc-icon-size);height:var(--mdc-icon-size);margin:0;color:var(--weather-accent,var(--primary-color))}
      .feels-action{display:inline-flex;gap:6px;align-items:center;margin:14px 0 0;padding:7px 10px;border:0;border-radius:10px;font:inherit;font-size:14px;color:var(--secondary-text-color,var(--primary-text-color));background:color-mix(in srgb,var(--primary-text-color) 6%,transparent);cursor:pointer}.feels-action:disabled{cursor:default}.feels-action strong{font-weight:600;color:var(--primary-text-color);font-variant-numeric:tabular-nums}
      .forecast{padding:16px 14px 10px}.forecast-title{display:flex;align-items:center;gap:10px;justify-content:space-between;margin-bottom:12px}.forecast-title h3{margin:0;font-size:var(--myhs-card-title-size,18px);line-height:1.3;font-weight:600}.link{background:none;color:var(--primary-text-color);border:0;font:inherit;font-size:13px;font-weight:550;padding:8px 0 8px 8px;cursor:pointer;min-height:40px;white-space:nowrap}
      .tabs{display:flex;gap:4px;padding:4px;border-radius:13px;background:color-mix(in srgb,var(--primary-text-color) 5%,transparent);margin:0 0 10px}.tab{appearance:none;flex:1;min-width:0;min-height:38px;border:0;padding:5px 8px;border-radius:10px;background:transparent;color:var(--secondary-text-color,var(--primary-text-color));font:inherit;font-size:14px;font-weight:550;cursor:pointer;white-space:nowrap}.tab[aria-pressed="true"]{color:var(--primary-text-color);background:color-mix(in srgb,var(--primary-text-color) 12%,transparent)}
      .forecast-data{min-width:0}.hourly{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(62px,1fr);gap:9px;overflow-x:auto;overscroll-behavior-inline:contain;scrollbar-width:thin;padding:6px 0 10px}.hour{display:grid;grid-template-rows:auto 28px auto 42px auto;align-content:center;justify-items:center;gap:6px;min-width:0;text-align:center}.f-time{font-size:12px;color:var(--secondary-text-color,var(--primary-text-color));white-space:nowrap}.f-icon{color:var(--weather-accent);display:inline-flex;--mdc-icon-size:25px;width:25px;height:25px;align-items:center;justify-content:center}.f-temp{font-size:15px;font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}.f-bar-track{height:42px;width:13px;border-radius:7px;background:color-mix(in srgb,var(--primary-text-color) 7%,transparent);display:flex;flex-direction:column;justify-content:flex-end;overflow:hidden}.f-bar{width:100%;height:var(--bar-height,0%);border-radius:7px;background:var(--myhs-weather-graph-color,var(--custom_blue,#3497E7));opacity:.85}.rain{font-size:12px;color:var(--myhs-weather-precip-color,var(--custom_blue,#3497E7));white-space:nowrap;font-variant-numeric:tabular-nums}
      .range-note{font-size:12px;margin:2px 0 0;color:var(--secondary-text-color,var(--primary-text-color));line-height:1.5}.daily{display:grid;gap:0}.day{display:grid;grid-template-columns:minmax(0,1fr) 28px minmax(0,auto) minmax(54px,auto);align-items:center;gap:10px;padding:10px 0;min-height:38px;border-bottom:1px solid color-mix(in srgb,var(--primary-text-color) 9%,transparent)}.day:last-child{border-bottom:0}.day .f-time{font-size:14px;font-weight:550;color:var(--primary-text-color);white-space:normal}.day .f-temp{text-align:right}.low{color:var(--secondary-text-color,var(--primary-text-color));font-weight:400}.day .rain{text-align:right}.empty{font-size:14px;color:var(--secondary-text-color,var(--primary-text-color));padding:16px 4px;line-height:1.5}.source{font-size:11px;color:var(--secondary-text-color,var(--primary-text-color));padding:5px 0 1px;line-height:1.3;overflow-wrap:anywhere}
      @media(max-width:350px){.current{padding:14px}.forecast{padding:12px 10px}.day{gap:6px}}
    </style><div class="shell">
      <ha-card class="panel current" id="current">
        <button type="button" class="current-action" id="current-action">
          <div><div class="place" id="place"></div><div class="reading"><span class="number" id="number"></span><span class="unit" id="unit"></span></div><div class="condition" id="condition"></div></div><ha-icon class="weather-icon" id="icon"></ha-icon>
        </button>
        <button type="button" class="feels-action" id="feels" hidden>Gefühlt <strong id="feels-value"></strong></button>
      </ha-card>
      <ha-card class="panel forecast" id="forecast"><div class="forecast-title"><h3>Vorhersage</h3><button type="button" class="link" id="details" hidden>Verlauf ›</button></div><div class="tabs" role="group" aria-label="Vorhersagezeitraum" id="tabs"></div><div class="forecast-data" id="data" aria-live="polite"></div><div class="source" id="source" hidden></div></ha-card>
    </div>`;
    this._e={};for(const id of ["current","current-action","place","number","unit","condition","icon","feels","feels-value","forecast","details","tabs","data","source"])this._e[id]=this.shadowRoot.getElementById(id);
    this._e["current-action"].addEventListener("click",()=>this._dispatch(this._c.tap_action||{action:"more-info"},this._c.entity));
    this._e.feels.addEventListener("click",()=>{const v=myhsWeatherCurrent(this._c,this._h);if(v.feelsEntity)this._dispatch({action:"more-info"},v.feelsEntity);});
    this._e.details.addEventListener("click",()=>this._dispatch(this._c.forecast_action,this._c.forecast_entity||this._c.entity));
  }
  static getStubConfig(hass){const entity=Object.keys(hass?.states||{}).find(id=>id.startsWith("weather."))||"weather.home";return {entity,forecast_type:"hourly",show_current:true,show_forecast:true};}
  static getConfigElement(){return adaptiveEditor(this);}
  static getConfigForm(c={}){
    const entity=domain=>({entity:{...(domain?{domain}: {})}}),number=(min,max)=>({number:{min,max,step:1,mode:"box"}});
    return {schema:[
      {name:"name",selector:{text:{}}},{name:"entity",required:true,selector:entity("weather")},
      ...((c.show_forecast!==false)?[{name:"forecast_entity",selector:entity("weather")}]:[]),...((c.show_current!==false)?[{name:"temperature_entity",selector:entity("sensor")},...(c.show_feels_like!==false?[{name:"feels_like_entity",selector:entity("sensor")}]:[])]:[]),
      {name:"show_current",selector:{boolean:{}}},{name:"show_forecast",selector:{boolean:{}}},...(c.show_current!==false?[{name:"show_feels_like",selector:{boolean:{}}}]:[]),
      {name:"icon",selector:{icon:{}}},{name:"color",selector:{select:{mode:"dropdown",options:[{value:"",label:"Automatisch"},{value:"accent",label:"Theme-Akzent"},...Object.entries(COLORS).map(([value,[label]])=>({value,label}))]}}},
      {name:"decimals",selector:number(0,2)},...(c.show_forecast!==false?[{name:"hourly_count",selector:number(3,48)},{name:"daily_count",selector:number(3,14)},
      {name:"forecast_type",selector:{select:{mode:"dropdown",options:MYHS_WEATHER_MODES.map(([value,label])=>({value,label}))}}}]:[]),
      {name:"tap_action",selector:{ui_action:{default_action:"more-info"}}},{name:"forecast_action",selector:{ui_action:{default_action:"none"}}}
    ],computeLabel:f=>({name:"Ort / Bezeichnung",entity:"Aktuelles Wetter",forecast_entity:"Andere Vorhersage-Entität",temperature_entity:"Eigener Außentemperatur-Sensor",feels_like_entity:"Sensor gefühlte Temperatur",show_current:"Aktuelles Wetter anzeigen",show_forecast:"Vorhersage anzeigen",show_feels_like:"Gefühlte Temperatur anzeigen",icon:"Eigenes Wetter-Icon (optional)",color:"Icon-Farbe",decimals:"Nachkommastellen",hourly_count:"Anzahl Stunden",daily_count:"Anzahl Tage",forecast_type:"Startansicht",tap_action:"Aktion beim Tippen",forecast_action:"Verlauf öffnen"})[f.name]||f.name};
  }
  getGridOptions(){return {columns:12,rows:"auto",min_columns:4};}getCardSize(){return this._c?.show_forecast===false?3:6;}
  setConfig(config){
    if(domainOf(config?.entity)!=="weather")throw Error("MYHS Wetter: Eine weather.-Entität ist erforderlich");
    if(config.forecast_entity&&domainOf(config.forecast_entity)!=="weather")throw Error("MYHS Wetter: Vorhersage-Entität muss weather. verwenden");
    this._c={...config};this._cancel();this._mode=config.forecast_type||"hourly";this._tabsKey="";this._forecast=null;this._status="loading";
    this._e.current.hidden=config.show_current===false;this._e.forecast.hidden=config.show_forecast===false;
    this._e.details.hidden=!config.forecast_action||config.forecast_action.action==="none";this._e["current-action"].disabled=config.tap_action?.action==="none";
    this._updateCurrent();this._chooseMode();this._drawForecast();this._subscribe();
  }
  set hass(h){const old=this._h;this._h=h;if(!this._c)return;
    this._updateCurrent();this._chooseMode();this._subscribe();
    const fid=this._c.forecast_entity||this._c.entity,oa=old?.states?.[fid]?.attributes||{},na=h?.states?.[fid]?.attributes||{};
    if(old?.locale?.language!==h?.locale?.language||old?.config?.time_zone!==h?.config?.time_zone||oa.temperature_unit!==na.temperature_unit||oa.precipitation_unit!==na.precipitation_unit||oa.attribution!==na.attribution)this._drawForecast();
  }
  connectedCallback(){this._subscribe();}
  disconnectedCallback(){this._cancel();}
  _dispatch(action,entity){if(!action||action.action==="none")return;fire(this,"hass-action",{config:{entity,tap_action:action},action:"tap"});}
  _digits(){return Math.max(0,Math.min(2,Math.round(myhsWeatherNumber(this._c?.decimals)??0)));}
  _updateCurrent(){
    if(!this._c)return;const d=myhsWeatherCurrent(this._c,this._h),loc=this._h?.locale?.language||"de",precision=this._digits();
    this._e.place.textContent=d.name;this._e.number.textContent=myhsWeatherNumeric(d.temperature,loc,precision);this._e.unit.textContent=d.temperature===null?"":d.unit;
    this._e.condition.textContent=d.conditionText;this._e.icon.setAttribute("icon",d.icon);this._e.icon.style.setProperty("--weather-accent",d.accent);
    this._e.feels.hidden=this._c.show_feels_like===false||d.feelsLike===null;
    this._e.feels.disabled=!d.feelsEntity;this._e["feels-value"].textContent=d.feelsLike===null?"":myhsWeatherNumeric(d.feelsLike,loc,precision)+d.feelsUnit;
    this._e["current-action"].setAttribute("aria-label",[d.name,myhsWeatherNumeric(d.temperature,loc,precision)+d.unit,d.conditionText].join(", "));
  }
  _forecastState(){return this._h?.states?.[this._c.forecast_entity||this._c.entity];}
  _chooseMode(){
    const modes=myhsWeatherForecastModes(this._forecastState());if(!modes.includes(this._mode))this._mode=modes[0];
    const key=JSON.stringify([modes,this._mode]);if(key===this._tabsKey)return;this._tabsKey=key;
    this._e.tabs.hidden=modes.length<2;
    this._e.tabs.replaceChildren(...MYHS_WEATHER_MODES.filter(([v])=>modes.includes(v)).map(([mode,label])=>{
      const b=this._node("button","tab",label);b.type="button";b.setAttribute("aria-pressed",String(mode===this._mode));
      b.addEventListener("click",()=>{if(mode===this._mode)return;this._mode=mode;this._cancel();this._forecast=null;this._status="loading";this._chooseMode();this._drawForecast();this._subscribe();});return b;
    }));
  }
  _cancel(){
    const old=this._sub;this._sub=null;if(!old)return;old.active=false;clearTimeout(old.timer);if(typeof old.stop==="function")try{old.stop();}catch{}
  }
  _subscribe(){
    if(!this.isConnected||!this._c||this._c.show_forecast===false)return;
    const entity=this._c.forecast_entity||this._c.entity,st=this._forecastState(),connection=this._h?.connection,mode=this._mode;
    if(!connection?.subscribeMessage||myhsPillUnknown(st)){
      if(this._sub)this._cancel();if(this._status!=="unavailable"||this._forecast){this._forecast=null;this._status="unavailable";this._drawForecast();}return;
    }
    if(this._sub?.connection===connection&&this._sub.entity===entity&&this._sub.mode===mode)return;
    this._cancel();const sub={connection,entity,mode,active:true,stop:null,timer:null};this._sub=sub;this._forecast=null;this._status="loading";this._drawForecast();
    sub.timer=setTimeout(()=>{if(sub.active&&this._status==="loading"){this._status="unavailable";this._drawForecast();}},10000);
    Promise.resolve().then(()=>sub.active?connection.subscribeMessage(event=>{
      if(!sub.active||this._sub!==sub||event?.type&&event.type!==mode)return;
      clearTimeout(sub.timer);this._forecast=Array.isArray(event?.forecast)?event.forecast:[];this._status=this._forecast.length?"ready":"empty";this._drawForecast();
    },{type:"weather/subscribe_forecast",entity_id:entity,forecast_type:mode}):null).then(stop=>{
      if(!sub.active){if(typeof stop==="function")stop();}else sub.stop=stop;
    }).catch(()=>{if(sub.active){clearTimeout(sub.timer);this._status="unavailable";this._drawForecast();}});
  }
  _node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;}
  _forecastIcon(entry){const n=this._node("ha-icon","f-icon");let icon;icon=myhsWeatherIcon(entry.condition,extra=>{if(n.getAttribute("icon")===icon)n.setAttribute("icon",extra);});n.setAttribute("icon",icon);n.style.setProperty("--weather-accent",myhsWeatherAccent(entry.condition));n.setAttribute("title",myhsWeatherCondition(entry.condition,this._h));return n;}
  _drawForecast(){
    if(!this._c)return;const root=this._e.data,st=this._forecastState(),a=st?.attributes||{},loc=this._h?.locale?.language||"de";
    const attribution=a.attribution||"";this._e.source.hidden=!attribution;this._e.source.textContent=attribution;
    const count=this._mode==="hourly"?Math.max(3,Math.min(48,Number(this._c.hourly_count)||24)):Math.max(3,Math.min(28,(Number(this._c.daily_count)||7)*(this._mode==="twice_daily"?2:1)));
    const data=myhsWeatherForecastData(this._forecast,count),tempUnit=a.temperature_unit||this._h?.config?.unit_system?.temperature||"",rainUnit=a.precipitation_unit||"";
    if(!data.length){
      const empty=this._node("div","empty",this._status==="loading"?"Vorhersage wird geladen …":"Für diesen Zeitraum sind keine Vorhersagedaten verfügbar.");
      if(this._status==="unavailable"&&this._h?.connection?.subscribeMessage&&!myhsPillUnknown(st)){
        const retry=this._node("button","link","Erneut versuchen");retry.type="button";retry.addEventListener("click",()=>{this._cancel();this._subscribe();});root.replaceChildren(empty,retry);
      }else root.replaceChildren(empty);return;
    }
    const temperature=x=>myhsWeatherNumber(x)===null?"–":myhsWeatherNumeric(x,loc,this._digits())+tempUnit;
    const rain=x=>{const p=myhsWeatherNumber(x.precipitation_probability),q=myhsWeatherNumber(x.precipitation);return p!==null?myhsWeatherNumeric(p,loc,0)+" %":q!==null?myhsWeatherNumeric(q,loc,1)+(rainUnit?" "+rainUnit:""):"–";};
    const values=data.map(x=>myhsWeatherNumber(x.temperature)).filter(x=>x!==null),lo=values.length?Math.min(...values):0,hi=values.length?Math.max(...values):0,span=hi-lo;
    if(this._mode==="hourly"){
      const old=root.querySelector(".hourly"),scroll=old?.scrollLeft||0,row=this._node("div","hourly");
      row.setAttribute("aria-label","Stündliche Vorhersage");
      data.forEach((f,i)=>{
        const col=this._node("div","hour"),when=myhsWeatherTime(f.datetime,"hourly",this._h),temp=temperature(f.temperature),r=rain(f),v=myhsWeatherNumber(f.temperature);
        const t=this._node("span","f-time",when),icon=this._forecastIcon(f),label=this._node("span","f-temp",temp),track=this._node("div","f-bar-track"),bar=this._node("div","f-bar");
        track.setAttribute("aria-hidden","true");bar.style.setProperty("--bar-height",(v===null?0:span?18+82*(v-lo)/span:60)+"%");track.append(bar);
        col.title=[when,myhsWeatherCondition(f.condition,this._h),temp,r!=="–"?"Niederschlag "+r:""].filter(Boolean).join(" · ");col.append(t,icon,label,track,this._node("span","rain",r));row.append(col);
      });
      const range=values.length?this._node("p","range-note","Temperaturspanne "+temperature(lo)+" bis "+temperature(hi)+" · Niederschlag je Stunde"):this._node("p","range-note","Niederschlag je Stunde");
      root.replaceChildren(row,range);row.scrollLeft=scroll;
    }else{
      const list=this._node("div","daily");
      for(const f of data){
        const row=this._node("div","day"),time=myhsWeatherTime(f.datetime,this._mode,this._h)+(this._mode==="twice_daily"&&typeof f.is_daytime==="boolean"?(f.is_daytime?" · Tag":" · Nacht"):""),temp=this._node("span","f-temp");
        if(myhsWeatherNumber(f.templow)!==null){temp.append(this._node("span","low",temperature(f.templow)+" / "));}temp.append(this._node("span","",temperature(f.temperature)));
        row.append(this._node("span","f-time",time),this._forecastIcon(f),temp,this._node("span","rain",rain(f)));list.append(row);
      }
      root.replaceChildren(list);
    }
  }
}
define("myhs-weather-card",MyhsWeatherCard);
if(!window.customCards.some(c=>c.type==="myhs-weather-card"))window.customCards.push({type:"myhs-weather-card",name:"MYHS Wetter",description:"Aktuelles Wetter, eigene Messwerte und stündliche/tägliche HA-Vorhersagen",preview:true});

console.info(`%c MYHS ENTITY CARD %c ${VERSION} `, "background:#4caf50;color:#fff;border-radius:3px 0 0 3px", "background:#333;color:#fff;border-radius:0 3px 3px 0");

/**
 * MYHS Heading Card v1.0.3
 * Standalone Home Assistant Lovelace resource, no dependencies.
 */
(() => {
  const TAG = "myhs-heading-card";
  const EDITOR = "myhs-heading-card-editor";
  const clamp = (value, fallback, min, max) => {
    if (value === undefined || value === null || value === "") return fallback;
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
  };
  const path = value => typeof value === "string" && (/^\/(?![\/\\])/.test(value) || /^#[^\s]+$/.test(value)) ? value : "";
  const externalUrl = value => typeof value === "string" && /^https?:\/\/[^\s]+$/i.test(value) ? value : "";
  const normal = c => ({
    ...c,
    heading: String(c.heading ?? c.name ?? "Überschrift"),
    variant: c.variant === "muted" ? "muted" : "normal",
    placement: c.placement === "first" ? "first" : "between",
    top_spacing: clamp(c.top_spacing, c.placement === "first" ? 14 : 0, 0, 48),
    bottom_spacing: clamp(c.bottom_spacing, -6, -6, 24),
    icon: typeof c.icon === "string" ? c.icon.trim() : "",
    navigation_path: path(c.navigation_path ?? c.tap_action?.navigation_path),
    url_path: externalUrl(c.tap_action?.url_path ?? c.url_path),
    navigation_action: c.tap_action?.action === "none" ? "none" : (c.tap_action?.action === "url" ? "url" : (c.tap_action?.action === "navigate" || path(c.navigation_path ?? c.tap_action?.navigation_path) ? "navigate" : "none"))
  });
  const emit = (node, config) => node.dispatchEvent(new CustomEvent("config-changed", {
    detail: { config }, bubbles: true, composed: true
  }));

  class MyhsHeadingCard extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this.shadowRoot.innerHTML = `
        <style>
          :host {display:flow-root;min-width:0;width:100%;box-sizing:border-box;margin-block-end:var(--mh-bottom-adjust,-6px);color:var(--primary-text-color,#202020);font-family:var(--ha-font-family-body,var(--primary-font-family,system-ui,sans-serif))}
          .wrap {box-sizing:border-box;padding:var(--mh-top,0px) 6px var(--mh-bottom,0px) var(--myhs-popup-heading-inset,5px);background:transparent}
          .heading {margin:0;min-width:0;font:inherit;font-size:var(--myhs-dashboard-section-title-size,16px);font-weight:var(--myhs-dashboard-section-title-weight,600);line-height:var(--myhs-dashboard-section-title-line-height,22px)}
          .wrap.muted .heading {font-size:var(--myhs-popup-section-title-size,14px);font-weight:var(--myhs-popup-section-title-weight,600);line-height:var(--myhs-popup-section-title-line-height,20px);color:var(--myhs-popup-section-text,var(--secondary-text-color,#6a6a6a))}
          .label {display:flex;align-items:center;gap:7px;min-width:0;color:inherit;text-decoration:none}
          .text {min-width:0;overflow-wrap:anywhere}
          ha-icon {display:inline-flex;align-items:center;justify-content:center;flex:none;width:18px;height:18px;--mdc-icon-size:18px}
          [hidden] {display:none!important}
          a.label {border-radius:4px;width:fit-content;max-width:100%;touch-action:manipulation}
          a.label:focus-visible {outline:2px solid currentColor;outline-offset:3px}
          a.label:is(:link,:visited,:hover,:active,:focus),a.label .text {text-decoration:none;}
          .chevron {width:8px;height:8px;box-sizing:border-box;flex:none;border-top:var(--myhs-heading-chevron-stroke,2px) solid currentColor;border-right:var(--myhs-heading-chevron-stroke,2px) solid currentColor;transform:rotate(45deg);margin-right:4px;opacity:var(--myhs-heading-chevron-opacity,.8)}
          .wrap:not(.muted):has(.heading:not([hidden])) {padding-bottom:calc(var(--mh-bottom,0px) + var(--myhs-heading-gap-adjust,0px))}
        </style>
        <div class="wrap"><h2 class="heading"></h2></div>`;
      this._wrap = this.shadowRoot.querySelector(".wrap");
      this._heading = this.shadowRoot.querySelector(".heading");
    }
    static getStubConfig() { return { heading:"Überschrift", placement:"between", bottom_spacing:-6 }; }
    static getConfigElement() { return document.createElement(EDITOR); }
    getGridOptions() { return { columns:12, rows:"auto", min_columns:2 }; }
    getCardSize() { return 1; }
    setConfig(input) {
      if (!input || typeof input !== "object") throw new Error("MYHS: Konfiguration fehlt");
      this._c = normal(input);
      const c = this._c;
      this.style.setProperty("--mh-top", c.top_spacing + "px");
      this.style.setProperty("--mh-bottom", Math.max(0, c.bottom_spacing) + "px");
      this.style.setProperty("--mh-bottom-adjust", Math.min(0, c.bottom_spacing) + "px");
      this._wrap.classList.toggle("muted", c.variant === "muted");
      const target = c.navigation_action === "url" ? c.url_path : c.navigation_action === "navigate" ? c.navigation_path : "";
      const label = document.createElement(target && c.heading ? "a" : "span");
      label.className = "label";
      if (c.icon) {
        const icon = document.createElement("ha-icon");
        icon.setAttribute("icon", c.icon);
        icon.setAttribute("aria-hidden", "true");
        label.append(icon);
      }
      const text = document.createElement("span");
      text.className = "text";
      // Do not insert user text as HTML.
      text.textContent = c.heading;
      label.append(text);
      if (label.tagName === "A") {
        label.href = target;
        if (c.navigation_action === "url") { label.target = "_blank"; label.rel = "noopener noreferrer"; }
        const arrow = document.createElement("span");
        arrow.className = "chevron";
        arrow.setAttribute("aria-hidden", "true");
        label.append(arrow);
        if (c.navigation_action !== "url") label.addEventListener("click", event => {
          if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          window.history.pushState(null, "", c.navigation_path);
          window.dispatchEvent(new CustomEvent("location-changed", { detail:{ replace:false } }));
        });
      }
      this._heading.replaceChildren(label);
      // An intentionally empty heading acts as an accessible spacer.
      this._heading.hidden = !c.heading && !c.icon;
    }
  }

  class MyhsHeadingEditor extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode:"open" });
      this.shadowRoot.innerHTML = `
        <style>
          :host {display:block;color:var(--primary-text-color);font-family:var(--ha-font-family-body,var(--primary-font-family,system-ui,sans-serif))}
          .fields {display:grid;gap:16px;padding:8px 0}
          label {display:grid;gap:6px;font-size:14px;font-weight:500;min-width:0}
          input:not([type=range]),select {font:inherit;color:inherit;background:var(--input-fill-color,var(--secondary-background-color,#eee));border:1px solid var(--divider-color,#aaa);border-radius:8px;box-sizing:border-box;padding:10px;width:100%;min-height:44px}
          option {color:var(--primary-text-color);background:var(--card-background-color,#fff)}
          .range-head {display:flex;justify-content:space-between;align-items:center;gap:12px}
          output {font-variant-numeric:tabular-nums;color:var(--secondary-text-color);white-space:nowrap}
          input[type=range] {width:100%;margin:0;accent-color:var(--myhs-navigation-accent,var(--primary-color));height:28px;cursor:pointer}
          .hint {color:var(--secondary-text-color);font-size:12px;font-weight:400;line-height:1.45}
          .navigation {display:grid;gap:7px}[hidden]{display:none!important}
          .nav-status {display:flex;align-items:center;justify-content:space-between;gap:8px}
          .refresh {font:inherit;font-size:12px;color:var(--primary-text-color);background:none;border:0;text-decoration:underline;cursor:pointer;padding:6px;flex-shrink:0}
          .refresh:disabled {opacity:.5;cursor:default}
        </style>
        <div class="fields">
          <label>Überschrift<input id="heading" type="text" placeholder="z. B. Favoriten"></label>
          <label>Darstellung<select id="variant"><option value="normal">Standard</option><option value="muted">Dezent</option></select></label>
          <label>Position<select id="placement"><option value="between">Zwischen Kachelgruppen</option><option value="first">Erster Abschnitt unter der Topbar</option></select></label>
          <label><span class="range-head">Abstand nach oben<output id="top-value" for="top_spacing"></output></span><input id="top_spacing" type="range" min="0" max="48" step="1"><span class="hint">Zusätzlich zum Rasterabstand des Dashboards. Das Positionsprofil setzt den oberen Abstand auf 0 oder 14 px.</span></label>
          <label><span class="range-head">Abstand nach unten<output id="bottom-value" for="bottom_spacing"></output></span><input id="bottom_spacing" type="range" min="-6" max="24" step="1"><span class="hint">Negative Werte verringern den vorhandenen Rasterabstand.</span></label>
          <label>Icon (optional)<input id="icon" type="text" placeholder="local:… oder mdi:…"></label>
          <label>Aktion<select id="navigation_action"><option value="none">Keine Aktion</option><option value="navigate">Navigieren</option><option value="url">Externe URL</option></select></label>
          <label id="url-fields" hidden>URL<input id="url_path" type="url" placeholder="https://…"></label>
          <div class="navigation" id="navigation-fields" hidden>
            <label>Dashboard / Ansicht<select id="navigation_path"></select></label>
            <div class="nav-status"><span id="navigation-status" class="hint" role="status"></span><button id="navigation-refresh" type="button" class="refresh">Aktualisieren</button></div>
          </div>
        </div>`;
      this._keys = ["heading","variant","placement","top_spacing","bottom_spacing","icon"];
      for (const key of this._keys) {
        const input = this.shadowRoot.getElementById(key);
        input.addEventListener(key.endsWith("_spacing") || key === "heading" ? "input" : "change", () => {
          if (!this._c) return;
          const val = key.endsWith("_spacing") ? Number(input.value) : input.value;
          const next = { ...this._c, [key]:val };
          if (key === "placement") {
            next.top_spacing = val === "first" ? 14 : 0;
            this.shadowRoot.getElementById("top_spacing").value = String(next.top_spacing);
          }
          this._c = next;
          this._updateOutputs();
          emit(this, next);
        });
      }
      this._groups = [];
      this._navLoading = false;
      this._navRequest = 0;
      this.shadowRoot.getElementById("navigation_action").addEventListener("change", () => this._setNavigationAction());
      this.shadowRoot.getElementById("navigation_path").addEventListener("change", () => this._setNavigationPath());
      this.shadowRoot.getElementById("url_path").addEventListener("change", () => {
        if (!this._c) return;
        const url_path = externalUrl(this.shadowRoot.getElementById("url_path").value);
        const next = {...this._c, url_path, tap_action:{action:"url",url_path}};
        this._c=next;emit(this,next);
      });
      this.shadowRoot.getElementById("navigation-refresh").addEventListener("click", () => this._loadNavigation(true));
    }
    set hass(value) {
      this._hass = value;
      if (this._c && normal(this._c).navigation_action === "navigate") this._loadNavigation();
    }
    setConfig(config) {
      this._c = { ...config };
      const c = normal(config || {});
      for (const key of this._keys) {
        const el = this.shadowRoot.getElementById(key);
        const value = String(c[key]);
        if (el.value !== value && this.shadowRoot.activeElement !== el) el.value = value;
      }
      this._updateOutputs();
      this._renderNavigation();
      if (c.navigation_action === "navigate") this._loadNavigation();
    }
    _setNavigationAction() {
      if (!this._c) return;
      const rawAction = this.shadowRoot.getElementById("navigation_action").value;
      const action = ["navigate","url"].includes(rawAction) ? rawAction : "none";
      const {navigation_path:current,url_path} = normal(this._c);
      const next = { ...this._c, navigation_path:current, url_path, tap_action:{action, ...(action==="url" ? {url_path} : current ? {navigation_path:current} : {})} };
      this._c = next;
      this._renderNavigation();
      emit(this, next);
      if (action === "navigate") this._loadNavigation();
    }
    _setNavigationPath() {
      if (!this._c) return;
      const target = path(this.shadowRoot.getElementById("navigation_path").value);
      const next = { ...this._c, navigation_path:target, tap_action:{action:"navigate", ...(target ? {navigation_path:target} : {})} };
      this._c = next;
      emit(this, next);
    }
    _renderNavigation() {
      const c = normal(this._c || {});
      const enabled = c.navigation_action === "navigate";
      const action = this.shadowRoot.getElementById("navigation_action");
      if (action.value !== c.navigation_action) action.value = c.navigation_action;
      this.shadowRoot.getElementById("navigation-fields").hidden = !enabled;
      this.shadowRoot.getElementById("url-fields").hidden = c.navigation_action !== "url";
      const urlInput=this.shadowRoot.getElementById("url_path");
      if (this.shadowRoot.activeElement !== urlInput) urlInput.value=c.url_path;
      const select = this.shadowRoot.getElementById("navigation_path");
      const makeOption = (value, label) => {const el = document.createElement("option");el.value=value;el.textContent=label;return el;};
      const items = [makeOption("", this._navLoading ? "Dashboards werden geladen …" : "Ziel auswählen")];
      let matched = !c.navigation_path;
      for (const group of this._groups) {
        const node = document.createElement("optgroup");node.label=group.name;
        for (const target of group.targets) {
          node.append(makeOption(target.path,target.name));
          if (target.path === c.navigation_path) matched=true;
        }
        items.push(node);
      }
      if (!matched) items.push(makeOption(c.navigation_path, "Gespeichertes Ziel: " + c.navigation_path));
      select.replaceChildren(...items);
      select.value = c.navigation_path;
      this.shadowRoot.getElementById("navigation-status").textContent = this._navLoading ? "Verfügbare Ansichten werden geladen …" : (this._navMessage || "");
      this.shadowRoot.getElementById("navigation-refresh").disabled = this._navLoading;
    }
    async _loadNavigation(force=false) {
      const h=this._hass;
      if (!h || typeof h.callWS !== "function") return;
      const panels=Object.entries(h.panels || {}).filter(([,p])=>p?.component_name === "lovelace");
      const signature=JSON.stringify([h.user?.id, h.user?.is_admin, panels.map(([id,p])=>[id,p.url_path,p.title])]);
      if (!force && signature===this._navSignature && (this._navLoading || this._navLoaded)) return;
      this._navSignature=signature;
      this._navLoaded=false;
      this._navLoading=true;
      const ticket=++this._navRequest;
      this._renderNavigation();
      const dashboards=new Map();
      const add=(id,name)=> {
        if(typeof id!=="string" || !id || !/^[a-zA-Z0-9_-]+$/.test(id)) return;
        const prior=dashboards.get(id);
        dashboards.set(id,{id,name:String(name || prior?.name || id)});
      };
      for (const [id,p] of panels) add(p.url_path || id,p.title);
      let failures=0;
      try {
        const result=await h.callWS({type:"lovelace/dashboards/list"});
        if (Array.isArray(result)) for (const d of result) {
          if (d?.require_admin && h.user?.is_admin===false) continue;
          add(d?.url_path,d?.title);
        }
      } catch { failures++; }
      // The default dashboard is not necessarily in the dashboards/list result.
      if (!panels.length) add("lovelace","Übersicht");
      const groups=await Promise.all([...dashboards.values()].map(async d=>{
        const base="/"+d.id;
        const targets=[{path:base,name:"Dashboard öffnen"}];
        const seen=new Set([base]);
        try {
          const config=await h.callWS({type:"lovelace/config",url_path:d.id==="lovelace"?null:d.id});
          if(Array.isArray(config?.views)) config.views.forEach((v,i)=>{
            const route=String(v?.path || i).replace(/^\/+|\/+$/g,"");
            if (!route || route.includes("\\") || route.includes("..") || route.includes("#") || route.includes("?")) return;
            const target=base+"/"+route;
            if(seen.has(target)) return;
            seen.add(target);
            targets.push({path:target,name:String(v?.title || v?.path || "Ansicht "+(i+1))+(v?.subview?" (Unteransicht)":"")});
          });
        } catch { failures++; }
        return {name:d.name,targets};
      }));
      if(ticket!==this._navRequest) return;
      this._groups=groups.sort((a,b)=>a.name.localeCompare(b.name,"de"));
      this._navLoading=false;this._navLoaded=true;
      this._navMessage=failures ? "Einige Dashboards oder Ansichten konnten nicht geladen werden." : (groups.length?"":"Keine Dashboards verfügbar.");
      this._renderNavigation();
    }
    _updateOutputs() {
      for (const [key,out] of [["top_spacing","top-value"],["bottom_spacing","bottom-value"]]) {
        const el = this.shadowRoot.getElementById(key);
        this.shadowRoot.getElementById(out).textContent = el.value + " px";
        el.setAttribute("aria-valuetext", el.value + " Pixel");
      }
    }
  }
  if (!customElements.get(EDITOR)) customElements.define(EDITOR, MyhsHeadingEditor);
  if (!customElements.get(TAG)) customElements.define(TAG, MyhsHeadingCard);
  window.customCards = window.customCards || [];
  if (!window.customCards.some(card => card.type === TAG)) window.customCards.push({
    type:TAG, name:"MYHS Überschrift", description:"Transparente Abschnittsüberschrift mit variablen Abständen.", preview:true
  });
})();
/* MYHS Appearance — independent client preferences; no backend theme writes. */
(() => {
  const TAG = "myhs-appearance-card", EDITOR = TAG + "-editor";
  const MODES = {system:["System","mdi:theme-light-dark"],light:["Hell","mdi:white-balance-sunny"],dark:["Dunkel","mdi:weather-night"],wallpaper:["Hintergrundbild","mdi:image-outline"]};
  const THEMES = {system:"MYHS LOXONE System",light:"MYHS LOXONE Light",dark:"MYHS LOXONE Dark",wallpaper:"MYHS LOXONE Wallpaper"};
  const DEFAULT = {enabled:false,mode:"system",header:"neutral",headerColor:"",navbarColor:"",headerSource:"auto",navbarSource:"auto",simple:false,snow:false,wallpaper:"theme",wallpaperScheme:"system",variants:{}};
  const CATEGORIES = {own:"Eigene Bilder",abstract:"Abstrakt",nature:"Natur",cities:"Städte",color:"Farbe"};
  // Original CSS backgrounds, no assets or external requests.
  const PRESETS = [
    {id:"abstract:aurora",name:"Aurora",category:"abstract",accent:"#8ac9d3",background:"radial-gradient(ellipse at 18% 18%, #247d82 0%, transparent 58%), radial-gradient(ellipse at 88% 62%, #534291 0%, transparent 62%), linear-gradient(155deg,#102c45,#151923 85%)"},
    {id:"abstract:ember",name:"Glut",category:"abstract",accent:"#eda299",background:"radial-gradient(ellipse at 74% 23%,#a65a51 0%,transparent 55%),radial-gradient(ellipse at 18% 68%,#49376c,transparent 58%),linear-gradient(145deg,#2c202b,#10151e)"},
    {id:"abstract:ocean",name:"Tiefsee",category:"abstract",accent:"#75c7e9",background:"radial-gradient(ellipse at 45% 5%,#2d7f9c,transparent 68%),linear-gradient(170deg,#103e56,#0b192c 80%)"},
    {id:"abstract:mist",name:"Nebel",category:"abstract",accent:"#b0c6a9",background:"radial-gradient(ellipse at 15% 13%,#a8b8b2,transparent 58%),linear-gradient(125deg,#394952,#57685d 48%,#151f25)"},
  ];
  const COLOR_GROUPS = [
    ["Materialfarben",["#1C1C1C","#E3E3E3","#F7F4ED","#DCB35C"]],
    ["Empfohlen",["#AC394A","#FBE3E4","#CCDBDB","#3F4668","#495C4A","#ABAA94","#E49F84","#7C431C"]],
    ["MYHS / Home Assistant",["#8DFF70","#03A9F4"]]
  ];
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const color = x => typeof x==="string" && /^#[0-9a-f]{6}$/i.test(x) ? x : "";
  const safeId = x => typeof x==="string" && x.length<2048 ? x : "theme";
  const cleanPrefs = p => ({enabled:p?.enabled===true,mode:own(MODES,p?.mode)?p.mode:"system",header:p?.header==="accent"?"accent":"neutral",headerColor:color(p?.headerColor),navbarColor:color(p?.navbarColor),headerSource:["auto","theme","custom"].includes(p?.headerSource)?p.headerSource:color(p?.headerColor)?"custom":"auto",navbarSource:["auto","theme","custom"].includes(p?.navbarSource)?p.navbarSource:color(p?.navbarColor)?"custom":"auto",simple:p?.simple===true,snow:p?.snow===true,wallpaper:safeId(p?.wallpaper),wallpaperScheme:["system","light","dark"].includes(p?.wallpaperScheme)?p.wallpaperScheme:"system",variants:localVariants(p?.variants)});
  const themeAccent=(values,kind)=>{
    const resolve=(v,depth=0)=>{
      if(depth>8||typeof v!=="string")return "";
      v=v.trim();const m=/^var\(\s*--([\w-]+)\s*(?:,\s*(.+))?\)$/.exec(v);
      return m?(resolve(values?.[m[1]],depth+1)||resolve(m[2],depth+1)):color(v);
    };
    return ["myhs-"+kind+"-accent","myhs-navigation-accent","accent-color","primary-color"].map(key=>resolve(values?.[key])).find(Boolean)||"#8dff70";
  };
  const parsePrefs = raw => {try{return cleanPrefs(JSON.parse(raw));}catch{return {...DEFAULT};}};
  const themeName = (themes,mode) => {
    const wanted=THEMES[mode], aliases={system:["MYHS System"],light:["MYHS Light"],dark:["MYHS Dark"],wallpaper:["MYHS Wallpaper"]};
    return [wanted,...aliases[mode]].find(k=>own(themes,k));
  };
  const makeTheme = (themes, mode, dark) => {
    const effective=mode==="system"?(dark?"dark":"light"):mode;
    const systemName=themeName(themes,"system");
    const dualSystem=systemName&&themes[systemName]?.modes?.light&&themes[systemName]?.modes?.dark;
    const name=(dualSystem&&["system","light","dark"].includes(mode)?systemName:null)||themeName(themes,mode)||themeName(themes,effective);
    const theme=name && themes[name];
    if(!theme) return null;
    const isDark=mode==="dark" || (mode!=="light" && dark);
    // Standalone light/dark themes and combined modes are supported.
    const values={...theme,...(theme.modes?.[isDark?"dark":"light"]||{})};
    delete values.modes;
    return {name,values,isDark};
  };
  const ink = rgb => {
    const s=color(rgb); if(!s)return "#000000";
    const l=[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*l[0]+.7152*l[1]+.0722*l[2]>.179?"#000000":"#ffffff";
  };
  const safeUrl = v => {
    if(typeof v!=="string"||!v.trim())return "";
    try{const u=new URL(v,location.origin);return ((u.protocol==="https:"||u.protocol==="http:")&&!u.username&&!u.password)?u.href:"";}catch{return "";}
  };
  const localVariants = v => Object.fromEntries(["default","portrait","landscape"].flatMap(k=>{
    const url=safeUrl(v?.[k]);if(!url)return [];
    const u=new URL(url);return u.origin===location.origin && u.pathname.startsWith("/local/wallpapers/")?[[k,u.href]]:[];
  }));
  const variantUrl = (v,landscape) => v?.[landscape?"landscape":"portrait"]||v?.default||v?.[landscape?"portrait":"landscape"]||"";
  const serverItems = data => (Array.isArray(data)?data:[]).slice(0,2000).flatMap(x=>{
    if(!x||!own(CATEGORIES,x.category)||x.category==="color"||typeof x.id!=="string")return [];
    const variants=localVariants(x.variants);if(!variantUrl(variants,false))return [];
    return [{id:"server:"+encodeURIComponent(x.id),category:x.category,name:String(x.name||"Bild").slice(0,100),variants,filename:typeof x.filename==="string"?x.filename:null}];
  });
  const bgUrl = url => 'url("'+url.replace(/["\\\n\r]/g, c=>"\\"+c.charCodeAt(0).toString(16)+" ")+'")';
  const gallery = a => (Array.isArray(a)?a:[]).slice(0,100).flatMap((x,i)=>{
    const url=safeUrl(x?.url), category=["abstract","nature","cities"].includes(x?.category)?x.category:"nature";
    return url?[{id:"gallery:"+encodeURIComponent(url),url,category,name:String(x.name||"Bild "+(i+1)).slice(0,100)}]:[];
  });
  const el = (tag, cls, label) => {const e=document.createElement(tag);if(cls)e.className=cls;if(label!==undefined)e.textContent=label;return e;};
  const btn = (label, action, cls="button") => {const b=el("button",cls,label);b.type="button";b.addEventListener("click",action);return b;};
  const icon = name => {const i=el("ha-icon");i.setAttribute("icon",typeof preferredMyhsIcon==="function"?preferredMyhsIcon(name):name);i.setAttribute("aria-hidden","true");return i;};
  const section = (name, body) => {const s=el("section","panel");s.append(el("h3","section-title",name),body);return s;};
  const DB = "myhs-appearance-v1";
  let dbPromise;
  const openDB=()=>dbPromise ||= new Promise((resolve,reject)=>{
    if(!window.indexedDB){reject(Error("Bildspeicher ist nicht verfügbar."));return;}
    const r=window.indexedDB.open(DB,1);
    r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains("photos"))r.result.createObjectStore("photos",{keyPath:"key"});};
    r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();dbPromise=null;};resolve(r.result);};r.onerror=()=>reject(r.error);
  }).catch(e=>{dbPromise=null;throw e;});
  const photoOp=async (mode,action)=>{
    const db=await openDB();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction("photos",mode), request=action(tx.objectStore("photos"));
      tx.oncomplete=()=>resolve(request.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Speichern abgebrochen."));
    });
  };
  async function resizePhoto(file,maxEdge=1800){
    if(!file || !/^image\/(jpeg|png|webp|heic|heif|avif|gif|bmp)$/i.test(file.type) || file.size>30*1024*1024)throw Error("Bitte ein Bild bis 30 MB auswählen.");
    const url=URL.createObjectURL(file);
    try{
      const img=new Image(); img.src=url; await img.decode();
      if(!img.naturalWidth||!img.naturalHeight)throw Error("Bild konnte nicht geöffnet werden.");
      const scale=Math.min(1,maxEdge/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");
      c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(Error("Bild konnte nicht gespeichert werden.")),"image/webp",.87));
    }finally{URL.revokeObjectURL(url);}
  }
  // Find a saturated, representative hue in a small local thumbnail. Ignore dark
  // shadows, transparent pixels and highlights. No upload or external color service.
  function accentFromPixels(data) {
    const bins=Array.from({length:24},()=>({w:0,a:0,b:0,s:0}));
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]<180)continue;
      const [r,g,b]=[data[i],data[i+1],data[i+2]].map(x=>x/255),hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,l=(hi+lo)/2;
      if(d<.045||l<.12||l>.94)continue;
      const sat=d/(1-Math.abs(2*l-1)),h=((hi===r?(g-b)/d:hi===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360;
      const w=(.2+sat*sat)*Math.sqrt(d)*(.35+Math.sin(Math.PI*l)),a=h*Math.PI/180,bin=bins[Math.floor(h/15)];
      bin.w+=w;bin.a+=Math.cos(a)*w;bin.b+=Math.sin(a)*w;bin.s+=sat*w;
    }
    const best=bins.reduce((a,b)=>a.w>=b.w?a:b);
    if(!best.w)return "";
    const h=(Math.atan2(best.b,best.a)*180/Math.PI+360)%360,s=Math.min(.82,Math.max(.35,best.s/best.w)),l=.66;
    const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
    const rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
    return "#"+rgb.map(v=>Math.round((v+m)*255).toString(16).padStart(2,"0")).join("");
  }
  async function imageAccent(url){
    const img=new Image();
    if(!url.startsWith("blob:"))img.crossOrigin="anonymous";
    img.src=url;await img.decode();
    const c=document.createElement("canvas");c.width=48;c.height=48;
    const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,48,48);
    return accentFromPixels(ctx.getImageData(0,0,48,48).data);
  }
  class AppearanceRuntime {
    constructor(){
      this.prefs={...DEFAULT};this.photos=[];this.urls=new Map();this.listeners=new Set();this.media=window.matchMedia?.("(prefers-color-scheme: dark)");this.dark=!!this.media?.matches;
      this.orientation=window.matchMedia?.("(orientation: landscape)");this.landscape=!!this.orientation?.matches;
      const rotate=()=>{const next=!!this.orientation?.matches;if(next!==this.landscape){this.landscape=next;this.apply();this.notify();}};
      if(this.orientation?.addEventListener)this.orientation.addEventListener("change",rotate);else this.orientation?.addListener?.(rotate);
      this.serverImages=[];this.serverState="unknown";this.lastList=0;this.liveVars=new Map();
      this.reducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
      // Never observe/repair native style attributes: HA, UIX and other cards
      // also own those attributes. An observer feedback loop can starve the UI.
      this.shadowLayers=new Map();this.navigationTimers=[];this.layerFrame=null;this.layerVars="";this.publishedThemeKey=null;this.nativeForce=false;this.nativeApplying=false;this.nativeTimer=null;
      this.routePath=(typeof location!=="undefined"?location.pathname:"")||"";this.motionUntil=0;this.motionSeen=new WeakSet();
      window.addEventListener("location-changed",()=>this.navigationSettled());
      window.addEventListener("popstate",()=>this.navigationSettled());
      this.media?.addEventListener?.("change",()=>{this.dark=!!this.media.matches;this.apply();this.notify();});
      if(!this.media?.addEventListener)this.media?.addListener?.(()=>{this.dark=!!this.media.matches;this.apply();this.notify();});
      window.addEventListener("storage",e=>{if(e.key===this.key){this.prefs=parsePrefs(e.newValue);this.last=null;this.apply();this.notify();this.loadPhotos();}});
    }
    get key(){return this.user?"myhs.appearance.v1."+this.user:"";}
    get active(){return this.prefs.enabled||this.auto;}
    notify(){for(const fn of this.listeners)fn();}
    sync(hass){
      if(!hass?.user?.id||!hass?.themes?.themes)return;
      const user=String(hass.user.id), changed=this.user!==user;
      this.hass=hass;
      this.bindNativeProfile();
      if(changed){
        this.user=user;this.auto=false;this.serverImages=[];this.serverState="unknown";this.lastList=0;this.clearUrls();try{this.prefs=parsePrefs(localStorage.getItem(this.key));}catch{this.prefs={...DEFAULT};this.error="Lokale Speicherung ist deaktiviert.";}
        this.last=null;this.accentKey=null;this.wallAccent="";this.publishedThemeKey=null;this.nativeForce=false;this.loadPhotos();
      }
      const themes=hass.themes.themes;
      const changedThemes=this.themes!==themes;
      this.themes=themes;
      const selectedRaw=hass.selectedTheme?.theme||hass.themes.theme;
      const selected=selectedRaw && selectedRaw!=="default"?selectedRaw:hass.themes.default_theme;
      const auto=/^MYHS (?:LOXONE )?(?:Light|Dark|System|Wallpaper)$/i.test(String(selected||""));
      const changedAuto=this.auto!==auto;this.auto=auto;
      if(changed||changedThemes||changedAuto){const applied=this.apply();if(changed||changedAuto||applied)this.notify();}
      else if(this.active&&Date.now()-(this.lastLayerSync||0)>1200)this.queueLayers();
      if(this.prefs.mode==="wallpaper"&&Date.now()-this.lastList>30000)this.refreshGallery();
    }
    save(patch){
      const wallpaper=patch.wallpaper;
      if(wallpaper!==undefined&&wallpaper!==this.prefs.wallpaper&&!patch.variants)patch={...patch,variants:{}};
      const next=cleanPrefs({...this.prefs,...patch,enabled:true});
      if(next.mode!==this.prefs.mode||next.wallpaperScheme!==this.prefs.wallpaperScheme||
        (own(patch,"mode")&&!own(patch,"wallpaper")))this.nativeForce=true;
      this.prefs=next;
      if(this.prefs.mode==="wallpaper"&&Date.now()-this.lastList>30000)this.refreshGallery();
      try{if(!this.key)throw Error();localStorage.setItem(this.key,JSON.stringify(this.prefs));this.error="";}catch{this.error="Einstellungen konnten nicht dauerhaft gespeichert werden.";}
      this.apply();this.notify();
    }
    reset(){
      this.nativeForce=true;
      this.prefs={...DEFAULT,enabled:true};
      try{localStorage.setItem(this.key,JSON.stringify(this.prefs));this.error="";}catch{this.error="Einstellungen konnten nicht dauerhaft gespeichert werden.";}
      this.apply();this.notify();
    }
    clearUrls(){for(const u of this.urls.values())URL.revokeObjectURL(u);this.urls.clear();this.photos=[];}
    async loadPhotos(){
      const user=this.user;if(!user)return;
      try{
        const photos=(await photoOp("readonly",s=>s.getAll())).filter(p=>p.user===user);
        if(this.user!==user)return;
        this.clearUrls();this.photos=photos;
        for(const p of photos)this.urls.set(p.id,URL.createObjectURL(p.blob));
        this.last=null;this.apply();this.notify();
      }catch{if(this.user===user){this.photoError="Eigene Bilder sind auf diesem Gerät nicht verfügbar.";this.notify();}}
    }
    async refreshGallery(force=false){
      if(!this.hass?.callWS||this.listPending||(!force&&Date.now()-this.lastList<30000))return;
      const user=this.user, prior=JSON.stringify([this.serverState,this.serverImages,this.prefs.wallpaper,this.prefs.variants]);this.lastList=Date.now();this.listPending=true;
      try{
        const data=await this.hass.callWS({type:"myhs_wallpapers/list"});
        if(this.user!==user)return;
        this.serverImages=serverItems(data);this.serverState="ready";
        const selected=this.serverImages.find(x=>x.id===this.prefs.wallpaper);
        if(!selected&&this.prefs.wallpaper.startsWith("server:")){this.prefs=cleanPrefs({...this.prefs,wallpaper:"theme",variants:{}});try{localStorage.setItem(this.key,JSON.stringify(this.prefs));}catch{}}
        if(selected&&JSON.stringify(selected.variants)!==JSON.stringify(this.prefs.variants)){
          this.prefs=cleanPrefs({...this.prefs,variants:selected.variants});
          try{localStorage.setItem(this.key,JSON.stringify(this.prefs));}catch{}
        }
        this.apply();
      }catch{if(this.user===user)this.serverState="unavailable";}
      finally{this.listPending=false;if(this.user===user&&prior!==JSON.stringify([this.serverState,this.serverImages,this.prefs.wallpaper,this.prefs.variants]))this.notify();}
    }
    async uploadServer(file){
      if(this.serverState!=="ready")throw Error("MYHS Wallpapers ist nicht erreichbar.");
      if(!this.hass?.user?.is_admin)throw Error("Zum Hochladen ist ein Administrator erforderlich.");
      const blob=await resizePhoto(file,2400), user=this.user;
      const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(reader.error);reader.onload=()=>resolve(String(reader.result).split(",")[1]);reader.readAsDataURL(blob);});
      const result=await this.hass.callWS({type:"myhs_wallpapers/upload",name:file.name.slice(0,200)||"Foto",data});
      if(this.user!==user)return;
      const entry=serverItems([result])[0];if(!entry)throw Error("Ungültige Serverantwort.");
      this.serverImages=[...this.serverImages.filter(x=>x.id!==entry.id),entry];this.save({mode:"wallpaper",wallpaper:entry.id,variants:entry.variants});
      await this.refreshGallery(true);
    }
    async removeServer(entry){
      if(!entry.filename||!this.hass?.user?.is_admin)throw Error("Keine Berechtigung.");
      await this.hass.callWS({type:"myhs_wallpapers/delete",filename:entry.filename});
      this.serverImages=this.serverImages.filter(x=>x.id!==entry.id);
      if(this.prefs.wallpaper===entry.id)this.save({wallpaper:"theme"});
      await this.refreshGallery(true);
    }
    chosenUrl(){
      const p=this.prefs.wallpaper;
      if(p.startsWith("photo:"))return this.urls.get(p)||"";
      if(p.startsWith("server:"))return variantUrl(this.serverImages.find(x=>x.id===p)?.variants||this.prefs.variants,this.landscape);
      if(p.startsWith("gallery:")){try{
        const u=safeUrl(decodeURIComponent(p.slice(8)));
        const entry=this.serverImages.find(x=>Object.values(x.variants).includes(u));
        return entry?variantUrl(entry.variants,this.landscape):u;
      }catch{return "";}}
      return "";
    }
    async upload(file){
      const user=this.user;if(!user)throw Error("Home Assistant ist noch nicht bereit.");
      const blob=await resizePhoto(file), id="photo:"+ (window.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2));
      await photoOp("readwrite",s=>s.put({key:user+"|"+id,id,user,name:file.name.slice(0,100),blob}));
      if(this.user!==user)return;
      await this.loadPhotos();this.save({mode:"wallpaper",wallpaper:id});
    }
    async remove(id){
      const user=this.user;await photoOp("readwrite",s=>s.delete(user+"|"+id));if(this.user!==user)return;
      if(this.prefs.wallpaper===id)this.save({wallpaper:"theme"});
      await this.loadPhotos();
    }
    background(){
      const p=this.prefs.wallpaper;
      if(p==="theme")return "";
      if(p.startsWith("solid:")&&color(p.slice(6)))return "linear-gradient("+p.slice(6)+","+p.slice(6)+")";
      const preset=PRESETS.find(x=>x.id===p);if(preset)return preset.background;
      const u=this.chosenUrl();return u?bgUrl(u):"";
    }
    accent(kind){
      const p=this.prefs,source=p[kind+"Source"];
      const custom=source==="custom"?p[kind+"Color"]:"";
      return custom||(source==="auto"&&p.mode==="wallpaper"?this.wallAccent:"")||"";
    }
    updateWallpaperAccent(t){
      const p=this.prefs, preset=PRESETS.find(x=>x.id===p.wallpaper);
      if(p.mode!=="wallpaper"||[p.headerSource,p.navbarSource].every(v=>v!=="auto")){
        this.accentKey=null;this.wallAccent="";return;
      }
      if(preset){this.accentKey=preset.id;this.wallAccent=preset.accent;return;}
      if(p.wallpaper.startsWith("solid:")&&color(p.wallpaper.slice(6))){const c=p.wallpaper.slice(6);this.accentKey=p.wallpaper;this.wallAccent=accentFromPixels(new Uint8ClampedArray([parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),255]))||c;return;}
      let url="";
      if(p.wallpaper!=="theme")url=this.chosenUrl();
      else {
        const match=/url\(\s*["']?([^"')]+)["']?\s*\)/i.exec(String(t.values["myhs-background-image"]||""));
        if(match)url=safeUrl(match[1]);
      }
      const key=this.user+"|"+url;
      if(this.accentKey===key)return;
      this.accentKey=key;this.wallAccent="";
      if(!url||typeof Image!=="function")return;
      imageAccent(url).then(c=>{if(this.accentKey===key){this.wallAccent=c;this.last=null;this.apply();this.notify();}}).catch(()=>{/* Cross-origin images without CORS safely fall back to theme. */});
    }
    queueLayers(){
      if(this.layerFrame!==null)return;
      if(typeof window.requestAnimationFrame!=="function"){this.syncLayers();return;}
      this.layerFrame=window.requestAnimationFrame(()=>{this.layerFrame=null;this.syncLayers();});
    }
    navigationSettled(){
      // Only a real page change can animate newly mounted content. Hash-only
      // changes (popups), theme syncs and repeated location events never do.
      const path=(typeof location!=="undefined"?location.pathname:"")||"";
      if(path!==this.routePath){this.routePath=path;this.motionUntil=Date.now()+450;}
      // One coalesced frame and two bounded follow-ups for lazy HA views.
      // No DOM MutationObserver and no self-triggered native style updates.
      for(const timer of this.navigationTimers)window.clearTimeout?.(timer);
      this.navigationTimers=[];this.queueLayers();
      if(window.setTimeout)for(const ms of [80,250])this.navigationTimers.push(window.setTimeout(()=>this.queueLayers(),ms));
    }
    scanViewContents(node,animate){
      // Glass is never animated. Only existing foreground elements inside a
      // newly mounted card may move by 2px. Do not animate card hosts,
      // background surfaces, view ancestors, heading/navbar chrome or dialogs.
      // Bound the walk and only run it while a new view is being mounted.
      const stack=[...(node.shadowRoot?.children||[]),...(node.children||[])].reverse();
      const seen=new Set(), targets=[];
      let visited=0,surfaces=0;
      const skip=/^(STYLE|SCRIPT|LINK|SVG|HA-ICON|HA-STATE-ICON|HA-RIPPLE|HA-ICON-BUTTON|BUTTON|INPUT|SELECT|TEXTAREA|IMG|VIDEO|AUDIO|CANVAS|HUI-VIEW-BACKGROUND|HA-DIALOG|MYHS-NAVIGATION-BAR|MYHS-NAVIGATION-BAR-CARD|MYHS-AUDIO-PLAYER-CARD|BUBBLE-CARD)$/;
      while(stack.length&&visited<1600&&surfaces<48){
        const n=stack.pop();if(!n||seen.has(n))continue;seen.add(n);visited++;
        const tag=n.tagName||"";
        if(n.hidden||skip.test(tag)||n.classList?.contains("popup")||n.classList?.contains("lx-popup"))continue;
        if(tag==="HA-CARD"){
          surfaces++;
          if(this.motionSeen.has(n))continue;
          this.motionSeen.add(n);
          if(!animate||this.reducedMotion?.matches)continue;
          const rect=n.getBoundingClientRect?.();
          if(rect&&(rect.width<1||rect.height<1||rect.bottom<=0||(window.innerHeight&&rect.top>=window.innerHeight)))continue;
          // Entity cards (.content/.buttons/.corner), control tiles (.in),
          // and similarly structured cards. Never translate a full surface or
          // an arbitrary container; unsupported cards simply stay static.
          for(const child of n.children||[]){
            if(child.hidden||typeof child.animate!=="function")continue;
            if(child.matches?.(".content,.buttons,.corner,.in,.forecast-title,.hint")&&!child.matches?.(".popup,.fixed,.sticky"))targets.push(child);
          }
          continue;
        }
        // Shadow roots only on structural/card hosts encountered here,
        // never within icons, media or an already identified surface.
        if(n.children)stack.push(...Array.from(n.children).reverse());
        if(n.shadowRoot?.children)stack.push(...Array.from(n.shadowRoot.children).reverse());
      }
      if(window.CSS?.supports&&!window.CSS.supports("translate","0 2px"))return;
      for(const target of targets){try{
        target.animate([{translate:"0 2px"},{translate:"0 0px"}],{duration:150,easing:"ease-out",fill:"none"});
      }catch{/* No motion is safer than hiding a card. */}}
    }
    syncLayers(){
      if(!document.querySelectorAll||this.syncingLayers)return;
      this.syncingLayers=true;this.lastLayerSync=Date.now();
      try{
        const wallpaper=this.prefs.mode==="wallpaper"&&!!this.theme;
        const wallpaperEntered=wallpaper&&!this.lastWallpaperLayerMode;
        if(wallpaperEntered){this.motionSeen=new WeakSet();this.motionUntil=0;}
        this.lastWallpaperLayerMode=wallpaper;
        const layout=/^HUI-(SECTIONS|MASONRY|PANEL|SIDEBAR)-VIEW$/;
        const selector="home-assistant,home-assistant-main,ha-drawer,ha-sidebar,ha-panel-router,partial-panel-resolver,ha-panel-lovelace,ha-panel-profile,hui-root,hui-view-container,hui-view,hui-view-background,hui-sections-view,hui-masonry-view,hui-panel-view,hui-sidebar-view";
        const hostPattern=/^(HOME-ASSISTANT|HOME-ASSISTANT-MAIN|HA-DRAWER|HA-SIDEBAR|HA-PANEL-ROUTER|PARTIAL-PANEL-RESOLVER|HA-PANEL-LOVELACE|HA-PANEL-PROFILE|HUI-ROOT|HUI-VIEW|HUI-VIEW-CONTAINER|HUI-[A-Z-]+-VIEW|HUI-VIEW-BACKGROUND)$/;
        const children="home-assistant-main,ha-drawer,ha-sidebar,ha-panel-router,partial-panel-resolver,ha-panel-lovelace,ha-panel-profile,hui-root,hui-view-container,hui-view,hui-view-background,hui-sections-view,hui-masonry-view,hui-panel-view,hui-sidebar-view";
        const viewChildren="hui-sections-view,hui-masonry-view,hui-panel-view,hui-sidebar-view";
        const active=new Set(), roots=[{root:document,host:null}],seen=new Set();
        const vars=this.layerVars;
        const fixed=wallpaper&&!!this.fixedBackground;
        const fixedRule="position:fixed!important;inset:0!important;width:auto!important;height:auto!important;background-image:var(--myhs-background-image)!important;background-color:var(--primary-background-color)!important;background-position:center!important;background-size:cover!important;background-repeat:no-repeat!important;background-attachment:scroll!important;pointer-events:none!important;display:block!important;opacity:1!important;animation:none!important;transition:none!important;";
        const steadyRule="animation:none!important;opacity:1!important;transition:none!important;";
        const steadyHost=":host(:not(#myhs-appearance-scope-disabled)){"+steadyRule+"}";
        const motionOpen=wallpaper&&Date.now()<this.motionUntil;
        if(this.theme){
          // Only walk structural HA hosts. Do not descend into entity cards,
          // their icons, or other application shadow trees.
          while(roots.length){
            const {root,host}=roots.pop();if(!root||seen.has(root))continue;seen.add(root);
            if(host&&hostPattern.test(host.tagName)){
              active.add(host);
              let rec=this.shadowLayers.get(host),fresh=!rec;
              if(!rec){const style=el("style");style.setAttribute("data-myhs-appearance-layer","");rec={style,css:null};
                // Adopted rules follow the ordinary theme/UIX styles. A fallback
                // style element covers older Safari/HA webviews.
                if(typeof CSSStyleSheet==="function"&&"adoptedStyleSheets" in root){try{rec.adopted=new CSSStyleSheet();}catch{}}
                this.shadowLayers.set(host,rec);
              }
              const view=layout.test(host.tagName),background=host.tagName==="HUI-VIEW-BACKGROUND";
              let css=":host(:not(#myhs-appearance-scope-disabled)),"+children+"{"+vars+"}";
              // UIX's ancestor opacity animation creates a new backdrop root
              // until the last frame. Keep the actual view fully opaque from
              // its first paint; do not overlay or duplicate the wallpaper.
              if(wallpaper)css+=viewChildren+",hui-view,hui-view-container{"+steadyRule+"}"+((view||host.tagName==="HUI-VIEW"||host.tagName==="HUI-VIEW-CONTAINER")?steadyHost:"");
              if(fixed)css+="hui-view-background{"+fixedRule+"}"+(background?":host{"+fixedRule+"}img{visibility:hidden!important;}:host::before,:host::after{content:none!important;}":"");
              if(rec.adopted){
                try{
                  if(rec.css!==css)rec.adopted.replaceSync(css);
                  if(!root.adoptedStyleSheets.includes(rec.adopted))root.adoptedStyleSheets=[...root.adoptedStyleSheets,rec.adopted];
                  rec.css=css;
                }catch{try{root.adoptedStyleSheets=root.adoptedStyleSheets.filter(sheet=>sheet!==rec.adopted);}catch{}rec.adopted=null;rec.css=null;}
              }
              if(!rec.adopted){
                const attached=rec.style.parentNode===root;
                if(rec.css!==css){rec.style.textContent=css;rec.css=css;}
                if(!attached)root.append(rec.style);
              }
              if(view&&wallpaper&&(fresh||wallpaperEntered||motionOpen))this.scanViewContents(host,motionOpen);
              // There is deliberately no fullscreen cover, opacity fade, or
              // delayed reveal. Existing cards remain fully visible.
              // The layout and background contain cards/images, not additional
              // structural dashboard wrappers: deliberately stop here.
              if(view||background)continue;
            }
            for(const node of root.querySelectorAll(selector)){
              if(hostPattern.test(node.tagName)&&node.shadowRoot)roots.push({root:node.shadowRoot,host:node});
            }
          }
        }
        for(const [host,rec] of this.shadowLayers)if(!active.has(host)){rec.style.remove();if(rec.adopted&&host.shadowRoot?.adoptedStyleSheets){try{host.shadowRoot.adoptedStyleSheets=host.shadowRoot.adoptedStyleSheets.filter(s=>s!==rec.adopted);}catch{}}this.shadowLayers.delete(host);}
      }finally{this.syncingLayers=false;}
    }
    nativeSelection(t,p=this.prefs){
      if(!t||!p.enabled)return null;
      const scheme=p.mode==="wallpaper"?p.wallpaperScheme:p.mode;
      return {theme:t.name,dark:scheme==="system"?undefined:scheme==="dark"};
    }
    nativeKey(selection){return selection?JSON.stringify([this.user,selection.theme,selection.dark??null]):null;}
    bindNativeProfile(){
      const root=document.querySelector?.("home-assistant");
      if(!root||root===this.nativeRoot)return;
      if(this.nativeRoot&&this.nativeListener)this.nativeRoot.removeEventListener?.("settheme",this.nativeListener,true);
      this.nativeRoot=root;
      // Observe an explicit native profile selection, not arbitrary HA
      // state updates or remote theme notifications. The native handler
      // itself owns its implementation; we only remember the local choice.
      this.nativeListener=event=>{
        if(this.nativeApplying||(!own(event.detail||{},"dark")&&!own(event.detail||{},"theme")))return;
        if(this.nativeTimer!==null)window.clearTimeout?.(this.nativeTimer);
        this.nativeTimer=window.setTimeout?.(()=>{
          this.nativeTimer=null;
          if(root!==this.nativeRoot||String(root.hass?.user?.id)!==this.user)return;
          const selected=root.hass?.selectedTheme;
          const match=/^MYHS (?:LOXONE )?(Light|Dark|System|Wallpaper)$/i.exec(String(selected?.theme||""));
          if(!match)return;
          const name=match[1].toLowerCase(),scheme=selected.dark===undefined||selected.dark===null?"system":selected.dark?"dark":"light";
          const mode=name==="wallpaper"?"wallpaper":name==="system"?scheme:name;
          const p=cleanPrefs({...this.prefs,enabled:true,mode,...(mode==="wallpaper"?{wallpaperScheme:scheme}:{})});
          const dark=p.mode==="wallpaper"?(p.wallpaperScheme==="system"?this.dark:p.wallpaperScheme==="dark"):this.dark;
          const t=makeTheme(this.themes,p.mode,dark);
          // Mark the choice as already handled by native HA before applying
          // CSS. Do not send it back, even for an older standalone theme.
          this.publishedThemeKey=this.nativeKey(this.nativeSelection(t,p));this.nativeForce=false;
          if(JSON.stringify(p)===JSON.stringify(this.prefs))return;
          this.prefs=p;
          try{localStorage.setItem(this.key,JSON.stringify(p));}catch{}
          this.apply();this.notify();
        },0)??null;
      };
      root.addEventListener?.("settheme",this.nativeListener,true);
    }
    publishTheme(t){
      const selection=this.nativeSelection(t),key=this.nativeKey(selection);
      if(this.nativeApplying)return;
      if(!this.nativeForce&&this.publishedThemeKey===key)return;
      this.nativeForce=false;this.publishedThemeKey=key;
      if(!selection)return;
      const root=document.querySelector?.("home-assistant"),current=root?.hass;
      if(!current?.themes||String(current.user?.id)!==this.user||typeof root._updateHass!=="function")return;
      if(current.config?.recovery_mode||current.config?.safe_mode)return;
      // Use exactly the native local apply routine, without dispatching
      // settheme: newer HA versions persist that event to the HA user
      // account. Never call that service or propagate a choice to peers.
      // The local selectedTheme mirrors the HA profile Auto/Light/Dark UI.
      const native={...current.selectedTheme,...selection};
      this.nativeApplying=true;
      try{
        if(typeof root._applyTheme==="function"){
          root._updateHass({selectedTheme:native});
          root._applyTheme(this.dark);
          // Same localStorage key as HA's own local storeState. No server
          // request. MYHS preferences are independently saved per device.
          try{localStorage.setItem("selectedTheme",JSON.stringify(native));}catch{}
        }else if(current.themes.theme!==t.name||current.themes.darkMode!==t.isDark){
          // Older/changed HA builds: retain the safe rendering-context fallback
          // and CSS. Do not use settheme as an unsafe remote fallback.
          root._updateHass({themes:{...current.themes,theme:t.name,darkMode:t.isDark}});
        }
      }catch{/* CSS stays authoritative if the HA internal API has changed. */}
      finally{this.nativeApplying=false;}
      this.navigationSettled();
    }
    writeThemeCSS(){
      // Build off-DOM. Updating a live CSSStyleRule property-by-property can
      // leave cached custom-property styles in WebKit. Replace the rules
      // together, once, and use the exact same declaration for every scope.
      const declaration=document.createElement("span").style;
      for(const [key,value] of this.liveVars)declaration.setProperty(key,value,"important");
      this.layerVars=declaration.cssText;
      const css=":root,home-assistant{"+this.layerVars+"}"+
        "@keyframes myhs-snow-fall{to{transform:translateY(120px)}}"+
        "@media(prefers-reduced-motion: reduce){#myhs-device-snow{display:none!important}}";
      if(this.sheet.textContent!==css)this.sheet.textContent=css;
    }
    apply(){
      if(!this.themes||!this.user)return;
      const scheme=this.prefs.mode==="wallpaper"?this.prefs.wallpaperScheme:"system";
      const effectiveDark=scheme==="system"?this.dark:scheme==="dark";
      const t=this.active?makeTheme(this.themes,this.prefs.mode,effectiveDark):null;
      this.theme=t;this.missing=this.active&&!t;if(t)this.updateWallpaperAccent(t);
      const bg=this.background(), signature=JSON.stringify([this.user,this.active,this.prefs,effectiveDark,t?.name,t?.values,bg,this.wallAccent]);
      if(this.last===signature){if(this.nativeForce)this.publishTheme(t);if(Date.now()-(this.lastLayerSync||0)>1200)this.queueLayers();return false;}
      if(!this.sheet){this.sheet=el("style");this.sheet.id="myhs-device-appearance";document.head.append(this.sheet);}
      this.last=signature;this.appliedThemes=this.themes;
      this.liveVars=new Map();this.fixedBackground="";this.fixedImage="";
      if(!t){window.MYHS_NAV_APPEARANCE=null;this.writeThemeCSS();this.snowOverlay?.remove();this.snowOverlay=null;this.syncLayers();this.publishTheme(null);window.dispatchEvent(new CustomEvent("myhs-appearance-changed"));return true;}
      const put=(key,value)=>{if(value!==null&&value!==undefined&&/^[a-zA-Z0-9_-]+$/.test(key)&&!key.startsWith("card-mod"))this.liveVars.set("--"+key,String(value));};
      // UIX/card-mod configuration is not a CSS color variable. Replaying
      // its serialized YAML into scopes can trigger another theme application.
      for(const [key,value] of Object.entries(t.values))if((typeof value==="string"||typeof value==="number")&&!key.startsWith("uix-")&&!key.startsWith("card-mod"))put(key,value);
      this.liveVars.set("color-scheme",t.isDark?"dark":"light");
      if(this.prefs.mode==="wallpaper"){
        // Preserve the existing UIX glass binding instead of letting the
        // opaque HA system-surface variable mask the wallpaper cards.
        if(t.values["myhs-card-glass"])put("ha-card-background","var(--myhs-card-glass)");
        let image=bg||String(t.values["myhs-background-image"]||"");
        if(image&&image!=="none"){
          // The layer is fixed, not background-attachment:fixed (unreliable in iOS WebViews).
          this.fixedImage=image;this.fixedBackground=image+" center / cover no-repeat scroll var(--primary-background-color)";
          put("myhs-background-image",image);put("lovelace-background",this.fixedBackground);
        }
      }
      const hc=this.accent("header"),nc=this.accent("navbar");
      // Only real custom/wallpaper accents may override the card's live theme.
      // In Theme/Auto-without-wallpaper remove the old override entirely instead
      // of freezing a CSS fallback inherited from an outer shadow scope.
      if(hc)put("myhs-appearance-header-accent",hc);
      if(nc)put("myhs-appearance-navbar-accent",nc);
      if(hc){put("myhs-header-accent",hc);put("myhs-header-accent-foreground",ink(hc));}
      if(nc){put("myhs-navbar-accent",nc);put("myhs-navbar-accent-foreground",ink(nc));}
      if(this.prefs.header==="accent"&&this.prefs.mode!=="wallpaper"){
        const c=hc||themeAccent(t.values,"header");
        put("myhs-appearance-header-bg",c);put("myhs-appearance-header-ink",ink(c));put("myhs-appearance-header-search-bg","transparent");
      }
      if(this.prefs.simple){put("myhs-card-glow","0");put("myhs-card-light","0");put("myhs-card-glass",t.isDark?"#202327":"#ffffff");put("myhs-card-flat","var(--myhs-card-glass)");put("ha-card-background","var(--myhs-card-glass)");put("ha-card-box-shadow","none");put("ha-card-backdrop-filter","none");}
      // Share the resolved theme with the navigation components before they
      // repaint; CSS inheritance in moved/shadow DOM may update asynchronously.
      const navVars=this.liveVars;
      window.MYHS_NAV_APPEARANCE=Object.freeze({getPropertyValue:key=>navVars.get(key)||""});
      this.writeThemeCSS();
      if(!this.prefs.snow&&this.snowOverlay){this.snowOverlay.remove();this.snowOverlay=null;}
      if(this.prefs.snow&&document.body&&!this.snowOverlay){
        const snow=el("div");snow.id="myhs-device-snow";snow.setAttribute("aria-hidden","true");snow.style.cssText="position:fixed;inset:-120px 0 0;pointer-events:none;z-index:5;opacity:.38;background-image:radial-gradient(circle,#fff 1px,transparent 2px),radial-gradient(circle,#fff 1.5px,transparent 2.5px);background-size:70px 120px,113px 120px;background-position:10px 0,45px 60px;animation:myhs-snow-fall 10s linear infinite";document.body.append(snow);this.snowOverlay=snow;
      }
      this.syncLayers();
      this.publishTheme(t);
      window.dispatchEvent(new CustomEvent("myhs-appearance-changed",{detail:{mode:this.prefs.mode,dark:t.isDark}}));
      return true;
    }
  }
  const runtime=new AppearanceRuntime();
  // Loaded as a dashboard resource, so preferences survive navigation even without the card mounted.
  if(typeof document!=="undefined" && window.document===document && document.querySelector && window.setInterval){
    const tick=()=>{const h=document.querySelector("home-assistant")?.hass;if(h)runtime.sync(h);};
    window.setInterval(tick,1200);window.addEventListener("pageshow",()=>{tick();runtime.navigationSettled();});window.addEventListener("location-changed",()=>window.requestAnimationFrame?.(tick));tick();
  }
  const CSS_TEXT=`
    :host{display:block;color:var(--primary-text-color);font-family:var(--primary-font-family,system-ui,sans-serif);--ap-accent:var(--myhs-navigation-accent,var(--primary-color,#388bda));--ap-surface:var(--ha-card-background,var(--card-background-color,#222));--ap-field:var(--myhs-card-button,color-mix(in srgb,currentColor 7%,transparent));--ap-radius:var(--ha-card-border-radius,14px)}
    *{box-sizing:border-box} .wrap{display:grid;gap:14px}.intro{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 2px}.intro h2{margin:0;font-size:23px;font-weight:650}.intro .device{font-size:12px;color:var(--secondary-text-color);text-align:right}
    .panel{border-radius:var(--ap-radius);background:var(--ap-surface);padding:16px;display:grid;gap:12px;min-width:0}.section-title{font-size:17px;font-weight:650;margin:0 0 2px}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.button,.mode,.tab,.swatch,.photo{font:inherit;color:inherit;cursor:pointer;border:0;background:var(--ap-field);border-radius:10px;padding:10px;text-align:left;min-width:0;touch-action:manipulation}.button{min-height:44px;text-align:center}.button:focus-visible, .mode:focus-visible,.tab:focus-visible,.photo:focus-visible,.swatch:focus-visible{outline:2px solid var(--ap-accent);outline-offset:3px}.mode{display:flex;gap:9px;align-items:center;min-height:66px;position:relative;font-size:14px;font-weight:600}.mode ha-icon{--mdc-icon-size:24px;flex:none}.mode.selected,.tab.selected,.button.selected,.photo.selected,.swatch.selected{box-shadow:inset 0 0 0 2px var(--ap-accent);background:color-mix(in srgb,var(--ap-accent) 10%,var(--ap-field))}.mode .check{margin-left:auto;color:var(--ap-accent);--mdc-icon-size:17px}.mode span{overflow-wrap:anywhere}.row{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}.muted{color:var(--secondary-text-color);font-size:13px;margin:0}.switch-row{padding:10px 0;border-bottom:1px solid var(--divider-color)}.switch-row:last-child{border-bottom:0}.switch-row label{flex:1}.switch-row input{width:20px;height:20px;accent-color:var(--ap-accent)}.tabs{display:flex;gap:6px;flex-wrap:wrap}.tab{font-size:13px;padding:9px 11px}.gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px}.photo-wrap{display:grid;gap:4px;min-width:0}.photo{display:grid;gap:6px;padding:5px;text-align:center;min-width:0}.thumb{display:grid;place-items:center;aspect-ratio:3/4;border-radius:7px;background:var(--ap-field);background-size:cover;background-position:center;overflow:hidden}.thumb img{width:100%;height:100%;object-fit:cover}.photo span{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.delete{font-size:12px;min-height:30px;padding:5px}.actions{display:flex;gap:8px;flex-wrap:wrap}.actions .button{flex:1}.status{font-size:13px;color:var(--secondary-text-color);overflow-wrap:anywhere}.error{color:var(--error-color,#dc775c)}.colors{display:grid;gap:10px}.color-select{display:flex;gap:10px;align-items:center}.color-select select{max-width:132px;color:inherit;background:var(--ap-surface);border:1px solid var(--divider-color);border-radius:8px;padding:7px;font:inherit;font-size:12px}.color-select input:disabled{opacity:.55}.color-select input{width:38px;height:34px;padding:0;border:0;background:none;cursor:pointer}.small{min-height:32px;font-size:12px;padding:6px}.label{font-weight:550;font-size:15px}.visually-hidden{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}.reset{background:transparent;color:var(--secondary-text-color)}.picker{display:grid;gap:12px;padding:12px;border:1px solid var(--divider-color);border-radius:12px}.swatch-groups,.swatch-group{display:grid;gap:8px}.swatch-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(75px,1fr));gap:6px}.swatch{display:grid;align-items:center;justify-items:center;gap:5px;text-align:center;padding:7px 3px;font-size:11px}.swatch i{width:30px;height:30px;border:1px solid color-mix(in srgb,currentColor 35%,transparent);border-radius:50%;display:block}.sv-field{position:relative;aspect-ratio:1.55;border-radius:12px;touch-action:none;cursor:crosshair;overflow:hidden}.sv-marker{position:absolute;width:18px;height:18px;border:2px solid #fff;box-shadow:0 0 0 1px #0008;transform:translate(-50%,-50%);border-radius:50%;pointer-events:none}.hue{appearance:none;-webkit-appearance:none;width:100%;height:14px;border-radius:8px;background:linear-gradient(to right,red,#ff0,#0f0,#0ff,#00f,#f0f,red);margin:7px 0}.hue::-webkit-slider-thumb{appearance:none;width:23px;height:23px;border:3px solid white;box-shadow:0 0 0 1px #555;border-radius:50%;background:transparent}.hue::-moz-range-thumb{width:18px;height:18px;border:3px solid white;border-radius:50%;background:transparent}.pick-ranges{display:grid;gap:5px}.pick-ranges label{display:grid;grid-template-columns:88px 1fr;align-items:center;gap:8px;font-size:12px}.pick-ranges input{accent-color:var(--ap-accent);width:100%;min-width:0}.color-preview{width:42px;height:32px;border-radius:6px;border:1px solid var(--divider-color)}.pick-value input{font:inherit;color:inherit;background:var(--ap-field);border:1px solid var(--divider-color);border-radius:6px;padding:7px;min-width:0;max-width:120px}.picker h4{margin:0}.pick-value{justify-content:flex-start}@media(max-width:340px){.panel{padding:12px}.grid{grid-template-columns:1fr}}
  `;
  function hsv(hex){
    const c=color(hex)||"#8dff70",[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b);
    let h=d===0?0:v===r?(g-b)/d:v===g?(b-r)/d+2:(r-g)/d+4;
    return [(h*60+360)%360,v?d/v:0,v];
  }
  function fromHSV(h,s,v){
    const c=v*s,x=c*(1-Math.abs(h/60%2-1)),m=v-c,rgb=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
    return "#"+rgb.map(a=>Math.round((a+m)*255).toString(16).padStart(2,"0")).join("");
  }
  function palette(initial,onPick){
    const wrap=el("div","picker"),current=color(initial)||"#8dff70";let [h,s,v]=hsv(current);
    const swatches=el("div","swatch-groups");
    for(const [name,colors] of COLOR_GROUPS){
      const group=el("div","swatch-group"),grid=el("div","swatch-grid");group.append(el("p","muted",name));
      for(const value of colors){const c=value.toLowerCase(),b=btn("",()=>onPick(c),"swatch"+(current.toLowerCase()===c?" selected":""));b.setAttribute("aria-label",value);b.setAttribute("aria-pressed",String(current.toLowerCase()===c));const chip=el("i");chip.style.background=c;b.append(chip,el("span","",value.toUpperCase()));grid.append(b);}
      group.append(grid);swatches.append(group);
    }
    const field=el("div","sv-field"), marker=el("i","sv-marker"), hue=el("input"), hex=el("input"),preview=el("div","color-preview");
    field.setAttribute("role","img");field.setAttribute("aria-label","Sättigung und Helligkeit; alternativ die Regler verwenden.");field.append(marker);
    hue.type="range";hue.min="0";hue.max="359";hue.step="1";hue.value=String(Math.round(h));hue.className="hue";hue.setAttribute("aria-label","Farbton");
    hex.type="text";hex.value=current.toUpperCase();hex.maxLength=7;hex.setAttribute("aria-label","HEX-Farbwert");hex.spellcheck=false;
    const sl=el("input"),vl=el("input");for(const [e,label] of [[sl,"Sättigung"],[vl,"Helligkeit"]]){e.type="range";e.min="0";e.max="100";e.step="1";e.setAttribute("aria-label",label);}
    const update=()=>{const col=fromHSV(h,s,v);field.style.background="linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,hsl("+h+" 100% 50%))";marker.style.left=(s*100)+"%";marker.style.top=((1-v)*100)+"%";preview.style.background=col;hex.value=col.toUpperCase();sl.value=String(Math.round(s*100));vl.value=String(Math.round(v*100));};
    const choose=e=>{const r=field.getBoundingClientRect();s=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));v=Math.max(0,Math.min(1,1-(e.clientY-r.top)/r.height));update();};
    let pointer=null;field.addEventListener("pointerdown",e=>{pointer=e.pointerId;field.setPointerCapture?.(pointer);choose(e);});field.addEventListener("pointermove",e=>{if(pointer===e.pointerId)choose(e);});field.addEventListener("pointerup",e=>{if(pointer===e.pointerId){choose(e);pointer=null;onPick(fromHSV(h,s,v));}});field.addEventListener("pointercancel",()=>{pointer=null;});
    for(const [input,fn] of [[hue,()=>{h=Number(hue.value);}], [sl,()=>{s=Number(sl.value)/100;}],[vl,()=>{v=Number(vl.value)/100;}]]){input.addEventListener("input",()=>{fn();update();});input.addEventListener("change",()=>{fn();onPick(fromHSV(h,s,v));});}
    hex.addEventListener("change",()=>{const val=hex.value.startsWith("#")?hex.value:"#"+hex.value;if(color(val))onPick(val.toLowerCase());else hex.value=fromHSV(h,s,v).toUpperCase();});
    const ranges=el("div","pick-ranges");for(const [input,name] of [[sl,"Sättigung"],[vl,"Helligkeit"]]){const l=el("label","",name);l.append(input);ranges.append(l);}
    const valueRow=el("div","row pick-value");valueRow.append(preview,hex);wrap.append(swatches,el("h4","section-title","Freie Farbauswahl"),field,hue,ranges,valueRow);update();return wrap;
  }
  class AppearanceCard extends HTMLElement {
    static getStubConfig(){return {title:"Darstellung",show_title:true,gallery:[]};}
    static getConfigElement(){return document.createElement(EDITOR);}
    setConfig(c){this._c={...AppearanceCard.getStubConfig(),...c};this.render();}
    set hass(h){this._h=h;runtime.sync(h);this.activate();}
    getCardSize(){return 6;}
    getGridOptions(){return {columns:12,rows:"auto",min_columns:6,min_rows:3};}
    connectedCallback(){this._change=()=>this.render();runtime.listeners.add(this._change);runtime.sync(this._h);this.activate();if(runtime.prefs.mode==="wallpaper")runtime.refreshGallery(true);this.render();}
    activate(){if(this.isConnected&&this._c&&runtime.user&&!runtime.active&&runtime.themes&&makeTheme(runtime.themes,"system",runtime.dark))runtime.save({mode:"system"});}
    disconnectedCallback(){runtime.listeners.delete(this._change);}
    render(){
      if(!this._c)return;
      const root=this.shadowRoot||this.attachShadow({mode:"open"}), p=runtime.prefs, sr=el("style");sr.textContent=CSS_TEXT;
      const wrap=el("div","wrap");
      if(this._c.show_title!==false){const title=el("div","intro");title.append(el("h2","",this._c.title||"Darstellung"),el("span","device","Dieses Gerät"));wrap.append(title);}
      const modes=el("div","grid");
      for(const [v,[label,ic]] of Object.entries(MODES)){
        const b=btn("",()=>runtime.save({mode:v}),"mode"+(p.mode===v?" selected":""));b.setAttribute("aria-pressed",String(p.mode===v));b.append(icon(ic),el("span","",label));if(p.mode===v){const check=icon("mdi:check");check.className="check";b.append(check);}modes.append(b);
      }
      const modePanel=section("Farbschema",modes);
      if(!runtime.active)modePanel.append(el("p","muted","System ist vorausgewählt. Wähle eine Option, um MYHS auf diesem Gerät zu aktivieren."));
      wrap.append(modePanel);
      if(p.mode==="wallpaper"){
        const scheme=el("div","grid");scheme.style.gridTemplateColumns="repeat(3,minmax(0,1fr))";
        for(const [v,label] of [["system","System"],["light","Hell"],["dark","Dunkel"]]){
          const b=btn(label,()=>runtime.save({wallpaperScheme:v}),"button"+(p.wallpaperScheme===v?" selected":""));b.setAttribute("aria-pressed",String(p.wallpaperScheme===v));scheme.append(b);
        }
        wrap.append(section("Wallpaper-Farbschema",scheme));
        const body=el("div","wrap"),tabs=el("div","tabs"),g=el("div","gallery");this.category ||= "own";
        for(const [k,name] of Object.entries(CATEGORIES)){const b=btn(name,()=>{this.category=k;this.render();},"tab"+(this.category===k?" selected":""));b.setAttribute("aria-pressed",String(k===this.category));tabs.append(b);}
        body.append(tabs);
        const items=[...PRESETS,...gallery(this._c.gallery),...runtime.serverImages.map(x=>({...x,url:variantUrl(x.variants,runtime.landscape)})),...runtime.photos.map(x=>({...x,category:"own",url:runtime.urls.get(x.id),local:true}))];
        if(this.category!=="color"){
          const row=el("div","row");
          row.append(el("p","muted",runtime.serverState==="ready"?"Server-Galerie · automatisch nach Bildschirmformat":runtime.serverState==="unavailable"?"Server-Galerie nicht installiert oder erreichbar.":"Server-Galerie wird geprüft …"),btn("Aktualisieren",()=>runtime.refreshGallery(true),"button small"));body.append(row);
        }
        if(this.category==="own"){
          const choose=el("input","visually-hidden");choose.type="file";choose.accept="image/*";
          const camera=el("input","visually-hidden");camera.type="file";camera.accept="image/*";camera.setAttribute("capture","environment");
          let local=runtime.serverState!=="ready"||!runtime.hass?.user?.is_admin;
          const add=async e=>{const f=e.target.files?.[0];if(!f)return;this._status="Bild wird gespeichert …";this.render();try{if(local)await runtime.upload(f);else await runtime.uploadServer(f);this._status=local?"Bild auf diesem Gerät gespeichert.":"Bild im Serverordner own gespeichert.";}catch(err){this._status="Bild konnte nicht gespeichert werden: "+err.message;}this.render();};
          choose.addEventListener("change",add);camera.addEventListener("change",add);
          const actions=el("div","actions");
          const serverReady=runtime.serverState==="ready"&&runtime.hass?.user?.is_admin;
          if(serverReady){const pick=btn("Auf Server hochladen",()=>{local=false;choose.click();}),cam=btn("Kamera",()=>{local=false;camera.click();});actions.append(pick,cam);}
          actions.append(btn("Nur dieses Gerät",()=>{local=true;choose.click();}));body.append(actions,choose,camera);
          if(serverReady)body.append(el("p","muted","Serverbilder landen in www/wallpapers/own. Alle /local-Dateien sind ohne HA-Anmeldung abrufbar. Keine vertraulichen Fotos hochladen."));
          else body.append(el("p","muted","Server-Upload benötigt MYHS Wallpapers und ein Administratorkonto."));
          const b=btn("Theme-Hintergrund",()=>runtime.save({wallpaper:"theme"}),"button"+(p.wallpaper==="theme"?" selected":""));body.append(b);
        }
        for(const x of items.filter(x=>x.category===this.category)){
          const item=el("div","photo-wrap");const b=btn("",()=>runtime.save({wallpaper:x.id,mode:"wallpaper",variants:x.variants||{}}),"photo"+(x.id===p.wallpaper?" selected":""));b.setAttribute("aria-pressed",String(x.id===p.wallpaper));const thumb=el("div","thumb");
          if(x.background)thumb.style.background=x.background;else if(x.url){const img=el("img");img.loading="lazy";img.alt=x.name;img.src=x.url;thumb.append(img);}
          b.append(thumb,el("span","",x.name));item.append(b);
          if(x.local||(x.filename&&runtime.hass?.user?.is_admin))item.append(btn("Entfernen",async()=>{if(x.filename&&!window.confirm("Dieses Bild vom Server für alle Geräte entfernen?"))return;try{if(x.local)await runtime.remove(x.id);else await runtime.removeServer(x);}catch(e){this._status=e.message;this.render();}},"button delete"));
          g.append(item);
        }
        if(this.category==="color"){const initial=p.wallpaper.startsWith("solid:")?p.wallpaper.slice(6):"#495c4a";body.append(palette(initial,c=>runtime.save({wallpaper:"solid:"+c,mode:"wallpaper"})));}else body.append(g);if(!g.children.length && this.category!=="own" && this.category!=="color")body.append(el("p","muted","Keine Bilder im passenden Serverordner. Alternativ Bild-URLs im visuellen Editor hinterlegen."));
        if(runtime.photoError)body.append(el("p","status error",runtime.photoError));if(this._status)body.append(el("p","status",this._status));
        wrap.append(section("Hintergrundbild",body));
      }
      const headers=el("div","grid");for(const [v,n] of [["neutral","Neutral"],["accent","Akzentfläche"]]){
        const b=btn(n,()=>runtime.save({header:v}),"button"+(p.header===v?" selected":""));b.disabled=p.mode==="wallpaper";b.setAttribute("aria-pressed",String(p.header===v));headers.append(b);
      }
      const header=section("Kopfleiste",headers);if(p.mode==="wallpaper")header.append(el("p","muted","Bei Hintergrundbildern bleibt die Kopfleiste neutral."));wrap.append(header);
      const colors=el("div","colors");
      for(const [key,label] of [["headerColor","Suchbutton"],["navbarColor","Navbar"]]){
        const r=el("div","row"), left=el("span","label",label),right=el("div","color-select"),input=el("input");input.type="color";const kind=key==="headerColor"?"header":"navbar",sourceKey=kind+"Source";input.value=runtime.accent(kind)||themeAccent(runtime.theme?.values,kind);input.setAttribute("aria-label",label+"-Farbe");
        input.addEventListener("change",()=>runtime.save({[key]:input.value,[sourceKey]:"custom"}));
        const source=el("select");source.setAttribute("aria-label",label+" Farbmodus");for(const [v,n] of [["auto","Automatisch"],["theme","Theme-Farbe"],["custom","Individuell"]]){const opt=el("option","",n);opt.value=v;source.append(opt);}source.value=p[sourceKey];source.addEventListener("change",()=>runtime.save({[sourceKey]:source.value,[key]:source.value==="custom"?(p[key]||input.value):p[key]}));input.disabled=p[sourceKey]!=="custom";right.append(source,input);r.append(left,right);colors.append(r);if(p[sourceKey]==="custom"){const toggle=btn(this.colorTarget===kind?"Farbauswahl schließen":"Vorlagen & Farbauswahl",()=>{this.colorTarget=this.colorTarget===kind?null:kind;this.render();},"button small");colors.append(toggle);if(this.colorTarget===kind)colors.append(palette(input.value,c=>runtime.save({[key]:c,[sourceKey]:"custom"})));}
      }
      const palette=section("Akzentfarben",colors);palette.append(el("p","muted","Automatisch verwendet die Farbe des Hintergrundbildes, wenn verfügbar; sonst die Theme-Farbe."));wrap.append(palette);
      const switches=el("div");for(const [key,label] of [["simple","Schlichte Darstellung"],["snow","Schneeeffekt"]]){
        const row=el("div","row switch-row"),id="ap-"+key,l=el("label","",label),c=el("input");l.htmlFor=id;c.id=id;c.type="checkbox";c.checked=p[key];c.addEventListener("change",()=>runtime.save({[key]:c.checked}));row.append(l,c);switches.append(row);
      }
      wrap.append(section("Weitere Optionen",switches));
      if(runtime.missing)wrap.append(el("p","status error","MYHS-Theme fehlt. Installiere MYHS Light, System, Dark und Wallpaper und lade die Themes neu."));
      if(runtime.error)wrap.append(el("p","status error",runtime.error));
      wrap.append(btn("Darstellung auf System zurücksetzen",()=>runtime.reset(),"button reset"),el("p","muted","Die Auswahl bleibt auf diesem Gerät. Serverbilder sind geräteübergreifend verfügbar; lokale Fotos bleiben im Browser."));
      root.replaceChildren(sr,wrap);
    }
  }
  class AppearanceEditor extends HTMLElement {
    setConfig(c){this._c={...AppearanceCard.getStubConfig(),...c};this.render();}
    set hass(h){this._h=h;}
    update(patch,draw=false){this._c={...this._c,...patch};this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._c},bubbles:true,composed:true}));if(draw)this.render();}
    render(){
      if(!this._c)return;
      const root=this.shadowRoot||this.attachShadow({mode:"open"}),s=el("style");s.textContent=":host{display:block;color:var(--primary-text-color)}.fields{display:grid;gap:12px}.field{display:grid;gap:5px}.fields input,.fields select,.fields button{box-sizing:border-box;font:inherit;color:inherit;background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:8px;padding:9px;width:100%}.fields input[type=checkbox]{width:auto}.image{border:1px solid var(--divider-color);border-radius:10px;padding:10px;display:grid;gap:7px}";
      const fields=el("div","fields"),title=el("input");title.value=this._c.title||"Darstellung";title.addEventListener("change",()=>this.update({title:title.value}));const l=el("label","field","Titel");l.append(title);fields.append(l);
      const check=el("input");check.type="checkbox";check.checked=this._c.show_title!==false;check.addEventListener("change",()=>this.update({show_title:check.checked}));const cl=el("label","","Titel auf der Karte anzeigen ");cl.append(check);fields.append(cl,el("strong","","Hintergrundgalerie"));
      const rows=Array.isArray(this._c.gallery)?this._c.gallery:[];
      rows.forEach((g,i)=>{const box=el("div","image");
        for(const [k,label] of [["name","Bildname"],["url","Bild-URL oder /local/…"]]){const field=el("label","field",label),input=el("input");input.value=g[k]||"";input.addEventListener("change",()=>{const current=this._c.gallery||[];this.update({gallery:current.map((x,j)=>j===i?{...x,[k]:input.value}:x)});});field.append(input);box.append(field);}
        const category=el("select");for(const k of ["abstract","nature","cities"]){const o=el("option","",CATEGORIES[k]);o.value=k;category.append(o);}category.value=g.category||"nature";category.addEventListener("change",()=>{const current=this._c.gallery||[];this.update({gallery:current.map((x,j)=>j===i?{...x,category:category.value}:x)});});box.append(category,btn("Bild entfernen",()=>this.update({gallery:this._c.gallery.filter((_,j)=>j!==i)},true)));fields.append(box);
      });
      fields.append(btn("Galeriebild hinzufügen",()=>this.update({gallery:[...(this._c.gallery||[]),{name:"",url:"",category:"nature"}]},true)),el("p","","Ordnerbilder werden durch MYHS Wallpapers automatisch erkannt. Hier können zusätzliche Galerie-URLs eingetragen werden."));
      root.replaceChildren(s,fields);
    }
  }
  if(!customElements.get(EDITOR))customElements.define(EDITOR,AppearanceEditor);
  if(!customElements.get(TAG))customElements.define(TAG,AppearanceCard);
  window.customCards=window.customCards||[];
  if(!window.customCards.some(c=>c.type===TAG))window.customCards.push({type:TAG,name:"MYHS Darstellung",description:"Gerätelokale Themes, Hintergrundbilder und Akzentfarben.",preview:false});
})();
