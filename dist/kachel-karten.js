/*
 * Kachel-Karten für Home Assistant – mit visuellem Editor
 * Ersetzt Tile-Karte + UIX-Style + custom:service-call durch fertige Karten:
 *   custom:kachel-licht     custom:kachel-klima     custom:kachel-audio
 *   custom:kachel-tv        custom:kachel-rollo     custom:kachel-schloss
 *   custom:kachel-schalter  custom:kachel-szene     custom:kachel-player (breit)
 *   custom:kachel-toggle    custom:kachel-sensor    custom:kachel-verlauf
 */
const VERSION = "1.7.0";

/* ---------- Farben: zuerst die eigene Palette aus dem Theme, sonst Ersatzwert ---------- */
const COLORS = {
  yellow: ["Gelb", "255,193,7"],
  amber: ["Amber", "255,160,0"],
  orange: ["Orange", "255,112,32"],
  red: ["Rot", "244,67,54"],
  pink: ["Pink", "233,30,99"],
  purple: ["Lila", "146,107,199"],
  blue: ["Blau", "33,150,243"],
  cyan: ["Türkis", "0,188,212"],
  green: ["Grün", "76,175,80"],
  light_green: ["Hellgrün", "139,195,74"],
};
const rgbOf = (c) => `var(--custom_rgb_${c}, ${COLORS[c][1]})`;
const colorOf = (c) => `var(--custom_${c}, rgb(${rgbOf(c)}))`;

const GONE = ["unavailable", "unknown"];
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
  return s !== "off";
}

function themeColor(st) {
  if (st.state === "unavailable") return "var(--state-unavailable-color)";
  const d = domainOf(st.entity_id), a = isActive(st) ? "active" : "inactive";
  return `var(--state-${d}-${slug(st.state)}-color, var(--state-${d}-${a}-color, var(--state-${a}-color)))`;
}

/* ---------- Standardwerte ---------- */
const LOOK = {
  layout: "vertical", headline: "name", show_area: false, corner: "none", compact: true,
  show_picture: true, show_state: true, glow: true, haptic: true,
  icon_size: 28, name_size: 16, state_size: 12, button_height: 42,
};

const CSS = `
:host{display:block;-webkit-tap-highlight-color:transparent}
ha-card{position:relative;display:block;height:fit-content;padding:0;overflow:hidden;border:none;box-shadow:none;outline:none;transition:none;
  background:var(--card-background-color,var(--ha-card-background,#fff))}
ha-card.glow{background:linear-gradient(135deg,rgba(var(--k-rgb),.32) 0%,rgba(var(--k-rgb),.32) 14%,rgba(var(--k-rgb),0) 68%),
  var(--card-background-color,var(--ha-card-background,#fff))}
.tap{position:absolute;inset:0;outline:none}
.tap.on{cursor:pointer}
.tap:focus-visible{box-shadow:inset 0 0 0 2px var(--k-color)}
.content{position:relative;pointer-events:none;display:flex;flex-direction:column;align-items:flex-start;padding:10px 8px}
.icon{display:flex;align-items:center;justify-content:center;width:max(36px,var(--k-icon));height:max(36px,var(--k-icon));
  margin:0 0 0 7px;color:var(--k-color);--mdc-icon-size:var(--k-icon);transition:color .18s ease-in-out;flex:none}
.icon img{width:36px;height:36px;object-fit:cover;border-radius:min(8px,var(--ha-border-radius-sm,4px))}
.temp{font-weight:600;font-size:22px;line-height:1;white-space:nowrap;letter-spacing:-.3px}
.temp small{font-size:.72em;font-weight:600}
.info{width:100%;box-sizing:border-box;padding:0 8px;margin-top:7px;text-align:left}
.info div{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--primary-text-color)}
.name{font-size:var(--k-name);font-weight:600;line-height:var(--ha-line-height-normal,1.6);letter-spacing:.1px}
.state{font-size:var(--k-state);font-weight:var(--ha-font-weight-normal,400);line-height:var(--ha-line-height-condensed,1.2);letter-spacing:.4px}
.buttons{position:relative;display:flex;gap:12px;padding:0 12px 12px;pointer-events:none}
.buttons:empty{display:none}
button,.source{position:relative;flex:1 1 0;min-width:0;height:var(--k-btn);margin:0;padding:0;border:none;background:none;box-sizing:border-box;
  border-radius:calc(var(--ha-card-features-border-radius,var(--ha-border-radius-lg,12px)) - 2px);overflow:hidden;color:var(--primary-text-color);
  display:flex;align-items:center;justify-content:center;font:inherit;font-size:14px;font-weight:500;cursor:pointer;pointer-events:auto;
  touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;--mdc-icon-size:20px;outline:none}
button::before,.source::before{content:"";position:absolute;inset:0;background:var(--disabled-color,#888);opacity:.2;transition:opacity .15s}
button:active::before{opacity:.38}
button:focus-visible,.source:focus-within{box-shadow:inset 0 0 0 2px var(--k-color)}
button>*{position:relative;pointer-events:none}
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
.tight .content{padding-top:9px;padding-bottom:7px}
.tight .info{margin-top:3px}
.tight .corner{top:13px}
/* Beschriftung oben rechts (Raum oder eigener Text) */
.corner{position:absolute;top:14px;right:14px;max-width:calc(100% - 84px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-size:12px;line-height:1.2;letter-spacing:normal;color:var(--primary-text-color);opacity:.6;pointer-events:none}
.corner[hidden],.row .corner,.player .corner{display:none}
/* Schalter Ein/Aus: quadratisch, farbiger Balken links = aus, rechts = ein */
button.toggle,.row button.toggle{--sw:var(--state-inactive-color,#9e9e9e);flex:none;width:var(--k-btn);justify-content:flex-start}
button.toggle.on,.row button.toggle.on{--sw:rgb(var(--k-rgb))}
button.toggle::before{background:var(--sw);opacity:.2;transition:background .18s}
button.toggle .knob{position:absolute;left:4px;top:4px;width:calc(var(--k-btn) * .27);height:calc(100% - 8px);border-radius:6px;background:var(--sw);transition:transform .18s ease-in-out,background .18s ease-in-out}
button.toggle.on .knob{transform:translateX(calc(var(--k-btn) * .73 - 8px))}
/* Auswahl-Button nur mit Symbol (Stimmungen) */
.source.mini{justify-content:center;gap:4px;padding:0 8px}
/* Breite Player-Karte */
.player .content{flex-direction:row;align-items:center;gap:14px;padding:14px 16px 12px}
.player .icon{margin:0;width:64px;height:64px;border-radius:12px;overflow:hidden;--mdc-icon-size:34px;background:rgba(var(--k-rgb),.16)}
.player .icon img{width:100%;height:100%;border-radius:0}
.player .info{flex:1;min-width:0;width:auto;margin:0;padding:0}
.player .sub{font-size:12px;letter-spacing:.4px;opacity:.65;line-height:1.5}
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
.row .source.mini{flex:none;width:var(--k-btn);height:var(--k-btn);padding:0}
.row .source.mini ha-icon:last-of-type{display:none}
/* Kurvenverlauf */
.chart{position:relative;height:calc(var(--k-btn) + 12px);touch-action:pan-y;cursor:pointer;overflow:hidden}
.chart{margin:0 var(--k-b,0) var(--k-b,0)}
.chart.big{height:110px}
.chart svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.chart .line{fill:none;stroke:rgb(var(--k-rgb));stroke-width:2;stroke-linejoin:round;stroke-linecap:round;vector-effect:non-scaling-stroke}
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
.vol input:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 3px rgba(var(--k-rgb),.6)}
/* Horizontal: Symbol + Text links, quadratische Buttons rechts */
.row{display:flex;align-items:center;box-sizing:border-box;height:max(60px,calc(var(--k-btn) + 12px))!important}
.row .content{flex:1;min-width:0;flex-direction:row;align-items:center;padding:0 0 0 10px}
.row .icon{margin:0}
.row .name{font-weight:var(--ha-font-weight-medium,500)}
.row .temp{font-size:18px;letter-spacing:-.6px}
.row .info{flex:1;min-width:0;width:auto;margin:0;padding:0 10px}
.row .buttons{flex:none;gap:8px;padding:0 10px 0 0}
.row button{flex:none;width:var(--k-btn)}
`;

