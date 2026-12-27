import { safeColorInt } from '../../src/color';

/**
 * What PixiDom gave Pixi 8's `Graphics` until src/legacy-graphics.ts: its code as it was, but for the class it
 * is given instead of the global one. A page can hold a copy of it beside a newer PixiDom (a library built with
 * its own), and whichever loads first is at the prototype first: the tests of that need the old one.
 */

type GraphicsCompatState = {
  fill?: { color: number; alpha: number } | null;
  stroke?: {
    color: number;
    alpha: number;
    width: number;
    alignment?: number;
    cap?: any;
    join?: any;
    miterLimit?: number;
  } | null;
  lastPoint?: { x: number; y: number } | null;
};

const clamp01 = (value: number) => {
  if (typeof value !== 'number' || !isFinite(value)) {
    return 1;
  }
  if (value < 0) {
    return 0;
  }
  if (value > 1) {
    return 1;
  }
  return value;
};

const sanitizeNumber = (value: any, fallback = 0) => {
  const numeric = typeof value === 'number' && isFinite(value) ? value : fallback;
  return numeric;
};

const normalizeColor = (value: any, fallback = 0xffffff) => {
  if (typeof value !== 'number' || !isFinite(value)) {
    return safeColorInt(fallback);
  }
  return safeColorInt(value);
};

const ensureGraphicsCompatState = (target: any): GraphicsCompatState => {
  const stateKey = '__pixiDomGraphicsState';
  if (!target[stateKey]) {
    target[stateKey] = { fill: null, stroke: null, lastPoint: null } as GraphicsCompatState;
  }
  return target[stateKey];
};

const applyFillAndStroke = (graphics: any, shape: any, options: { skipFill?: boolean } = {}) => {
  if (!shape || typeof shape !== 'object') {
    return;
  }
  const state = ensureGraphicsCompatState(graphics);
  if (!options.skipFill && state.fill && typeof shape.fill === 'function') {
    shape.fill({ color: state.fill.color, alpha: state.fill.alpha });
  }
  if (state.stroke && state.stroke.width > 0 && typeof shape.stroke === 'function') {
    shape.stroke({
      color: state.stroke.color,
      alpha: state.stroke.alpha,
      width: state.stroke.width,
      alignment: state.stroke.alignment,
      cap: state.stroke.cap,
      join: state.stroke.join,
      miterLimit: state.stroke.miterLimit,
    });
  }
};

export const patchGraphicsAsBefore = (Graphics: any) => {
  if (!Graphics || !Graphics.prototype) {
    return false;
  }
  const proto = Graphics.prototype as any;
  if (proto.__pixiDomGraphicsCompatApplied) {
    return true;
  }
  proto.__pixiDomGraphicsCompatApplied = true;

  const originalClear = typeof proto.clear === 'function' ? proto.clear : null;

  proto.clear = function (...args: any[]) {
    const state = ensureGraphicsCompatState(this);
    state.fill = null;
    state.stroke = null;
    state.lastPoint = null;
    if (originalClear) {
      return originalClear.apply(this, args);
    }
    return this;
  };

  proto.beginFill = function (color?: any, alpha?: number) {
    const state = ensureGraphicsCompatState(this);
    if (typeof color === 'object' && color !== null) {
      const payload = color as { color?: number; alpha?: number };
      state.fill = {
        color: normalizeColor(payload.color),
        alpha: clamp01(payload.alpha ?? alpha ?? 1),
      };
    } else {
      state.fill = {
        color: normalizeColor(color),
        alpha: clamp01(typeof alpha === 'number' ? alpha : 1),
      };
    }
    return this;
  };

  proto.endFill = function () {
    const state = ensureGraphicsCompatState(this);
    state.fill = null;
    return this;
  };

  proto.lineStyle = function (width?: any, color?: any, alpha?: number, alignment?: number) {
    const state = ensureGraphicsCompatState(this);
    if (typeof width === 'object' && width !== null) {
      const payload = width as Record<string, any>;
      const resolvedWidth = sanitizeNumber(payload.width, 0);
      if (resolvedWidth <= 0) {
        state.stroke = null;
      } else {
        state.stroke = {
          width: resolvedWidth,
          color: normalizeColor(payload.color ?? color),
          alpha: clamp01(payload.alpha ?? alpha ?? 1),
          alignment: sanitizeNumber(payload.alignment ?? alignment, 0.5),
          cap: payload.cap,
          join: payload.join,
          miterLimit: typeof payload.miterLimit === 'number' && isFinite(payload.miterLimit)
            ? payload.miterLimit
            : undefined,
        };
      }
      return this;
    }

    const resolvedWidth = sanitizeNumber(width, 0);
    if (resolvedWidth <= 0) {
      state.stroke = null;
      return this;
    }

    state.stroke = {
      width: resolvedWidth,
      color: normalizeColor(color),
      alpha: clamp01(typeof alpha === 'number' ? alpha : 1),
      alignment: sanitizeNumber(alignment, 0.5),
    };

    return this;
  };

  proto.drawRect = function (x = 0, y = 0, width = 0, height = 0) {
    if (typeof this.rect === 'function') {
      const shape = this.rect(x, y, width, height);
      applyFillAndStroke(this, shape);
    }
    return this;
  };

  proto.drawRoundedRect = function (x = 0, y = 0, width = 0, height = 0, radius = 0) {
    if (typeof this.roundRect === 'function') {
      const shape = this.roundRect(x, y, width, height, radius);
      applyFillAndStroke(this, shape);
    }
    return this;
  };

  proto.drawCircle = function (x = 0, y = 0, radius = 0) {
    if (typeof this.circle === 'function') {
      const shape = this.circle(x, y, radius);
      applyFillAndStroke(this, shape);
    }
    return this;
  };

  proto.moveTo = function (x = 0, y = 0) {
    const state = ensureGraphicsCompatState(this);
    state.lastPoint = { x, y };
    return this;
  };

  proto.lineTo = function (x = 0, y = 0) {
    const state = ensureGraphicsCompatState(this);
    if (!state.lastPoint || typeof this.poly !== 'function') {
      state.lastPoint = { x, y };
      return this;
    }
    const prev = state.lastPoint;
    const shape = this.poly([prev.x, prev.y, x, y], { close: false });
    applyFillAndStroke(this, shape, { skipFill: true });
    state.lastPoint = { x, y };
    return this;
  };
  return true;
};
