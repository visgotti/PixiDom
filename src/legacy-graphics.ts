import { safeColorInt } from './color';

/**
 * The drawing calls of Pixi 4 to 7 on a Pixi 8 `Graphics`.
 *
 * Pixi 4 to 7 take a style first (`beginFill`, `lineStyle`) and draw every shape and every line in it as it is
 * made. Pixi 8 builds a path, and fills or strokes it when it is told to (`rect().fill()`). It still answers to
 * the old names, but they only add to that path: nothing is drawn before `endFill`, an outline needs a fill, and
 * a black line comes out white. So a page written for the old calls gets them here, and what they leave on the
 * context's instruction list is what the old renderers drew:
 *
 * - A shape (`drawRect`, `drawRoundedRect`, `drawCircle`, `drawEllipse`, `drawPolygon`, `drawStar`) is filled and
 *   outlined at once, in the styles of that moment. One that has neither is not drawn.
 * - A line (`moveTo`, `lineTo`, `arc`, `arcTo`, `quadraticCurveTo`, `bezierCurveTo`, `closePath`) is one polygon
 *   in the styles it began with. It is on the list from its first segment and replaced there as it grows: the
 *   list is whole after every call, and nothing has to finish it before a frame is drawn or a size is asked for.
 * - `lineStyle`, `beginFill`, `endFill` and `moveTo` end a line, and the next begins where that one ended. A
 *   shape ends it too, and leaves no point to go on from.
 *
 * A `Graphics` draws this way from its first `beginFill` or `lineStyle` until it is cleared. Before that every
 * call goes to Pixi 8 as it came, so `moveTo().lineTo().stroke()` and the rest of Pixi 8's own drawing work as
 * they do without PixiDom on the page.
 *
 * Whatever is drawn here begins a path of Pixi 8's first, so nothing a caller left undrawn in it is ever filled
 * in another shape's colour. That was the fault this replaces: only rectangles, circles and single segments were
 * drawn here, `drawEllipse`, `drawPolygon` and `arc` were still Pixi 8's own and waited for an `endFill` that no
 * longer came, and the next rectangle's fill took them along (a searchlight's cone and its pool of light, pale
 * and translucent on Pixi 4, were one opaque shape in the colour of the rope drawn after them).
 */

type Fill = { color: number; alpha: number };

type Stroke = {
  color: number;
  alpha: number;
  width: number;
  alignment?: number;
  cap?: any;
  join?: any;
  miterLimit?: number;
};

/** A line that is being drawn: one polygon, on the context's list from its first segment on. */
type Line = {
  points: number[];
  closed: boolean;
  fill: Fill | null;
  stroke: Stroke | null;
  /** Where its instructions begin on the list, and how many of them it has there. */
  at: number;
  drawn: number;
};

type State = {
  /** `beginFill` or `lineStyle` was called since the last `clear`: the old calls draw as Pixi 4 to 7 did. */
  legacy: boolean;
  fill: Fill | null;
  stroke: Stroke | null;
  line: Line | null;
  /** Whether there is a point for a line to go on from, and where it is. */
  placed: boolean;
  x: number;
  y: number;
};

const STATE = '__pixiDomLegacyGraphics';
/** Which of these a `Graphics.prototype` has. A page may hold more than one copy of PixiDom: the newest stays. */
const VERSION = '__pixiDomGraphicsCompat';
const THIS_VERSION = 2;
/** What a copy from before versions looks for, and leaves the prototype alone when it finds it. */
const APPLIED = '__pixiDomGraphicsCompatApplied';

const TWO_PI = Math.PI * 2;
/** Closer than this, the point a line is at is where an arc begins (Pixi 4's own measure). */
const NEAR = 1e-3;

/** What all of this is drawn with: `GraphicsContext`'s public calls. */
const CONTEXT_CALLS = [
  'beginPath', 'fill', 'stroke', 'rect', 'roundRect', 'circle', 'ellipse', 'poly', 'star',
  'moveTo', 'lineTo', 'arc', 'arcTo', 'quadraticCurveTo', 'bezierCurveTo', 'closePath',
];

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

const stateOf = (graphics: any): State => {
  let state: State = graphics[STATE];
  if (!state) {
    state = { legacy: false, fill: null, stroke: null, line: null, placed: false, x: 0, y: 0 };
    graphics[STATE] = state;
  }
  return state;
};

/** In how many segments a curve of this length is drawn: the count of Pixi 5 to 7. */
const segmentsOf = (length: number, otherwise: number) => {
  if (!(length > 0)) {
    return otherwise;
  }
  return Math.min(2048, Math.max(8, Math.ceil(length / 10)));
};

