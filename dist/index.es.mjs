Number.isNaN = Number.isNaN || function(s) {
  return typeof s == "number" && isNaN(s);
};
const ht = function(s) {
  const t = (i) => ({ valid: !1, error: i }), e = (i) => {
    if (typeof i == "number" && !Number.isNaN(i))
      return i;
    if (typeof i == "string") {
      const n = i.trim();
      if (!n.length)
        return;
      const r = Number(n);
      if (!Number.isNaN(r))
        return r;
    }
  };
  try {
    if (s == null)
      throw new Error("Length values must either be in % or px");
    if (typeof s == "object" && "value" in s && "type" in s) {
      const r = s, o = e(r.value);
      if (o === void 0)
        throw new Error("Did not find a number in front of px");
      const a = r.type === "percent" ? "percent" : "pixel";
      if (a === "pixel" && o < 0)
        throw new Error("Can not have negative pixel length value");
      return {
        valid: !0,
        value: o,
        type: a
      };
    }
    if (typeof s == "number") {
      if (s < 0)
        throw new Error("Can not have negative pixel length value");
      return {
        valid: !0,
        value: s,
        type: "pixel"
      };
    }
    const i = String(s).trim();
    if (!i.length)
      throw new Error("Length values must either be in % or px");
    if (i.endsWith("%")) {
      const r = e(i.slice(0, -1));
      if (r === void 0)
        throw new Error("Did not find a number in front of % sign");
      return {
        valid: !0,
        value: r,
        type: "percent"
      };
    }
    if (i.toLowerCase().endsWith("px")) {
      const r = e(i.slice(0, -2));
      if (r === void 0)
        throw new Error("Did not find a number in front of px");
      if (r < 0)
        throw new Error("Can not have negative pixel length value");
      return {
        valid: !0,
        value: r,
        type: "pixel"
      };
    }
    const n = e(i);
    if (n !== void 0) {
      if (n < 0)
        throw new Error("Can not have negative pixel length value");
      return {
        valid: !0,
        value: n,
        type: "pixel"
      };
    }
    throw new Error("Length values must either be in % or px");
  } catch (i) {
    const n = i instanceof Error ? i.message : String(i);
    return t(n);
  }
};
function rt(s, t, e) {
  return s <= t ? t : s >= e ? e : s;
}
function U(s) {
  let t = typeof s == "number" ? s.toString(16) : s;
  return typeof t == "string" && t[0] === "#" && (t = t.substring(1)), parseInt(t, 16);
}
function ct(s, t) {
  const e = t?.parent ?? s.parent ?? null;
  if (!e) throw new Error("No parent");
  const i = () => {
    if (e.width === void 0) throw new Error("Parent has no width");
    s.x = e.width / 2 - s.width / 2;
  }, n = () => {
    if (e.height === void 0) throw new Error("Parent has no height");
    s.y = e.height / 2 - s.height / 2;
  };
  t?.axis ? t.axis === "x" ? i() : t.axis === "y" && n() : (i(), n());
}
const J = (s) => !Number.isFinite(s) || s <= 0 ? 0 : s >= 255 ? 255 : Math.round(s), zt = (s) => Number.isFinite(s) ? s <= 0 ? 0 : s >= 1 ? 1 : s : 1, jt = /^[0-9a-fA-F]+$/, k = (s) => typeof s != "number" || !Number.isFinite(s) ? 0 : s >>> 0 & 16777215, st = (s, t, e, i) => ({
  value: (J(s) << 16 | J(t) << 8 | J(e)) >>> 0,
  alpha: i === void 0 ? 1 : zt(i)
}), Ut = (s) => {
  let t = s.trim();
  if (!t.length)
    throw new TypeError(`Invalid color string: ${JSON.stringify(s)}`);
  if (t.startsWith("#") && (t = t.slice(1)), (t.startsWith("0x") || t.startsWith("0X")) && (t = t.slice(2)), !jt.test(t))
    throw new TypeError(`Invalid hex color string: ${JSON.stringify(s)}`);
  let e, i, n, r;
  switch (t.length) {
    case 3: {
      e = parseInt(t[0] + t[0], 16), i = parseInt(t[1] + t[1], 16), n = parseInt(t[2] + t[2], 16);
      break;
    }
    case 4: {
      e = parseInt(t[0] + t[0], 16), i = parseInt(t[1] + t[1], 16), n = parseInt(t[2] + t[2], 16), r = parseInt(t[3] + t[3], 16) / 255;
      break;
    }
    case 6: {
      e = parseInt(t.slice(0, 2), 16), i = parseInt(t.slice(2, 4), 16), n = parseInt(t.slice(4, 6), 16);
      break;
    }
    case 8: {
      e = parseInt(t.slice(0, 2), 16), i = parseInt(t.slice(2, 4), 16), n = parseInt(t.slice(4, 6), 16), r = parseInt(t.slice(6, 8), 16) / 255;
      break;
    }
    default:
      throw new TypeError(`Hex color must be 3, 4, 6, or 8 digits: ${JSON.stringify(s)}`);
  }
  return st(e, i, n, r);
}, $t = (s) => {
  if (!Number.isFinite(s))
    throw new TypeError(`Invalid color number: ${s}`);
  return { value: k(s), alpha: 1 };
}, Yt = (s) => {
  if (!s || typeof s != "object") return !1;
  const t = s;
  return typeof t.r == "number" && typeof t.g == "number" && typeof t.b == "number";
}, Kt = (s) => Array.isArray(s) && (s.length === 3 || s.length === 4) && s.every((t) => typeof t == "number");
function x(s) {
  if (typeof s == "number")
    return $t(s);
  if (typeof s == "string")
    return Ut(s);
  if (Yt(s))
    return st(s.r, s.g, s.b, s.a);
  if (Kt(s)) {
    const [t, e, i, n] = s;
    return st(t, e, i, s.length === 4 ? n : void 0);
  }
  throw new TypeError(`Unrecognized color input: ${JSON.stringify(s)}`);
}
function $(s) {
  return x(s).value;
}
function N(s) {
  return `#${x(s).value.toString(16).padStart(6, "0")}`;
}
function qt(s, t) {
  return s == null ? x(t) : x(s);
}
function kt(s) {
  return class extends s {
    constructor(...e) {
      super(...e), this.copiedText = "", this.textStates = [], this.currentStateIndex = -1, this.registerHandlers = this.registerHandlers.bind(this), this.unregisterHandlers = this.unregisterHandlers.bind(this), this.onCopy = this.onCopy.bind(this), this.onPaste = this.onPaste.bind(this), this.onCut = this.onCut.bind(this), this.onKeyPress = this.onKeyPress.bind(this), this.onKeyDown = this.onKeyDown.bind(this), this.on("focus", this.registerHandlers), this.on("blur", this.unregisterHandlers);
    }
    /**
     * Emit a cancelable `beforeinput` event for an impending operation.
     * Returns true when the operation may proceed (nothing called
     * `preventDefault()`), matching the DOM `beforeinput` contract.
     */
    dispatchBeforeInput(e, i, n) {
      const r = {
        inputType: e,
        data: i,
        cancelable: !0,
        defaultPrevented: !1,
        preventDefault() {
          this.defaultPrevented = !0;
        },
        nativeEvent: n
      };
      return this.emit("beforeinput", r), !r.defaultPrevented;
    }
    changeStateIndex(e) {
      const i = this.currentStateIndex + e;
      i >= 0 && i < this.textStates.length && (super.change(this.textStates[i]), this.currentStateIndex = i);
    }
    registerHandlers() {
      document.addEventListener("copy", this.onCopy, !0), document.addEventListener("cut", this.onCut, !0), document.addEventListener("paste", this.onPaste, !0), document.addEventListener("keypress", this.onKeyPress, !0), document.addEventListener("keydown", this.onKeyDown, !0);
    }
    unregisterHandlers() {
      document.removeEventListener("copy", this.onCopy, !0), document.removeEventListener("cut", this.onCut, !0), document.removeEventListener("paste", this.onPaste, !0), document.removeEventListener("keypress", this.onKeyPress, !0), document.removeEventListener("keydown", this.onKeyDown, !0);
    }
    onPaste(e) {
      const i = e.clipboardData ? e.clipboardData.getData("text/plain") : this.copiedText;
      this.dispatchBeforeInput("insertFromPaste", i, e) && this.addState(super.replaceSelectedWith(i));
    }
    onCopy(e) {
      e.preventDefault();
      const i = super.getSelectedChars();
      e.clipboardData && e.clipboardData.setData("text/plain", i), this.copiedText = i;
    }
    onCut(e) {
      e.preventDefault();
      const i = super.getSelectedChars();
      e.clipboardData && e.clipboardData.setData("text/plain", i), this.copiedText = i, this.dispatchBeforeInput("deleteByCut", null, e) && this.addState(super.replaceSelectedWith(""));
    }
    onBackspace() {
    }
    onDelete() {
    }
    /** Overridable hook: ArrowUp keydown (multi-line inputs move the caret up a line). */
    onArrowUp(e) {
    }
    /** Overridable hook: ArrowDown keydown (multi-line inputs move the caret down a line). */
    onArrowDown(e) {
    }
    /**
     * Overridable hook: Home keydown. Default moves the caret to the start
     * of the text; multi-line inputs override to go to the line start.
     */
    onHome(e) {
      super.setCursor(0);
    }
    /**
     * Overridable hook: End keydown. Default moves the caret to the end of
     * the text; multi-line inputs override to go to the line end.
     */
    onEnd(e) {
      super.setCursor(this.text.length);
    }
    /**
     * Overridable hook: PageUp keydown. Default jumps to the start of the
     * text; multi-line inputs override to move up one viewport of lines.
     */
    onPageUp(e) {
      super.setCursor(0);
    }
    /**
     * Overridable hook: PageDown keydown. Default jumps to the end of the
     * text; multi-line inputs override to move down one viewport of lines.
     */
    onPageDown(e) {
      super.setCursor(this.text.length);
    }
    onKeyDown(e) {
      const i = e.keyCode ?? e.which, n = e.code;
      if (this.submitKeyCodes.includes(i) || this.submitKeyCodes.includes(n))
        super.submit();
      else if (i == 37 || n === "ArrowLeft") {
        const r = super.getSelectedRange()?.indexes;
        r ? super.setCursor(r.start) : super.moveCursor(-1);
      } else if (i == 39 || n === "ArrowRight") {
        const r = super.getSelectedRange()?.indexes;
        r ? super.setCursor(r.end) : super.moveCursor(1);
      } else if (i == 38 || n === "ArrowUp")
        this.onArrowUp(e);
      else if (i == 40 || n === "ArrowDown")
        this.onArrowDown(e);
      else if (i == 36 || n === "Home")
        this.onHome(e);
      else if (i == 35 || n === "End")
        this.onEnd(e);
      else if (i == 33 || n === "PageUp")
        this.onPageUp(e);
      else if (i == 34 || n === "PageDown")
        this.onPageDown(e);
      else if (i == 8 || n === "Backspace")
        this.dispatchBeforeInput("deleteContentBackward", null, e) && (super.getSelectedRange() ? super.replaceSelectedWith("") : super.removeLeftOfCursor(), this.addState(this.text));
      else if (i == 46 || n === "Delete")
        this.dispatchBeforeInput("deleteContentForward", null, e) && (super.getSelectedRange() ? super.replaceSelectedWith("") : super.removeRightOfCursor(), this.addState(this.text));
      else if (e.ctrlKey || e.metaKey)
        if (i == 90 || n === "KeyZ") {
          const r = e.shiftKey ? 1 : -1;
          this.dispatchBeforeInput(r === 1 ? "historyRedo" : "historyUndo", null, e) && this.changeStateIndex(r);
        } else (i == 65 || n === "KeyA") && (e.preventDefault(), super.selectAll());
    }
    onKeyPress(e) {
      const i = e.keyCode ?? e.which, n = e.code;
      if (!(this.submitKeyCodes.includes(i) || this.submitKeyCodes.includes(n) || this.ignoreKeys.includes(i) || this.ignoreKeys.includes(n) || e.ctrlKey || e.metaKey)) {
        if (i != null) {
          const r = i === 13 ? `
` : String.fromCharCode(i);
          r && (e.preventDefault(), this.dispatchBeforeInput("insertText", r, e) && this.addState(super.replaceSelectedWith(r)));
        } else if (n) {
          const r = [
            "Backspace",
            "Tab",
            "Alt",
            "Pause",
            "CapsLock",
            "Escape",
            "Space",
            "PageUp",
            "PageDown",
            "End",
            "Home",
            "ArrowLeft",
            "ArrowUp",
            "ArrowRight",
            "ArrowDown",
            "Insert",
            "Delete",
            "ContextMenu",
            "NumLock",
            "ScrollLock",
            "PrintScreen",
            "F1",
            "F2",
            "F3",
            "F4",
            "F5",
            "F6",
            "F7",
            "F8",
            "F9",
            "F10",
            "F11",
            "F12"
          ];
          n === "Enter" || e.key === "Enter" ? (e.preventDefault(), this.dispatchBeforeInput("insertText", `
`, e) && this.addState(super.replaceSelectedWith(`
`))) : r.includes(n) ? (e.preventDefault(), this.dispatchBeforeInput("deleteContentBackward", null, e) && this.addState(super.replaceSelectedWith(""))) : e.key && e.key.length === 1 && (e.preventDefault(), this.dispatchBeforeInput("insertText", e.key, e) && this.addState(super.replaceSelectedWith(e.key)));
        }
      }
    }
    addState(e) {
      this.textStates[this.currentStateIndex] !== e && (this.textStates.splice(this.currentStateIndex + 1), this.textStates.push(e), this.currentStateIndex = this.textStates.length - 1);
    }
  };
}
const ut = "__pixiDomLegacyGraphics", ft = "__pixiDomGraphicsCompat", pt = 2, Qt = "__pixiDomGraphicsCompatApplied", tt = Math.PI * 2, gt = 1e-3, Zt = [
  "beginPath",
  "fill",
  "stroke",
  "rect",
  "roundRect",
  "circle",
  "ellipse",
  "poly",
  "star",
  "moveTo",
  "lineTo",
  "arc",
  "arcTo",
  "quadraticCurveTo",
  "bezierCurveTo",
  "closePath"
], V = (s) => typeof s != "number" || !isFinite(s) ? 1 : s < 0 ? 0 : s > 1 ? 1 : s, z = (s, t = 0) => typeof s == "number" && isFinite(s) ? s : t, j = (s, t = 16777215) => typeof s != "number" || !isFinite(s) ? k(t) : k(s), v = (s) => {
  let t = s[ut];
  return t || (t = { legacy: !1, fill: null, stroke: null, line: null, placed: !1, x: 0, y: 0 }, s[ut] = t), t;
}, nt = (s, t) => s > 0 ? Math.min(2048, Math.max(8, Math.ceil(s / 10))) : t, Mt = (s, t, e) => {
  if (t && s.fill({ color: t.color, alpha: t.alpha }), e) {
    const i = { color: e.color, alpha: e.alpha, width: e.width };
    e.alignment !== void 0 && (i.alignment = e.alignment), e.cap !== void 0 && (i.cap = e.cap), e.join !== void 0 && (i.join = e.join), e.miterLimit !== void 0 && (i.miterLimit = e.miterLimit), s.stroke(i);
  }
}, H = (s, t, e) => {
  const i = v(s), n = s.context;
  return i.line = null, i.placed = !1, i.legacy ? (!i.fill && !i.stroke || (n.beginPath(), n[t](...e), Mt(n, i.fill, i.stroke)), s) : (n[t](...e), s);
}, R = (s, t, e, i) => {
  const n = s.instructions;
  let r = t.line;
  return r && r.drawn && n.length !== r.at + r.drawn && (r = null), r || (t.placed || (t.placed = !0, t.x = e, t.y = i), r = { points: [t.x, t.y], closed: !1, fill: t.fill, stroke: t.stroke, at: n.length, drawn: 0 }, t.line = r), r;
}, A = (s, t) => {
  const e = s.instructions;
  t.drawn && (e.length = t.at), t.at = e.length, t.drawn = 0;
  const i = t.points.length >> 1, n = i > 2 ? t.fill : null, r = i > 1 ? t.stroke : null;
  !n && !r || (s.beginPath(), s.poly(t.points, t.closed), Mt(s, n, r), t.drawn = e.length - t.at);
}, mt = (s, t, e, i) => {
  const n = s.context, r = R(n, t, 0, 0), o = r.points;
  t.x = e, t.y = i, !(o[o.length - 2] === e && o[o.length - 1] === i) && (o.push(e, i), A(n, r));
}, yt = (s, t, e, i, n, r, o, a) => {
  if (r === o)
    return;
  !a && o <= r ? o += tt : a && r <= o && (r += tt);
  const l = o - r;
  if (l === 0)
    return;
  const h = s.context, c = e + Math.cos(r) * n, u = i + Math.sin(r) * n, d = R(h, t, c, u), f = d.points;
  (Math.abs(f[f.length - 2] - c) >= gt || Math.abs(f[f.length - 1] - u) >= gt) && f.push(c, u);
  const p = nt(Math.abs(l) * n, Math.ceil(Math.abs(l) / tt) * 40);
  for (let g = 1; g <= p; ++g) {
    const m = r + l * g / p;
    f.push(e + Math.cos(m) * n, i + Math.sin(m) * n);
  }
  t.x = f[f.length - 2], t.y = f[f.length - 1], A(h, d);
}, xt = (s, t, e, i, n, r, o) => {
  const a = t - i, l = s - e, h = r - i, c = n - e, u = Math.abs(a * c - l * h);
  if (u < 1e-8 || o === 0)
    return null;
  const d = a * a + l * l, f = h * h + c * c, p = a * h + l * c, g = o * Math.sqrt(d) / u, m = o * Math.sqrt(f) / u, y = g * p / d, w = m * p / f, b = g * c + m * l, C = g * h + m * a, P = l * (m + y), O = a * (m + y), G = c * (g + w), W = h * (g + w);
  return {
    cx: b + e,
    cy: C + i,
    start: Math.atan2(O - C, P - b),
    end: Math.atan2(W - C, G - b),
    anticlockwise: l * h > c * a
  };
}, Jt = (s) => {
  const t = s?.Graphics?.prototype, e = s?.GraphicsContext?.prototype;
  if (!t || !e)
    return !1;
  if (t[ft] >= pt)
    return !0;
  if (Zt.some((n) => typeof e[n] != "function"))
    return !1;
  t[ft] = pt, t[Qt] = !0;
  const i = typeof t.clear == "function" ? t.clear : null;
  return t.clear = function(...n) {
    const r = v(this);
    return r.legacy = !1, r.fill = null, r.stroke = null, r.line = null, r.placed = !1, i ? i.apply(this, n) : this;
  }, t.beginFill = function(n, r) {
    const o = v(this);
    if (o.legacy = !0, o.line = null, typeof n == "object" && n !== null) {
      const a = n;
      o.fill = {
        color: j(a.color),
        alpha: V(a.alpha ?? r ?? 1)
      };
    } else
      o.fill = {
        color: j(n),
        alpha: V(typeof r == "number" ? r : 1)
      };
    return this;
  }, t.endFill = function() {
    const n = v(this);
    return n.line = null, n.fill = null, this;
  }, t.lineStyle = function(n, r, o, a) {
    const l = v(this);
    if (l.legacy = !0, l.line = null, typeof n == "object" && n !== null) {
      const c = n, u = z(c.width, 0);
      return u <= 0 ? l.stroke = null : l.stroke = {
        width: u,
        color: j(c.color ?? r),
        alpha: V(c.alpha ?? o ?? 1),
        alignment: z(c.alignment ?? a, 0.5),
        cap: c.cap,
        join: c.join,
        miterLimit: typeof c.miterLimit == "number" && isFinite(c.miterLimit) ? c.miterLimit : void 0
      }, this;
    }
    const h = z(n, 0);
    return h <= 0 ? (l.stroke = null, this) : (l.stroke = {
      width: h,
      color: j(r),
      alpha: V(typeof o == "number" ? o : 1),
      alignment: z(a, 0.5)
    }, this);
  }, t.drawRect = function(n = 0, r = 0, o = 0, a = 0) {
    return H(this, "rect", [n, r, o, a]);
  }, t.drawRoundedRect = function(n = 0, r = 0, o = 0, a = 0, l = 0) {
    return H(this, "roundRect", [n, r, o, a, l]);
  }, t.drawCircle = function(n = 0, r = 0, o = 0) {
    return H(this, "circle", [n, r, o]);
  }, t.drawEllipse = function(n = 0, r = 0, o = 0, a = 0) {
    return H(this, "ellipse", [n, r, o, a]);
  }, t.drawPolygon = function(...n) {
    let r = n[0], o = !0;
    return r && !Array.isArray(r) && Array.isArray(r.points) ? (o = r.closePath ?? r.closeStroke ?? r.closed ?? !0, r = r.points) : Array.isArray(r) || (r = n), H(this, "poly", [r, o]);
  }, t.drawStar = function(n = 0, r = 0, o = 5, a = 0, l = 0, h = 0) {
    return H(this, "star", [n, r, o, a, l, h]);
  }, t.moveTo = function(n = 0, r = 0) {
    const o = v(this);
    return o.line = null, o.placed = !0, o.x = n, o.y = r, o.legacy || this.context.moveTo(n, r), this;
  }, t.lineTo = function(n = 0, r = 0) {
    const o = v(this);
    return o.legacy ? (mt(this, o, n, r), this) : (o.placed = !0, o.x = n, o.y = r, this.context.lineTo(n, r), this);
  }, t.arc = function(n, r, o, a, l, h = !1) {
    const c = v(this);
    return c.legacy ? (yt(this, c, n, r, o, a, l, h), this) : (c.placed = !0, c.x = n + Math.cos(l) * o, c.y = r + Math.sin(l) * o, this.context.arc(n, r, o, a, l, h), this);
  }, t.arcTo = function(n, r, o, a, l) {
    const h = v(this);
    if (!h.legacy) {
      const d = h.placed ? xt(h.x, h.y, n, r, o, a, l) : null;
      return h.placed = !0, h.x = d ? d.cx + Math.cos(d.end) * l : n, h.y = d ? d.cy + Math.sin(d.end) * l : r, this.context.arcTo(n, r, o, a, l), this;
    }
    const c = R(this.context, h, n, r).points, u = xt(c[c.length - 2], c[c.length - 1], n, r, o, a, l);
    return u ? yt(this, h, u.cx, u.cy, l, u.start, u.end, u.anticlockwise) : mt(this, h, n, r), this;
  }, t.quadraticCurveTo = function(n, r, o, a, ...l) {
    const h = v(this), c = this.context;
    if (!h.legacy)
      return h.placed = !0, h.x = o, h.y = a, c.quadraticCurveTo(n, r, o, a, ...l), this;
    const u = R(c, h, 0, 0), d = u.points, f = d[d.length - 2], p = d[d.length - 1], g = nt(Math.hypot(n - f, r - p) + Math.hypot(o - n, a - r), 20);
    for (let m = 1; m <= g; ++m) {
      const y = m / g, w = f + (n - f) * y, b = p + (r - p) * y;
      d.push(w + (n + (o - n) * y - w) * y, b + (r + (a - r) * y - b) * y);
    }
    return h.x = o, h.y = a, A(c, u), this;
  }, t.bezierCurveTo = function(n, r, o, a, l, h, ...c) {
    const u = v(this), d = this.context;
    if (!u.legacy)
      return u.placed = !0, u.x = l, u.y = h, d.bezierCurveTo(n, r, o, a, l, h, ...c), this;
    const f = R(d, u, 0, 0), p = f.points, g = p[p.length - 2], m = p[p.length - 1], y = nt(
      Math.hypot(n - g, r - m) + Math.hypot(o - n, a - r) + Math.hypot(l - o, h - a),
      20
    );
    for (let w = 1; w <= y; ++w) {
      const b = w / y, C = 1 - b, P = C * C * C, O = 3 * C * C * b, G = 3 * C * b * b, W = b * b * b;
      p.push(P * g + O * n + G * o + W * l, P * m + O * r + G * a + W * h);
    }
    return u.x = l, u.y = h, A(d, f), this;
  }, t.closePath = function() {
    const n = v(this), r = this.context;
    if (!n.legacy)
      return r.closePath(), this;
    const o = n.line;
    return n.line = null, o && !(o.drawn && r.instructions.length !== o.at + o.drawn) && (o.closed = !0, A(r, o), n.x = o.points[0], n.y = o.points[1]), this;
  }, !0;
}, li = () => {
  const s = typeof PIXI < "u" ? PIXI : null;
  if (!s)
    return;
  const t = s.utils;
  if (t && typeof t.isWebGLSupported == "function" && !t.isWebGLSupported()) {
    const e = s.settings, i = s.ENV;
    e && i && i.CANVAS && (e.PREFER_ENV = i.CANVAS);
  }
}, ot = () => S() < 5 ? new PIXI.loaders.Loader() : new PIXI.Loader(), Lt = () => {
  if (typeof PIXI > "u")
    throw new Error("PIXI is not available in the current environment. Please ensure PIXI is loaded and available globally/ on the window object before calling getPixiLoader.");
  const s = PIXI, t = (e) => e && typeof e.add == "function" && typeof e.load == "function";
  if (t(s.loader))
    return s.loader;
  if (s.Loader) {
    let e = null;
    if (t(s.Loader.shared))
      e = s.Loader.shared;
    else
      try {
        e = new s.Loader();
      } catch {
        e = null;
      }
    if (t(e))
      return s.loader = e, e;
  }
  if (s.loaders?.Loader)
    try {
      const e = new s.loaders.Loader();
      if (t(e))
        return s.loader = e, e;
    } catch {
    }
  if (s.Assets && typeof s.Assets.load == "function") {
    const e = [], n = (() => {
      try {
        return new URL(".", window.location.href).href;
      } catch {
        return window.location.href;
      }
    })(), r = (l) => {
      if (!l || typeof l != "string" || /^(?:[a-z]+:|\/\/)/i.test(l) || l.startsWith("data:") || l.startsWith("blob:"))
        return l;
      try {
        return new URL(l, n).toString();
      } catch {
        return l;
      }
    }, o = (l, h) => {
      if (!l)
        return null;
      if (typeof l == "string") {
        const c = r(l);
        if (h && typeof h == "object" && Object.keys(h).length) {
          const u = { ...h, src: c };
          return u.name && !u.alias && (u.alias = u.name), delete u.name, u;
        }
        return c;
      }
      if (typeof l == "object") {
        const c = { ...l };
        return h && typeof h == "object" && (c.data = h), c.resource && (c.src = r(c.resource), delete c.resource), c.url && (c.src = r(c.url), delete c.url), c.src && (c.src = r(c.src)), !c.src && c.alias && typeof c.alias == "string" && (c.src = r(c.alias)), !c.src && c.name && typeof c.name == "string" && (c.src = r(c.name)), c;
      }
      return l;
    }, a = {
      add(l, h) {
        return e.push({ resource: l, data: h }), a;
      },
      load(l) {
        if (!e.length)
          return typeof l == "function" && l(), a;
        const h = e.map(({ resource: c, data: u }) => o(c, u)).filter(Boolean).map((c) => s.Assets.load(c));
        return e.length = 0, Promise.all(h).catch((c) => {
          console.error("PIXI.Assets load failed", c);
        }).then(() => {
          typeof l == "function" && l();
        }), a;
      }
    };
    return s.loader = a, a;
  }
  throw new Error("Unable to resolve PIXI loader implementation.");
}, wt = (s) => {
  if (!s || typeof PIXI > "u")
    return !1;
  const t = PIXI;
  if (s.type != null && t.RENDERER_TYPE) {
    const e = s.type, i = t.RENDERER_TYPE;
    if (e === i.CANVAS)
      return !1;
    if (e === i.WEBGL || e === i.WEBGL1 || e === i.WEBGL2)
      return !0;
  }
  return t.Renderer && s instanceof t.Renderer ? !(typeof t.CanvasRenderer < "u" && s instanceof t.CanvasRenderer) : t.CanvasRenderer && s instanceof t.CanvasRenderer ? !1 : !!(s.context?.gl || s.gl);
}, bt = (s) => {
  if (!s || typeof PIXI > "u")
    return !1;
  const t = PIXI;
  return s.type != null && t.RendererType ? s.type === t.RendererType.WEBGPU : t.WebGPURenderer && s instanceof t.WebGPURenderer ? !0 : !!s.gpu?.device;
}, _ = (s) => typeof HTMLCanvasElement > "u" ? null : s instanceof HTMLCanvasElement ? s : null, F = (s) => typeof s == "number" && isFinite(s) ? s : void 0, q = (s) => s ? _(s.canvas) ?? _(s.view?.canvas) ?? _(s.view) ?? null : null, Bt = (s) => {
  const t = s?.resolution;
  return typeof t == "number" && isFinite(t) && t > 0 ? t : 1;
}, te = (s, t) => {
  const e = s?.screen, i = F(e?.width), n = F(e?.height);
  if (i && n)
    return { width: i, height: n };
  const r = t ?? q(s), o = Bt(s), a = F(r?.width), l = F(r?.height);
  return {
    width: a ? a / o : 0,
    height: l ? l / o : 0
  };
}, Rt = (s) => {
  const t = Bt(s), e = q(s), i = {
    x: 1,
    y: 1,
    resolution: t,
    screenWidth: 0,
    screenHeight: 0,
    cssWidth: 0,
    cssHeight: 0
  };
  if (!e || typeof e.getBoundingClientRect != "function")
    return i;
  const n = e.getBoundingClientRect(), r = n.width, o = n.height;
  if (!r || !o)
    return i;
  const { width: a, height: l } = te(s, e);
  return !a || !l ? i : {
    x: a / r,
    y: l / o,
    resolution: t,
    screenWidth: a,
    screenHeight: l,
    cssWidth: r,
    cssHeight: o
  };
}, ee = (s, t, e) => {
  const i = q(e);
  if (!i) return { x: s, y: t };
  const n = i.getBoundingClientRect(), r = Rt(e);
  return {
    x: (s - n.left) * r.x,
    y: (t - n.top) * r.y
  };
}, Y = typeof WeakMap < "u" ? /* @__PURE__ */ new WeakMap() : null, At = (s) => {
  if (!Y) return;
  const t = q(s);
  t && Y.set(t, s);
}, ie = (s) => !Y || !s ? null : Y.get(s) ?? null, re = (s) => {
  if (!s) return null;
  const t = typeof s.composedPath == "function" ? s.composedPath() : null;
  if (Array.isArray(t))
    for (const e of t) {
      const i = _(e);
      if (i) return i;
    }
  return _(s.target);
}, ai = async (s = {}) => {
  const t = { ...s }, e = S();
  se();
  const i = t.view ?? t.canvas ?? t.canvasRef ?? null;
  i && (t.view = i), e >= 8 ? t.view && !t.canvas && (t.canvas = t.view) : "canvas" in t && delete t.canvas;
  const n = t.fallbackCanvas ?? null;
  delete t.fallbackCanvas;
  const r = _(n) ?? _(t.view), o = !!t.forceWebgl;
  delete t.forceWebgl;
  const a = !!t.forceWebgpu;
  if (delete t.forceWebgpu, o && a)
    throw new Error("forceWebgl and forceWebgpu are mutually exclusive.");
  if (a && e < 8)
    throw new Error("forceWebgpu requires PIXI v8 or later.");
  const l = t.configureView;
  delete t.configureView;
  const h = t.size || {};
  delete t.size;
  const c = F(h.width) ?? F(t.width), u = F(h.height) ?? F(t.height), d = l === void 0 ? c !== void 0 && u !== void 0 : !!l;
  let f;
  try {
    if (a) {
      const p = PIXI.WebGPURenderer;
      if (!p)
        throw new Error("forceWebgpu was requested, but this PIXI build has no WebGPURenderer.");
      const g = new p();
      f = g.init(t).then(() => g);
    } else
      f = PIXI.autoDetectRenderer(t);
  } catch (p) {
    throw console.error("Failed to create PIXI renderer synchronously", p), p;
  }
  try {
    const p = async (g) => {
      if (!g)
        throw new Error("PIXI failed to return a valid renderer.");
      if (o && !wt(g))
        throw g?.destroy?.(!0), new Error("forceWebgl was requested, but PIXI failed to create a WebGL renderer.");
      if (a && !bt(g))
        throw g?.destroy?.(!0), new Error("forceWebgpu was requested, but PIXI failed to create a WebGPU renderer.");
      if (d && c !== void 0 && u !== void 0 && ne(g, c, u, r), oe(g), o && !wt(g))
        throw g?.destroy?.(!0), new Error("forceWebgl was requested, but PIXI failed to maintain a WebGL renderer.");
      if (a && !bt(g))
        throw g?.destroy?.(!0), new Error("forceWebgpu was requested, but PIXI failed to maintain a WebGPU renderer.");
      return At(g), g;
    };
    if (f && typeof f.then == "function") {
      const g = await f;
      return p(g);
    }
    return p(f);
  } catch (p) {
    throw console.error("Failed to initialize PIXI renderer", p), p;
  }
};
let St = !1;
const se = () => {
  if (St || typeof PIXI > "u")
    return;
  const s = PIXI, t = [s?.Renderer, s?.WebGLRenderer, s?.WebGPURenderer].map((l) => l?.prototype).filter((l) => !!l && typeof l._addSystem == "function");
  if (!t.length)
    return;
  St = !0;
  const e = (l) => {
    if (!l || typeof l != "object")
      return;
    let h = l;
    for (; h; ) {
      const c = Object.getOwnPropertyDescriptor(h, "value");
      if (c)
        return c;
      h = Object.getPrototypeOf(h);
    }
  }, i = (l) => l ? l.get || l.set ? !0 : !!l.value : !1, n = (l) => l ? typeof l != "object" ? !0 : i(e(l)) : !1, r = (l, h) => {
    if (!l || typeof l != "object")
      return {
        index: h,
        name: l?.name ?? "unnamed",
        kind: typeof l,
        hasValueProperty: !1,
        valueKind: "missing"
      };
    const c = e(l), u = !!c, d = !!(c?.get || c?.set), f = {
      index: h,
      name: l.name ?? "unnamed",
      keys: Object.keys(l),
      hasValueProperty: u,
      valueKind: d ? "accessor" : u ? "literal" : "missing"
    };
    return u && !d ? f.valueType = typeof c?.value : d && (f.valueType = "accessor"), f;
  }, o = (l) => {
    if (Array.isArray(l))
      return l.find((h) => !n(h));
  }, a = (l, h) => {
    if (!(!Array.isArray(l) || !h))
      return l.find((c) => c?.name === h);
  };
  for (const l of t) {
    if (!l.__pixiDomPatchedAddSystems && typeof l._addSystems == "function" && (l._addSystems = function(u) {
      let d = u;
      if (Array.isArray(d)) {
        const p = d.filter((m) => !n(m));
        p.length && typeof console < "u" && console.warn("[PixiDom] Filtering invalid PIXI renderer systems", p.map((m, y) => r(m, y))), d = d.filter((m) => n(m));
        const g = d.filter((m) => !n(m));
        g.length && typeof console < "u" && console.warn("[PixiDom] Invalid PIXI renderer systems remain after filtering", g.map((m, y) => r(m, y)));
      } else if (d instanceof Map) {
        let p = !1;
        const g = /* @__PURE__ */ new Map();
        d.forEach((m, y) => {
          n(m) ? g.set(y, m) : p = !0;
        }), p && (d = g);
      } else if (d && typeof d == "object") {
        let p = !1;
        const g = Object.create(Object.getPrototypeOf(d) ?? Object.prototype);
        for (const m of Object.keys(d)) {
          const y = d[m];
          n(y) ? g[m] = y : p = !0;
        }
        p && (d = g);
      }
      const f = Array.isArray(d) ? d : d instanceof Map ? Array.from(d.values()) : d && typeof d == "object" ? Object.keys(d).map((p) => d[p]) : d ? [d] : [];
      for (const p of f) {
        if (!p || typeof p != "object" || !n(p))
          continue;
        const g = e(p);
        let m;
        if (g?.get || g?.set)
          try {
            m = p.value;
          } catch (w) {
            typeof console < "u" && console.warn("[PixiDom] Unable to resolve PIXI renderer system via accessor", {
              entry: r(p),
              error: w
            });
            continue;
          }
        else
          m = g?.value;
        if (!m) {
          typeof console < "u" && console.warn("[PixiDom] Skipping PIXI renderer system without constructor", r(p));
          continue;
        }
        const y = typeof p.name == "string" ? p.name : "";
        this._addSystem(m, y);
      }
      return this;
    }, Object.defineProperty(l, "__pixiDomPatchedAddSystems", {
      value: !0,
      enumerable: !1,
      configurable: !0
    })), l.__pixiDomPatchedAddSystem)
      continue;
    const h = l._addSystem;
    l._addSystem = function(u, d) {
      if (!u) {
        const f = this?.config?.name ?? "unknown", p = Array.isArray(this?.config?.systems) ? this.config.systems.map((b) => b?.name ?? "unnamed") : void 0, g = o(this?.config?.systems), m = Array.isArray(p) ? p.filter(Boolean).join(", ") : "unknown", y = a(this?.config?.systems, d), w = `PIXI renderer missing system "${d ?? "unknown"}" (${f}). Registered systems: ${m}`;
        throw console.error(w, {
          rendererName: f,
          registeredSystems: p,
          missingEntry: g ? r(g) : void 0,
          systemEntryDetails: y ? r(y) : void 0
        }), new Error(w);
      }
      return h.call(this, u, d);
    }, Object.defineProperty(l, "__pixiDomPatchedAddSystem", {
      value: !0,
      enumerable: !1,
      configurable: !0
    });
  }
}, ne = (s, t, e, i) => {
  if (!s)
    return;
  if (S(), typeof s.resize == "function") {
    const r = () => s.resize(t, e), o = () => s.resize({ width: t, height: e });
    try {
      r();
    } catch {
      try {
        o();
      } catch (l) {
        console.warn("PIXI renderer resize failed", l);
      }
    }
  }
  const n = s.canvas || s.view?.canvas || s.view || i;
  if (n && (n.width = t, n.height = e, n.style && (n.style.width = `${t}px`, n.style.height = `${e}px`)), i && i !== n && (i.width = t, i.height = e, i.style && (i.style.width = `${t}px`, i.style.height = `${e}px`), n instanceof HTMLCanvasElement)) {
    n.id = i.id || n.id;
    const r = i.parentNode;
    r && n.parentNode !== r && r.replaceChild(n, i);
  }
}, Ct = "__pixiDomViewCompatApplied", oe = (s) => {
  if (!s)
    return;
  const t = s.view;
  if (_(t) || !t || typeof t != "object" || t[Ct])
    return;
  const i = _(t.canvas);
  if (!i)
    return;
  const n = (r) => {
    if (typeof t[r] == "function")
      return;
    const o = i[r];
    typeof o == "function" && Object.defineProperty(t, r, {
      value: (...a) => o.apply(i, a),
      configurable: !0
    });
  };
  ["addEventListener", "removeEventListener", "dispatchEvent", "getBoundingClientRect", "focus", "blur"].forEach(n), Object.defineProperty(t, Ct, {
    value: !0,
    enumerable: !1,
    configurable: !0
  });
}, hi = (s, t, e = {}) => {
  if (!s || !t)
    return;
  const i = S(), n = e.clear ?? !0, r = s.render;
  if (typeof r == "function") {
    i >= 8 ? r.call(s, { container: t, clear: n }) : i >= 7 && r.length > 1 ? r.call(s, t, { clear: n }) : r.call(s, t);
    return;
  }
  r && typeof r.render == "function" && (i >= 8 ? r.render({ container: t, clear: n }) : i >= 7 && r.render.length > 1 ? r.render(t, { clear: n }) : r.render(t));
};
let vt = !1;
const le = () => {
  vt || typeof PIXI > "u" || S() < 8 || (vt = Jt(PIXI));
}, S = () => parseFloat(PIXI.VERSION), Xt = (s, t, e, i, n, r = 16777215, o = 1) => {
  const a = S(), l = s;
  return a >= 8 ? typeof l.rect == "function" && l.rect(t, e, i, n).fill({ color: r, alpha: o }) : (l.beginFill(r, o), l.drawRect(t, e, i, n), l.endFill()), s;
}, Gt = (s) => {
  if (typeof s == "number" && isFinite(s))
    return s;
  if (typeof s == "string")
    try {
      return x(s).value;
    } catch {
      return null;
    }
  return null;
}, Wt = (s) => `#${("000000" + k(s).toString(16)).slice(-6)}`, ae = () => {
  const s = PIXI;
  if (S() < 6) {
    const e = s.extras?.BitmapText ?? s?.extras?.BitmapText;
    if (e)
      return e;
  }
  return s.BitmapText ?? s.extras?.BitmapText ?? s?.extras?.BitmapText ?? null;
}, D = (s) => typeof s == "string" ? s.split(",")[0].trim().replace(/^['"]+|['"]+$/g, "").trim() || null : typeof s == "number" && isFinite(s) ? String(s) : null, It = (s, t) => {
  !s || !t || ["fontFamily", "fontName", "font"].forEach((e) => {
    const i = s[e];
    if (!i) {
      s[e] = t;
      return;
    }
    if (typeof i == "string") {
      if (i === t)
        return;
      const n = D(i);
      (!n || n === t) && (s[e] = t);
      return;
    }
    if (Array.isArray(i) && i.length) {
      const n = D(i[0]);
      (!n || n === t) && (s[e] = t);
    }
  });
}, Q = (s) => {
  if (!s || typeof PIXI > "u")
    return null;
  const t = PIXI, e = t?.Cache, i = `${s}-bitmap`;
  if (e) {
    if (typeof e.get == "function" && e.has?.(i))
      try {
        const r = e.get(i);
        if (r)
          return r;
      } catch {
      }
    else if (i in e) {
      const r = e[i];
      if (r)
        return r;
    }
  }
  const n = t?.BitmapFont?.available;
  if (n) {
    if (n instanceof Map) {
      if (n.has(s))
        return n.get(s);
    } else if (typeof n == "object" && s in n)
      return n[s];
  }
  return null;
}, lt = (s) => {
  if (!s)
    return null;
  const t = Q(s);
  if (!t)
    return null;
  const e = [
    t.baseRenderedFontSize,
    t.baseFontSize,
    t.fontSize,
    t.size,
    t.common?.lineHeight
  ];
  for (const i of e)
    if (typeof i == "number" && isFinite(i) && i > 0)
      return i;
  return null;
}, he = (s) => {
  if (typeof s == "number" && isFinite(s) && s > 0)
    return s;
  if (typeof s == "string") {
    const t = parseFloat(s);
    if (isFinite(t) && t > 0)
      return t;
  }
  return null;
}, ce = (s) => {
  if (!s)
    return null;
  const t = [
    s.baseMeasurementFontSize,
    s.fontMetrics?.fontSize,
    s.fontSize,
    s.size
  ];
  for (const e of t)
    if (typeof e == "number" && isFinite(e) && e > 0)
      return e;
  return null;
}, de = (s, t) => {
  if (!s)
    return null;
  const e = Q(s);
  if (!e)
    return null;
  const i = typeof e.baseLineOffset == "number" ? e.baseLineOffset : null;
  if (!i || !isFinite(i) || i === 0)
    return null;
  const n = ce(e), r = he(t?.fontSize) ?? lt(s) ?? n;
  return n && r && n > 0 ? i * (r / n) : i;
}, ue = (s) => {
  if (s == null)
    return !0;
  if (typeof s != "string")
    return !1;
  const t = s.trim().toLowerCase();
  return t === "top" || t === "hanging";
}, fe = (s, t) => {
  if (!s || !t)
    return;
  const e = t.textBaseline;
  if (!ue(e))
    return;
  const i = D(t.fontFamily ?? t.fontName ?? t.font), n = de(i, t);
  if (!n)
    return;
  const r = s;
  if (r.__pixiDomBaselined)
    return;
  const o = r.pivot;
  if (o && typeof o.y == "number")
    o.y += n;
  else if (o && typeof o.set == "function") {
    const a = typeof o.x == "number" ? o.x : 0, l = typeof o.y == "number" ? o.y : 0;
    o.set(a, l + n);
  } else typeof r.pivotY == "number" && (r.pivotY += n);
  r.__pixiDomBaselined = !0;
}, Nt = (s) => {
  if (!s || typeof PIXI > "u")
    return;
  const e = PIXI?.Cache;
  if (!(e && typeof e.has == "function" && typeof e.get == "function" && typeof e.set == "function"))
    return;
  const n = D(s.fontFamily ?? s.fontName ?? s.font), r = s._fill?.fill ?? null;
  if (!n || !r)
    return;
  const o = r.uid ?? r.id ?? r.value ?? null;
  if (o == null)
    return;
  const a = `${n}-bitmap`, l = `${a}${o}`;
  if (!(e.has(l) || !e.has(a)))
    try {
      const h = e.get(a);
      h && e.set(l, h);
    } catch {
    }
}, dt = () => {
  if (typeof PIXI > "u")
    return;
  const s = PIXI, t = s?.BitmapFontManager, e = s?.Cache, i = e && typeof e.has == "function" && typeof e.get == "function" && typeof e.set == "function";
  if (!t || typeof t.getFont != "function" || t.__pixiDomCachePatched || !i)
    return;
  const n = t.getFont.bind(t);
  t.getFont = function(o, a) {
    if (a) {
      const l = D(a.fontFamily ?? a.fontName ?? a.font), h = a._fill?.fill ?? null, c = h?.uid ?? h?.id ?? h?.value ?? null;
      if (l) {
        const u = `${l}-bitmap`;
        if (e.has(u)) {
          It(a, l);
          const d = e.get(u);
          if (d) {
            if (c != null) {
              const f = `${u}${c}`;
              if (!e.has(f))
                try {
                  e.set(f, d);
                } catch {
                }
            }
            return d;
          }
        }
      }
      if (l && c != null) {
        const u = `${l}-bitmap`, d = `${u}${c}`;
        if (!e.has(d) && e.has(u))
          try {
            const f = e.get(u);
            f && (It(a, l), e.set(d, f));
          } catch {
          }
      }
    }
    return n(o, a);
  }, Object.defineProperty(t, "__pixiDomCachePatched", {
    value: !0,
    enumerable: !1,
    configurable: !1
  });
}, X = (s, t) => {
  dt();
  const e = ae();
  if (!e)
    throw new Error("PIXI.BitmapText is not available in this PIXI build.");
  let i = t;
  if (t && typeof t == "object") {
    i = { ...t }, i.font && !i.fontName && (i.fontName = i.font), i.fontName && !i.font && (i.font = i.fontName);
    const l = i.fontName || i.font || i.fontFamily;
    l && (i.fontName || (i.fontName = l), i.font || (i.font = l), i.fontFamily || (i.fontFamily = l));
  }
  const n = S(), r = i;
  let o = null;
  if (n >= 8 && r) {
    const l = r;
    (l.fill === void 0 || l.fill === null) && (l.fill = "#ffffff");
    const h = l.tint ?? l.fill;
    if (o = Gt(h), l.tint == null && o != null && (l.tint = o), l.textBaseline == null && (l.textBaseline = "top"), l.fontSize == null || !isFinite(l.fontSize)) {
      const c = D(l.fontFamily ?? l.fontName ?? l.font), u = lt(c);
      u != null && (l.fontSize = u);
    }
  }
  const a = n >= 8 ? new e({ text: s, style: r ?? i }) : new e(s, i);
  if (n >= 8) {
    const l = a;
    if (o != null) {
      typeof l.tint < "u" && (l.tint = o);
      const u = l.style ?? l._style;
      if (u && typeof u == "object")
        try {
          u.fill = Wt(o);
        } catch {
        }
      K(a).forEach((d) => {
        const f = d;
        f && typeof f.tint < "u" && (f.tint = o);
      });
    }
    const h = a.style ?? a._style ?? i, c = h && (h.fontSize == null || !isFinite(h.fontSize));
    if (h && h.textBaseline == null && (h.textBaseline = "top"), c) {
      const u = D(
        h.fontFamily ?? h.fontName ?? h.font ?? r?.fontFamily ?? r?.fontName ?? r?.font
      ), d = lt(u);
      if (d != null)
        try {
          h.fontSize = d;
        } catch {
          h._fontSize = d, typeof h.onUpdate == "function" && h.onUpdate();
        }
    }
    Nt(h), fe(a, h ?? r ?? i);
  }
  return a;
}, pe = (s) => {
  const t = s, e = t.text ?? "";
  if (!e || typeof e != "string")
    return [];
  const i = t.style ?? t._style ?? {}, n = D(
    i.fontFamily ?? i._fontFamily ?? i.fontName ?? i.font ?? t._fontFamily ?? t.fontName ?? t.font
  );
  if (!n)
    return [];
  const r = Q(n);
  if (!r || !r.chars)
    return [];
  const o = r.baseMeasurementFontSize ?? r.baseRenderedFontSize ?? r.fontSize ?? r.size ?? 16, l = (i.fontSize ?? o) / o, h = [];
  let c = 0, u = null;
  const d = (f, p) => f instanceof Map ? f.get(p.charCodeAt(0)) ?? f.get(p) : f[p] ?? f[p.charCodeAt(0)];
  for (let f = 0; f < e.length; f++) {
    const p = e[f], g = d(r.chars, p);
    if (!g) {
      const O = 8 * l;
      h.push({
        x: c,
        y: 0,
        width: O,
        height: o * l,
        char: p
      }), c += O, u = p;
      continue;
    }
    const m = g.kerning && u && g.kerning[u] || 0;
    c += m * l;
    const y = (g.texture?.frame?.width ?? g.width ?? g.xAdvance ?? 8) * l, w = (g.texture?.frame?.height ?? g.height ?? o) * l, b = (g.xOffset ?? 0) * l, C = (g.yOffset ?? 0) * l, P = (g.xAdvance ?? y) * l;
    h.push({
      x: c + b,
      y: C,
      width: y,
      height: w,
      char: p
    }), c += P, u = p;
  }
  return h;
}, K = (s) => {
  if (!s)
    return [];
  const t = s;
  if (S() < 7) {
    const n = t.glyphs ?? t._glyphs ?? t.children ?? [];
    if (Array.isArray(n) && n.length > 0)
      return n.filter(Boolean);
    if (typeof n.values == "function") {
      const r = Array.from(n.values());
      if (r.length > 0)
        return r.filter(Boolean);
    }
    if (typeof n.forEach == "function") {
      const r = [];
      if (n.forEach((o) => {
        o && r.push(o);
      }), r.length > 0)
        return r;
    }
  }
  return pe(s);
}, ge = (s, t) => {
  const e = D(s), i = Q(e);
  if (!i || !i.chars)
    return null;
  const n = i.baseMeasurementFontSize ?? i.baseRenderedFontSize ?? i.fontSize ?? i.size ?? 16, o = (t ?? n) / n, a = i.lineHeight ?? i.common?.lineHeight ?? n, l = i.chars, h = (c) => l instanceof Map ? l.get(c.charCodeAt(0)) ?? l.get(c) : l[c] ?? l[c.charCodeAt(0)];
  return {
    lineHeight: a * o,
    measure: (c, u) => {
      const d = h(c);
      if (!d)
        return 8 * o;
      const f = d.kerning && u && d.kerning[u] || 0;
      return ((d.xAdvance ?? d.texture?.frame?.width ?? d.width ?? 8) + f) * o;
    }
  };
}, M = (s, t) => {
  if (dt(), !s)
    return;
  const e = Gt(t);
  if (e == null)
    return;
  const i = s;
  if (typeof i.tint < "u" && (i.tint = e), S() >= 8) {
    const r = i.style ?? i._style;
    if (r && typeof r == "object")
      try {
        r.fill = Wt(e);
      } catch {
      }
    Nt(r);
    const o = K(s);
    o.length && o.forEach((a) => {
      const l = a;
      l && typeof l.tint < "u" ? l.tint = e : l?.style && typeof l.style == "object" && "fill" in l.style && (l.style.fill = e);
    });
  }
}, me = () => {
  const s = PIXI;
  return s.BitmapFont?.available ?? s.BitmapFont?.fonts ?? s.extras?.BitmapText?.fonts ?? s.extras?.BitmapFont?.available ?? null;
}, ye = (s) => {
  const t = me();
  if (t) {
    if (t instanceof Map) {
      if (t.has(s))
        return !0;
    } else if (t instanceof Set) {
      if (t.has(s))
        return !0;
    } else if (typeof t == "object" && Object.prototype.hasOwnProperty.call(t, s) && t[s])
      return !0;
  }
  const e = PIXI, i = `${s}-bitmap`, n = e.Cache;
  return !!(n && (typeof n.has == "function" && n.has(i) || typeof n == "object" && i in n && n[i]));
};
if (typeof PIXI < "u")
  try {
    dt();
  } catch (s) {
    typeof console < "u" && console.warn && console.warn("[PixiDom] Failed to eagerly patch BitmapFontManager cache", s);
  }
const at = (s, t) => !Number.isFinite(s) || s < 0 ? 0 : s > t ? t : Math.floor(s);
function xe(s, t) {
  const { measure: e, lineHeight: i, wrapWidth: n } = t, r = [], o = (h, c, u) => {
    const d = [0];
    let f = 0, p = null;
    for (const g of c)
      f += e(g, p), d.push(f), p = g;
    r.push({
      start: h,
      text: c,
      y: r.length * i,
      positions: d,
      width: f,
      hardBreak: u
    });
  }, a = s.split(`
`);
  let l = 0;
  for (const h of a) {
    if (n === void 0 || h.length === 0)
      o(l, h, !0);
    else {
      let c = 0, u = 0, d = null, f = -1;
      for (let p = 0; p < h.length; p++) {
        const g = h[p], m = e(g, d);
        if (u + m > n && p > c) {
          const y = f >= c ? f + 1 : p;
          o(l + c, h.slice(c, y), !1), c = y, f = -1, d = null, u = 0;
          for (let w = c; w < p; w++)
            u += e(h[w], d), d = h[w];
          u += e(g, d);
        } else
          u += m;
        g === " " && (f = p), d = g;
      }
      o(l + c, h.slice(c), !0);
    }
    l += h.length + 1;
  }
  return {
    text: s,
    lines: r,
    lineHeight: i,
    width: r.reduce((h, c) => Math.max(h, c.width), 0),
    height: r.length * i
  };
}
function Z(s, t) {
  for (let e = 0; e < s.length - 1; e++) {
    const i = (s[e] + s[e + 1]) / 2;
    if (t < i)
      return e;
  }
  return s.length - 1;
}
function Tt(s) {
  if (!s.length)
    return [0];
  const t = [0];
  for (let i = 1; i < s.length; i++)
    t.push(s[i].x);
  const e = s[s.length - 1];
  return t.push(e.x + e.width), t;
}
const we = (s, t) => {
  let e = 0;
  for (let i = 0; i < s.lines.length && s.lines[i].start <= t; i++)
    e = i;
  return e;
};
function T(s, t) {
  const e = at(t, s.text.length), i = we(s, e), n = s.lines[i], r = Math.min(e - n.start, n.text.length);
  return {
    line: i,
    col: r,
    x: n.positions[r],
    y: n.y
  };
}
function be(s, t, e) {
  const i = Math.max(
    0,
    Math.min(s.lines.length - 1, Math.floor(e / s.lineHeight))
  ), n = s.lines[i];
  return n.start + Z(n.positions, t);
}
function Se(s, t, e, i) {
  const n = T(s, t), r = n.line + e;
  if (r < 0)
    return 0;
  if (r >= s.lines.length)
    return s.text.length;
  const o = s.lines[r];
  return o.start + Z(o.positions, i ?? n.x);
}
function Ce(s, t, e, i) {
  const n = T(s, t), r = Math.max(0, Math.min(s.lines.length - 1, n.line + e)), o = s.lines[r];
  return o.start + Z(o.positions, i ?? n.x);
}
function ve(s, t) {
  const e = T(s, t), i = s.lines[e.line];
  return { start: i.start, end: i.start + i.text.length };
}
function Ie(s, t, e) {
  const i = at(Math.min(t, e), s.text.length), n = at(Math.max(t, e), s.text.length), r = [];
  if (i === n)
    return r;
  for (const o of s.lines) {
    const a = Math.max(0, Math.min(i - o.start, o.text.length)), l = Math.max(0, Math.min(n - o.start, o.text.length));
    l > a && r.push({
      x: o.positions[a],
      y: o.y,
      width: o.positions[l] - o.positions[a],
      height: s.lineHeight
    });
  }
  return r;
}
const Te = function() {
  return {
    width: "500px",
    height: "16px",
    fontColor: 0,
    highlightedFontColor: 16777215,
    borderColor: 0,
    borderWidth: 1,
    cursorColor: 0,
    cursorHeight: "90%",
    cursorWidth: 1,
    backgroundColor: 16250871,
    highlightedBackgroundColor: 128,
    // navy blue
    borderOpacity: 1,
    xPadding: 0,
    yPadding: 0
  };
}, _e = 0, De = 16777215, Ee = ["width", "height", "cursorHeight"], Fe = /* @__PURE__ */ new Set([
  "borderColor",
  "fontColor",
  "highlightedFontColor",
  "cursorColor",
  "backgroundColor",
  "highlightedBackgroundColor"
]);
class Oe extends PIXI.Container {
  /**
   * Creates a new TextField instance.
   * @param font - The name of the bitmap font to use
   * @param styleOptions - Optional styling configuration
   * @param maxCharacterLength - Optional maximum number of characters allowed
   * @param ignoreKeys - Optional array of key codes to ignore
   */
  constructor(t, e, i, n) {
    super(), this.styleOptions = {}, this.cursorSprite = new PIXI.Graphics(), this.textbox = new PIXI.Graphics(), this.textboxMask = new PIXI.Graphics(), this.inFocus = !1, this.cursorIndex = -1, this.clickedTimestamp = 0, this.cursorAnimationFrame = null, this.lastCursorTs = Date.now(), this.accCursorTime = 0, this.toggleCursorTime = 500, this.cursorIsVisible = !0, this._text = "", this.overflowOffsetX = 0, this.overflowOffsetY = 0, this.dragIndexStart = 0, this.dragIndexEnd = 0, this.inDrag = !1, this.submitKeyCodes = [13, "Enter"], this.ignoreKeys = [], this._maxCharacterLength = null, this.onFocusHandler = () => {
    }, this.onBlurHandler = () => {
    }, this.onChangeHandler = () => {
    }, this.onSubmitHandler = () => {
    }, this.onCharLimitHandler = () => {
    }, this.checkForOutsideClick = this.checkForOutsideClick.bind(this);
    const r = this.destroy.bind(this);
    this.destroy = (a) => {
      this.blur(), r(a);
    }, n && (this.ignoreKeys = n);
    const o = { ...Te() };
    e && Object.keys(e).forEach((a) => {
      o[a] = e[a];
    }), this.maxCharacterLength = i ?? -1, this.buttonMode = !0, this.interactive = !0, this.textSprite = X("", { font: t, align: "left" }), this.cursor = "text", this.on("pointerdown", this.handleMouseDown.bind(this)), this.on("pointerup", this.handleMouseUp.bind(this)), this.on("pointermove", this.handleMouseMove.bind(this)), this.on("pointerupoutside", this.handleMouseUp.bind(this)), this.addChild(this.textboxMask), this.addChild(this.textbox), this.addChild(this.textSprite), this.addChild(this.cursorSprite), this.textSprite.mask = this.textboxMask, this.updateStyle(o), this.show();
  }
  updateStyle(t) {
    const e = this.styleOptions, i = t;
    for (const n in t)
      if (Ee.includes(n)) {
        const r = ht(i[n]);
        if (!r.valid)
          throw new Error(`Error for passed in style: ${n}, ${r.error}`);
        e[n] = { value: r.value, type: r.type };
      } else if (Fe.has(n)) {
        const r = i[n];
        r != null && (e[n] = x(r));
      } else
        e[n] = i[n];
    this.styleOptions.fontColor ??= x(_e), this.styleOptions.highlightedFontColor ??= x(De), this.redraw();
  }
  redraw() {
    this.redrawText(), this.redrawTextbox(), this.redrawCursor();
  }
  redrawCursor() {
    if (!this.inFocus) {
      this.cursorIsVisible = !1, this.cursorSprite.visible = !1;
      return;
    }
    const t = this.getCursorXFromIndex(this.cursorIndex) - this.overflowOffsetX;
    this.cursorSprite.clear();
    const e = this.styleOptions.cursorColor;
    this.cursorSprite.lineStyle(this.styleOptions.cursorWidth, e.value, e.alpha);
    const { value: i, type: n } = this.styleOptions.cursorHeight, r = n === "pixel" ? i : Math.round(this.textbox.height * (i / 100)), o = (this.textbox.height - r) / 2;
    this.cursorSprite.moveTo(t, o).lineTo(t, o + r), this.getSelectedRange() ? (this.cursorIsVisible = !1, this.cursorSprite.visible = !1) : (this.cursorIsVisible = !0, this.cursorSprite.visible = !0);
  }
  redrawText() {
    const t = this.getSelectedRange();
    this.textSprite.y = this.styleOptions.yPadding, this.textSprite.x = this.styleOptions.xPadding;
    const e = this.getCursorXFromIndex(this.dragIndexEnd), { value: i, type: n } = this.styleOptions.width, r = window.innerWidth, o = n === "pixel" ? i : r * (i / 100);
    e > o + this.overflowOffsetX ? (this.overflowOffsetX = e - o, this.textSprite.x -= this.overflowOffsetX) : e > o ? e < o + this.overflowOffsetX ? (e < this.overflowOffsetX && (this.overflowOffsetX -= this.overflowOffsetX - e), this.textSprite.x -= this.overflowOffsetX) : this.textSprite.x -= this.overflowOffsetX : this.overflowOffsetX = 0;
    const a = K(this.textSprite), l = this.styleOptions.fontColor.value, h = this.styleOptions.highlightedFontColor.value;
    if (t) {
      const { indexes: c } = t, { start: u, end: d } = c, f = Math.max(0, Math.min(u, a.length)), p = Math.max(f, Math.min(d, a.length));
      if (a.length > 0 && typeof a[0]?.tint < "u")
        for (let m = 0; m < a.length; m++) {
          const y = a[m];
          y && typeof y.tint < "u" && (y.tint = m >= f && m < p ? h : l);
        }
      else
        M(this.textSprite, h);
    } else
      M(this.textSprite, l);
  }
  redrawTextbox() {
    this.textbox.clear();
    const t = this.styleOptions.backgroundColor;
    if (this.textbox.beginFill(t.value, t.alpha), this.styleOptions.borderWidth > 0 && !Number.isNaN(this.styleOptions.borderWidth)) {
      const h = this.styleOptions.borderColor, c = (h?.alpha ?? 1) * (this.styleOptions.borderOpacity ?? 1);
      this.textbox.lineStyle(this.styleOptions.borderWidth, h?.value ?? 0, c);
    }
    let { value: e, type: i } = this.styleOptions.height;
    const n = window.innerWidth, r = window.innerHeight, o = i === "pixel" ? e : r * (e / 100);
    ({ value: e, type: i } = this.styleOptions.width);
    const a = i === "pixel" ? e : n * (e / 100), l = this.getSelectedRange();
    if (this.textbox.drawRect(0, 0, a, o), this.textbox.endFill(), l) {
      let h = l.x.start - this.overflowOffsetX;
      const c = l.x.end - this.overflowOffsetX, u = this.styleOptions.highlightedBackgroundColor;
      this.textbox.beginFill(u.value, u.alpha);
      let d = c - h;
      h + d >= a ? d = a - h : d = c - h, h + d === a && d > a && (h = 0, d = a), this.textbox.drawRect(h, 0, d, o), this.textbox.endFill();
    }
    this.textboxMask.clear(), Xt(this.textboxMask, 0, 0, a, o, 16777215, 1);
  }
  getEventLocalX(t) {
    const e = t.data;
    if (e && typeof e.getLocalPosition == "function")
      return e.getLocalPosition(this).x;
    const i = t;
    return typeof i.getLocalPosition == "function" ? i.getLocalPosition(this).x : 0;
  }
  handleMouseUp(t) {
    const e = this.getEventLocalX(t);
    this.inDrag && (this.cursorIndex = this.getCursorIndexFromX(e), this.handleRangeFinish());
  }
  handleMouseDown(t) {
    const e = t;
    this.clickedTimestamp = e.nativeEvent?.timeStamp ?? e.data?.originalEvent?.timeStamp ?? 0;
    const i = this.getEventLocalX(t);
    this.inFocus || this.focus(), this.clearRange(), this.cursorIndex = this.getCursorIndexFromX(i), this.handleRangeStart(this.cursorIndex), this.redraw();
  }
  handleMouseMove(t) {
    if (this.inDrag) {
      const e = this.getEventLocalX(t);
      this.handleRangeChange(this.getCursorIndexFromX(e));
    }
  }
  clearRange() {
    this.dragIndexEnd = this.cursorIndex, this.dragIndexStart = this.cursorIndex;
  }
  handleRangeStart(t) {
    this.inDrag = !0, this.dragIndexStart = t, this.dragIndexEnd = t;
  }
  handleRangeChange(t) {
    t !== this.dragIndexEnd && (this.dragIndexEnd = t, this.redraw());
  }
  handleRangeFinish() {
    this.inDrag = !1;
  }
  getCursorXFromIndex(t) {
    const e = this.getGlyphs(), i = this.styleOptions.xPadding ?? 0;
    if (!e.length || t <= 0)
      return i;
    const n = Tt(e), r = Math.min(t, n.length - 1);
    return n[r] + 1 + i;
  }
  setCursor(t) {
    t > -1 && t <= this.text.length && (this.cursorIndex = t, this.clearRange(), this.redraw());
  }
  moveCursor(t) {
    const e = this.cursorIndex + t;
    e > -1 && e <= this.text.length && (this.cursorIndex = e, this.clearRange(), this.redraw());
  }
  getCursorIndexFromX(t) {
    if (t += this.overflowOffsetX, t <= 0)
      return 0;
    const e = this.getGlyphs();
    return e.length ? Z(Tt(e), t) : 0;
  }
  getSelectedChars() {
    const t = this.getSelectedRange();
    if (!t) return "";
    const { indexes: e } = t, { start: i, end: n } = e;
    return this.text.substr(i, n - i);
  }
  replaceSelectedWith(t) {
    const e = t.split(""), i = e.length, n = this.text.split("");
    let r, o;
    const a = this.getSelectedRangeIndexes();
    a ? (r = a.start, o = a.end) : r = o = this.cursorIndex;
    const l = o - r;
    return n.splice(r, l, ...e), this._change(n.join("")) ? (this.cursorIndex = r + i, this.clearRange(), this.redraw(), this.text) : this.text;
  }
  getSelectedRangeIndexes() {
    const t = this.getSelectedRange();
    return t ? { start: t.indexes.start, end: t.indexes.end } : null;
  }
  getSelectedRange() {
    const t = Math.min(this.dragIndexStart, this.dragIndexEnd), e = Math.max(this.dragIndexStart, this.dragIndexEnd);
    if (t === e) return null;
    const i = this.getCursorXFromIndex(t), n = this.getCursorXFromIndex(e);
    return {
      indexes: { start: t, end: e },
      x: { start: i, end: n }
    };
  }
  selectAll() {
    this.setSelectedRange(0, this.text.length);
  }
  setSelectedRange(t, e) {
    this.dragIndexStart = t, this.dragIndexEnd = e, this.cursorIndex = e, this.redraw();
  }
  charFromPosition(t) {
    return {};
  }
  removeLeftOfCursor() {
    if (this.cursorIndex > 0) {
      const t = this.text.split("");
      t.splice(this.cursorIndex - 1, 1), this.cursorIndex--, this._change(t.join("")), this.redraw();
    }
  }
  removeRightOfCursor() {
    const t = this.text.split("");
    t.length && this.cursorIndex < t.length && (t.splice(this.cursorIndex, 1), this._change(t.join("")), this.redraw());
  }
  onCharLimit(t) {
    this.onCharLimitHandler = t;
  }
  onChange(t) {
    this.onChangeHandler = t;
  }
  onFocus(t) {
    this.onFocusHandler = t;
  }
  onBlur(t) {
    this.onBlurHandler = t;
  }
  onSubmit(t) {
    this.onSubmitHandler = t;
  }
  clear() {
    this.text = "", this.cursorIndex = 0, this.clearRange(), this.redraw();
  }
  getGlyphs() {
    return this.textSprite ? K(this.textSprite) : [];
  }
  submit() {
    this.onSubmitHandler(this.text);
  }
  focus() {
    this.inFocus || (document.addEventListener("mousedown", this.checkForOutsideClick), this.inFocus = !0, this.startCursorAnimation(), this.emit("focus"), this.onFocusHandler());
  }
  blur() {
    this.inFocus && (document.removeEventListener("mousedown", this.checkForOutsideClick), this.inFocus = !1, this.stopCursorAnimation(), this.clearRange(), this.redraw(), this.emit("blur"), this.onBlurHandler());
  }
  set maxCharacterLength(t) {
    !isNaN(t) && t >= 0 ? this._maxCharacterLength = t : this._maxCharacterLength = null;
  }
  _change(t) {
    return t !== this.text ? this._maxCharacterLength !== null && t.length > this._maxCharacterLength ? (this.onCharLimitHandler(t), !1) : (this._text = t, this.textSprite.text = t, this._text === "" && this.textSprite.children && this.textSprite.children.forEach((e) => {
      this.textSprite.removeChild(e);
    }), this.refreshBitmapTextMetrics(), this.emit("change", t), this.onChangeHandler(t), !0) : !1;
  }
  refreshBitmapTextMetrics() {
    const t = this.textSprite;
    if (!t)
      return;
    const e = t.updateText || t._updateText;
    if (typeof e == "function")
      try {
        e.call(t);
        return;
      } catch {
      }
    if (typeof t.updateTransform == "function")
      try {
        t.updateTransform();
      } catch {
      }
  }
  change(t) {
    const e = this._change(t);
    return e && this.redrawText(), e;
  }
  startCursorAnimation() {
    this.cursorAnimationFrame && this.stopCursorAnimation(), this.blinkCursor();
  }
  stopCursorAnimation() {
    this.cursorSprite.visible = !1, this.cursorAnimationFrame && (clearTimeout(this.cursorAnimationFrame), this.cursorAnimationFrame = null, this.accCursorTime = 0);
  }
  blinkCursor() {
    this.cursorIsVisible && (this.cursorSprite.visible = !this.cursorSprite.visible), this.cursorAnimationFrame = setTimeout(this.blinkCursor.bind(this), this.toggleCursorTime);
  }
  checkForOutsideClick(t) {
    t.timeStamp !== this.clickedTimestamp && this.blur();
  }
  get text() {
    return this.textSprite.text === " " && this._text !== " " ? "" : this.textSprite.text;
  }
  set text(t) {
    this.change(t);
  }
  show() {
    this.visible = !0, this.startCursorAnimation();
  }
  hide() {
    this.visible = !1, this.stopCursorAnimation();
  }
}
const Pe = kt(Oe), He = function() {
  return {
    width: "300px",
    height: "120px",
    fontColor: 0,
    highlightedFontColor: 16777215,
    borderColor: 0,
    borderWidth: 1,
    cursorColor: 0,
    cursorWidth: 1,
    backgroundColor: 16250871,
    highlightedBackgroundColor: 128,
    borderOpacity: 1,
    xPadding: 0,
    yPadding: 0
  };
}, ke = ["width", "height"], Me = /* @__PURE__ */ new Set([
  "borderColor",
  "fontColor",
  "highlightedFontColor",
  "cursorColor",
  "backgroundColor",
  "highlightedBackgroundColor"
]);
class Le extends PIXI.Container {
  /**
   * Creates a new TextArea instance.
   * @param font - The name of the bitmap font to use
   * @param styleOptions - Optional styling configuration
   * @param maxCharacterLength - Optional maximum number of characters allowed
   * @param ignoreKeys - Optional array of key codes to ignore
   */
  constructor(t, e, i, n) {
    super(), this.styleOptions = {}, this.backgroundGraphic = new PIXI.Graphics(), this.selectionGraphic = new PIXI.Graphics(), this.cursorSprite = new PIXI.Graphics(), this.contentMask = new PIXI.Graphics(), this.lineContainer = new PIXI.Container(), this.lineSprites = [], this._text = "", this._layout = null, this.cursorIndex = 0, this.dragIndexStart = 0, this.dragIndexEnd = 0, this.inDrag = !1, this.inFocus = !1, this.clickedTimestamp = 0, this._scrollY = 0, this._registeredScrollEvent = !1, this.desiredX = null, this.cursorAnimationFrame = null, this.toggleCursorTime = 500, this.cursorIsVisible = !0, this.submitKeyCodes = [], this.ignoreKeys = [], this._maxCharacterLength = null, this.onFocusHandler = () => {
    }, this.onBlurHandler = () => {
    }, this.onChangeHandler = () => {
    }, this.onSubmitHandler = () => {
    }, this.onCharLimitHandler = () => {
    }, this.font = t, this.checkForOutsideClick = this.checkForOutsideClick.bind(this), this.handleWheelScroll = this.handleWheelScroll.bind(this), n && (this.ignoreKeys = n), this.maxCharacterLength = i ?? -1, this.buttonMode = !0, this.interactive = !0, this.cursor = "text", this.addChild(this.backgroundGraphic), this.addChild(this.contentMask), this.addChild(this.selectionGraphic), this.addChild(this.lineContainer), this.addChild(this.cursorSprite), this.selectionGraphic.mask = this.contentMask, this.lineContainer.mask = this.contentMask, this.cursorSprite.mask = this.contentMask, this.on("pointerdown", this.handleMouseDown.bind(this)), this.on("pointermove", this.handleMouseMove.bind(this)), this.on("pointerup", this.handleMouseUp.bind(this)), this.on("pointerupoutside", this.handleMouseUp.bind(this)), this.registerScrollEvents();
    const r = { ...He(), ...e ?? {} };
    this.updateStyle(r);
  }
  updateStyle(t) {
    const e = this.styleOptions, i = t;
    for (const n in t)
      if (ke.includes(n)) {
        const r = ht(i[n]);
        if (!r.valid)
          throw new Error(`Error for passed in style: ${n}, ${r.error}`);
        e[n] = { value: r.value, type: r.type };
      } else if (Me.has(n)) {
        const r = i[n];
        r != null && (e[n] = x(r));
      } else
        e[n] = i[n];
    this.invalidateLayout(), this.redraw();
  }
  // ---- layout ----
  invalidateLayout() {
    this._layout = null;
  }
  resolveMetrics() {
    const t = this.styleOptions.measureGlyph, e = t ? null : ge(this.font, this.styleOptions.fontSize), i = this.styleOptions.fontSize ?? 16;
    return {
      measure: t ?? e?.measure ?? (() => i * 0.6),
      lineHeight: this.styleOptions.lineHeight ?? e?.lineHeight ?? Math.round(i * 1.2)
    };
  }
  resolveBoxSize() {
    const t = (e, i) => e.type === "pixel" ? e.value : i * (e.value / 100);
    return {
      width: t(this.styleOptions.width, typeof window < "u" ? window.innerWidth : 0),
      height: t(this.styleOptions.height, typeof window < "u" ? window.innerHeight : 0)
    };
  }
  /** The current text layout (lines and caret-position tables). Recomputed lazily. */
  get layout() {
    if (!this._layout) {
      const { measure: t, lineHeight: e } = this.resolveMetrics(), { width: i } = this.resolveBoxSize(), n = i - this.styleOptions.xPadding * 2;
      this._layout = xe(this._text, {
        measure: t,
        lineHeight: e,
        wrapWidth: n > 0 ? n : void 0
      });
    }
    return this._layout;
  }
  // ---- scrolling ----
  get innerHeight() {
    return this.resolveBoxSize().height - this.styleOptions.yPadding * 2;
  }
  get maxScrollY() {
    return Math.max(0, this.layout.height - this.innerHeight);
  }
  /** Vertical scroll offset in pixels (clamped to the content height). */
  get scrollY() {
    return this._scrollY;
  }
  set scrollY(t) {
    const e = Math.max(0, Math.min(this.maxScrollY, t));
    e !== this._scrollY && (this._scrollY = e, this.redraw());
  }
  /** Wheel scrolls while the pointer hovers the area (same pattern as ScrollList). */
  registerScrollEvents() {
    this.once("pointerover", () => {
      this._registeredScrollEvent = !0, document.addEventListener("wheel", this.handleWheelScroll, { passive: !1 }), this.once("pointerout", () => {
        document.removeEventListener("wheel", this.handleWheelScroll), this._registeredScrollEvent = !1, this.registerScrollEvents();
      });
    });
  }
  handleWheelScroll(t) {
    t.cancelable && t.preventDefault(), this.scrollY += t.deltaY;
  }
  ensureCaretVisible() {
    const t = T(this.layout, this.cursorIndex), e = this.layout.lineHeight;
    t.y < this._scrollY ? this._scrollY = t.y : t.y + e > this._scrollY + this.innerHeight && (this._scrollY = t.y + e - this.innerHeight), this._scrollY = Math.max(0, Math.min(this.maxScrollY, this._scrollY));
  }
  // ---- rendering ----
  redraw() {
    const t = this.layout, { width: e, height: i } = this.resolveBoxSize(), { xPadding: n, yPadding: r } = this.styleOptions, o = this.styleOptions.backgroundColor;
    if (this.backgroundGraphic.clear(), this.styleOptions.borderWidth > 0 && !Number.isNaN(this.styleOptions.borderWidth)) {
      const c = this.styleOptions.borderColor, u = (c?.alpha ?? 1) * (this.styleOptions.borderOpacity ?? 1);
      this.backgroundGraphic.lineStyle(this.styleOptions.borderWidth, c?.value ?? 0, u);
    }
    this.backgroundGraphic.beginFill(o.value, o.alpha), this.backgroundGraphic.drawRect(0, 0, e, i), this.backgroundGraphic.endFill(), this.contentMask.clear(), Xt(this.contentMask, 0, 0, e, i, 16777215, 1);
    const a = this.getSelectedRangeIndexes();
    if (this.selectionGraphic.clear(), a) {
      const c = this.styleOptions.highlightedBackgroundColor;
      this.selectionGraphic.beginFill(c.value, c.alpha), Ie(t, a.start, a.end).forEach((u) => {
        this.selectionGraphic.drawRect(
          u.x + n,
          u.y + r - this._scrollY,
          u.width,
          u.height
        );
      }), this.selectionGraphic.endFill();
    }
    this.syncLineSprites(t);
    const l = this.styleOptions.fontColor.value, h = this.styleOptions.highlightedFontColor.value;
    t.lines.forEach((c, u) => {
      const d = this.lineSprites[u];
      d.text = c.text, d.x = n, d.y = r + c.y - this._scrollY;
      const f = !!a && a.start < c.start + c.text.length && a.end > c.start;
      M(d, f ? h : l);
    }), this.redrawCursor();
  }
  syncLineSprites(t) {
    for (; this.lineSprites.length < t.lines.length; ) {
      const e = X("", { font: this.font, align: "left" });
      this.lineContainer.addChild(e), e.mask = this.contentMask, this.lineSprites.push(e);
    }
    for (; this.lineSprites.length > t.lines.length; ) {
      const e = this.lineSprites.pop();
      this.lineContainer.removeChild(e), e.destroy({ children: !0 });
    }
  }
  redrawCursor() {
    if (this.cursorSprite.clear(), !this.inFocus || this.getSelectedRangeIndexes()) {
      this.cursorIsVisible = !1, this.cursorSprite.visible = !1;
      return;
    }
    const t = T(this.layout, this.cursorIndex), { xPadding: e, yPadding: i } = this.styleOptions, n = this.styleOptions.cursorColor, r = e + t.x + 1, o = i + t.y - this._scrollY;
    this.cursorSprite.lineStyle(this.styleOptions.cursorWidth, n.value, n.alpha), this.cursorSprite.moveTo(r, o + 1).lineTo(r, o + this.layout.lineHeight - 1), this.cursorIsVisible = !0, this.cursorSprite.visible = !0;
  }
  // ---- pointer interaction ----
  getEventLocalPoint(t) {
    const e = t.data;
    if (e && typeof e.getLocalPosition == "function")
      return e.getLocalPosition(this);
    const i = t;
    return typeof i.getLocalPosition == "function" ? i.getLocalPosition(this) : { x: 0, y: 0 };
  }
  /**
   * Map a point in this container's local space (e.g. from a pointer event)
   * to a caret index, accounting for padding and scroll.
   */
  caretIndexFromPoint(t, e) {
    return be(
      this.layout,
      t - this.styleOptions.xPadding,
      e - this.styleOptions.yPadding + this._scrollY
    );
  }
  handleMouseDown(t) {
    const e = t;
    this.clickedTimestamp = e.nativeEvent?.timeStamp ?? e.data?.originalEvent?.timeStamp ?? 0, this.inFocus || this.focus();
    const i = this.getEventLocalPoint(t);
    this.cursorIndex = this.caretIndexFromPoint(i.x, i.y), this.desiredX = null, this.inDrag = !0, this.dragIndexStart = this.cursorIndex, this.dragIndexEnd = this.cursorIndex, this.redraw();
  }
  handleMouseMove(t) {
    if (this.inDrag) {
      const e = this.getEventLocalPoint(t), i = this.caretIndexFromPoint(e.x, e.y);
      i !== this.dragIndexEnd && (this.dragIndexEnd = i, this.redraw());
    }
  }
  handleMouseUp(t) {
    if (this.inDrag) {
      const e = this.getEventLocalPoint(t);
      this.cursorIndex = this.caretIndexFromPoint(e.x, e.y), this.inDrag = !1;
    }
  }
  // ---- selection / caret (IKeyboardBase) ----
  clearRange() {
    this.dragIndexStart = this.cursorIndex, this.dragIndexEnd = this.cursorIndex;
  }
  getSelectedRangeIndexes() {
    const t = Math.min(this.dragIndexStart, this.dragIndexEnd), e = Math.max(this.dragIndexStart, this.dragIndexEnd);
    return t === e ? null : { start: t, end: e };
  }
  getSelectedRange() {
    const t = this.getSelectedRangeIndexes();
    return t ? {
      indexes: t,
      x: {
        start: T(this.layout, t.start).x,
        end: T(this.layout, t.end).x
      }
    } : null;
  }
  getSelectedChars() {
    const t = this.getSelectedRangeIndexes();
    return t ? this.text.substring(t.start, t.end) : "";
  }
  setSelectedRange(t, e) {
    this.dragIndexStart = t, this.dragIndexEnd = e, this.cursorIndex = e, this.redraw();
  }
  selectAll() {
    this.setSelectedRange(0, this.text.length);
  }
  setCursor(t) {
    t > -1 && t <= this.text.length && (this.cursorIndex = t, this.desiredX = null, this.clearRange(), this.ensureCaretVisible(), this.redraw());
  }
  moveCursor(t) {
    const e = this.cursorIndex + t;
    e > -1 && e <= this.text.length && (this.cursorIndex = e, this.desiredX = null, this.clearRange(), this.ensureCaretVisible(), this.redraw());
  }
  /**
   * Move the caret up or down one visual line, preserving the horizontal
   * position across consecutive moves (sticky column, like a DOM textarea).
   */
  moveCaretLine(t) {
    this.desiredX === null && (this.desiredX = T(this.layout, this.cursorIndex).x), this.cursorIndex = Se(this.layout, this.cursorIndex, t, this.desiredX), this.clearRange(), this.ensureCaretVisible(), this.redraw();
  }
  /** Move the caret to the start or end of its current visual line (Home/End). */
  moveCaretToLineEdge(t) {
    const e = ve(this.layout, this.cursorIndex);
    this.cursorIndex = t === "start" ? e.start : e.end, this.desiredX = null, this.clearRange(), this.ensureCaretVisible(), this.redraw();
  }
  /** Move the caret up or down by one viewport of lines (PageUp/PageDown). */
  moveCaretPage(t) {
    const e = Math.max(1, Math.floor(this.innerHeight / this.layout.lineHeight));
    this.desiredX === null && (this.desiredX = T(this.layout, this.cursorIndex).x), this.cursorIndex = Ce(this.layout, this.cursorIndex, t * e, this.desiredX), this.clearRange(), this.ensureCaretVisible(), this.redraw();
  }
  // ---- text mutation (IKeyboardBase) ----
  replaceSelectedWith(t) {
    const e = this.getSelectedRangeIndexes(), i = e ? e.start : this.cursorIndex, n = e ? e.end : this.cursorIndex, r = this.text.slice(0, i) + t + this.text.slice(n);
    return this._change(r) && (this.cursorIndex = i + t.length, this.desiredX = null, this.clearRange(), this.ensureCaretVisible(), this.redraw()), this.text;
  }
  removeLeftOfCursor() {
    if (this.cursorIndex > 0) {
      const t = this.text.slice(0, this.cursorIndex - 1) + this.text.slice(this.cursorIndex);
      this._change(t) && (this.cursorIndex--, this.desiredX = null, this.ensureCaretVisible()), this.redraw();
    }
  }
  removeRightOfCursor() {
    if (this.cursorIndex < this.text.length) {
      const t = this.text.slice(0, this.cursorIndex) + this.text.slice(this.cursorIndex + 1);
      this._change(t), this.desiredX = null, this.redraw();
    }
  }
  clear() {
    this.text = "", this.cursorIndex = 0, this.clearRange(), this.redraw();
  }
  set maxCharacterLength(t) {
    !isNaN(t) && t >= 0 ? this._maxCharacterLength = t : this._maxCharacterLength = null;
  }
  _change(t) {
    return t === this._text ? !1 : this._maxCharacterLength !== null && t.length > this._maxCharacterLength ? (this.onCharLimitHandler(t), !1) : (this._text = t, this.invalidateLayout(), this.emit("change", t), this.onChangeHandler(t), !0);
  }
  change(t) {
    const e = this._change(t);
    return e && (this.cursorIndex > t.length && (this.cursorIndex = t.length), this.clearRange(), this.ensureCaretVisible(), this.redraw()), e;
  }
  get text() {
    return this._text;
  }
  set text(t) {
    this.change(t);
  }
  // ---- focus / events ----
  submit() {
    this.onSubmitHandler(this.text);
  }
  focus() {
    this.inFocus || (document.addEventListener("mousedown", this.checkForOutsideClick), this.inFocus = !0, this.startCursorAnimation(), this.redraw(), this.emit("focus"), this.onFocusHandler());
  }
  blur() {
    this.inFocus && (document.removeEventListener("mousedown", this.checkForOutsideClick), this.inFocus = !1, this.stopCursorAnimation(), this.clearRange(), this.redraw(), this.emit("blur"), this.onBlurHandler());
  }
  checkForOutsideClick(t) {
    t.timeStamp !== this.clickedTimestamp && this.blur();
  }
  startCursorAnimation() {
    this.cursorAnimationFrame && this.stopCursorAnimation(), this.blinkCursor();
  }
  stopCursorAnimation() {
    this.cursorSprite.visible = !1, this.cursorAnimationFrame && (clearTimeout(this.cursorAnimationFrame), this.cursorAnimationFrame = null);
  }
  blinkCursor() {
    this.cursorIsVisible && (this.cursorSprite.visible = !this.cursorSprite.visible), this.cursorAnimationFrame = setTimeout(this.blinkCursor.bind(this), this.toggleCursorTime);
  }
  onCharLimit(t) {
    this.onCharLimitHandler = t;
  }
  onChange(t) {
    this.onChangeHandler = t;
  }
  onFocus(t) {
    this.onFocusHandler = t;
  }
  onBlur(t) {
    this.onBlurHandler = t;
  }
  onSubmit(t) {
    this.onSubmitHandler = t;
  }
  show() {
    this.visible = !0;
  }
  hide() {
    this.visible = !1, this.stopCursorAnimation();
  }
  destroy(t) {
    this.blur(), this.stopCursorAnimation(), this._registeredScrollEvent && (document.removeEventListener("wheel", this.handleWheelScroll), this._registeredScrollEvent = !1), super.destroy(t);
  }
}
class Be extends kt(Le) {
  onArrowUp() {
    this.moveCaretLine(-1);
  }
  onArrowDown() {
    this.moveCaretLine(1);
  }
  onHome() {
    this.moveCaretToLineEdge("start");
  }
  onEnd() {
    this.moveCaretToLineEdge("end");
  }
  onPageUp() {
    this.moveCaretPage(-1);
  }
  onPageDown() {
    this.moveCaretPage(1);
  }
}
const Re = Be, L = (s) => s.global ? s.global.y : s.data?.global ? s.data.global.y : 0;
class I extends PIXI.Container {
  /**
   * Creates a new PixiElement instance.
   * Automatically sets up pointer over/out tracking.
   */
  constructor() {
    super(), this.isMouseOver = !1, this.elements = [], this.inDrag = !1, this.pointerIsDown = !1, this.userHandlers = {}, this.internalHandlers = {}, this._swipeupHandler = null, this._swipedownHandler = null, this._swipeHandler = null, this.doubleClickTimeout = null, this.completedTriggerTimeout = !1, this.holdDragTriggerTime = 30, this.holdDragTriggerTimeout = null, this.helddownCountHandlers = {}, this.helddownTimeouts = [], this.ifDragEndEmitSwipeDistance = 0, this.swipeStartY = 0, this.swipeStartTs = 0, this.swipeEndY = 0, this.startDragY = 0, this.lastDragCheckTs = 0, this.curDragSwiperCheckIterationDuration = 0, this.curDragSwipePowerIterationQueue = [], this.lastDragDistance = 0, this.lastDragY = 0, this.dragDistanceY = 0, this.maxSwipeTimeout = 300, this.minSwipeDistance = 200, this.hasSwipeHandler = !1, this.missedDiffs = 0, this.dragWindowMoveHandler = null, this.dragWindowUpHandler = null, this.internalHandlers.pointerdown = (t) => this.__pointerdown(t), this.internalHandlers.pointermove = (t) => this.__pointermove(t), this.internalHandlers.pointerup = (t) => this.__pointerup(t), this.internalHandlers.pointerupoutside = (t) => this.__pointerupoutside(t), this.internalHandlers.pointerover = (t) => this.__pointerover(t), this.internalHandlers.pointerout = (t) => this.__pointerout(t), this.internalHandlers.pointertap = (t) => this.__pointertap(t), this.internalHandlers.doubleclick = (t) => this.__doubleclick(t), this.internalHandlers.dragstart = (t) => this.__dragstart(t), this.internalHandlers.dragend = (t) => this.__dragend(t), this.internalHandlers.dragmove = (t) => this.__dragmove(t), this.on("pointerover", () => {
      this.isMouseOver = !0;
    }), this.on("pointerout", () => {
      this.isMouseOver = !1;
    });
  }
  static {
    this.recomputeDragScalePerMove = !0;
  }
  set pointerdownHandler(t) {
    this._setEventNameHandler("pointerdown", t);
  }
  set pointerupHandler(t) {
    this._setEventNameHandler("pointerup", t);
  }
  set pointerupoutsideHandler(t) {
    this._setEventNameHandler("pointerupoutside", t);
  }
  set pointeroverHandler(t) {
    this._setEventNameHandler("pointerover", t);
  }
  set pointermoveHandler(t) {
    this._setEventNameHandler("pointermove", t);
  }
  set pointeroutHandler(t) {
    this._setEventNameHandler("pointerout", t);
  }
  set pointertapHandler(t) {
    this._setEventNameHandler("pointertap", t);
  }
  set doubleclickHandler(t) {
    this._setEventNameHandler("doubleclick", t);
  }
  set dragstartHandler(t) {
    this._setEventNameHandler("dragstart", t);
  }
  set dragendHandler(t) {
    this._setEventNameHandler("dragend", t);
  }
  set dragmoveHandler(t) {
    this._setEventNameHandler("dragmove", t);
  }
  _setHeldDownHandler(t, e) {
    this.helddownCountHandlers[e] && console.warn("already had held down timeout for duration at", e, "this will override it."), this.helddownCountHandlers[e] = t;
  }
  _setEventNameHandler(t, e) {
    if (!!!this.userHandlers[t]) {
      const n = this.internalHandlers[t];
      n && this.on(t, n);
    }
    this.userHandlers[t] = e, this.buttonMode || (this.buttonMode = !0, this.interactive = !0);
  }
  /**
   * Centers this element horizontally within its parent container.
   */
  centerX() {
    this.parent && (this.x = this.parent.width / 2 - this.width / 2);
  }
  /**
   * Centers this element vertically within its parent container.
   */
  centerY() {
    this.parent && (this.y = this.parent.height / 2 - this.height / 2);
  }
  /**
   * Centers this element both horizontally and vertically within its parent container.
   */
  center() {
    this.centerX(), this.centerY();
  }
  /**
   * Adds an element to the internal elements array.
   * @param element - The element to add
   * @throws Error if the element is not an instance of Element
   */
  addElement(t) {
    if (!(t instanceof I))
      throw new Error("addElement called with a non element object");
    this.elements.push(t);
  }
  /**
   * Removes an element from the internal elements array.
   * @param element - The element to remove
   */
  removeElement(t) {
    this.elements = this.elements.filter((e) => e !== t);
  }
  /** Registers a handler for pointer down (mouse down / touch start) events. */
  onMouseDown(t) {
    this.pointerdownHandler = t;
  }
  /** Registers a handler for pointer up (mouse up / touch end) events. */
  onMouseUp(t) {
    this.pointerupHandler = t;
  }
  /** Registers a handler for pointer up outside events. */
  onMouseUpOutside(t) {
    this.pointerupoutsideHandler = t;
  }
  /** Registers a handler for pointer over (mouse enter) events. */
  onMouseOver(t) {
    this.pointeroverHandler = t;
  }
  /** Registers a handler for pointer out (mouse leave) events. */
  onMouseOut(t) {
    this.pointeroutHandler = t;
  }
  /** Registers a handler for pointer move events. */
  onMouseMove(t) {
    this.pointermoveHandler = t;
  }
  /** Registers a handler for click/tap events. */
  onClick(t) {
    this.pointertapHandler = t;
  }
  /**
   * Registers a handler that fires after the element has been held down for a specified duration.
   */
  onHeldDown(t, e) {
    this.userHandlers.pointerdown || this.onMouseDown(() => {
    }), this._setHeldDownHandler(t, e);
  }
  /**
   * Registers a handler for drag start events.
   * @param hold - Optional time in milliseconds the pointer must be held before triggering drag
   */
  onDragStart(t, e) {
    typeof e == "number" && !isNaN(e) && (this.holdDragTriggerTime = e), this.registerDefaultIfNeeded("pointerdown"), this.registerDefaultIfNeeded("pointerup"), this.registerDefaultIfNeeded("pointerupoutside"), this.registerDefaultIfNeeded("pointerout"), this.dragstartHandler = t;
  }
  /** Registers a handler for drag end events. */
  onDragEnd(t) {
    this.registerDefaultIfNeeded("pointerup"), this.registerDefaultIfNeeded("pointerupoutside"), this.dragendHandler = t;
  }
  /** Registers a handler for drag move events. */
  onDragMove(t) {
    this.userHandlers.dragstart || this.onDragStart(() => {
    }, this.holdDragTriggerTime), this.userHandlers.dragend || this.onDragEnd(() => {
    }), this.registerDefaultIfNeeded("pointermove"), this.dragmoveHandler = t;
  }
  /** Registers a handler for double-click events. */
  onDoubleClick(t) {
    this.registerDefaultIfNeeded("pointerdown"), this.doubleclickHandler = t;
  }
  /**
   * Registers a handler for swipe gestures in any direction.
   * @param handler - Callback function to execute on swipe, receives swipe power as parameter
   */
  onSwipe(t) {
    this.hasSwipeHandler = !0, this.registerDefaultIfNeeded("pointerdown"), this.registerDefaultIfNeeded("pointerup"), this.registerDefaultIfNeeded("pointerupoutside"), this.userHandlers.dragmove || this.onDragMove(() => {
    }), this._swipeHandler = t;
  }
  /** Registers a handler for upward swipe gestures. */
  onSwipeUp(t) {
    this.hasSwipeHandler = !0, this.registerDefaultIfNeeded("pointerdown"), this.registerDefaultIfNeeded("pointerup"), this.registerDefaultIfNeeded("pointerupoutside"), this._swipeupHandler = t;
  }
  /** Registers a handler for downward swipe gestures. */
  onSwipeDown(t) {
    this.hasSwipeHandler = !0, this.registerDefaultIfNeeded("pointerdown"), this.registerDefaultIfNeeded("pointerup"), this.registerDefaultIfNeeded("pointerupoutside"), this._swipedownHandler = t;
  }
  __doubleclick(t) {
    this.doubleClickTimeout !== null && clearTimeout(this.doubleClickTimeout), this.doubleClickTimeout = null, this.userHandlers.doubleclick?.(t);
  }
  clearHelddownTimeouts() {
    this.helddownTimeouts.forEach((t) => clearTimeout(t)), this.helddownTimeouts.length = 0;
  }
  registerDefaultIfNeeded(t) {
    this.userHandlers[t] || this._setEventNameHandler(t, () => {
    });
  }
  __pointerdown(t) {
    Object.keys(this.helddownCountHandlers).forEach((e) => {
      this.helddownTimeouts.push(
        setTimeout(() => {
          this.helddownCountHandlers[Number(e)]?.(t);
        }, parseInt(e, 10))
      );
    }), this.pointerIsDown = !0, this.userHandlers.pointerdown?.(t), this.swipeStartTs = Date.now(), this.swipeStartY = L(t), this.userHandlers.dragstart && !this.inDrag && (this.holdDragTriggerTimeout = setTimeout(() => {
      this.completedTriggerTimeout = !0, this.holdDragTriggerTimeout = null;
    }, this.holdDragTriggerTime)), this.doubleClickTimeout ? this.emit("doubleclick", t) : this.doubleClickTimeout = setTimeout(() => {
      this.doubleClickTimeout = null;
    }, 300);
  }
  __pointertap(t) {
    this.userHandlers.pointertap?.(t);
  }
  __dragstart(t) {
    this.inDrag = !0;
    const e = L(t);
    this.startDragY = e, this.lastDragY = e, this.lastDragCheckTs = Date.now(), this.userHandlers.dragstart?.(t), this.attachDragWindowListeners(t);
  }
  /**
   * Track pointer movement at the window level so dragmove keeps firing when the cursor
   * leaves this element's bounding box. PIXI's element-level pointermove only fires while
   * the cursor is over the hit area, which causes drags to stall on fast movements.
   */
  attachDragWindowListeners(t) {
    const e = t.global ?? t.data?.global ?? { x: 0, y: 0 }, i = t.nativeEvent ?? t.data?.originalEvent;
    if (!i || typeof i.clientX != "number") return;
    const n = i.clientX, r = i.clientY, o = e.x, a = e.y, l = re(i), h = ie(l), c = h ? Rt(h) : { x: 1, y: 1 };
    this.dragWindowMoveHandler = (u) => {
      if (!this.inDrag) return;
      let d, f;
      if (I.recomputeDragScalePerMove && h) {
        const g = ee(u.clientX, u.clientY, h);
        d = g.x, f = g.y;
      } else
        d = o + (u.clientX - n) * c.x, f = a + (u.clientY - r) * c.y;
      const p = {
        data: { global: { x: d, y: f }, originalEvent: u },
        global: { x: d, y: f },
        client: { x: u.clientX, y: u.clientY },
        clientX: u.clientX,
        clientY: u.clientY,
        nativeEvent: u,
        stopPropagation() {
        },
        preventDefault() {
        }
      };
      this.emit("dragmove", p);
    }, this.dragWindowUpHandler = () => this.cleanupDragWindowListeners(), window.addEventListener("pointermove", this.dragWindowMoveHandler), window.addEventListener("pointerup", this.dragWindowUpHandler), window.addEventListener("pointercancel", this.dragWindowUpHandler);
  }
  cleanupDragWindowListeners() {
    this.dragWindowMoveHandler && (window.removeEventListener("pointermove", this.dragWindowMoveHandler), this.dragWindowMoveHandler = null), this.dragWindowUpHandler && (window.removeEventListener("pointerup", this.dragWindowUpHandler), window.removeEventListener("pointercancel", this.dragWindowUpHandler), this.dragWindowUpHandler = null);
  }
  __dragmove(t) {
    if (this.userHandlers.dragmove?.(t), this.hasSwipeHandler) {
      const e = Date.now(), i = e - this.lastDragCheckTs;
      this.lastDragCheckTs = e, this.curDragSwiperCheckIterationDuration += i;
      const n = L(t), r = this.lastDragY - n;
      this.lastDragY = n, Math.abs(r) < 7 ? this.missedDiffs++ : this.missedDiffs = 0, this.missedDiffs < 2 ? (Math.sign(this.ifDragEndEmitSwipeDistance) !== Math.sign(r) && (this.swipeStartY = n, this.resetDragSwipeVars()), this.curDragSwiperCheckIterationDuration >= this.maxSwipeTimeout ? (this.curDragSwipePowerIterationQueue.length && (this.ifDragEndEmitSwipeDistance -= this.curDragSwipePowerIterationQueue.shift() ?? 0), this.curDragSwipePowerIterationQueue.push(r), this.ifDragEndEmitSwipeDistance += r) : (this.ifDragEndEmitSwipeDistance += r, this.curDragSwipePowerIterationQueue.push(r))) : this.resetDragSwipeVars();
    }
  }
  resetDragSwipeVars() {
    this.curDragSwipePowerIterationQueue.length = 0, this.ifDragEndEmitSwipeDistance = 0, this.curDragSwiperCheckIterationDuration = 0;
  }
  __dragend(t) {
    if (this.cleanupDragWindowListeners(), this.inDrag = !1, this.userHandlers.dragend?.(t), this.hasSwipeHandler) {
      const e = Math.sign(this.ifDragEndEmitSwipeDistance);
      if (e) {
        const i = Math.max(10, this.curDragSwiperCheckIterationDuration), n = Math.min(this.maxSwipeTimeout, i), r = this.ifDragEndEmitSwipeDistance / (n + 100 / 15) * 10;
        e > 0 && this._swipedownHandler ? this._swipedownHandler(this.ifDragEndEmitSwipeDistance) : this._swipeupHandler && this._swipeupHandler(this.ifDragEndEmitSwipeDistance), this._swipeHandler?.(r);
      }
      this.resetDragSwipeVars();
    }
    this.ifDragEndEmitSwipeDistance = 0;
  }
  __pointermove(t) {
    this.pointerIsDown && !this.inDrag && this.completedTriggerTimeout ? this.emit("dragstart", t) : this.inDrag && this.userHandlers.dragmove && !this.dragWindowMoveHandler && this.emit("dragmove", t), this.userHandlers.pointermove?.(t);
  }
  __pointerover(t) {
    this.userHandlers.pointerover?.(t);
  }
  __pointerout(t) {
    this.pointerIsDown || (this.clearHelddownTimeouts(), this.clearDragTimeouts()), this.userHandlers.pointerout?.(t);
  }
  handleSwipeFinish(t) {
    if (this.hasSwipeHandler) {
      const e = this.swipeStartY - t, i = Math.max(Date.now() - this.swipeStartTs, 1);
      if (i < this.maxSwipeTimeout && Math.abs(e) > this.minSwipeDistance) {
        const n = e / (i + 6.666666666666667) * 10;
        Math.abs(n) > 10 && ((e > 0 ? this._swipeupHandler : this._swipedownHandler)?.(n), this._swipeHandler?.(n));
      }
    }
  }
  __pointerupoutside(t) {
    this.clearHelddownTimeouts(), this.clearDragTimeouts(), this.handleSwipeFinish(L(t)), this.pointerIsDown = !1, this.userHandlers.pointerupoutside?.(t), this.inDrag && this.emit("dragend", t);
  }
  __pointerup(t) {
    this.clearHelddownTimeouts(), this.clearDragTimeouts(), this.handleSwipeFinish(L(t)), this.pointerIsDown = !1, this.userHandlers.pointerup?.(t), this.inDrag && this.emit("dragend", t);
  }
  clearDragTimeouts() {
    this.completedTriggerTimeout = !1, this.holdDragTriggerTimeout !== null && (clearTimeout(this.holdDragTriggerTimeout), this.holdDragTriggerTimeout = null);
  }
  repositionSelf() {
    this.parent;
  }
  repositionChildren() {
    this.repositionSelf();
    for (let t = 0; t < this.elements.length; t++)
      this.elements[t];
    this.children.forEach((t) => {
    });
  }
  destroy(t) {
    this.cleanupDragWindowListeners(), super.destroy(t);
  }
}
function Ae(s) {
  return s && s.__esModule && Object.prototype.hasOwnProperty.call(s, "default") ? s.default : s;
}
var et, _t;
function Xe() {
  if (_t) return et;
  _t = 1;
  var s = {
    linear: function(t, e, i, n) {
      var r = i - e;
      return r * t / n + e;
    },
    easeInQuad: function(t, e, i, n) {
      var r = i - e;
      return r * (t /= n) * t + e;
    },
    easeOutQuad: function(t, e, i, n) {
      var r = i - e;
      return -r * (t /= n) * (t - 2) + e;
    },
    easeInOutQuad: function(t, e, i, n) {
      var r = i - e;
      return (t /= n / 2) < 1 ? r / 2 * t * t + e : -r / 2 * (--t * (t - 2) - 1) + e;
    },
    easeInCubic: function(t, e, i, n) {
      var r = i - e;
      return r * (t /= n) * t * t + e;
    },
    easeOutCubic: function(t, e, i, n) {
      var r = i - e;
      return r * ((t = t / n - 1) * t * t + 1) + e;
    },
    easeInOutCubic: function(t, e, i, n) {
      var r = i - e;
      return (t /= n / 2) < 1 ? r / 2 * t * t * t + e : r / 2 * ((t -= 2) * t * t + 2) + e;
    },
    easeInQuart: function(t, e, i, n) {
      var r = i - e;
      return r * (t /= n) * t * t * t + e;
    },
    easeOutQuart: function(t, e, i, n) {
      var r = i - e;
      return -r * ((t = t / n - 1) * t * t * t - 1) + e;
    },
    easeInOutQuart: function(t, e, i, n) {
      var r = i - e;
      return (t /= n / 2) < 1 ? r / 2 * t * t * t * t + e : -r / 2 * ((t -= 2) * t * t * t - 2) + e;
    },
    easeInQuint: function(t, e, i, n) {
      var r = i - e;
      return r * (t /= n) * t * t * t * t + e;
    },
    easeOutQuint: function(t, e, i, n) {
      var r = i - e;
      return r * ((t = t / n - 1) * t * t * t * t + 1) + e;
    },
    easeInOutQuint: function(t, e, i, n) {
      var r = i - e;
      return (t /= n / 2) < 1 ? r / 2 * t * t * t * t * t + e : r / 2 * ((t -= 2) * t * t * t * t + 2) + e;
    },
    easeInSine: function(t, e, i, n) {
      var r = i - e;
      return -r * Math.cos(t / n * (Math.PI / 2)) + r + e;
    },
    easeOutSine: function(t, e, i, n) {
      var r = i - e;
      return r * Math.sin(t / n * (Math.PI / 2)) + e;
    },
    easeInOutSine: function(t, e, i, n) {
      var r = i - e;
      return -r / 2 * (Math.cos(Math.PI * t / n) - 1) + e;
    },
    easeInExpo: function(t, e, i, n) {
      var r = i - e;
      return t == 0 ? e : r * Math.pow(2, 10 * (t / n - 1)) + e;
    },
    easeOutExpo: function(t, e, i, n) {
      var r = i - e;
      return t == n ? e + r : r * (-Math.pow(2, -10 * t / n) + 1) + e;
    },
    easeInOutExpo: function(t, e, i, n) {
      var r = i - e;
      return t === 0 ? e : t === n ? e + r : (t /= n / 2) < 1 ? r / 2 * Math.pow(2, 10 * (t - 1)) + e : r / 2 * (-Math.pow(2, -10 * --t) + 2) + e;
    },
    easeInCirc: function(t, e, i, n) {
      var r = i - e;
      return -r * (Math.sqrt(1 - (t /= n) * t) - 1) + e;
    },
    easeOutCirc: function(t, e, i, n) {
      var r = i - e;
      return r * Math.sqrt(1 - (t = t / n - 1) * t) + e;
    },
    easeInOutCirc: function(t, e, i, n) {
      var r = i - e;
      return (t /= n / 2) < 1 ? -r / 2 * (Math.sqrt(1 - t * t) - 1) + e : r / 2 * (Math.sqrt(1 - (t -= 2) * t) + 1) + e;
    },
    easeInElastic: function(t, e, i, n) {
      var r = i - e, o, a, l;
      return l = 1.70158, a = 0, o = r, t === 0 ? e : (t /= n) === 1 ? e + r : (a || (a = n * 0.3), o < Math.abs(r) ? (o = r, l = a / 4) : l = a / (2 * Math.PI) * Math.asin(r / o), -(o * Math.pow(2, 10 * (t -= 1)) * Math.sin((t * n - l) * (2 * Math.PI) / a)) + e);
    },
    easeOutElastic: function(t, e, i, n) {
      var r = i - e, o, a, l;
      return l = 1.70158, a = 0, o = r, t === 0 ? e : (t /= n) === 1 ? e + r : (a || (a = n * 0.3), o < Math.abs(r) ? (o = r, l = a / 4) : l = a / (2 * Math.PI) * Math.asin(r / o), o * Math.pow(2, -10 * t) * Math.sin((t * n - l) * (2 * Math.PI) / a) + r + e);
    },
    easeInOutElastic: function(t, e, i, n) {
      var r = i - e, o, a, l;
      return l = 1.70158, a = 0, o = r, t === 0 ? e : (t /= n / 2) === 2 ? e + r : (a || (a = n * (0.3 * 1.5)), o < Math.abs(r) ? (o = r, l = a / 4) : l = a / (2 * Math.PI) * Math.asin(r / o), t < 1 ? -0.5 * (o * Math.pow(2, 10 * (t -= 1)) * Math.sin((t * n - l) * (2 * Math.PI) / a)) + e : o * Math.pow(2, -10 * (t -= 1)) * Math.sin((t * n - l) * (2 * Math.PI) / a) * 0.5 + r + e);
    },
    easeInBack: function(t, e, i, n, r) {
      var o = i - e;
      return r === void 0 && (r = 1.70158), o * (t /= n) * t * ((r + 1) * t - r) + e;
    },
    easeOutBack: function(t, e, i, n, r) {
      var o = i - e;
      return r === void 0 && (r = 1.70158), o * ((t = t / n - 1) * t * ((r + 1) * t + r) + 1) + e;
    },
    easeInOutBack: function(t, e, i, n, r) {
      var o = i - e;
      return r === void 0 && (r = 1.70158), (t /= n / 2) < 1 ? o / 2 * (t * t * (((r *= 1.525) + 1) * t - r)) + e : o / 2 * ((t -= 2) * t * (((r *= 1.525) + 1) * t + r) + 2) + e;
    },
    easeInBounce: function(t, e, i, n) {
      var r = i - e, o;
      return o = s.easeOutBounce(n - t, 0, r, n), r - o + e;
    },
    easeOutBounce: function(t, e, i, n) {
      var r = i - e;
      return (t /= n) < 1 / 2.75 ? r * (7.5625 * t * t) + e : t < 2 / 2.75 ? r * (7.5625 * (t -= 1.5 / 2.75) * t + 0.75) + e : t < 2.5 / 2.75 ? r * (7.5625 * (t -= 2.25 / 2.75) * t + 0.9375) + e : r * (7.5625 * (t -= 2.625 / 2.75) * t + 0.984375) + e;
    },
    easeInOutBounce: function(t, e, i, n) {
      var r = i - e, o;
      return t < n / 2 ? (o = s.easeInBounce(t * 2, 0, r, n), o * 0.5 + e) : (o = s.easeOutBounce(t * 2 - n, 0, r, n), o * 0.5 + r * 0.5 + e);
    }
  };
  return et = s, et;
}
var Ge = Xe();
const Dt = /* @__PURE__ */ Ae(Ge);
class Vt extends I {
  constructor(t, e) {
    super(), this.scrolling = !1, this.scrollList = t, this.options = e || {}, this.resolvedBackgroundColor = x(this.options.backgroundColor ?? 16250871), this.bg = new PIXI.Graphics(), this.addChild(this.bg), this.scroller = new We(this, e.scrollerOptions), this.addChild(this.scroller), this.scroller.y = 0, this.redraw(), this.registerScrollerEvents();
  }
  resizeScrollBar(t, e) {
  }
  get visibleLength() {
    return this.scrollList.height;
  }
  get maxLength() {
    return this.scrollList.maxHeight;
  }
  redraw() {
    this.bg.clear(), this.bg.beginFill(this.resolvedBackgroundColor.value, this.resolvedBackgroundColor.alpha), this.bg.drawRect(0, 0, this.options.width, this.visibleLength), this.scroller.redraw();
  }
  setScrollPercent(t) {
    const i = (this.visibleLength - this.scroller.height) * t;
    this.scroller.y = i;
  }
  registerScrollerEvents() {
    this.onHeldDown((i) => {
      const n = i.data.global.y - this.getGlobalPosition().y;
      let r = -1;
      n < this.scroller.y ? r = n : n > this.scroller.y + this.scroller.height && (r = n - this.scroller.height), r >= 0 && !this.scrolling && (this.scroller.y = rt(r, 0, this.visibleLength - this.scroller.height), this.emitScroll());
    }, 50);
    let t = 0, e = 0;
    this.scroller.onDragStart((i) => {
      this.scrolling = !0, t = i.global?.y ?? i.data?.global?.y ?? 0, e = this.scroller.y;
    }, 0), this.scroller.onDragMove((i) => {
      i.stopPropagation();
      const n = i.global?.y ?? i.data?.global?.y ?? 0, r = rt(e + (n - t), 0, this.visibleLength - this.scroller.height);
      r !== this.scroller.y && (this.scroller.y = r, this.emitScroll());
    }), this.scroller.onDragEnd(() => {
      this.scrolling = !1;
    });
  }
  emitScroll() {
    const t = this.visibleLength - this.scroller.height, e = this.scroller.y / t;
    this.emit("scrolled", e);
  }
}
class We extends I {
  constructor(t, e) {
    super(), this.scrollBar = t, this.styleObj = e || {}, this.resolvedColor = "color" in this.styleObj && this.styleObj.color !== void 0 ? x(this.styleObj.color) : x(0), this.rect = new PIXI.Graphics(), this.addChild(this.rect);
  }
  setStyle(t) {
    this.redraw();
  }
  redraw() {
    if (this.rect.clear(), this.scrollBar.visibleLength >= this.scrollBar.maxLength) return;
    const t = Math.ceil(this.scrollBar.visibleLength / (this.scrollBar.maxLength / this.scrollBar.visibleLength));
    this.rect.beginFill(this.resolvedColor.value, this.resolvedColor.alpha), this.rect.drawRect(0, 0, this.scrollBar.width, t), this.rect.endFill();
  }
}
const Et = (s, t = 0) => {
  const e = ht(s);
  return e.valid ? e.value : t;
}, Ne = {
  backgroundColor: 1710618,
  dividerColor: 3355443,
  dividerPixelHeight: 1,
  dividerPercentWidth: 100,
  dividerTopPadding: 0,
  dividerBottomPadding: 0,
  borderOpacity: 1,
  xPadding: 0,
  yPadding: 0
}, Ft = {
  disableTouchScroll: !1,
  disableScrollWheelScroll: !1,
  visibilityBuffer: 200,
  adjustVisibilityTime: 130
};
class Ve extends PIXI.Container {
  constructor(t, e, i) {
    super(), this.po = new I(), this.scrollRect = new I(), this.scrollDuration = 0, this._currentScroll = 0, this.lastScroll = 0, this.__width = 0, this.__height = 0, this.pointerdownStart = 0, this.startingVisibleChildIndex = 0, this.endingVisibleChildIndex = 0, this.scrollCurrentDur = 0, this.currentAdjustVisibilityDelta = 0, this.animationFrame = null, this.nextItemY = 0, this.scrollToDest = 0, this.listContainer = new I(), this.backgroundRect = new PIXI.Graphics(), this.scrollLength = 0, this.adjustedIndex = 0, this.maxHeight = 0, this.freezeScroll = !1, this.options = [], this._needsUpdateScoller = !0, this._registeredScrollEvent = !1, this.handleScrollWheelScroll = this.handleScrollWheelScroll.bind(this);
    const n = { ...Ne, ...t };
    this.interactive = !0, this.interactiveChildren = !0, this.__width = Et(n.width), this.__height = Et(n.height), this.performanceOptions = i ? { ...Ft, ...i } : { ...Ft }, this.scrollStyleOptions = n, this.resolvedBackgroundColor = x(n.backgroundColor ?? 1048575), this.scrollLength = 0, this.scrollMask = new PIXI.Graphics(), this.scrollMask.beginFill(16777215), this.scrollMask.drawRect(0, 0, this.__width, this.__height), this.scrollMask.endFill(), this.backgroundRect.beginFill(this.resolvedBackgroundColor.value, this.resolvedBackgroundColor.alpha), this.backgroundRect.drawRect(0, 0, this.__width, this.__height), this.backgroundRect.endFill(), this.addChild(this.backgroundRect), this.addChild(this.scrollMask), this.addChild(this.po), this.po.interactive = !0, this.po.mask = this.scrollMask, this.addChild(this.scrollRect);
    let r = 0;
    this.performanceOptions.disableScrollWheelScroll || this.registerScrollEvents(), this.performanceOptions.disableTouchScroll || (this.scrollRect.onSwipe(this.applySwipe.bind(this)), this.on("pointerdown", (o) => {
      this.scrollBar && this.scrollBar.scrolling || this.performanceOptions.disableTouchScroll || this.animationFrame !== null && (cancelAnimationFrame(this.animationFrame), this.po.inDrag || this.po.emit("dragstart", o), this.animationFrame = null);
    }), this.on("pointerup", () => {
      this.scrollBar && this.scrollBar.scrolling || this.performanceOptions.disableTouchScroll;
    }), this.po.onSwipe(this.applySwipe.bind(this)), this.po.onDragStart((o) => {
      this.scrollBar && this.scrollBar.scrolling || this.freezeScroll || (this.tweenFunc = Dt.easeOutElastic, this.scrollLength = 0, this.scrollCurrentDur = 0, this.scrollDuration = 0, this.currentAdjustVisibilityDelta = 0, r = o.data?.global?.y ?? o.global?.y ?? 0);
    }), this.po.onDragMove((o) => {
      if (this.scrollBar && this.scrollBar.scrolling || this.freezeScroll) return;
      const a = o.data?.global?.y ?? o.global?.y ?? r, l = a - r;
      r = a, l !== 0 && this.applyDrag(l);
    }), this.po.onDragEnd(() => {
      this.scrollBar && this.scrollBar.scrolling || this.adjustVisibility(0, !0);
    })), t.scrollBarOptions && (this.scrollBar = new Vt(this, t.scrollBarOptions), this.addChild(this.scrollBar), this.scrollBar.on("scrolled", (o) => {
      this._needsUpdateScoller = !1, this.setScrollPercent(o), this._needsUpdateScoller = !0;
    })), e && e.length && this.addScrollItems(
      e.map((o) => (o.onClick && (o.container.interactive = !0, o.container.buttonMode = !0, o.container.on("pointertap", o.onClick)), o.container))
    ), this.redraw();
  }
  handleScrollWheelScroll(t) {
    t.cancelable && t.preventDefault(), this.currentScroll += t.deltaY, this.adjustVisibility(null, !0);
  }
  destroy(t) {
    this._registeredScrollEvent && (document.removeEventListener("wheel", this.handleScrollWheelScroll), this._registeredScrollEvent = !1), super.destroy(t);
  }
  get utilizedLength() {
    return this.maxHeight - this.__height;
  }
  get scrollPercent() {
    return this.currentScroll / this.utilizedLength;
  }
  registerScrollEvents() {
    this.once("pointerover", () => {
      this._registeredScrollEvent = !0, document.addEventListener("wheel", this.handleScrollWheelScroll, { passive: !1 }), this.once("pointerout", () => {
        document.removeEventListener("wheel", this.handleScrollWheelScroll), this._registeredScrollEvent = !1, this.registerScrollEvents();
      });
    });
  }
  setScrollPercent(t) {
    t = rt(t, 0, 1);
    const e = this.currentScroll;
    this.currentScroll = this.utilizedLength * t, e !== this.currentScroll && this.adjustVisibility(null, !0);
  }
  findVisible() {
  }
  freeze() {
    this.toggleFreezeScroll(!0);
  }
  unfreeze() {
    this.toggleFreezeScroll(!1);
  }
  toggleFreezeScroll(t) {
    this.freezeScroll = t;
  }
  _containsPoint(t, e) {
    const i = this.toLocal(e), n = 0, r = this.__width, o = t.y - this.currentScroll, a = o + t.height;
    return n <= i.x && i.x <= r && o <= i.y && i.y <= a;
  }
  resize(t, e) {
    this.__width = t, this.__height = e, this.scrollMask.clear(), this.scrollMask.beginFill(16777215).drawRect(0, 0, this.__width, this.__height).endFill(), this.backgroundRect.clear(), this.backgroundRect.beginFill(this.resolvedBackgroundColor.value, this.resolvedBackgroundColor.alpha).drawRect(0, 0, this.__width, this.__height).endFill(), this.adjustVisibility(null, !0), this.scrollBar && this.scrollBar.redraw();
  }
  redraw() {
    this.adjustOptions(), this.scrollBar && (this.scrollBar.redraw(), this.scrollBar.x = this.po.width);
  }
  repositionOptions() {
    let t = 0;
    for (let e = 0; e < this.options.length; e++)
      this.options[e].y = t, t += this.options[e].height;
  }
  adjustVisibility(t, e = !1) {
    if (t === null && (t = 0), e)
      this.currentAdjustVisibilityDelta = 0;
    else {
      if (this.currentAdjustVisibilityDelta += t, this.currentAdjustVisibilityDelta < this.performanceOptions.adjustVisibilityTime)
        return;
      this.currentAdjustVisibilityDelta = 0;
    }
    let i = !1;
    for (let n = 0; n < this.options.length; n++) {
      const r = this.options[n], o = r.y + r.height + this.performanceOptions.visibilityBuffer >= this.currentScroll, a = this.__height + this.currentScroll >= r.y - this.performanceOptions.visibilityBuffer, l = r.visible;
      if (r.visible = a && o, r.visible && !i && (this.startingVisibleChildIndex = n, i = !0), !r.visible && i && (this.endingVisibleChildIndex = Math.min(n + 1, this.options.length - 1)), l !== r.visible ? (l ? r.emit("hide") : r.emit("show"), r.just_added && delete r.just_added) : r.just_added && (r.visible ? r.emit("show") : r.emit("hide"), delete r.just_added), !r.visible && !l && i)
        return;
    }
    this.endingVisibleChildIndex = this.options.length - 1;
  }
  adjustOptions() {
    this.po && this.po.parent === this && (this.po.y = -this.currentScroll, this.adjustedIndex++);
  }
  animateScroll(t) {
    const e = Date.now(), i = e - t;
    return this.currentAdjustVisibilityDelta += i, this.scrollCurrentDur += i, this.scrollCurrentDur >= this.scrollDuration ? (this.animationFrame = null, this.currentScroll = this.scrollToDest, this.currentAdjustVisibilityDelta = 0, this.adjustVisibility(null, !0), null) : (this.tweenFunc && (this.currentScroll = this.tweenFunc(this.scrollCurrentDur, this.lastScroll, this.scrollToDest, this.scrollDuration)), this.adjustVisibility(i), requestAnimationFrame(() => {
      this.animationFrame !== null && (this.animationFrame = this.animateScroll(e));
    }));
  }
  applyDrag(t) {
    if (this.animationFrame || this.maxHeight <= this.__height)
      return;
    if (t > 0 && this._currentScroll === 0) {
      this.adjustVisibility(null, !0);
      return;
    } else if (t < 0 && this._currentScroll === this.maxHeight - this.__height) {
      this.adjustVisibility(null, !0);
      return;
    }
    this.lastScroll = this._currentScroll, this.scrollLength += t, this.scrollToDest = this.scrollLength >= 0 ? Math.min(this.maxHeight - this.__height, this._currentScroll - t) : Math.max(0, this._currentScroll - t), this.scrollDuration += Math.abs(t);
    const e = Math.abs(this._currentScroll - this.scrollToDest), i = e > 1e3 ? 4e3 : e > 700 ? 3e3 : e > 500 ? 2e3 : e > 200 ? 1e3 : 400;
    this.scrollDuration = Math.min(this.scrollDuration, i), this.animationFrame = this.animateScroll(Date.now());
  }
  applySwipe(t) {
    if (Math.abs(t) < 1) return;
    this.animationFrame && (cancelAnimationFrame(this.animationFrame), this.animationFrame = null), this.tweenFunc = Dt.easeOutCubic, this.lastScroll = this._currentScroll, this.scrollCurrentDur = 0;
    const e = Math.abs(t), i = e < 10 ? 25 : e < 25 ? 30 : e < 30 ? 35 : e < 35 ? 55 : e < 40 ? 60 : e < 60 ? 65 : 80, n = t * i;
    if (this.maxHeight <= this.__height)
      return;
    this.scrollToDest = t >= 0 ? Math.min(this.maxHeight - this.__height, this._currentScroll + n) : Math.max(0, this._currentScroll + n);
    const r = Math.abs(this._currentScroll - this.scrollToDest);
    let o;
    this.scrollToDest === 0 || this.scrollToDest === this.maxHeight - this.__height + 0 ? o = r > 1e3 ? 1e3 : r > 500 ? 500 : 200 : o = r > 2700 ? 4e3 : r > 2300 ? 3500 : r > 1500 ? 3e3 : r > 1e3 ? 2700 : r > 700 ? 2300 : r > 500 ? 2e3 : r > 300 ? 1500 : r > 100 ? 1e3 : 700, this.scrollDuration = Math.min(o), this.animationFrame = this.animateScroll(Date.now());
  }
  set currentScroll(t) {
    const e = Math.max(0, this.maxHeight - this.__height);
    t < 0 ? t = 0 : t > e && (t = e), this._currentScroll = t, this.scrollBar && this._needsUpdateScoller && this.scrollBar.setScrollPercent(this.scrollPercent), this.adjustOptions();
  }
  get currentScroll() {
    return this._currentScroll;
  }
  addScrollItems(t) {
    t.forEach((e) => {
      const i = e;
      i.just_added = !0, i.visible = !0, this.po.addChild(i), i.interactive && (i.hitArea = new PIXI.Rectangle(0, 0, i.width, i.height)), this.options.push(i);
    }), this.recalculateHeight(), this.repositionOptions(), this.adjustVisibility(null, !0), this.redraw();
  }
  addScrollItem(t) {
    this.addScrollItems([t]);
  }
  recalculateHeight() {
    let t = 0;
    this.options.forEach((e) => {
      t += e.height;
    }), this.maxHeight = t;
  }
  spliceScrollItems(t, e, i = !0) {
    const n = typeof e == "number" && e >= 0 ? e : this.options.length, r = [];
    for (let o = t; o < n; o++)
      r.push(o);
    this.removeScrollItems(r, i);
  }
  removeScrollItems(t, e = !0) {
    const i = Array.isArray(t) ? t : [t], n = [];
    return i.forEach((r) => {
      const o = typeof r == "number" ? this.options[r] : r, a = this.options.find((l) => l === o);
      a && (n.push(this.options.indexOf(a)), a.parent === this.po && this.po.removeChild(a), e && a.destroy({ children: !0 }));
    }), n.length ? (this.options = this.options.filter((r, o) => !n.includes(o)), this.recalculateHeight(), this._currentScroll > this.maxHeight - this.__height && (this.currentScroll = Math.max(0, this.maxHeight - this.__height)), this.repositionOptions(), this.adjustVisibility(null, !0), this.redraw(), !0) : !1;
  }
  recurseChildren(t, e, i) {
    if ((t.interactive || t.interactiveChildren) && this._containsPoint(t, e)) {
      t.interactive && i.push(t);
      const n = t;
      t.interactiveChildren && n.children && n.children.forEach((r) => {
        this.recurseChildren(r, e, i);
      });
    }
    return i;
  }
}
const Ot = {
  linear: (s) => s
};
function Pt(s) {
  const t = s.replace("#", ""), e = parseInt(t, 16), i = e >> 16 & 255, n = e >> 8 & 255, r = e & 255;
  return [i, n, r];
}
function it(s) {
  const t = (e) => {
    const n = Math.min(255, Math.max(0, Math.round(e))).toString(16);
    return n.length === 1 ? "0" + n : n;
  };
  return `#${t(s[0])}${t(s[1])}${t(s[2])}`;
}
class ze {
  constructor(t, e) {
    this.updater = () => {
    }, this.ender = () => {
    }, this.length = 1e3, this.easingName = "linear", this.startColors = t.map(Pt), this.endColors = e.map(Pt);
  }
  onUpdate(t) {
    return this.updater = t, this;
  }
  onEnd(t) {
    return this.ender = t, this;
  }
  duration(t) {
    return this.length = t, this;
  }
  easing(t) {
    return this.easingName = t, this;
  }
  start(t) {
    return this.startTime = performance.now(), typeof t == "function" && setTimeout(t, 0), this;
  }
  update() {
    if (this.startTime == null) return null;
    const i = (performance.now() - this.startTime) / this.length;
    if (i >= 1) {
      const a = this.endColors.map((l) => {
        const h = it(l);
        return { hex: () => h };
      });
      return this.updater(a, 1), this.stop(), a;
    }
    const r = (Ot[this.easingName] || Ot.linear)(Math.max(0, Math.min(1, i))), o = this.endColors.map((a, l) => {
      const h = this.startColors[l], c = [
        h[0] + (a[0] - h[0]) * r,
        h[1] + (a[1] - h[1]) * r,
        h[2] + (a[2] - h[2]) * r
      ], u = it(c);
      return { hex: () => u };
    });
    return this.updater(o, i), o;
  }
  stop() {
    this.startTime = void 0;
    const t = this.endColors.map((e) => {
      const i = it(e);
      return { hex: () => i };
    });
    return this.ender(t, 1), this;
  }
}
const ci = "__pixi-dom-dynamic-texture-atlas";
var je = /* @__PURE__ */ ((s) => (s.flexStart = "flex-start", s.flexEnd = "flex-end", s.center = "center", s.spaceBetween = "spaceBetween", s.spaceAround = "spaceAround", s.spaceEvenly = "spaceEvenly", s))(je || {}), Ue = /* @__PURE__ */ ((s) => (s.row = "row", s.row_reverse = "row-reverse", s.column = "column", s.column_reverse = "column-reverse", s))(Ue || {}), $e = /* @__PURE__ */ ((s) => (s.nowrap = "nowrap", s.wrap = "wrap", s.wrap_reverse = "wrap-reverse", s))($e || {}), Ye = /* @__PURE__ */ ((s) => (s.LINEAR = "linear", s.QUADRATIC = "quadtratic", s.CUBIC = "cubic", s.QUARTIC = "quartic", s.QUINTIC = "quintic", s.SINUSOIDAL = "sinusoidal", s.EXPONENTIAL = "exponential", s.CIRCULAR = "circular", s.ELASTIC = "elastic", s.BACK = "back", s))(Ye || {}), B = /* @__PURE__ */ ((s) => (s.background = "background", s.circle_color = "circle_color", s.circle_position = "circle_position", s.label = "label", s))(B || {});
const E = 2;
class Ke extends PIXI.Container {
  /**
   * Creates a new Toggle instance.
   * @param options - Configuration options for the toggle appearance and behavior
   * @param isToggled - Initial toggle state (default: false). Prefer using options.startingValue instead.
   */
  constructor(t, e) {
    super(), this._toggled = !0, this.circleRadius = 0, this.circleDiameter = 0, this.computedBorderRadius = 0, this.onText = null, this.offText = null, this.usingLabels = !1, this.tween = null, this.backgroundColorsArrayIndex = null, this.circleColorsArrayIndex = null, this.toggleCircleTravelDistance = 0, this.options = t, this.resolvedColors = {
      onBackground: x(t.onBackgroundColor),
      offBackground: x(t.offBackgroundColor),
      onCircle: x(t.onCircleColor ?? t.onToggleColor),
      offCircle: x(t.offCircleColor ?? t.offToggleColor),
      outline: t.backgroundOutline ? x(t.backgroundOutline.color) : null
    };
    const i = t.startingValue ?? e ?? !1;
    this.backgroundGraphic = new PIXI.Graphics();
    const n = t.borderRadius ? t.borderRadius : 50;
    if (t.borderRadius = n, this.computedBorderRadius = t.borderRadius / 100 * t.height, this.backgroundGraphic.drawRoundedRect(0, 0, t.width, t.height, this.computedBorderRadius), this.addChild(this.backgroundGraphic), t.labelOptions) {
      const { fontName: r, onLabel: o, offLabel: a, onColor: l, offColor: h } = t.labelOptions;
      this.onText = X(o, { font: r, align: "left" }), this.offText = X(a, { font: r, align: "left" }), this.addChild(this.onText), this.addChild(this.offText), this.onText.visible = !1, this.offText.visible = !1;
      const c = t.width / 2 - this.offText.width;
      if (c < 0)
        throw new Error("Label for off text was too long");
      this.offText.x = t.width / 2 + c / 2 - E, M(this.offText, $(h));
      const u = t.height - this.offText.height;
      if (u < 0)
        throw new Error("Label font is too large to fit within height of toggle, either increase height or use smaller font");
      this.offText.y = u / 2;
      const d = t.width / 2 - this.onText.width;
      if (d < 0)
        throw new Error("Label for on text was too long");
      this.onText.x = E + d / 2, M(this.onText, $(l));
      const f = t.height - this.onText.height;
      if (f < 0)
        throw new Error("Label font is too large to fit within height of toggle, either increase height or use smaller font");
      this.onText.y = f / 2, this.usingLabels = !0;
    }
    this.circleRadius = this.options.height / 2 - E, this.circleDiameter = this.circleRadius * 2, this.circleGraphic = new PIXI.Graphics(), this.circleGraphic.y = E, this.addChild(this.circleGraphic), this.toggleCircleTravelDistance = Math.abs(this.getCircleCenter(!1) - this.getCircleCenter(!0)), this.interactive = !0, this.buttonMode = !0, this.on("pointerdown", () => {
      this.toggled = !this.toggled;
    }), this.updateToggle = this.staticToggleUpdate.bind(this), this._toggled = i, this.updateToggle(), this.updateToggle = t.animationOptions ? this.animatedToggleUpdate.bind(this) : this.staticToggleUpdate.bind(this);
  }
  get activeBackgroundColor() {
    return this.toggled ? this.resolvedColors.onBackground.value : this.resolvedColors.offBackground.value;
  }
  get inactiveBackgroundColor() {
    return this.toggled ? this.resolvedColors.offBackground.value : this.resolvedColors.onBackground.value;
  }
  get activeCircleColor() {
    return this.toggled ? this.resolvedColors.onCircle.value : this.resolvedColors.offCircle.value;
  }
  get inactiveCircleColor() {
    return this.toggled ? this.resolvedColors.offCircle.value : this.resolvedColors.onCircle.value;
  }
  get activeTextLabel() {
    return this.toggled ? this.onText : this.offText;
  }
  get inactiveTextLabel() {
    return this.toggled ? this.offText : this.onText;
  }
  get travelToX() {
    return this.toggled ? this.getCircleCenter(!1) : this.getCircleCenter(!0);
  }
  set toggled(t) {
    this.emit("toggle-change", t), this._toggled = t, this.updateToggle();
  }
  /** Gets the current toggle state */
  get toggled() {
    return this._toggled;
  }
  /**
   * Registers a callback to be invoked when the toggle state changes.
   * @param callback - Function to call with the new toggle state (boolean)
   */
  onToggle(t) {
    this.on("toggle-change", t);
  }
  animateToggle() {
    this.tween && this.tween.update() && requestAnimationFrame(() => this.animateToggle());
  }
  midAnimationToggleUpdate(t, e) {
    const i = this.options.animationOptions;
    if (!i) return;
    const n = i.exclude, r = this.toggleCircleTravelDistance * e;
    if (this.usingLabels && this.activeTextLabel && this.inactiveTextLabel && (!n || !n.includes(B.label)) && (this.activeTextLabel.visible = !0, this.inactiveTextLabel.visible = !0, this.inactiveTextLabel.alpha = 1 - e, this.activeTextLabel.alpha = e), this.backgroundColorsArrayIndex !== null) {
      this.backgroundGraphic.clear();
      const o = this.options.backgroundOutline, a = this.resolvedColors.outline;
      o && a && this.backgroundGraphic.lineStyle(o.width, a.value, a.alpha);
      const l = t[this.backgroundColorsArrayIndex];
      l && (this.backgroundGraphic.beginFill(U(l.hex())), this.backgroundGraphic.drawRoundedRect(0, 0, this.options.width, this.options.height, this.computedBorderRadius), this.backgroundGraphic.endFill());
    }
    if ((!n || !n.includes(B.circle_position)) && (this.toggled ? this.circleGraphic.x = this.travelToX + r : this.circleGraphic.x = this.travelToX - r), this.circleColorsArrayIndex !== null) {
      const o = t[this.circleColorsArrayIndex];
      o && this.setCircleColor(U(o.hex()));
    }
  }
  animatedToggleUpdate() {
    const t = this.options.animationOptions;
    if (!t) {
      this.staticToggleUpdate();
      return;
    }
    const e = t.exclude, i = [], n = [];
    (!e || !e.includes(B.background)) && (i.push(N(this.activeBackgroundColor)), n.push(N(this.inactiveBackgroundColor)), this.backgroundColorsArrayIndex = 0), (!e || !e.includes(B.circle_color)) && (i.push(N(this.activeCircleColor)), n.push(N(this.inactiveCircleColor)), this.circleColorsArrayIndex = i.length - 1), this.tween = new ze(n, i).duration(t.duration).easing(t.type).onUpdate(this.midAnimationToggleUpdate.bind(this)).onEnd(this.staticToggleUpdate.bind(this)).start(() => this.animateToggle());
  }
  staticToggleUpdate() {
    this.backgroundGraphic.clear();
    const t = this.options.backgroundOutline, e = this.resolvedColors.outline;
    t && e && this.backgroundGraphic.lineStyle(t.width, e.value, e.alpha);
    let i, n, r;
    this._toggled ? (r = this.resolvedColors.onBackground, i = this.options.width - this.circleDiameter - E, n = this.resolvedColors.onCircle, this._showOnText()) : (r = this.resolvedColors.offBackground, i = E, n = this.resolvedColors.offCircle, this._showOffText()), this.backgroundGraphic.beginFill(r.value, r.alpha), this.backgroundGraphic.drawRoundedRect(0, 0, this.options.width, this.options.height, this.computedBorderRadius), this.backgroundGraphic.endFill(), this.setCircleColor(n.value, n.alpha), this.circleGraphic.x = i;
  }
  setCircleColor(t, e = 1) {
    this.circleGraphic.clear(), this.circleGraphic.beginFill(t, e), this.circleGraphic.drawCircle(this.circleRadius, this.circleRadius, this.circleRadius), this.circleGraphic.endFill();
  }
  getCircleCenter(t) {
    return t ? this.options.width - E - this.circleDiameter : E;
  }
  _showOnText() {
    this.usingLabels && this.onText && this.offText && (this.onText.visible = !0, this.offText.visible = !1);
  }
  _showOffText() {
    this.usingLabels && this.onText && this.offText && (this.onText.visible = !1, this.offText.visible = !0);
  }
}
class qe extends I {
  /**
   * Creates a new Button instance.
   * @param text - The label text to display on the button
   * @param styleOptions - Configuration options for button appearance
   */
  constructor(t, e) {
    super(), this.bitmapTxtSprite = null, this.txtSprite = null, this.bgGraphic = null, this.bgSprite = null, this.styleOptions = { defaultStyle: {}, font: "", useBitmapText: !0 }, this._btnState = 0, this._text = t, this.interactive = !0, this.buttonMode = !0, this.on(
      "pointerdown",
      () => this.btnState = 2
      /* PRESSED */
    ), this.on(
      "pointerup",
      () => this.btnState = 0
      /* NONE */
    ), this.on(
      "pointerupoutside",
      () => this.btnState = 0
      /* NONE */
    ), this.on(
      "pointerover",
      () => this.btnState = 1
      /* HOVER */
    ), this.on(
      "pointerout",
      () => this.btnState = 0
      /* NONE */
    ), this.updateStyle(e);
  }
  set btnState(t) {
    t !== this._btnState && (this._btnState = t, this.redraw());
  }
  /**
   * Sets the button label text.
   * @param value - New text to display
   */
  set text(t) {
    this._text = t, this.redrawText();
  }
  /**
   * Updates the button's style options and triggers a redraw.
   * @param styleOptions - New style configuration to apply
   */
  updateStyle(t) {
    const e = this.styleOptions.useBitmapText !== t.useBitmapText;
    this.styleOptions = { ...this.styleOptions, ...t }, this.styleOptions.useBitmapText = this.styleOptions.useBitmapText ?? !1, e && this.clear(), this.redraw();
  }
  /**
   * Forces a complete redraw of the button including background and text.
   */
  redraw() {
    this.redrawBg(), this.redrawText();
  }
  /**
   * Redraws just the text portion of the button.
   */
  redrawText() {
    const t = this.currentStyleState;
    let e;
    if (this.styleOptions.useBitmapText ? (this.bitmapTxtSprite || (this.bitmapTxtSprite = X("", { font: this.styleOptions.font, align: "center" })), this.txtSprite && (this.txtSprite.destroy(), this.txtSprite = null), this.bitmapTxtSprite.maxWidth = this.width, e = this.bitmapTxtSprite) : (this.txtSprite || (this.txtSprite = new PIXI.Text("", { fontFamily: this.styleOptions.font, align: "center" })), this.styleOptions.fontSize && (this.txtSprite.style.fontSize = this.styleOptions.fontSize), this.bitmapTxtSprite && (this.bitmapTxtSprite.destroy({ children: !0 }), this.bitmapTxtSprite = null), e = this.txtSprite), t.textColor !== void 0 && t.textColor !== null) {
      const i = x(t.textColor);
      this.bitmapTxtSprite && this.styleOptions.useBitmapText ? M(this.bitmapTxtSprite, i.value) : this.txtSprite && (this.txtSprite.style.fill = i.value);
    }
    e.parent || this.addChild(e), e.text = this._text, this.styleOptions.useBitmapText ? (e.x = t.width / 2 - e.width / 2, e.y = t.height / 2 - e.height / 2) : this.txtSprite && (this.txtSprite.anchor.set(0.5), e.x = t.width / 2, e.y = t.height / 2);
  }
  get textSpriteUtilized() {
    return this.styleOptions.useBitmapText ? this.bitmapTxtSprite : this.txtSprite;
  }
  redrawBg() {
    const t = this.currentStyleState, { backgroundColor: e, borderRadius: i, borderColor: n, borderWidth: r, width: o, height: a, backgroundTexture: l } = t, h = typeof t.backgroundOpacity == "number" ? t.backgroundOpacity : 1, c = typeof t.borderOpacity == "number" ? t.borderOpacity : 1;
    if (e != null) {
      this.bgGraphic ? this.bgGraphic.clear() : this.bgGraphic = new PIXI.Graphics(), this.bgGraphic.parent || this.addChild(this.bgGraphic);
      const u = x(e);
      if (this.bgGraphic.beginFill(u.value, u.alpha * h), r) {
        const d = n != null ? x(n) : null;
        this.bgGraphic.lineStyle(r, d?.value ?? 0, (d?.alpha ?? 1) * c);
      }
      if (i) {
        const d = i / 100 * a;
        this.bgGraphic.drawRoundedRect(0, 0, o, a, d);
      } else
        this.bgGraphic.drawRect(0, 0, o, a);
      this.bgGraphic.endFill();
    }
    l && (this.bgSprite || (this.bgSprite = new PIXI.Sprite()), this.bgSprite.parent || this.addChild(this.bgSprite), this.bgSprite.texture = l, this.bgSprite.x = o / 2 - this.bgSprite.width / 2, this.bgSprite.y = a / 2 - this.bgSprite.height / 2), this.hitArea = new PIXI.Rectangle(0, 0, o, a);
  }
  clear() {
    const t = this.textSpriteUtilized;
    t && (this.removeChild(t), t.destroy({ children: !0 }), this.bitmapTxtSprite = null, this.txtSprite = null), this.bgGraphic && (this.removeChild(this.bgGraphic), this.bgGraphic.destroy(), this.bgGraphic = null), this.bgSprite && (this.removeChild(this.bgSprite), this.bgSprite.destroy(), this.bgSprite = null);
  }
  get currentStyleState() {
    const t = this.styleOptions.defaultStyle;
    let e;
    switch (this._btnState) {
      case 1:
        e = this.styleOptions.hoverStyle ? { ...t, ...this.styleOptions.hoverStyle } : t;
        break;
      case 2:
        e = this.styleOptions.pressedStyle ? { ...t, ...this.styleOptions.pressedStyle } : this.styleOptions.hoverStyle ? { ...t, ...this.styleOptions.hoverStyle } : t;
        break;
      case 0:
      default:
        e = t;
        break;
    }
    return {
      ...e,
      width: e.width ?? 0,
      height: e.height ?? 0
    };
  }
}
function Qe(s) {
  const t = { ...s };
  return t.handleRadius !== void 0 && t.circleRadius === void 0 && (t.circleRadius = t.handleRadius), t.trackColor !== void 0 && t.inactiveColor === void 0 && (t.inactiveColor = t.trackColor), t.handleColor !== void 0 && t.circleColor === void 0 && (t.circleColor = t.handleColor), t.value !== void 0 && t.startingValue === void 0 && (t.startingValue = t.value), t.min !== void 0 && t.minValue === void 0 && (t.minValue = t.min), t.max !== void 0 && t.maxValue === void 0 && (t.maxValue = t.max), t.startingValue = t.startingValue ?? 0, t.minValue = t.minValue ?? 0, t.maxValue = t.maxValue ?? 100, t.circleRadius = t.circleRadius ?? 10, t.activeColor = t.activeColor ?? 4886745, t.inactiveColor = t.inactiveColor ?? 6710886, t.circleColor = t.circleColor ?? 16777215, t.down && (t.down.handleRadius !== void 0 && t.down.circleRadius === void 0 && (t.down.circleRadius = t.down.handleRadius), t.down.handleColor !== void 0 && t.down.circleColor === void 0 && (t.down.circleColor = t.down.handleColor)), t.hover && (t.hover.handleRadius !== void 0 && t.hover.circleRadius === void 0 && (t.hover.circleRadius = t.hover.handleRadius), t.hover.handleColor !== void 0 && t.hover.circleColor === void 0 && (t.hover.circleColor = t.hover.handleColor)), t;
}
class Ze extends PIXI.Container {
  /**
   * Creates a new Slider instance.
   * @param options - Configuration options for the slider appearance and behavior
   */
  constructor(t) {
    super(), this.isDragging = !1, this.isHovered = !1, this.curOutlineWidth = 0, this.lastX = 0, this.resolvedScale = null, this.options = Qe(t), this.currentValue = this.options.startingValue, this.backgroundGraphic = new PIXI.Graphics(), super.addChild(this.backgroundGraphic), this.circleRadius = this.options.circleRadius, this.circleHandle = new I(), this.circleGraphic = new PIXI.Graphics(), this.circleGraphic.drawCircle(0, this.circleRadius, this.circleRadius), this.circleHandle.addChild(this.circleGraphic), super.addChild(this.circleHandle);
    const e = (this.currentValue - this.options.minValue) / (this.options.maxValue - this.options.minValue);
    this.circleHandle.x = e * this.options.width, this.redrawCircle(), this.redrawBar(), this.circleHandle.onMouseOver(() => {
      this.isHovered = !0, this.redrawCircle();
    }), this.circleHandle.onMouseOut(() => {
      this.isHovered && (this.isHovered = !1, this.isDragging || this.redrawCircle());
    });
    let i = 0, n = 0;
    this.circleHandle.onDragStart((r) => {
      this.resolvedScale = null, this.resolveScale(), this.isDragging = !0, i = r.global?.x ?? r.data?.global?.x ?? 0, n = this.circleHandle.x, this.redrawCircle();
    }, 0), this.circleHandle.onDragMove((r) => {
      if (!this.isDragging) return;
      const o = r.global?.x ?? r.data?.global?.x ?? 0, a = this.options.preventScaleAdjustment ? 1 : this.resolveScale().x, l = n + (o - i) * a, h = Math.max(0, Math.min(l, this.options.width));
      h !== this.circleHandle.x && (this.circleHandle.x = h, this.currentValue = this.calculateValue(), this.redrawBar(), super.emit("slider-change", this.currentValue));
    }), this.circleHandle.onDragEnd(() => {
      this.isDragging && (this.resolvedScale = null, this.isDragging = !1, this.redrawCircle());
    });
  }
  resolveScale() {
    if (this.resolvedScale) return this.resolvedScale;
    let t = 1 / this.scale.x, e = 1 / this.scale.y, i = this.parent;
    for (; i; )
      t /= i.scale.x, e /= i.scale.y, i = i.parent;
    return this.resolvedScale = { x: t, y: e };
  }
  calculateValue() {
    const { maxValue: t, minValue: e, width: i } = this.options, n = this.circleHandle.x / i;
    return Je(e, t, n);
  }
  redrawCircle() {
    this.circleGraphic.clear();
    let t = this.options.circleOpacity || 1;
    this.isDragging && this.options.down?.circleOpacity ? t = this.options.down.circleOpacity : this.isHovered && this.options.hover?.circleOpacity && (t = this.options.hover.circleOpacity);
    let e = this.options.circleRadius;
    this.isDragging && this.options.down?.circleRadius ? e = this.options.down.circleRadius : this.isHovered && this.options.hover?.circleRadius && (e = this.options.hover.circleRadius);
    let i = this.options.circleColor;
    this.isDragging && this.options.down?.circleColor ? i = this.options.down.circleColor : this.isHovered && this.options.hover?.circleColor && (i = this.options.hover.circleColor);
    let n = 0;
    this.isDragging && this.options.down?.circleOutlineWidth ? n = this.options.down.circleOutlineWidth : this.isHovered && this.options.hover?.circleOutlineWidth ? n = this.options.hover.circleOutlineWidth : this.options.circleOutlineWidth && (n = this.options.circleOutlineWidth);
    let r = this.options.circleOutlineColor ?? 0;
    this.isDragging && this.options.down?.circleOutlineColor ? r = this.options.down.circleOutlineColor : this.isHovered && this.options.hover?.circleOutlineColor && (r = this.options.hover.circleOutlineColor);
    let o = this.options.circleOutlineOpacity || 1;
    this.isDragging && this.options.down?.circleOutlineOpacity ? o = this.options.down.circleOutlineOpacity : this.isHovered && this.options.hover?.circleOutlineOpacity && (o = this.options.hover.circleOutlineOpacity);
    const a = x(i), l = x(r);
    this.circleGraphic.lineStyle(n, l.value, l.alpha * o), this.circleGraphic.beginFill(a.value, a.alpha * t), this.circleGraphic.drawCircle(0, e, e), this.circleGraphic.endFill(), ct(this.circleGraphic, { axis: "y", parent: { height: this.options.height } });
  }
  redrawBar() {
    const t = this.circleHandle.x, e = this.options.width - t;
    this.backgroundGraphic.clear();
    const i = this.options.opacity || 1, n = x(this.options.activeColor), r = x(this.options.inactiveColor);
    this.backgroundGraphic.beginFill(n.value, n.alpha * i), this.backgroundGraphic.drawRect(0, 0, t, this.options.height), this.backgroundGraphic.endFill(), this.backgroundGraphic.beginFill(r.value, r.alpha * i), this.backgroundGraphic.drawRect(t, 0, e, this.options.height), this.backgroundGraphic.endFill();
  }
  /**
   * Removes a previously registered change listener.
   * @param callback - The callback function to remove
   */
  offChange(t) {
    super.off("slider-change", t);
  }
  /**
   * Registers a callback to be invoked when the slider value changes.
   * @param callback - Function to call with the new slider value
   */
  onChange(t) {
    super.on("slider-change", t);
  }
}
function Je(s, t, e) {
  return (1 - e) * s + e * t;
}
const ti = /^(?:[a-z]+:|\/\/)/i, ei = (s) => {
  if (!s || typeof s != "string" || ti.test(s) || s.startsWith("data:") || s.startsWith("blob:") || typeof window > "u" || typeof window.location > "u")
    return s;
  try {
    return new URL(s, window.location.href).toString();
  } catch {
    return s;
  }
};
class ii {
  constructor(t) {
    this.fontLookup = {}, this.assetQueue = [];
    const e = PIXI;
    S();
    const i = typeof e.Assets < "u";
    this.useAssets = i, this.loader = t ?? null, this.useAssets || (this.loader = this.loader ?? Lt() ?? ot());
  }
  registerLoadedFont(t, e) {
    if (!t || !e)
      return;
    const i = PIXI;
    if (S() >= 8) {
      const d = i?.Cache;
      if (d && typeof d.set == "function") {
        const f = e?.fontFamily, p = [t, `${t}-bitmap`];
        f && f !== t && p.push(f, `${f}-bitmap`), p.forEach((g) => {
          try {
            d.has(g) || d.set(g, e);
          } catch {
          }
        });
      }
      return;
    }
    const r = i?.BitmapFont ?? i?.extras?.BitmapFont ?? i?.extras?.BitmapText?.BitmapFont ?? null;
    if (typeof r != "function")
      return;
    let o = null;
    if (e instanceof r)
      o = e;
    else if (e?.bitmapFont instanceof r)
      o = e.bitmapFont;
    else if (e?.data && e?.textures)
      try {
        o = new r(e);
      } catch {
        o = null;
      }
    if (!o)
      return;
    const a = o.fontFamily ?? o.font ?? o.name ?? t, l = /* @__PURE__ */ new Set(), h = (d) => {
      d && (l.add(d), d.endsWith("-bitmap") || l.add(`${d}-bitmap`));
    };
    h(t), h(a);
    const c = i?.Cache ?? i?.Assets?.cache;
    c && typeof c.set == "function" && l.forEach((d) => {
      try {
        c.set(d, o);
      } catch {
      }
    }), [
      i?.BitmapFont?.available,
      i?.BitmapFont?.fonts,
      i?.extras?.BitmapFont?.available,
      i?.extras?.BitmapText?.fonts
    ].forEach((d) => {
      if (d) {
        if (d instanceof Map) {
          const f = (p) => {
            p && !d.has(p) && d.set(p, o);
          };
          f(a), f(t), f(a ? `${a}-bitmap` : void 0), f(t ? `${t}-bitmap` : void 0);
          return;
        }
        if (d instanceof Set) {
          a && (d.add(a), d.add(`${a}-bitmap`)), d.add(t), d.add(`${t}-bitmap`);
          return;
        }
        typeof d == "object" && (a && !d[a] && (d[a] = o), d[t] || (d[t] = o), a && !d[`${a}-bitmap`] && (d[`${a}-bitmap`] = o), d[`${t}-bitmap`] || (d[`${t}-bitmap`] = o));
      }
    });
  }
  add(t, e) {
    if (!t || !e)
      throw new Error("FontLoader.add requires both alias and url.");
    if (this.fontLookup[t] || ye(t))
      return this;
    this.fontLookup[t] = !0;
    const i = ei(e);
    return this.useAssets ? this.assetQueue.push({ alias: t, src: i }) : this.loader?.add(t, i), this;
  }
  async load(t) {
    if (this.useAssets) {
      const i = PIXI.Assets, n = [];
      if (this.assetQueue.forEach(({ alias: r, src: o }) => {
        i.add({ alias: r, src: o }), n.push(r);
      }), n.length) {
        const r = await i.load(n);
        n.length === 1 ? this.registerLoadedFont(n[0], r) : r && typeof r == "object" && !Array.isArray(r) && n.forEach((o) => {
          const a = r[o];
          a && this.registerLoadedFont(o, a);
        });
      }
      this.assetQueue = [], t?.();
      return;
    }
    const e = this.loader ?? (this.loader = ot());
    await new Promise((i) => {
      e.load(() => {
        t?.(), i();
      });
    });
  }
}
const ri = async (s, t = {}) => {
  const {
    width: e = 800,
    height: i = 600,
    backgroundColor: n = 0,
    antialias: r = !0,
    forceCanvas: o = !1,
    ...a
  } = t, l = $(n), h = Math.floor(S()), c = PIXI.Application;
  let u;
  return h >= 8 ? (u = new c(), await u.init({ width: e, height: i, backgroundColor: l, antialias: r, canvas: s, ...a })) : u = new c({ width: e, height: i, backgroundColor: l, antialias: r, view: s, forceCanvas: o, ...a }), u.ticker && (u.ticker.start(), h < 8 && u.ticker.add(() => u.renderer.render(u.stage))), h >= 7 && u.renderer.events ? u.renderer.events.setTargetElement(s) : h >= 5 && u.renderer.plugins && u.renderer.plugins.interaction && u.renderer.plugins.interaction.setTargetElement(s), h >= 7 && typeof u.stage.eventMode < "u" ? u.stage.eventMode = "static" : u.stage.interactive = !0, u.stage.interactiveChildren = !0, At(u.renderer), u;
}, si = {
  createApp: ri,
  getPixiVersion: S,
  getLoader: Lt,
  newLoader: ot
}, di = {
  centerPixiObject: ct,
  string2hex: U,
  normalizeColor: x,
  colorToInt: $,
  normalizeColorOr: qt,
  safeColorInt: k
}, ni = (s) => {
  s.Slider = s.Slider || Ze, s.Toggle = s.Toggle || Ke, s.TextField = s.TextField || Pe, s.TextArea = s.TextArea || Re, s.Element = s.Element || I, s.ScrollBar = s.ScrollBar || Vt, s.ScrollList = s.ScrollList || Ve, s.Button = s.Button || qe, s.FontLoader = s.FontLoader || ii, s.PixiAdapter = s.PixiAdapter || si;
  const t = s.utils || (s.utils = {});
  typeof t.string2hex != "function" && (t.string2hex = U), typeof t.hex2string != "function" && (t.hex2string = (e) => `#${`000000${k(e).toString(16)}`.slice(-6)}`), typeof t.centerObject != "function" && (t.centerObject = ct);
}, Ht = typeof globalThis < "u" ? globalThis : typeof window < "u" ? window : null;
Ht?.PIXI && (le(), ni(Ht.PIXI));
export {
  Ye as AnimationType,
  qe as Button,
  Ue as FlexDirection,
  $e as FlexWrap,
  ii as FontLoader,
  ci as GLOBAL_PIXI_DTA_PROPERTY_KEY,
  je as JustifyContent,
  si as PixiAdapter,
  I as PixiElement,
  Vt as ScrollBar,
  Ve as ScrollList,
  Ze as Slider,
  Re as TextArea,
  Pe as TextField,
  Ke as Toggle,
  B as ToggleAnimationExclusions,
  Z as caretColFromX,
  T as caretFromIndex,
  ee as clientToStageCoords,
  N as colorToHexString,
  $ as colorToInt,
  ne as configureRendererView,
  X as createBitmapText,
  li as ensurePixiCanvasFallback,
  le as ensurePixiGraphicsCompatibility,
  re as findCanvasFromEvent,
  ie as findRendererForCanvas,
  Lt as getPixiLoader,
  S as getPixiVersion,
  q as getRendererCanvas,
  Rt as getRendererPointerScale,
  Bt as getRendererResolution,
  te as getRendererScreenSize,
  Tt as glyphsToCaretPositions,
  be as indexFromPoint,
  xe as layoutText,
  ve as lineBounds,
  Ce as moveCaretByLines,
  Se as moveCaretVertically,
  ot as newPixiLoader,
  x as normalizeColor,
  qt as normalizeColorOr,
  At as registerPixiRenderer,
  hi as renderContainer,
  ai as resolvePixiRenderer,
  k as safeColorInt,
  Ie as selectionRects,
  M as setBitmapTextTint,
  di as utils
};
//# sourceMappingURL=index.es.mjs.map
