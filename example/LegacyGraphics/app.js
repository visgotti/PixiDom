// What PIXI.Graphics draws by the calls of Pixi 4 to 7 (beginFill, lineStyle, drawRect, moveTo, ...), one
// drawing to a cell. Every Pixi from 4 to 8 has to draw the same picture: on Pixi 8 the calls are PixiDom's
// (src/legacy-graphics.ts), and tests/e2e/legacy-graphics.example.spec.ts lays each cell beside Pixi 4's.
const canvas = document.getElementById('canvas');
const CELL = 100;
const COLUMNS = 6;
const ROWS = 3;
const RENDER_WIDTH = COLUMNS * CELL;
const RENDER_HEIGHT = ROWS * CELL;

const adapter = PIXI_DOM;

adapter.ensurePixiCanvasFallback();

const useWebgpu = new URLSearchParams(location.search).get('renderer') === 'webgpu';

// A helicopter's searchlight and its rope, as a game draws them every frame: a lamp, a cone of light, a pool
// of light on the ground in two ellipses, then a rope of rectangles when it is let down.
const HOVER = 112;
const drawSearchlight = (g, clock, length) => {
    const lamp = { x: 0, y: 5 };
    const belly = { x: 0, y: -6 };
    g.clear();
    const x = Math.round(lamp.x), y = Math.round(lamp.y) - HOVER;
    const light = Math.floor(clock / 125) % 2 ? 0xff405c : 0x49baff;
    g.beginFill(light, 0.18).drawCircle(x, y, 8).endFill();
    g.beginFill(light).drawRect(x - 2, y, 5, 3).endFill();
    g.beginFill(0xfff8cb, 0.09).drawPolygon([x - 2, y, x + 2, y, 30, 6, -30, 6]).endFill();
    g.beginFill(0xfff8cb, 0.16).drawEllipse(0, 6, 30, 10).endFill();
    g.beginFill(0xfff9e5, 0.24).drawEllipse(0, 6, 18, 6).endFill();
    if (!length) return;
    const x3 = Math.round(belly.x), top = Math.round(belly.y) - HOVER;
    const end = top + length;
    g.beginFill(0x110524).drawRect(x3 - 1, top, 3, length).endFill();
    g.beginFill(0xc18a54).drawRect(x3, top, 1, length).endFill();
    g.beginFill(0xffdc92);
    for (let y5 = end - 4; y5 > top; y5 -= 5) g.drawRect(x3, y5, 1, 2);
    g.endFill();
    g.beginFill(0x110524).drawRect(x3 - 2, end - 3, 5, 5).endFill();
    g.beginFill(0xf1a341).drawRect(x3 - 1, end - 2, 3, 2).endFill();
};

// A star's corners, the first one again at the end (Pixi 4 and 5 have drawStar for them, Pixi 6 and 7 only with
// an extra package).
const star = (x, y, points, radius, innerRadius) => {
    const corners = [];
    for (let i = 0; i < points * 2; i++) {
        const r = i % 2 ? innerRadius : radius;
        const angle = (i * Math.PI) / points - Math.PI / 2;
        corners.push(x + r * Math.cos(angle), y + r * Math.sin(angle));
    }
    corners.push(corners[0], corners[1]);
    return corners;
};