/** Fill and outline what was just added to the context's path. */
const paint = (context: any, fill: Fill | null, stroke: Stroke | null) => {
  if (fill) {
    context.fill({ color: fill.color, alpha: fill.alpha });
  }
  if (stroke) {
    // Only what was given: Pixi 8 takes a key that is there for its value, and has its own for one that is not
    // (a `miterLimit` of undefined is no limit at all, and a sharp corner a spike).
    const style: Record<string, unknown> = { color: stroke.color, alpha: stroke.alpha, width: stroke.width };
    if (stroke.alignment !== undefined) style.alignment = stroke.alignment;
    if (stroke.cap !== undefined) style.cap = stroke.cap;
    if (stroke.join !== undefined) style.join = stroke.join;
    if (stroke.miterLimit !== undefined) style.miterLimit = stroke.miterLimit;
    context.stroke(style);
  }
};

/** One of Pixi 8's shapes, as the old call of it draws it. */
const shape = (graphics: any, name: string, args: unknown[]) => {
  const state = stateOf(graphics);
  const context = graphics.context;
  state.line = null;
  state.placed = false;
  if (!state.legacy) {
    // Pixi 8's own way: it waits in the path for a fill() or a stroke().
    context[name](...args);
    return graphics;
  }
  if (!state.fill && !state.stroke) {
    return graphics;
  }
  context.beginPath();
  context[name](...args);
  paint(context, state.fill, state.stroke);
  return graphics;
};

/** The line that is being drawn. If none is, one begins: where the last ended, else at the point given. */
const lineOf = (context: any, state: State, x: number, y: number): Line => {
  const list: unknown[] = context.instructions;
  let line = state.line;
  // Pixi 8's own calls have drawn since it began: what it has there stays, and it goes on as another.
  if (line && line.drawn && list.length !== line.at + line.drawn) {
    line = null;
  }
  if (!line) {
    if (!state.placed) {
      state.placed = true;
      state.x = x;
      state.y = y;
    }
    line = { points: [state.x, state.y], closed: false, fill: state.fill, stroke: state.stroke, at: list.length, drawn: 0 };
    state.line = line;
  }
  return line;
};

/** Put a line on the list as it is now, in place of what it had there. Only for one that `lineOf` gave. */
const draw = (context: any, line: Line) => {
  const list: unknown[] = context.instructions;
  if (line.drawn) {
    list.length = line.at;
  }
  line.at = list.length;
  line.drawn = 0;
  const count = line.points.length >> 1;
  const fill = count > 2 ? line.fill : null;
  const stroke = count > 1 ? line.stroke : null;
  if (!fill && !stroke) {
    return;
  }
  context.beginPath();
  context.poly(line.points, line.closed);
  paint(context, fill, stroke);
  line.drawn = list.length - line.at;
};

const lineTo = (graphics: any, state: State, x: number, y: number) => {
  const context = graphics.context;
  const line = lineOf(context, state, 0, 0);
  const points = line.points;
  state.x = x;
  state.y = y;
  if (points[points.length - 2] === x && points[points.length - 1] === y) {
    return;
  }
  points.push(x, y);
  draw(context, line);
};