/* ======================================================================= */
/*  Grundkarte                                                             */
/* ======================================================================= */
class KachelBase extends HTMLElement {
  static defaults = {};
  static domains = [];
  static color = "blue";
  static schema() { return []; }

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
    this._c = { ...LOOK, ...this.constructor.defaults, ...config };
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
  iconText() { return undefined; }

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

  contentText(st, content) {
    const h = this._hass, reg = h.entities?.[st.entity_id], dev = h.devices?.[reg?.device_id];
    const area = this.area(st);
    const parts = [].concat(content ?? "state").map((k) => {
      if (k === "state") return h.formatEntityState(st);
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
      return h.formatEntityAttributeValue(st, k);
    }).filter(Boolean);
    return parts.length ? parts.join(" · ") : h.formatEntityState(st);
  }
  area(st) {
    const h = this._hass, reg = h.entities?.[st.entity_id];
    return h.areas?.[reg?.area_id || h.devices?.[reg?.device_id]?.area_id];
  }
  /* Große und kleine Textzeile */
  lines(st) {
    const c = this._c, name = this._name(st), state = c.show_state ? this.stateText(st) : "";
    const room = c.show_area ? this.area(st)?.name : "";
    const [big, small] = c.headline === "state" && state ? [state, name] : [name, state];
    return [big, [small, room && !name.includes(room) && room !== small ? room : ""].filter(Boolean).join(" · ")];
  }
  _name(st) { return this._c.name || st.attributes.friendly_name || st.entity_id; }