// Each drawing is made inside a cell of 100 by 100, in the order of the grid.
const DRAWINGS = [
    // ---- shapes
    function searchlight(g) {
        g.scale.set(0.7);
        g.x += 50; g.y += 86;
        drawSearchlight(g, 0, 0);
    },
    function searchlightAndRope(g) {
        g.scale.set(0.7);
        g.x += 50; g.y += 86;
        drawSearchlight(g, 125, 60);
    },
    function shadows(g) {
        g.beginFill(0x0a1a3a, 0.45);
        g.drawEllipse(50, 50, 26, 14);
        g.endFill();
        g.beginFill(0x0a1a3a, 0.3);
        g.drawEllipse(50, 50, 40, 22);
        g.endFill();
    },
    function polygons(g) {
        g.beginFill(0xffd040);
        g.drawPolygon([78, 50, 38, 22, 38, 78]);
        g.endFill();
        g.beginFill(0x3060e0, 0.6);
        g.drawPolygon(8, 8, 44, 8, 26, 40);
        g.endFill();
    },
    function outlines(g) {
        g.lineStyle(4, 0xffffff, 0.9);
        g.drawEllipse(50, 28, 36, 16);
        // (the first corner again: Pixi 4 outlines a polygon as far as its last point, Pixi 5 to 8 all the way round)
        g.drawPolygon([20, 58, 80, 58, 50, 92, 20, 58]);
        g.lineStyle(0);
    },
    function filledAndOutlined(g) {
        g.lineStyle(2, 0x102030);
        g.beginFill(0xe03030);
        g.drawPolygon(star(28, 30, 5, 22, 10));
        g.endFill();
        g.beginFill(0x30c060);
        g.drawRoundedRect(56, 10, 36, 30, 8);
        g.drawCircle(28, 74, 16);
        g.drawRect(58, 56, 34, 34);
        g.endFill();
        g.lineStyle(0);
    },
    // ---- lines
    function wedge(g) {
        g.lineStyle(2, 0xfff0e8, 0.7);
        g.beginFill(0xfff0e8, 0.3);
        g.moveTo(12, 88);
        g.arc(12, 88, 78, -1.35, -0.2);
        g.lineTo(12, 88);
        g.endFill();
        g.lineStyle(0);
    },
    function wedgeAndEdges(g) {
        g.beginFill(0xff4040, 0.35);
        g.moveTo(50, 92);
        g.arc(50, 92, 80, -2.2, -0.94);
        g.lineTo(50, 92);
        g.endFill();
        g.lineStyle(2, 0xffe0a0, 0.8);
        for (const a of [-2.2, -0.94]) {
            g.moveTo(50, 92);
            g.lineTo(50 + Math.cos(a) * 80, 92 + Math.sin(a) * 80);
        }
        g.lineStyle(0);
    },
    function ring(g) {
        g.lineStyle(6, 0x40e0ff, 0.9);
        g.moveTo(50 + 36 * Math.cos(0.3), 50 + 36 * Math.sin(0.3));
        g.arc(50, 50, 36, 0.3, 2.6);
        g.moveTo(50 + 36 * Math.cos(3.4), 50 + 36 * Math.sin(3.4));
        g.arc(50, 50, 36, 3.4, 5.9);
        g.lineStyle(0);
    },
    function zigzag(g) {
        g.lineStyle(6, 0xffffff);
        g.moveTo(14, 80);
        g.lineTo(36, 24);
        g.lineTo(60, 76);
        g.lineTo(86, 22);
        g.lineStyle(0);
    },
    function threeStyles(g) {
        g.lineStyle(4, 0xff3030);
        g.moveTo(10, 20);
        g.lineTo(50, 20);
        g.lineStyle(4, 0x3030ff);
        g.lineTo(50, 80);
        g.lineStyle(4, 0x30ff30);
        g.lineTo(90, 80);
        g.lineStyle(0);
    },
    function closedTriangle(g) {
        g.lineStyle(4, 0x101010);
        g.beginFill(0xffc0e0);
        g.moveTo(18, 84);
        g.lineTo(50, 14);
        g.lineTo(82, 84);
        g.closePath();
        g.endFill();
        g.lineStyle(0);
    },
    function curves(g) {
        g.lineStyle(4, 0xffff80);
        g.moveTo(10, 60);
        g.quadraticCurveTo(50, -30, 90, 60);
        g.moveTo(10, 78);
        g.bezierCurveTo(35, 40, 65, 118, 90, 78);
        g.lineStyle(0);
    },
    function roundedCorners(g) {
        g.beginFill(0x80c0ff);
        g.moveTo(30, 12);
        g.lineTo(70, 12);
        g.arcTo(88, 12, 88, 30, 18);
        g.lineTo(88, 70);
        g.arcTo(88, 88, 70, 88, 18);
        g.lineTo(12, 88);
        g.lineTo(12, 30);
        g.arcTo(12, 12, 30, 12, 18);
        g.endFill();
    },
    function nothingWithoutAStyle(g) {
        g.beginFill(0xff8000);
        g.drawRect(8, 8, 30, 30);
        g.endFill();
        g.drawRect(50, 8, 42, 30);
        g.drawEllipse(40, 70, 30, 16);
        g.drawPolygon([8, 50, 40, 50, 24, 92]);
        g.moveTo(50, 50);
        g.lineTo(90, 50);
        g.beginFill(0x00c0c0, 0.5);
        g.drawCircle(76, 72, 16);
        g.endFill();
    },
    function overlaps(g) {
        g.beginFill(0xff0000, 0.5);
        g.drawEllipse(40, 50, 30, 22);
        g.endFill();
        g.beginFill(0x0000ff, 0.5);
        g.drawPolygon([48, 18, 92, 50, 48, 82]);
        g.endFill();
    },
    function disc(g) {
        g.lineStyle(4, 0x204000);
        g.beginFill(0xc0ff40);
        g.arc(50, 50, 36, 0, Math.PI * 2);
        g.endFill();
        g.lineStyle(0);
    },
    function lineAndMark(g) {
        g.lineStyle(4, 0xff6060, 0.7);
        g.moveTo(12, 12);
        g.lineTo(68, 68);
        g.drawCircle(68, 68, 12);
        g.lineStyle(0);
    },
];

const run = async () => {
    const rendererOptions = {
        width: RENDER_WIDTH,
        height: RENDER_HEIGHT,
        antialias: false,
        roundPixels: true,
        resolution: 1,
        canvas,
        ...(useWebgpu ? { forceWebgpu: true } : { forceWebgl: true }),
    };

    let renderer = null;
    try {
        renderer = await adapter.resolvePixiRenderer(rendererOptions);
    } catch (error) {
        console.error('Failed to initialize PIXI renderer', error);
        return;
    }
    if (!renderer) {
        console.error('PIXI renderer resolved to an invalid value');
        return;
    }

    const stage = new PIXI.Container();

    // The ground the drawings stand on: dark, and no colour any of them has.
    const ground = new PIXI.Graphics();
    ground.beginFill(0x2c3a4a);
    ground.drawRect(0, 0, RENDER_WIDTH, RENDER_HEIGHT);
    ground.endFill();
    stage.addChild(ground);

    DRAWINGS.forEach((drawing, index) => {
        const g = new PIXI.Graphics();
        g.x = (index % COLUMNS) * CELL;
        g.y = Math.floor(index / COLUMNS) * CELL;
        drawing(g);
        stage.addChild(g);
    });

    const render = () => adapter.renderContainer(renderer, stage);
    render();
    setInterval(render, 1000 / 30);

    window.__PIXIDOM__ = window.__PIXIDOM__ || {};
    window.__PIXIDOM__.legacyGraphics = {
        cell: CELL,
        columns: COLUMNS,
        rows: ROWS,
        names: DRAWINGS.map((drawing) => drawing.name),
    };
};

run();