const arc = (
  graphics: any, state: State,
  cx: number, cy: number, radius: number, startAngle: number, endAngle: number, anticlockwise: boolean,
) => {
  if (startAngle === endAngle) {
    return;
  }
  if (!anticlockwise && endAngle <= startAngle) {
    endAngle += TWO_PI;
  } else if (anticlockwise && startAngle <= endAngle) {
    startAngle += TWO_PI;
  }
  const sweep = endAngle - startAngle;
  if (sweep === 0) {
    return;
  }
  const context = graphics.context;
  const startX = cx + Math.cos(startAngle) * radius;
  const startY = cy + Math.sin(startAngle) * radius;
  const line = lineOf(context, state, startX, startY);
  const points = line.points;
  // A line to where the arc begins, unless the line is there.
  if (Math.abs(points[points.length - 2] - startX) >= NEAR || Math.abs(points[points.length - 1] - startY) >= NEAR) {
    points.push(startX, startY);
  }
  const segments = segmentsOf(Math.abs(sweep) * radius, Math.ceil(Math.abs(sweep) / TWO_PI) * 40);
  for (let i = 1; i <= segments; ++i) {
    const angle = startAngle + (sweep * i) / segments;
    points.push(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
  }
  state.x = points[points.length - 2];
  state.y = points[points.length - 1];
  draw(context, line);
};

/** The arc that `arcTo` draws from a point, or null where it draws a line to the corner (Pixi 4 to 7's sums). */
const arcBetween = (fromX: number, fromY: number, x1: number, y1: number, x2: number, y2: number, radius: number) => {
  const a1 = fromY - y1;
  const b1 = fromX - x1;
  const a2 = y2 - y1;
  const b2 = x2 - x1;
  const mm = Math.abs(a1 * b2 - b1 * a2);
  if (mm < 1.0e-8 || radius === 0) {
    return null;
  }
  const dd = a1 * a1 + b1 * b1;
  const cc = a2 * a2 + b2 * b2;
  const tt = a1 * a2 + b1 * b2;
  const k1 = (radius * Math.sqrt(dd)) / mm;
  const k2 = (radius * Math.sqrt(cc)) / mm;
  const j1 = (k1 * tt) / dd;
  const j2 = (k2 * tt) / cc;
  const cx = k1 * b2 + k2 * b1;
  const cy = k1 * a2 + k2 * a1;
  const px = b1 * (k2 + j1);
  const py = a1 * (k2 + j1);
  const qx = b2 * (k1 + j2);
  const qy = a2 * (k1 + j2);
  return {
    cx: cx + x1,
    cy: cy + y1,
    start: Math.atan2(py - cy, px - cx),
    end: Math.atan2(qy - cy, qx - cx),
    anticlockwise: b1 * a2 > b2 * a1,
  };
};

/**
 * Give Pixi 8's `Graphics` the drawing calls of Pixi 4 to 7. `pixi` is Pixi 8's namespace (`Graphics` and
 * `GraphicsContext` are read from it). True when its `Graphics` has them, from this copy of PixiDom or a newer
 * one; false for a Pixi whose `GraphicsContext` is not the one these are written for, which is left as it is.
 */
export const installLegacyGraphics = (pixi: any): boolean => {
  const proto = pixi?.Graphics?.prototype;
  const contextProto = pixi?.GraphicsContext?.prototype;
  if (!proto || !contextProto) {
    return false;
  }
  if (proto[VERSION] >= THIS_VERSION) {
    return true;
  }
  if (CONTEXT_CALLS.some((name) => typeof contextProto[name] !== 'function')) {
    return false;
  }
  proto[VERSION] = THIS_VERSION;
  proto[APPLIED] = true;

  const clearBefore = typeof proto.clear === 'function' ? proto.clear : null;

  proto.clear = function (this: any, ...args: any[]) {
    const state = stateOf(this);
    state.legacy = false;
    state.fill = null;
    state.stroke = null;
    state.line = null;
    state.placed = false;
    if (clearBefore) {
      return clearBefore.apply(this, args);
    }
    return this;
  };

  proto.beginFill = function (this: any, color?: any, alpha?: number) {
    const state = stateOf(this);
    state.legacy = true;
    state.line = null;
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

  proto.endFill = function (this: any) {
    const state = stateOf(this);
    state.line = null;
    state.fill = null;
    return this;
  };

  proto.lineStyle = function (this: any, width?: any, color?: any, alpha?: number, alignment?: number) {
    const state = stateOf(this);
    state.legacy = true;
    state.line = null;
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

  proto.drawRect = function (this: any, x = 0, y = 0, width = 0, height = 0) {
    return shape(this, 'rect', [x, y, width, height]);
  };

  proto.drawRoundedRect = function (this: any, x = 0, y = 0, width = 0, height = 0, radius = 0) {
    return shape(this, 'roundRect', [x, y, width, height, radius]);
  };

  proto.drawCircle = function (this: any, x = 0, y = 0, radius = 0) {
    return shape(this, 'circle', [x, y, radius]);
  };

  /** `width` and `height` are the ellipse's half width and half height, as in every Pixi. */
  proto.drawEllipse = function (this: any, x = 0, y = 0, width = 0, height = 0) {
    return shape(this, 'ellipse', [x, y, width, height]);
  };

  /** The points as one array (numbers, or points), as arguments, or as a `Polygon`, which says if it is closed. */
  proto.drawPolygon = function (this: any, ...path: any[]) {
    let points: any = path[0];
    let closed = true;
    if (points && !Array.isArray(points) && Array.isArray(points.points)) {
      closed = points.closePath ?? points.closeStroke ?? points.closed ?? true;
      points = points.points;
    } else if (!Array.isArray(points)) {
      points = path;
    }
    return shape(this, 'poly', [points, closed]);
  };

  proto.drawStar = function (this: any, x = 0, y = 0, points = 5, radius = 0, innerRadius = 0, rotation = 0) {
    return shape(this, 'star', [x, y, points, radius, innerRadius, rotation]);
  };

  proto.moveTo = function (this: any, x = 0, y = 0) {
    const state = stateOf(this);
    state.line = null;
    state.placed = true;
    state.x = x;
    state.y = y;
    if (!state.legacy) {
      this.context.moveTo(x, y);
    }
    return this;
  };

  proto.lineTo = function (this: any, x = 0, y = 0) {
    const state = stateOf(this);
    if (!state.legacy) {
      state.placed = true;
      state.x = x;
      state.y = y;
      this.context.lineTo(x, y);
      return this;
    }
    lineTo(this, state, x, y);
    return this;
  };

  proto.arc = function (
    this: any, cx: number, cy: number, radius: number, startAngle: number, endAngle: number, anticlockwise = false,
  ) {
    const state = stateOf(this);
    if (!state.legacy) {
      state.placed = true;
      state.x = cx + Math.cos(endAngle) * radius;
      state.y = cy + Math.sin(endAngle) * radius;
      this.context.arc(cx, cy, radius, startAngle, endAngle, anticlockwise);
      return this;
    }
    arc(this, state, cx, cy, radius, startAngle, endAngle, anticlockwise);
    return this;
  };

  proto.arcTo = function (this: any, x1: number, y1: number, x2: number, y2: number, radius: number) {
    const state = stateOf(this);
    if (!state.legacy) {
      const turn = state.placed ? arcBetween(state.x, state.y, x1, y1, x2, y2, radius) : null;
      state.placed = true;
      state.x = turn ? turn.cx + Math.cos(turn.end) * radius : x1;
      state.y = turn ? turn.cy + Math.sin(turn.end) * radius : y1;
      this.context.arcTo(x1, y1, x2, y2, radius);
      return this;
    }
    const points = lineOf(this.context, state, x1, y1).points;
    const turn = arcBetween(points[points.length - 2], points[points.length - 1], x1, y1, x2, y2, radius);
    if (turn) {
      arc(this, state, turn.cx, turn.cy, radius, turn.start, turn.end, turn.anticlockwise);
    } else {
      // The three points are in a line, or there is no radius: a line to the corner.
      lineTo(this, state, x1, y1);
    }
    return this;
  };

  proto.quadraticCurveTo = function (this: any, cpX: number, cpY: number, toX: number, toY: number, ...rest: any[]) {
    const state = stateOf(this);
    const context = this.context;
    if (!state.legacy) {
      state.placed = true;
      state.x = toX;
      state.y = toY;
      context.quadraticCurveTo(cpX, cpY, toX, toY, ...rest);
      return this;
    }
    const line = lineOf(context, state, 0, 0);
    const points = line.points;
    const fromX = points[points.length - 2];
    const fromY = points[points.length - 1];
    const segments = segmentsOf(Math.hypot(cpX - fromX, cpY - fromY) + Math.hypot(toX - cpX, toY - cpY), 20);
    for (let i = 1; i <= segments; ++i) {
      const j = i / segments;
      const xa = fromX + (cpX - fromX) * j;
      const ya = fromY + (cpY - fromY) * j;
      points.push(xa + (cpX + (toX - cpX) * j - xa) * j, ya + (cpY + (toY - cpY) * j - ya) * j);
    }
    state.x = toX;
    state.y = toY;
    draw(context, line);
    return this;
  };

  proto.bezierCurveTo = function (
    this: any, cpX: number, cpY: number, cpX2: number, cpY2: number, toX: number, toY: number, ...rest: any[]
  ) {
    const state = stateOf(this);
    const context = this.context;
    if (!state.legacy) {
      state.placed = true;
      state.x = toX;
      state.y = toY;
      context.bezierCurveTo(cpX, cpY, cpX2, cpY2, toX, toY, ...rest);
      return this;
    }
    const line = lineOf(context, state, 0, 0);
    const points = line.points;
    const fromX = points[points.length - 2];
    const fromY = points[points.length - 1];
    const segments = segmentsOf(
      Math.hypot(cpX - fromX, cpY - fromY) + Math.hypot(cpX2 - cpX, cpY2 - cpY) + Math.hypot(toX - cpX2, toY - cpY2),
      20,
    );
    for (let i = 1; i <= segments; ++i) {
      const t = i / segments;
      const u = 1 - t;
      const a = u * u * u;
      const b = 3 * u * u * t;
      const c = 3 * u * t * t;
      const d = t * t * t;
      points.push(a * fromX + b * cpX + c * cpX2 + d * toX, a * fromY + b * cpY + c * cpY2 + d * toY);
    }
    state.x = toX;
    state.y = toY;
    draw(context, line);
    return this;
  };

  proto.closePath = function (this: any) {
    const state = stateOf(this);
    const context = this.context;
    if (!state.legacy) {
      context.closePath();
      return this;
    }
    const line = state.line;
    state.line = null;
    if (line && !(line.drawn && context.instructions.length !== line.at + line.drawn)) {
      line.closed = true;
      draw(context, line);
      state.x = line.points[0];
      state.y = line.points[1];
    }
    return this;
  };

  return true;
};