  /* --- Aufbau (einmalig) --- */
  _build() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${CSS}</style><ha-card><div class="tap"><ha-ripple></ha-ripple></div>
      <div class="content"><div class="icon"></div><div class="info"><div class="name"></div><div class="state"></div></div></div><div class="corner" hidden></div>
      <div class="buttons"></div></ha-card>`;
    const $ = (s) => root.querySelector(s);
    this._card = $("ha-card");
    this._e = { tap: $(".tap"), icon: $(".icon"), name: $(".name"), state: $(".state"), buttons: $(".buttons"), ripple: $("ha-ripple"), corner: $(".corner") };
    this._press(this._e.tap, () => this._cardAction("tap"), () => this._cardAction("hold"),
      () => this._has("hold_action"));
    this._e.tap.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); this._cardAction("tap"); }
    });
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
    const now = [h.formatEntityState, h.entities, h.areas, ...[c.entity, ...this.watched()].map((id) => this.st(id))];
    if (!force && this._last && now.length === this._last.length && now.every((v, i) => v === this._last[i])) return;
    this._last = now;

    const st = this.st(c.entity), e = this._e, s = this._card.style;
    s.setProperty("--k-icon", `${c.icon_size}px`);
    s.setProperty("--k-name", `${c.name_size}px`);
    s.setProperty("--k-state", this._raw.state_size ? `${c.state_size}px` : "var(--ha-tile-info-secondary-font-size, var(--ha-font-size-s, 12px))");
    s.setProperty("--k-btn", `${this._raw.button_height || (this.wide ? 36 : 42)}px`);
    this._card.classList.toggle("row", this.wide);
    this._card.classList.toggle("tight", !!c.compact && !this.wide);
    const tappable = this._has("tap_action") || this._has("hold_action");
    e.tap.classList.toggle("on", tappable);
    e.ripple.disabled = !tappable;
    if (tappable) { e.tap.tabIndex = 0; e.tap.setAttribute("role", "button"); }
    else { e.tap.removeAttribute("tabindex"); e.tap.removeAttribute("role"); }

    const corner = c.corner === "text" ? c.corner_text : c.corner === "area" && st ? this.area(st)?.name : "";
    e.corner.textContent = corner || "";
    e.corner.hidden = !corner;

    if (!st) {
      this._card.classList.remove("glow");
      s.setProperty("--k-color", "var(--state-unavailable-color, #999)");
      this._icon("ha-icon", { icon: c.icon || "mdi:help-circle-outline" });
      e.name.textContent = c.name || "Keine Entität";
      e.state.textContent = c.entity ? `${c.entity} nicht gefunden` : "Bitte im Editor auswählen";
      e.state.hidden = false;
      this._drawButtons([]);
      return;
    }

    const name = this._name(st), glow = this.glowing(st);
    const key = this.activeColor(st) || c.color;
    const base = COLORS[key] ? key : this.constructor.color;
    s.setProperty("--k-rgb", rgbOf(base));
    s.setProperty("--k-color", COLORS[key]
      ? (isActive(st) || glow ? colorOf(key) : "var(--state-inactive-color)") : themeColor(st));
    this._card.classList.toggle("glow", !!(c.glow && glow));
    e.tap.setAttribute("aria-label", name);
    const [big, small] = this.lines(st);
    e.name.textContent = big;
    e.state.textContent = small;
    e.state.hidden = !small;

    const pic = c.show_picture && (st.attributes.entity_picture_local || st.attributes.entity_picture);
    const txt = this.iconText(st);
    if (txt) this._icon("temp", txt);
    else if (pic) this._icon("img", { src: h.hassUrl ? h.hassUrl(pic) : pic });
    else if (c.icon) this._icon("ha-icon", { icon: c.icon });
    else this._icon("ha-state-icon", { hass: h, stateObj: st });
    this._drawButtons(this.buttons(st).filter(Boolean));
  }

  _icon(kind, props) {
    const box = this._e.icon;
    const sig = kind + this.wide;
    if (this._iconKind !== sig) {
      this._iconKind = sig;
      const el = document.createElement(kind === "temp" ? "div" : kind);
      if (kind === "temp") el.className = "temp";
      if (kind === "img") el.alt = "";
      box.style.justifyContent = kind === "temp" ? "flex-start" : "";
      box.style.width = kind === "temp" && !this.wide ? "auto" : "";
      box.style.marginLeft = kind === "temp" && !this.wide ? "8px" : "";
      box.replaceChildren(el);
    }
    const el = box.firstChild;
    if (kind === "temp") {
      const small = document.createElement("small");
      small.textContent = props[1];
      el.replaceChildren(props[0], small);
    } else if (kind === "img") {
      if (el.getAttribute("src") !== props.src) el.src = props.src;
    } else Object.assign(el, props);
  }

  /* Buttons bleiben im DOM stehen, solange sich ihre Anordnung nicht ändert (kein Flackern) */
  _drawButtons(list) {
    const key = list.map((b) => b.id).join("|");
    if (key !== this._key) {
      this._key = key;
      this._e.buttons.replaceChildren(...list.map((b, i) => (b.options ? this._makeSource(i, b) : this._makeButton(i, b))));
    }
    this._defs = list;
    list.forEach((b, i) => {
      const el = this._e.buttons.children[i];
      el.style.marginLeft = b.push ? "auto" : "";
      if (b.options) return this._fillSource(el, b);
      if (b.toggle) { el.classList.toggle("on", b.on); el.setAttribute("aria-checked", String(b.on)); }
      else if (b.icon) { if (el.firstChild.icon !== b.icon) el.firstChild.icon = b.icon; }
      else if (el.firstChild.textContent !== b.text) el.firstChild.textContent = b.text;
      el.classList.toggle("dim", !!b.dim);
      el.disabled = !!b.disabled;
      el.title = b.label;
      el.setAttribute("aria-label", b.label);
    });
  }
  _makeButton(i, b) {
    const el = document.createElement("button");
    el.type = "button";
    el.append(document.createElement(b.icon ? "ha-icon" : "span"));
    if (b.toggle) { el.className = "toggle"; el.setAttribute("role", "switch"); el.firstChild.className = "knob"; }
    this._press(el,
      () => { this.haptic("light"); this._defs[i].tap(); },
      () => { this.haptic("medium"); this._defs[i].hold(); },
      () => !!this._defs[i].hold);
    return el;
  }
  _makeSource(i, b) {
    const el = document.createElement("div");
    el.className = b.icon ? "source mini" : "source";
    el.innerHTML = `${b.icon ? "<ha-icon></ha-icon>" : "<span></span>"}<ha-icon icon="mdi:chevron-down"></ha-icon><select></select>`;
    const sel = el.querySelector("select");
    sel.addEventListener("change", () => { if (sel.value) { this.haptic("light"); this._defs[i].choose(sel.value); if (b.icon && !b.keep) sel.value = ""; } });
    return el;
  }
  _fillSource(el, b) {
    const sel = el.querySelector("select"), sig = JSON.stringify(b.options);
    if (b.icon) el.firstChild.icon = b.icon;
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
  static defaults = { state_content: ["state", "brightness"], button_icon: "mdi:brightness-6", count_on: false, mood_icon: "mdi:palette-outline" };
  static schema(c) {
    return [
      { name: "button_icon", selector: { icon: {} } },
      { name: "count_on", selector: { boolean: {} } },
      { name: "moods", selector: { entity: { domain: ["scene", "script"], multiple: true } } },
      ...(c.moods?.length ? [{ name: "mood_icon", selector: { icon: {} } }] : [])];
  }
  watched() { return [...this._members(), ...(this._c.moods || [])]; }
  _members() {
    const ids = this._c.count_on ? this.attr(this._c.entity, "entity_id") : undefined;
    return Array.isArray(ids) ? ids : [];
  }
  stateText(st) {
    const ids = this._members();
    if (ids.length && st.state === "on") return `${ids.filter((id) => this.is(id) === "on").length} an`;
    return super.stateText(st);
  }
  buttons(st) {
    const moods = (this._c.moods || []).filter((id) => this.st(id));
    return [
      { id: "t", icon: this._c.button_icon, label: "Ein/Aus", tap: () => this.call("light.toggle", {}, { entity_id: st.entity_id }) },
      !this.wide && moods.length > 0 && { id: "m", icon: this._c.mood_icon, label: "Stimmung", options: moods,
        names: Object.fromEntries(moods.map((id) => [id, this.attr(id, "friendly_name") || id])),
        choose: (id) => this.call(`${domainOf(id)}.turn_on`, {}, { entity_id: id }) }];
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
  static defaults = { state_content: ["state"] };
  static suits(hass, id) { return super.suits(hass, id) && domainOf(id) !== "light"; }
  disconnectedCallback() { clearTimeout(this._wait); this._want = undefined; }
  buttons(st) {
    const gone = GONE.includes(st.state), real = st.state === "on";
    if (this._want === real) { clearTimeout(this._wait); this._want = undefined; }
    const on = this._want ?? real;
    return [{ id: "tg", toggle: true, on, label: `${this._name(st)} ein/aus`, dim: gone, disabled: gone, tap: () => {
      this._want = !on;                 // sofort umschalten; ohne Rückmeldung nach 4 s zurück
      clearTimeout(this._wait);
      this._wait = setTimeout(() => { this._want = undefined; this._update(true); }, 4000);
      this.call(`${domainOf(st.entity_id)}.turn_${on ? "off" : "on"}`, {}, { entity_id: st.entity_id });
      this._update(true);
    } }];
  }
}

/* --- Sensoren und Auswahlfelder --- */
const CLASS_COLORS = { temperature: "orange", humidity: "blue", moisture: "blue", power: "green", energy: "green", battery: "green", current: "green",
  voltage: "green", carbon_dioxide: "light_green", aqi: "light_green", pm25: "light_green", volatile_organic_compounds: "light_green", illuminance: "yellow",
  motion: "pink", occupancy: "pink", presence: "pink", door: "amber", window: "amber", opening: "amber", smoke: "red", gas: "red", problem: "red", safety: "red" };
const numOf = (v) => (v === null || v === "" || v === undefined || !Number.isFinite(+v) ? undefined : +v);

class KachelSensor extends KachelBase {
  static domains = ["sensor", "binary_sensor", "input_select", "select", "input_number", "number", "counter"];
  static defaults = { state_content: ["state"], headline: "state", select_icon: "mdi:format-list-bulleted" };
  static preset(hass, entity) {
    const list = ["input_select", "select"].includes(domainOf(entity));
    return { ...super.preset(hass, entity), ...(list ? { headline: "name" } : {}) };
  }
  static schema(c, hass) {
    if (["input_select", "select"].includes(domainOf(c.entity))) {
      const options = hass?.states[c.entity]?.attributes.options || [];
      return [{ name: "options", selector: { select: { multiple: true, mode: "dropdown", options } } },
        ...(c.layout === "horizontal" ? [{ name: "select_icon", selector: { icon: {} } }] : [])];
    }
    if (domainOf(c.entity) === "binary_sensor") return [];
    const box = { number: { mode: "box", step: "any" } };
    return [{ type: "grid", name: "", schema: [{ name: "warn_below", selector: box }, { name: "warn_above", selector: box }] }];
  }
  connectedCallback() { this.classList.add("fill"); }
  _warn(st) {
    const v = numOf(st.state), lo = numOf(this._c.warn_below), hi = numOf(this._c.warn_above);
    return v !== undefined && ((lo !== undefined && v < lo) || (hi !== undefined && v > hi));
  }
  glowing(st) { return domainOf(st.entity_id) === "binary_sensor" ? st.state === "on" : this._warn(st); }
  activeColor(st) {
    if (this._warn(st)) return "red";
    return COLORS[this._c.color] ? undefined : CLASS_COLORS[st.attributes.device_class] || this.constructor.color;
  }
  buttons(st) {
    const d = domainOf(st.entity_id);
    if (d !== "input_select" && d !== "select") return [];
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
  static defaults = { state_content: ["state"], headline: "state", hours: 24, size: "small" };
  static suits(hass, id) {
    const st = hass?.states[id];
    return super.suits(hass, id) && numOf(st?.state) !== undefined && (!!st.attributes.unit_of_measurement || domainOf(id) !== "sensor");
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
      ...super.schema({ ...c, layout: undefined }, hass)];
  }
  get wide() { return false; }
  get _big() { return this._c?.size === "wide"; }
  get _hours() { return Math.min(8760, Math.max(1, numOf(this._c.hours) || 24)); }
  getGridOptions() { return this._big ? { columns: 12, rows: "auto", min_columns: 6 } : super.getGridOptions(); }

  setConfig(config) { super.setConfig(config); this._span(); if (this.isConnected) this._load(); }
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
    const chart = document.createElement("div"), axis = document.createElement("div");
    chart.className = "chart"; axis.className = "axis";
    chart.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="k-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-opacity=".38"/><stop offset="1" stop-opacity=".02"/></linearGradient></defs><path class="area"/><path class="line"/></svg>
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
    if (this._raws && v !== undefined) this._raws.push([Date.now(), v]);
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
    e.none.hidden = vals.length > 1 || !this._raws;
    e.none.textContent = this._failed ? "Verlauf nicht verfügbar" : "Noch kein Verlauf";
    e.axis.hidden = !this._big || vals.length < 2;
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
      p = pts[Math.min(pts.length - 1, Math.max(0, Math.round(((ev.clientX - box.left) / box.width) * (pts.length - 1))))];
      if (p.v === null) p = undefined;
    }
    e.mark.hidden = e.dot.hidden = !p;
    if (p) {
      e.mark.style.left = e.dot.style.left = `${p.x}%`;
      e.dot.style.top = `${p.y}%`;
      const when = new Date(p.t).toLocaleString(this._hass.locale?.language, this._hours > 24
        ? { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" } : { hour: "2-digit", minute: "2-digit" });
      e.name.textContent = this._fmt(st, p.v);
      e.state.textContent = when;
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
      tap: () => this.call(stop ? "script.turn_off" : svc, {}, id) }];
  }
}

class KachelRollo extends KachelBase {
  static icons = { up_icon: "local:arrow-up-2", down_icon: "local:arrow-down-2" };
  static domains = ["cover"];
  static color = "purple";
  static defaults = { state_content: ["state", "current_position"], glow_when: "closed", up_icon: "mdi:arrow-up", down_icon: "mdi:arrow-down" };
  static schema() {
    return [
      { name: "glow_when", selector: { select: { mode: "dropdown", options: [
        { value: "closed", label: "Geschlossen" }, { value: "open", label: "Offen" }] } } },
      { type: "grid", name: "", schema: [
        { name: "up_icon", selector: { icon: {} } }, { name: "down_icon", selector: { icon: {} } }] }];
  }
  glowing(st) { return st.state === this._c.glow_when; }
  buttons(st) {
    const id = { entity_id: st.entity_id }, pos = st.attributes.current_position;
    const moving = ["opening", "closing"].includes(st.state);
    const top = st.state === "open" && (pos == null || pos >= 100), bottom = st.state === "closed";
    const go = (s) => () => this.call(`cover.${moving ? "stop_cover" : s}`, {}, id);
    return [
      { id: "u", icon: this._c.up_icon, label: moving ? "Stopp" : "Hoch", dim: top, disabled: top, tap: go("open_cover") },
      { id: "d", icon: this._c.down_icon, label: moving ? "Stopp" : "Runter", dim: bottom, disabled: bottom, tap: go("close_cover") }];
  }
}

class KachelSchloss extends KachelBase {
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

class KachelAudio extends KachelBase {
  static icons = { icon: "local:music-note", play_icon: "local:control-play", pause_icon: "local:control-pause", down_icon: "local:volume-down", up_icon: "local:volume-up" };
  static domains = ["media_player"];
  static color = "cyan";
  static defaults = { state_content: ["state", "volume_level"], source_when_idle: true, show_volume: true,
    play_icon: "mdi:play", pause_icon: "mdi:pause", down_icon: "mdi:volume-minus", up_icon: "mdi:volume-plus" };
  static schema(c, hass) {
    const list = hass?.states[c.entity]?.attributes.source_list || [];
    return [
      { name: "show_volume", selector: { boolean: {} } },
      ...(c.layout === "horizontal" ? [] : [{ name: "source_when_idle", selector: { boolean: {} } }]),
      ...(c.layout !== "horizontal" && c.source_when_idle !== false && list.length
        ? [{ name: "sources", selector: { select: { multiple: true, mode: "dropdown", custom_value: true, options: list } } }] : []),
      { type: "expandable", name: "", flatten: true, title: "Gruppe (gemeinsam steuern)", icon: "mdi:speaker-multiple", schema: [
        { name: "control_entity", selector: { entity: { domain: "media_player" } } },
        { name: "extra_entities", selector: { entity: { domain: "media_player", multiple: true } } }] },
      { type: "expandable", name: "", flatten: true, title: "Button-Symbole", icon: "mdi:gesture-tap-button", schema: [
        { type: "grid", name: "", schema: ["play_icon", "pause_icon", "down_icon", "up_icon"].map((name) => ({ name, selector: { icon: {} } })) }] }];
  }
  watched() { return [this._c.control_entity]; }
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
      { id: "-", icon: c.down_icon, label: "Leiser", dim: !play || vol === 0, tap: () => this.call("media_player.volume_down", {}, id) },
      { id: "+", icon: c.up_icon, label: "Lauter", dim: !play || vol === 1, tap: () => this.call("media_player.volume_up", {}, id) }])];
  }
}

/* --- Breite Media-Karte: Cover, Titel, Fortschritt, Titelsprung, Lautstärkeregler --- */
class KachelPlayer extends KachelAudio {
  static fixed = true;                  // immer volle Breite, keine Wahl Kachel/Zeile
  static icons = KachelAudio.icons;
  static defaults = { ...KachelAudio.defaults, icon: "mdi:music", show_area: true, previous_icon: "mdi:skip-previous", next_icon: "mdi:skip-next",
    show_shuffle: true, show_repeat: true, show_album: true,
    volume_style: "buttons", show_skip: false, show_source: true, source_icon: "mdi:radio" };
  static schema(c, hass) {
    const list = hass?.states[c.entity]?.attributes.source_list || [];
    return [
      { name: "favorites", selector: { select: { multiple: true, reorder: true, mode: "dropdown", custom_value: true, options: list } } },
      { type: "grid", name: "", schema: [{ name: "show_shuffle", selector: { boolean: {} } }, { name: "show_repeat", selector: { boolean: {} } }, { name: "show_album", selector: { boolean: {} } }] },
      { name: "volume_style", selector: { select: { mode: "box", options: [
        { value: "buttons", label: "Leiser/Lauter-Buttons" }, { value: "slider", label: "Schieberegler" }] } } },
      { type: "grid", name: "", schema: [{ name: "show_source", selector: { boolean: {} } }, { name: "show_skip", selector: { boolean: {} } }] },
      ...super.schema({ ...c, layout: undefined, source_when_idle: c.show_source }, hass).filter((x) => x.name !== "source_when_idle").map((x) => (x.title !== "Button-Symbole" ? x : { ...x, schema: [
      { type: "grid", name: "", schema: ["play_icon", "pause_icon", "down_icon", "up_icon", "source_icon", ...(c.show_skip ? ["previous_icon", "next_icon"] : [])].map((name) => ({ name, selector: { icon: {} } })) }] }))];
  }
  get wide() { return false; }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 12, rows: "auto", min_columns: 6 }; }
  connectedCallback() {                 // in einer Raster-Karte über alle Spalten gehen
    const box = this.parentElement;
    if (box?.localName === "hui-card") box.style.gridColumn = "1 / -1";
    this._tick();
  }
  disconnectedCallback() { clearInterval(this._timer); this._timer = undefined; }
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
    this._e.state.after(sub);
    const inp = vol.querySelector("input");
    Object.assign(this._e, { seek, time, extra, bar, sub, vol, inp, num: vol.querySelector("span") });
    inp.addEventListener("input", () => { this._drag = true; this._showVol(+inp.value); });
    inp.addEventListener("change", () => {
      this._hold = Date.now() + 1500;   // Regler springt nicht zurück, bis der neue Wert gemeldet ist
      this._drag = false;
      this.haptic("light");
      this._setVol(+inp.value / 100);
    });
  }
  _ids() { return [...new Set([this._c.control_entity || this._c.entity, ...(this._c.extra_entities || [])])]; }
  watched() { return this._ids(); }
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
  buttons(st) {
    const c = this._c, ids = this._ids(), lead = this.st(ids[0]), a = lead?.attributes || {}, feat = a.supported_features || 0;
    const all = { entity_id: ids.length > 1 ? ids : ids[0] }, one = { entity_id: ids[0] };
    const play = lead?.state === "playing", gone = !lead || GONE.includes(lead.state), no = (bit) => !(feat & bit);
    const run = (s, target = one) => () => this.call(`media_player.${s}`, {}, target);
    const list = c.sources?.length ? c.sources : a.source_list || st.attributes.source_list || [];
    const keys = c.show_volume && c.volume_style !== "slider";
    return [
      keys && { id: "-", icon: c.down_icon, label: "Leiser", dim: !play || a.volume_level === 0, disabled: gone, tap: run("volume_down", all) },
      keys && { id: "+", icon: c.up_icon, label: "Lauter", dim: !play || a.volume_level === 1, disabled: gone, tap: run("volume_up", all) },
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
    const title = st && e.name.textContent !== this._name(st);
    const vol = this.attr(this._ids()[0], "volume_level"), keys = this._c.show_volume && this._c.volume_style !== "slider";
    const room = st && this._c.show_area ? this.area(st)?.name : "", own = title ? this._name(st) : "";
    e.sub.textContent = [own, room && !(st && this._name(st).includes(room)) ? room : "", keys && typeof vol === "number" ? `${Math.round(vol * 100)} %` : ""].filter(Boolean).join(" · ");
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
    if (st && !GONE.includes(st.state)) for (const source of c.favorites || []) {
      list.push({ text: source, label: source, on: live && st.attributes.source === source,
        tap: () => this.call("media_player.select_source", { source }, { entity_id: id }) });
    }
    if (live && c.show_shuffle && feat & 32768) list.push({ icon: "mdi:shuffle-variant", label: "Zufallswiedergabe", on: !!a.shuffle,
      tap: () => this.call("media_player.shuffle_set", { shuffle: !a.shuffle }, { entity_id: id }) });
    if (live && c.show_repeat && feat & 262144) {
      const next = { off: "all", all: "one", one: "off" }[a.repeat] || "all";
      list.push({ icon: a.repeat === "one" ? "mdi:repeat-once" : "mdi:repeat", label: "Wiederholen", on: !!a.repeat && a.repeat !== "off",
        tap: () => this.call("media_player.repeat_set", { repeat: next }, { entity_id: id }) });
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
        el.addEventListener("click", (ev) => { ev.stopPropagation(); this.haptic("light"); this._more[i].tap(); });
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
    this._e.seek.hidden = !ok && !live;
    this._e.seek.classList.toggle("live", live);
    this._e.seek.classList.toggle("run", live && st.state !== "paused");
    if (live) {
      this._e.seek.classList.remove("can");
      this._e.time.firstChild.textContent = "Live";
      this._e.time.lastChild.textContent = "";
    }
    if (!ok) return;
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

class KachelTv extends KachelBase {
  static icons = { icon: "local:tv-screen-1", power_icon: "local:onnoff", channel_up_icon: "local:arrow-up-2", channel_down_icon: "local:arrow-down-2" };
  static domains = ["media_player"];
  static color = "blue";
  static defaults = { state_content: ["state", "source"], power_icon: "mdi:power",
    channel_up_icon: "mdi:arrow-up", channel_down_icon: "mdi:arrow-down",
    channel_up_command: "MEDIA_NEXT", channel_down_command: "MEDIA_PREVIOUS" };
  static schema(c, hass) {
    const list = [...(hass?.states[c.entity]?.attributes.source_list || [])];
    return [
      { name: "power_icon", selector: { icon: {} } },
      { type: "expandable", name: "", flatten: true, title: "Quellen-Buttons (wenn eingeschaltet)", icon: "mdi:import", schema: [
        ...[1, 2, 3].map((n) => ({ type: "grid", name: "", schema: [
          { name: `source_${n}`, selector: { select: { mode: "dropdown", custom_value: true, options: list } } },
          { name: `source_${n}_icon`, selector: { icon: {} } }] }))] },
      { type: "expandable", name: "", flatten: true, title: "Kanal hoch/runter (wenn eingeschaltet)", icon: "mdi:remote-tv", schema: [
        { name: "remote_device", selector: { device: { entity: { domain: "remote" } } } },
        { type: "grid", name: "", schema: [
          { name: "channel_up_command", selector: { text: {} } }, { name: "channel_down_command", selector: { text: {} } },
          { name: "channel_up_icon", selector: { icon: {} } }, { name: "channel_down_icon", selector: { icon: {} } }] }] }];
  }
  buttons(st) {
    const c = this._c, id = { entity_id: st.entity_id }, off = TV_OFF.includes(st.state), gone = st.state === "unavailable";
    const cmd = (command) => () => this.call("remote.send_command", { command }, { device_id: [].concat(c.remote_device) });
    return [
      { id: "p", icon: c.power_icon, label: off ? "Einschalten" : "Ausschalten", dim: gone, disabled: gone,
        tap: () => this.call(`media_player.${off ? "turn_on" : "turn_off"}`, {}, id) },
      ...(off ? [] : [1, 2, 3].filter((n) => c[`source_${n}`]).map((n) => ({
        id: `s${n}`, icon: c[`source_${n}_icon`] || "mdi:video-input-hdmi", label: c[`source_${n}`],
        tap: () => this.call("media_player.select_source", { source: c[`source_${n}`] }, id) }))),
      !off && c.remote_device && { id: "cu", icon: c.channel_up_icon, label: "Kanal hoch", tap: cmd(c.channel_up_command) },
      !off && c.remote_device && { id: "cd", icon: c.channel_down_icon, label: "Kanal runter", tap: cmd(c.channel_down_command) }];
  }
}

/* --- Klima / Heizung: Stufen über input_select + Skripte --- */
const OFF_MODES = ["Aus", "Off"];
const CLEAN_MODES = ["Reinigen"];
const DEFAULT_ORDER = ["Nacht", "Essen", "Fernsehen", "Eco", "Komfort"];

function climateStages(c, hass) {
  if (c.stages?.length) return c.stages;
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
  static defaults = { minus_icon: "mdi:minus", plus_icon: "mdi:plus", off_mode: "Aus", temperature_as_icon: false };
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
    return [a, b === "0" ? "°" : `,${b}°`];
  }
  _run(mode) {
    const script = climateScript(this._c, this._hass, mode), id = { entity_id: this._c.entity };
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

/* ======================================================================= */
/*  Visueller Editor                                                       */
/* ======================================================================= */
const LABELS = {
  options: "Nur diese Optionen anbieten", select_icon: "Button-Symbol", warn_below: "Warnen unter", warn_above: "Warnen über",
  size: "Größe", hours: "Zeitraum",
  volume_style: "Lautstärke", show_source: "Quellen-Button", show_skip: "Titel zurück/weiter", source_icon: "Symbol Quelle",
  show_album: "Album anzeigen",
  compact: "Kompakte Höhe",
  corner: "Oben rechts anzeigen", corner_text: "Text oben rechts",
  favorites: "Lieblingssender (Schnellwahl)", show_shuffle: "Zufallswiedergabe", show_repeat: "Wiederholen",
  headline: "Textaufbau", show_area: "Raum anzeigen", count_on: "Anzahl eingeschalteter Lichter zeigen",
  moods: "Stimmungen (Szenen/Skripte)", mood_icon: "Symbol Stimmungen", previous_icon: "Symbol Zurück", next_icon: "Symbol Weiter",
  layout: "Anordnung", show_volume: "Leiser/Lauter anzeigen",
  entity: "Entität", name: "Name", icon: "Symbol", color: "Farbe", state_content: "Zustandsanzeige",
  tap_action: "Beim Antippen", hold_action: "Beim Gedrückthalten",
  show_picture: "Bild statt Symbol (falls vorhanden)", show_state: "Zustand anzeigen", glow: "Farbverlauf, wenn aktiv",
  haptic: "Haptisches Feedback", icon_size: "Symbolgröße", name_size: "Schriftgröße Name",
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
const LISTS = ["extra_entities", "sources", "favorites", "moods", "stages"];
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
        this._form.computeLabel = (s) => LABELS[s.name] ?? s.title ?? s.name;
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
  _base() { return { ...LOOK, ...this.card.defaults }; }
  _data() {
    const size = this._config.layout === "horizontal" ? { button_height: 36 } : {};
    const data = { ...this._config };
    for (const k of LISTS) {              // halbfertiger Code: Einzelwert statt Liste
      if (k in data && !Array.isArray(data[k])) data[k] = data[k] ? [data[k]] : [];
    }
    if (typeof data.hours === "number") data.hours = String(data.hours);
    const base = this._base();
    if (typeof base.hours === "number") base.hours = String(base.hours);
    return { ...base, ...size, ...data, ...this.card.editorData?.(this._config, this._hass) };
  }
  _schema() {
    const K = this.card, c = this._config;
    return [
      { name: "entity", required: true, selector: { entity: { domain: K.domains } } },
      { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
      ...(K.fixed ? [] : [{ name: "headline", selector: { select: { mode: "box", options: [
        { value: "name", label: "Name groß" }, { value: "state", label: "Zustand groß" }] } } },
      ...(K.noRow ? [] : [{ name: "layout", selector: { select: { mode: "box", options: [
        { value: "vertical", label: "Kachel (Buttons unten)" }, { value: "horizontal", label: "Zeile (Buttons rechts)" }] } } }])]),
      ...(K.fixed || c.layout === "horizontal" ? [] : [
        { name: "corner", selector: { select: { mode: "dropdown", options: [
          { value: "none", label: "Nichts" }, { value: "area", label: "Raum (automatisch)" }, { value: "text", label: "Eigener Text" }] } } },
        ...(c.corner === "text" ? [{ name: "corner_text", selector: { text: {} } }] : [])]),
      ...K.schema(c, this._hass),
      { type: "expandable", name: "", flatten: true, title: "Tippen & Pop-up", icon: "mdi:gesture-tap", schema: [
        { name: "tap_action", selector: { ui_action: { default_action: "none" } } },
        { name: "hold_action", selector: { ui_action: { default_action: "none" } } }] },
      { type: "expandable", name: "", flatten: true, title: "Aussehen", icon: "mdi:palette", schema: [
        { name: "color", selector: { select: { mode: "dropdown", options: [
          { value: "auto", label: "Automatisch (Theme)" },
          ...Object.entries(COLORS).map(([value, [label]]) => ({ value, label }))] } } },
        { name: "state_content", selector: { ui_state_content: {} }, context: { filter_entity: "entity" } },
        { type: "grid", name: "", schema: [
          ...[...(c.layout === "horizontal" ? [] : ["compact"]), "show_state", "show_area", "show_picture", "glow", "haptic"].map((name) => ({ name, selector: { boolean: {} } })),
          { name: "icon_size", selector: px(20, 60) }, { name: "button_height", selector: px(32, 64) },
          { name: "name_size", selector: px(12, 24) }, { name: "state_size", selector: px(10, 20) }] }] }];
  }
  /* Nur speichern, was vom Standard abweicht – so bleibt der YAML-Code kurz */
  _changed(value) {
    const base = this._base(), auto = this.card.editorData?.(value, this._hass) || {};
    const shown = this._data(), out = {};
    const order = [...new Set(["type", ...Object.keys(this._config), ...Object.keys(value)])].filter((k) => k in value);
    for (const k of order) {
      const v = value[k];
      if (v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length && k !== "state_content")) continue;
      const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      if (k in base && same(v, base[k]) && k !== "button_height") continue;
      if (k === "button_height" && !(k in this._config) && same(v, shown[k])) continue;
      if (k in auto && !(k in this._config) && same(v, shown[k])) continue;   // nur automatisch erkannt
      if (k === "color" && v === "auto") continue;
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
const define = (tag, cls) => { if (!customElements.get(tag)) customElements.define(tag, cls); };
define("kachel-karten-editor", KachelEditor);
window.customCards = window.customCards || [];
for (const [type, cls, name, description] of [
  ["kachel-licht", KachelLicht, "Kachel Licht", "Licht mit Ein/Aus-Button und Helligkeit"],
  ["kachel-klima", KachelKlima, "Kachel Klima / Heizung", "Modus-Stufen mit − und +"],
  ["kachel-audio", KachelAudio, "Kachel Audio", "Play/Pause, Lautstärke und Quellenauswahl"],
  ["kachel-player", KachelPlayer, "Kachel Player (breit)", "Cover, Titel, Fortschritt und Lautstärkeregler über die volle Breite"],
  ["kachel-tv", KachelTv, "Kachel Fernseher / Receiver", "Ein/Aus, Quellen und Kanal hoch/runter"],
  ["kachel-rollo", KachelRollo, "Kachel Beschattung", "Hoch und Runter, Tipp während der Fahrt stoppt"],
  ["kachel-schloss", KachelSchloss, "Kachel Türschloss", "Verriegeln und Entriegeln"],
  ["kachel-schalter", KachelSchalter, "Kachel Schalter", "Steckdose, Schalter oder Automation"],
  ["kachel-toggle", KachelToggle, "Kachel Toggle", "Schalter für Ein/Aus unten links"],
  ["kachel-sensor", KachelSensor, "Kachel Sensor / Auswahl", "Sensorwert mit Warngrenzen oder Auswahlfeld (input_select)"],
  ["kachel-verlauf", KachelVerlauf, "Kachel Verlauf", "Wert mit Kurve, z. B. Temperatur der letzten 24 Stunden"],
  ["kachel-szene", KachelSzene, "Kachel Szene / Skript", "Szene oder Skript starten"],
]) {
  define(type, cls);
  if (!window.customCards.some((c) => c.type === type)) window.customCards.push({ type, name, description, preview: true,
    getEntitySuggestion: (hass, id) => {
      if (!cls.suits(hass, id)) return null;
      const config = { type: `custom:${type}`, ...cls.preset(hass, id) };
      return { config };
    } });
}
console.info(`%c KACHEL-KARTEN %c ${VERSION} `, "background:#4caf50;color:#fff;border-radius:3px 0 0 3px", "background:#333;color:#fff;border-radius:0 3px 3px 0");
