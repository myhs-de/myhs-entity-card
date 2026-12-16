/*
 * Kachel-Karten für Home Assistant – mit visuellem Editor
 * Ersetzt Tile-Karte + UIX-Style + custom:service-call durch fertige Karten:
 *   custom:kachel-licht     custom:kachel-klima     custom:kachel-audio
 *   custom:kachel-tv        custom:kachel-rollo     custom:kachel-schloss
 *   custom:kachel-schalter  custom:kachel-szene
 */
const VERSION = "1.0.0";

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
  border-radius:var(--ha-card-features-border-radius,var(--ha-border-radius-lg,12px));overflow:hidden;color:var(--primary-text-color);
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
.hint{padding:16px;color:var(--secondary-text-color)}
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
    return { entity: entities.find(ok) || fallback.find(ok) || Object.keys(hass?.states || {}).find(ok) || "" };
  }
  getCardSize() { return 3; }
  getGridOptions() { return { columns: 6, rows: "auto", min_columns: 3 }; }

  setConfig(config) {
    if (!config) throw new Error("Ungültige Konfiguration");
    this._raw = config;
    this._c = { ...LOOK, ...this.constructor.defaults, ...config };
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
    const area = h.areas?.[reg?.area_id || dev?.area_id];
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
  _name(st) { return this._c.name || st.attributes.friendly_name || st.entity_id; }

  /* --- Aufbau (einmalig) --- */
  _build() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${CSS}</style><ha-card><div class="tap"><ha-ripple></ha-ripple></div>
      <div class="content"><div class="icon"></div><div class="info"><div class="name"></div><div class="state"></div></div></div>
      <div class="buttons"></div></ha-card>`;
    const $ = (s) => root.querySelector(s);
    this._card = $("ha-card");
    this._e = { tap: $(".tap"), icon: $(".icon"), name: $(".name"), state: $(".state"), buttons: $(".buttons"), ripple: $("ha-ripple") };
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
    s.setProperty("--k-btn", `${c.button_height}px`);
    const tappable = this._has("tap_action") || this._has("hold_action");
    e.tap.classList.toggle("on", tappable);
    e.ripple.disabled = !tappable;
    if (tappable) { e.tap.tabIndex = 0; e.tap.setAttribute("role", "button"); }
    else { e.tap.removeAttribute("tabindex"); e.tap.removeAttribute("role"); }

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
    e.name.textContent = name;
    e.state.textContent = c.show_state ? this.stateText(st) : "";
    e.state.hidden = !c.show_state;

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
    if (this._iconKind !== kind) {
      this._iconKind = kind;
      const el = document.createElement(kind === "temp" ? "div" : kind);
      if (kind === "temp") el.className = "temp";
      if (kind === "img") el.alt = "";
      box.style.justifyContent = kind === "temp" ? "flex-start" : "";
      box.style.width = kind === "temp" ? "auto" : "";
      box.style.marginLeft = kind === "temp" ? "8px" : "";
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
      this._e.buttons.replaceChildren(...list.map((b, i) => (b.options ? this._makeSource(i) : this._makeButton(i, b))));
    }
    this._defs = list;
    list.forEach((b, i) => {
      const el = this._e.buttons.children[i];
      if (b.options) return this._fillSource(el, b);
      if (b.icon) { if (el.firstChild.icon !== b.icon) el.firstChild.icon = b.icon; }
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
    this._press(el,
      () => { this.haptic("light"); this._defs[i].tap(); },
      () => { this.haptic("medium"); this._defs[i].hold(); },
      () => !!this._defs[i].hold);
    return el;
  }
  _makeSource(i) {
    const el = document.createElement("div");
    el.className = "source";
    el.innerHTML = `<span></span><ha-icon icon="mdi:chevron-down"></ha-icon><select></select>`;
    const sel = el.querySelector("select");
    sel.addEventListener("change", () => { if (sel.value) { this.haptic("light"); this._defs[i].choose(sel.value); } });
    return el;
  }
  _fillSource(el, b) {
    const sel = el.querySelector("select"), sig = JSON.stringify(b.options);
    el.querySelector("span").textContent = b.value || b.label;
    sel.setAttribute("aria-label", b.label);
    if (el._sig !== sig) {
      el._sig = sig;
      const head = new Option(b.label, "");
      head.disabled = true;
      sel.replaceChildren(head, ...b.options.map((o) => new Option(o, o)));
    }
    sel.value = b.options.includes(b.value) ? b.value : "";
  }
}

/* ======================================================================= */
/*  Karten                                                                 */
/* ======================================================================= */
class KachelLicht extends KachelBase {
  static domains = ["light"];
  static color = "yellow";
  static defaults = { state_content: ["state", "brightness"], button_icon: "mdi:brightness-6" };
  static schema() { return [{ name: "button_icon", selector: { icon: {} } }]; }
  buttons(st) {
    return [{ id: "t", icon: this._c.button_icon, label: "Ein/Aus", tap: () => this.call("light.toggle", {}, { entity_id: st.entity_id }) }];
  }
}

class KachelSchalter extends KachelBase {
  static domains = ["switch", "input_boolean", "automation", "fan", "siren", "humidifier"];
  static color = "green";
  static defaults = { state_content: ["state"], button_icon: "mdi:power" };
  static schema() { return [{ name: "button_icon", selector: { icon: {} } }]; }
  buttons(st) {
    return [{ id: "t", icon: this._c.button_icon, label: "Ein/Aus",
      tap: () => this.call(`${domainOf(st.entity_id)}.toggle`, {}, { entity_id: st.entity_id }) }];
  }
}

class KachelSzene extends KachelBase {
  static domains = ["script", "scene", "button", "input_button", "automation"];
  static color = "amber";
  static defaults = { state_content: ["area_name"], button_text: "Starten", allow_stop: false };
  static schema() {
    return [{ type: "grid", name: "", schema: [
      { name: "button_text", selector: { text: {} } },
      { name: "allow_stop", selector: { boolean: {} } }] }];
  }
  buttons(st) {
    const id = { entity_id: st.entity_id }, d = domainOf(st.entity_id);
    const stop = this._c.allow_stop && d === "script" && st.state === "on";
    const svc = d === "automation" ? "automation.trigger" : d.endsWith("button") ? `${d}.press` : `${d}.turn_on`;
    const text = stop ? "Stoppen" : this._c.button_text;
    return [{ id: "s", text, label: text, disabled: st.state === "unavailable", dim: st.state === "unavailable",
      tap: () => this.call(stop ? "script.turn_off" : svc, {}, id) }];
  }
}

class KachelRollo extends KachelBase {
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
  static domains = ["media_player"];
  static color = "cyan";
  static defaults = { state_content: ["state", "volume_level"], source_when_idle: true,
    play_icon: "mdi:play", pause_icon: "mdi:pause", down_icon: "mdi:volume-minus", up_icon: "mdi:volume-plus" };
  static schema(c, hass) {
    const list = hass?.states[c.entity]?.attributes.source_list || [];
    return [
      { name: "source_when_idle", selector: { boolean: {} } },
      ...(c.source_when_idle !== false && list.length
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
    if (st.state === "idle" && c.source_when_idle && all.length) {
      return [{ id: "src", options: c.sources?.length ? c.sources : all, value: st.attributes.source, label: "Quelle",
        choose: (source) => this.call("media_player.select_source", { source }, { entity_id: c.entity }) }];
    }
    const ids = [...new Set([lead, ...(c.extra_entities || [])])];
    const id = { entity_id: ids.length > 1 ? ids : ids[0] };
    const play = this.is(lead) === "playing", vol = this.attr(lead, "volume_level");
    return [
      { id: "p", icon: play ? c.pause_icon : c.play_icon, label: play ? "Pause" : "Wiedergabe", tap: () => this.call("media_player.media_play_pause", {}, id) },
      { id: "-", icon: c.down_icon, label: "Leiser", dim: !play || vol === 0, tap: () => this.call("media_player.volume_down", {}, id) },
      { id: "+", icon: c.up_icon, label: "Lauter", dim: !play || vol === 1, tap: () => this.call("media_player.volume_up", {}, id) }];
  }
}

class KachelTv extends KachelBase {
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
  static domains = ["climate"];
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
    const parts = [typeof t === "number" ? this._hass.formatEntityAttributeValue(st, "temperature") : "",
      this._c.mode_entity ? this._mode() : this._hass.formatEntityState(st)];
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
  control_entity: "Leer lassen = die Entität dieser Karte. Play/Pause und Lautstärke richten sich nach diesem Lautsprecher.",
  sources: "Leer lassen = alle Quellen.",
  stages: "Reihenfolge ist durch Ziehen änderbar. Tipp auf + geht eine Stufe weiter, − eine zurück.",
  mode_entity: "Leer lassen = − und + verstellen die Soll-Temperatur.",
  remote_device: "Leer lassen = keine Kanal-Buttons.",
};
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

  async _render() {
    if (!this._config || !this._hass || !this.card) return;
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
    return { ...this._base(), ...this._config, ...this.card.editorData?.(this._config, this._hass) };
  }
  _schema() {
    const K = this.card, c = this._config;
    return [
      { name: "entity", required: true, selector: { entity: { domain: K.domains } } },
      { type: "grid", name: "", schema: [{ name: "name", selector: { text: {} } }, { name: "icon", selector: { icon: {} } }] },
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
          ...["show_state", "show_picture", "glow", "haptic"].map((name) => ({ name, selector: { boolean: {} } })),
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
      if (k in base && same(v, base[k])) continue;
      if (k in auto && !(k in this._config) && same(v, shown[k])) continue;   // nur automatisch erkannt
      if (k === "color" && v === "auto") continue;
      if (k === "scripts") {
        const own = Object.fromEntries(Object.entries(v).filter(([m, s]) => s && s !== climateScript({ ...value, scripts: {} }, this._hass, m)));
        if (Object.keys(own).length) out.scripts = own;
        continue;
      }
      out[k] = v;
    }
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
  ["kachel-tv", KachelTv, "Kachel Fernseher / Receiver", "Ein/Aus, Quellen und Kanal hoch/runter"],
  ["kachel-rollo", KachelRollo, "Kachel Beschattung", "Hoch und Runter, Tipp während der Fahrt stoppt"],
  ["kachel-schloss", KachelSchloss, "Kachel Türschloss", "Verriegeln und Entriegeln"],
  ["kachel-schalter", KachelSchalter, "Kachel Schalter", "Steckdose, Schalter oder Automation"],
  ["kachel-szene", KachelSzene, "Kachel Szene / Skript", "Szene oder Skript starten"],
]) {
  define(type, cls);
  if (!window.customCards.some((c) => c.type === type)) window.customCards.push({ type, name, description, preview: true });
}
console.info(`%c KACHEL-KARTEN %c ${VERSION} `, "background:#4caf50;color:#fff;border-radius:3px 0 0 3px", "background:#333;color:#fff;border-radius:0 3px 3px 0");
