import { expect } from 'chai';
import * as PIXI8 from 'pixi.js';
import { installLegacyGraphics } from '../src/legacy-graphics';
import { patchGraphicsAsBefore } from './helpers/graphics-shim-before';

/**
 * The drawing calls of Pixi 4 to 7 on the real Pixi 8 (the `pixi.js` this repository installs): what they leave
 * on a Graphics' instruction list, read back as Pixi 8 itself builds it. Nothing of Pixi is faked. Every test
 * has a `Graphics` class of its own, so the installed one is never changed and no test depends on another.
 */

const pixi: any = PIXI8;

/** A class of Graphics that nothing has been done to yet. */
const freshClass = (): any => class extends pixi.Graphics {};

/** A Graphics with the old calls. */
const legacyGraphics = (): any => {
    const Graphics = freshClass();
    expect(installLegacyGraphics({ Graphics, GraphicsContext: pixi.GraphicsContext })).to.equal(true);
    return new Graphics();
};

const shapeOf = (shape: any) => {
    switch (shape.type) {
        case 'rectangle':
            return { rect: [shape.x, shape.y, shape.width, shape.height] };
        case 'circle':
            return { circle: [shape.x, shape.y, shape.radius] };
        case 'ellipse':
            return { ellipse: [shape.x, shape.y, shape.halfWidth, shape.halfHeight] };
        case 'roundedRectangle':
            return { roundRect: [shape.x, shape.y, shape.width, shape.height, shape.radius] };
        case 'polygon':
            return { polygon: Array.from(shape.points as number[]), closed: shape.closePath };
        default:
            return { other: shape.type };
    }
};

/** What a context draws: each instruction's style, and the shapes Pixi 8 builds from its path. */
const drawnBy = (context: any) =>
    context.instructions.map((instruction: any) => {
        const style = instruction.data.style;
        const shapes = instruction.data.path.shapePath.shapePrimitives.map((primitive: any) => shapeOf(primitive.shape));
        return instruction.action === 'stroke'
            ? { stroke: style.color, alpha: style.alpha, width: style.width, shapes }
            : { fill: style.color, alpha: style.alpha, shapes };
    });

const drawn = (graphics: any) => drawnBy(graphics.context);

/** The points of the one polygon an instruction draws. */
const pointsOf = (graphics: any, index: number): number[] => {
    const shapes = drawn(graphics)[index].shapes;
    expect(shapes).to.have.length(1);
    return shapes[0].polygon;
};

const expectPoint = (points: number[], index: number, x: number, y: number) => {
    expect(points[index * 2], `x of point ${index}`).to.be.closeTo(x, 1e-9);
    expect(points[index * 2 + 1], `y of point ${index}`).to.be.closeTo(y, 1e-9);
};

/** The searchlight and the rope of a helicopter, as a game draws them every frame. */
const drawSearchlight = (g: any, ropeLength: number) => {
    g.clear();
    g.beginFill(0x49baff, 0.18).drawCircle(0, -107, 8).endFill();
    g.beginFill(0x49baff).drawRect(-2, -107, 5, 3).endFill();
    g.beginFill(0xfff8cb, 0.09).drawPolygon([-2, -107, 2, -107, 30, 6, -30, 6]).endFill();
    g.beginFill(0xfff8cb, 0.16).drawEllipse(0, 6, 30, 10).endFill();
    g.beginFill(0xfff9e5, 0.24).drawEllipse(0, 6, 18, 6).endFill();
    if (!ropeLength) return;
    g.beginFill(0x110524).drawRect(-1, -118, 3, ropeLength).endFill();
    g.beginFill(0xc18a54).drawRect(0, -118, 1, ropeLength).endFill();
};

const SEARCHLIGHT = [
    { fill: 0x49baff, alpha: 0.18, shapes: [{ circle: [0, -107, 8] }] },
    { fill: 0x49baff, alpha: 1, shapes: [{ rect: [-2, -107, 5, 3] }] },
    { fill: 0xfff8cb, alpha: 0.09, shapes: [{ polygon: [-2, -107, 2, -107, 30, 6, -30, 6], closed: true }] },
    { fill: 0xfff8cb, alpha: 0.16, shapes: [{ ellipse: [0, 6, 30, 10] }] },
    { fill: 0xfff9e5, alpha: 0.24, shapes: [{ ellipse: [0, 6, 18, 6] }] },
];
const ROPE = [
    { fill: 0x110524, alpha: 1, shapes: [{ rect: [-1, -118, 3, 40] }] },
    { fill: 0xc18a54, alpha: 1, shapes: [{ rect: [0, -118, 1, 40] }] },
];

describe('the drawing calls of Pixi 4 to 7 on Pixi 8', () => {
    it('is the real Pixi 8 these run on', () => {
        expect(parseInt(pixi.VERSION, 10)).to.equal(8);
    });

    describe('shapes', () => {
        it('fills each shape in the colour it was begun with: a polygon and ellipses as well as rectangles and circles', () => {
            const g = legacyGraphics();
            drawSearchlight(g, 40);
            expect(drawn(g)).to.deep.equal([...SEARCHLIGHT, ...ROPE]);
        });

        it('draws the polygon and the ellipses when nothing is drawn after them', () => {
            const g = legacyGraphics();
            drawSearchlight(g, 0);
            expect(drawn(g)).to.deep.equal(SEARCHLIGHT);
            const bounds = g.context.bounds;
            expect([bounds.minX, bounds.minY, bounds.maxX, bounds.maxY]).to.deep.equal([-30, -115, 30, 16]);
        });

        it('draws them the same again after a clear', () => {
            const g = legacyGraphics();
            drawSearchlight(g, 40);
            drawSearchlight(g, 0);
            expect(drawn(g)).to.deep.equal(SEARCHLIGHT);
        });

        it('does not draw a shape that has neither a fill nor an outline, nor with the next shape', () => {
            const g = legacyGraphics();
            g.beginFill(0xff0000).drawRect(0, 0, 10, 10).endFill();
            g.drawRect(20, 0, 10, 10);
            g.drawEllipse(40, 0, 5, 5);
            g.drawPolygon([60, 0, 70, 0, 70, 10]);
            g.beginFill(0x0000ff, 0.5).drawRect(80, 0, 10, 10).endFill();
            expect(drawn(g)).to.deep.equal([
                { fill: 0xff0000, alpha: 1, shapes: [{ rect: [0, 0, 10, 10] }] },
                { fill: 0x0000ff, alpha: 0.5, shapes: [{ rect: [80, 0, 10, 10] }] },
            ]);
        });

        it('outlines a shape that has no fill, in black when the line is black', () => {
            const g = legacyGraphics();
            g.lineStyle(2, 0x000000, 0.5);
            g.drawEllipse(10, 20, 30, 40);
            g.drawRoundedRect(0, 0, 50, 20, 4);
            expect(drawn(g)).to.deep.equal([
                { stroke: 0x000000, alpha: 0.5, width: 2, shapes: [{ ellipse: [10, 20, 30, 40] }] },
                { stroke: 0x000000, alpha: 0.5, width: 2, shapes: [{ roundRect: [0, 0, 50, 20, 4] }] },
            ]);
        });

        it('fills and outlines one shape as one path', () => {
            const g = legacyGraphics();
            g.lineStyle(3, 0x112233);
            g.beginFill(0xff0000, 0.25);
            g.drawPolygon([0, 0, 10, 0, 10, 10]);
            g.endFill();
            expect(drawn(g)).to.deep.equal([
                { fill: 0xff0000, alpha: 0.25, shapes: [{ polygon: [0, 0, 10, 0, 10, 10], closed: true }] },
                { stroke: 0x112233, alpha: 1, width: 3, shapes: [{ polygon: [0, 0, 10, 0, 10, 10], closed: true }] },
            ]);
            const [fill, stroke] = g.context.instructions;
            expect(stroke.data.path).to.equal(fill.data.path);
        });

        it('stops outlining when the line is given no width', () => {
            const g = legacyGraphics();
            g.lineStyle(2, 0xffffff);
            g.lineStyle(0);
            g.beginFill(0x00ff00).drawCircle(5, 5, 5).endFill();
            expect(drawn(g)).to.deep.equal([{ fill: 0x00ff00, alpha: 1, shapes: [{ circle: [5, 5, 5] }] }]);
        });

        it('takes the points of a polygon as arguments, as points, and from a Polygon that is not closed', () => {
            const g = legacyGraphics();
            g.lineStyle(1, 0xffffff);
            g.drawPolygon(0, 0, 10, 0, 10, 10);
            g.drawPolygon([{ x: 20, y: 0 }, { x: 30, y: 0 }, { x: 30, y: 10 }]);
            const open = new pixi.Polygon([40, 0, 50, 0, 50, 10]);
            open.closePath = false;
            g.drawPolygon(open);
            expect(drawn(g)).to.deep.equal([
                { stroke: 0xffffff, alpha: 1, width: 1, shapes: [{ polygon: [0, 0, 10, 0, 10, 10], closed: true }] },
                { stroke: 0xffffff, alpha: 1, width: 1, shapes: [{ polygon: [20, 0, 30, 0, 30, 10], closed: true }] },
                { stroke: 0xffffff, alpha: 1, width: 1, shapes: [{ polygon: [40, 0, 50, 0, 50, 10], closed: false }] },
            ]);
        });

        it('draws a star', () => {
            const g = legacyGraphics();
            g.beginFill(0xffd040).drawStar(48, 132, 5, 30, 14).endFill();
            const list = drawn(g);
            expect(list).to.have.length(1);
            expect(list[0].fill).to.equal(0xffd040);
            const points = pointsOf(g, 0);
            expect(points).to.have.length(20);
            expectPoint(points, 0, 48, 102);
            expectPoint(points, 1, 48 + 14 * Math.cos(-0.3 * Math.PI), 132 + 14 * Math.sin(-0.3 * Math.PI));
            expectPoint(points, 5, 48, 146);
        });
    });

    describe('lines', () => {
        it('draws a line of several segments as one polygon, on the list from its first segment', () => {
            const g = legacyGraphics();
            g.lineStyle(2, 0xff0000, 0.75);
            g.moveTo(0, 0);
            expect(drawn(g)).to.deep.equal([]);
            g.lineTo(10, 0);
            expect(drawn(g)).to.deep.equal([
                { stroke: 0xff0000, alpha: 0.75, width: 2, shapes: [{ polygon: [0, 0, 10, 0], closed: false }] },
            ]);
            g.lineTo(10, 10);
            g.lineTo(10, 10);
            g.lineTo(0, 10);
            expect(drawn(g)).to.deep.equal([
                { stroke: 0xff0000, alpha: 0.75, width: 2, shapes: [{ polygon: [0, 0, 10, 0, 10, 10, 0, 10], closed: false }] },
            ]);
        });

        it('goes on in another style from where it is', () => {
            const g = legacyGraphics();
            g.lineStyle(2, 0xff0000);
            g.moveTo(0, 0);
            g.lineTo(10, 0);
            g.lineStyle(4, 0x0000ff);
            g.lineTo(10, 10);
            expect(drawn(g)).to.deep.equal([
                { stroke: 0xff0000, alpha: 1, width: 2, shapes: [{ polygon: [0, 0, 10, 0], closed: false }] },
                { stroke: 0x0000ff, alpha: 1, width: 4, shapes: [{ polygon: [10, 0, 10, 10], closed: false }] },
            ]);
        });

        it('begins at a point that was given before the style', () => {
            const g = legacyGraphics();
            g.moveTo(5, 5);
            g.lineStyle(2, 0xff0000);
            g.lineTo(20, 5);
            expect(drawn(g)).to.deep.equal([
                { stroke: 0xff0000, alpha: 1, width: 2, shapes: [{ polygon: [5, 5, 20, 5], closed: false }] },
            ]);
        });

        it('fills and outlines a wedge: a line out, an arc, and a line back', () => {
            const g = legacyGraphics();
            g.lineStyle(1, 0xfff0e8, 0.35);
            g.beginFill(0xfff0e8, 0.12);
            g.moveTo(100, 100);
            g.arc(100, 100, 50, 0, Math.PI / 2);
            g.lineTo(100, 100);
            g.endFill();
            g.lineStyle(0);

            const list = drawn(g);
            expect(list.map((entry: any) => [entry.fill ?? entry.stroke, entry.alpha, entry.width])).to.deep.equal([
                [0xfff0e8, 0.12, undefined],
                [0xfff0e8, 0.35, 1],
            ]);
            const [fill, stroke] = g.context.instructions;
            expect(stroke.data.path).to.equal(fill.data.path);
            expect(list[0].shapes[0].closed).to.equal(false);

            // The corner, where the arc begins, eight steps of it (a quarter turn of radius 50 is 78.5 long), the corner.
            const points = pointsOf(g, 0);
            expect(points).to.have.length(22);
            expectPoint(points, 0, 100, 100);
            expectPoint(points, 1, 150, 100);
            expectPoint(points, 5, 100 + 50 * Math.cos(Math.PI / 4), 100 + 50 * Math.sin(Math.PI / 4));
            expectPoint(points, 9, 100, 150);
            expectPoint(points, 10, 100, 100);
            for (let i = 1; i <= 9; i++) {
                expect(Math.hypot(points[i * 2] - 100, points[i * 2 + 1] - 100), `radius at ${i}`).to.be.closeTo(50, 1e-9);
            }
        });

        it('begins an arc where the arc begins when no point was given, and turns the other way when asked', () => {
            const g = legacyGraphics();
            g.lineStyle(2, 0x00ff00);
            g.arc(0, 0, 10, 0, Math.PI);
            const points = pointsOf(g, 0);
            expect(points).to.have.length(18);
            expectPoint(points, 0, 10, 0);
            expectPoint(points, 4, 0, 10);
            expectPoint(points, 8, -10, 0);

            const other = legacyGraphics();
            other.lineStyle(2, 0x00ff00);
            other.arc(0, 0, 10, 0, Math.PI, true);
            const back = pointsOf(other, 0);
            expect(back).to.have.length(18);
            expectPoint(back, 0, 10, 0);
            expectPoint(back, 4, 0, -10);
            expectPoint(back, 8, -10, 0);
        });

        it('closes a line, and goes on from where it began', () => {
            const g = legacyGraphics();
            g.lineStyle(1, 0xffffff);
            g.moveTo(0, 0);
            g.lineTo(10, 0);
            g.lineTo(10, 10);
            g.closePath();
            g.lineTo(5, 5);
            expect(drawn(g)).to.deep.equal([
                { stroke: 0xffffff, alpha: 1, width: 1, shapes: [{ polygon: [0, 0, 10, 0, 10, 10], closed: true }] },
                { stroke: 0xffffff, alpha: 1, width: 1, shapes: [{ polygon: [0, 0, 5, 5], closed: false }] },
            ]);
        });

        it('draws curves as the points Pixi 4 to 7 put on them', () => {
            const quadratic = legacyGraphics();
            quadratic.lineStyle(1, 0xffffff);
            quadratic.moveTo(0, 0);
            quadratic.quadraticCurveTo(50, 0, 50, 50);
            const q = pointsOf(quadratic, 0);
            expect(q).to.have.length(22);
            expectPoint(q, 0, 0, 0);
            expectPoint(q, 5, 37.5, 12.5);
            expectPoint(q, 10, 50, 50);

            const bezier = legacyGraphics();
            bezier.lineStyle(1, 0xffffff);
            bezier.moveTo(0, 0);
            bezier.bezierCurveTo(0, 30, 60, 30, 60, 0);
            const b = pointsOf(bezier, 0);
            expect(b).to.have.length(26);
            expectPoint(b, 6, 30, 22.5);
            expectPoint(b, 12, 60, 0);

            const corner = legacyGraphics();
            corner.lineStyle(1, 0xffffff);
            corner.moveTo(0, 0);
            corner.arcTo(50, 0, 50, 50, 20);
            corner.lineTo(50, 50);
            const c = pointsOf(corner, 0);
            expect(c).to.have.length(22);
            expectPoint(c, 0, 0, 0);
            expectPoint(c, 1, 30, 0);
            expectPoint(c, 9, 50, 20);
            expectPoint(c, 10, 50, 50);
            for (let i = 1; i <= 9; i++) {
                expect(Math.hypot(c[i * 2] - 30, c[i * 2 + 1] - 20), `radius at ${i}`).to.be.closeTo(20, 1e-9);
            }
        });

        it('leaves no point to go on from after a shape', () => {
            const g = legacyGraphics();
            g.lineStyle(1, 0xffffff);
            g.moveTo(50, 50);
            g.lineTo(60, 50);
            g.drawCircle(60, 50, 3);
            g.arc(0, 0, 10, 0, Math.PI);
            const list = drawn(g);
            expect(list).to.have.length(3);
            expect(list[0].shapes).to.deep.equal([{ polygon: [50, 50, 60, 50], closed: false }]);
            expect(list[1].shapes).to.deep.equal([{ circle: [60, 50, 3] }]);
            expectPoint(pointsOf(g, 2), 0, 10, 0);
        });
    });

    describe("Pixi 8's own drawing", () => {
        /** The same calls on a context of Pixi 8's that no Graphics of ours has seen. */
        const byPixi = (calls: (target: any) => void) => {
            const context = new pixi.GraphicsContext();
            calls(context);
            return drawnBy(context);
        };

        it('is as Pixi 8 does it on a Graphics that was given no old style', () => {
            const path = (target: any) => {
                target.moveTo(0, 0).lineTo(10, 0).lineTo(10, 10).closePath().fill(0x00ff00);
                target.arc(50, 50, 20, 0, Math.PI).stroke({ width: 2, color: 0x0000ff });
                target.moveTo(0, 20).quadraticCurveTo(10, 30, 20, 20).bezierCurveTo(30, 10, 40, 30, 50, 20).stroke({ width: 1, color: 0xff00ff });
                target.moveTo(0, 60).arcTo(20, 60, 20, 80, 10).stroke({ width: 1, color: 0x00ffff });
            };
            const g = legacyGraphics();
            path(g);
            const expected = byPixi(path);
            expect(expected).to.have.length(4);
            expect(expected[0].shapes).to.have.length(1);
            expect(drawn(g)).to.deep.equal(expected);
        });

        it('fills a shape drawn by its old name once it is told to', () => {
            const g = legacyGraphics();
            g.drawRect(0, 0, 10, 10);
            expect(drawn(g)).to.deep.equal([]);
            g.fill(0xff0000);
            expect(drawn(g)).to.deep.equal(byPixi((context) => context.rect(0, 0, 10, 10).fill(0xff0000)));
            expect(drawn(g)).to.deep.equal([{ fill: 0xff0000, alpha: 1, shapes: [{ rect: [0, 0, 10, 10] }] }]);
        });

        it('is back after a clear', () => {
            const g = legacyGraphics();
            g.lineStyle(2, 0xff0000);
            g.moveTo(0, 0);
            g.lineTo(10, 0);
            g.clear();
            const path = (target: any) => target.moveTo(0, 0).lineTo(10, 0).lineTo(10, 10).stroke({ width: 3, color: 0x123456 });
            path(g);
            expect(drawn(g)).to.deep.equal(byPixi(path));
            expect(drawn(g)).to.have.length(1);
        });

        it('is not drawn into what the old calls draw after it', () => {
            const g = legacyGraphics();
            g.rect(100, 100, 10, 10);
            g.beginFill(0xff0000).drawRect(0, 0, 10, 10).endFill();
            expect(drawn(g)).to.deep.equal([{ fill: 0xff0000, alpha: 1, shapes: [{ rect: [0, 0, 10, 10] }] }]);
        });

        it('keeps what it drew when it draws in the middle of an old line', () => {
            const g = legacyGraphics();
            g.lineStyle(2, 0xff0000);
            g.moveTo(0, 0);
            g.lineTo(10, 0);
            g.rect(100, 100, 10, 10).fill(0x00ff00);
            g.lineTo(10, 10);
            expect(drawn(g)).to.deep.equal([
                { stroke: 0xff0000, alpha: 1, width: 2, shapes: [{ polygon: [0, 0, 10, 0], closed: false }] },
                { fill: 0x00ff00, alpha: 1, shapes: [{ rect: [100, 100, 10, 10] }] },
                { stroke: 0xff0000, alpha: 1, width: 2, shapes: [{ polygon: [10, 0, 10, 10], closed: false }] },
            ]);
        });
    });

    describe('beside a copy of PixiDom from before', () => {
        it('is what that copy drew: the polygon and the ellipses in the colour of the rectangle after them', () => {
            const Graphics = freshClass();
            expect(patchGraphicsAsBefore(Graphics)).to.equal(true);
            const g = new Graphics();
            drawSearchlight(g, 40);
            const list = drawn(g);
            expect(list.map((entry: any) => [entry.fill, entry.alpha])).to.deep.equal([
                [0x49baff, 0.18],
                [0x49baff, 1],
                [0x110524, 1],
                [0xc18a54, 1],
            ]);
            expect(list[2].shapes.map((entry: any) => Object.keys(entry)[0])).to.deep.equal(['polygon', 'ellipse', 'ellipse', 'rect']);
            expect(list[2].shapes[0].polygon).to.deep.equal([-2, -107, 2, -107, 30, 6, -30, 6]);
            expect(list[2].shapes[3]).to.deep.equal({ rect: [-1, -118, 3, 40] });
        });

        it('takes the place of one that was there first', () => {
            const Graphics = freshClass();
            expect(patchGraphicsAsBefore(Graphics)).to.equal(true);
            expect(installLegacyGraphics({ Graphics, GraphicsContext: pixi.GraphicsContext })).to.equal(true);
            const g = new Graphics();
            drawSearchlight(g, 40);
            expect(drawn(g)).to.deep.equal([...SEARCHLIGHT, ...ROPE]);
            // (the old copy turned every moveTo and lineTo into its own, for Pixi 8's drawing too)
            g.clear();
            g.moveTo(0, 0).lineTo(10, 0).lineTo(10, 10).stroke({ width: 3, color: 0x123456 });
            expect(drawn(g)).to.have.length(1);
            expect(drawn(g)[0].stroke).to.equal(0x123456);
        });

        it('stays when one comes after it', () => {
            const Graphics = freshClass();
            expect(installLegacyGraphics({ Graphics, GraphicsContext: pixi.GraphicsContext })).to.equal(true);
            const ours = Graphics.prototype.drawRect;
            expect(patchGraphicsAsBefore(Graphics)).to.equal(true);
            expect(Graphics.prototype.drawRect).to.equal(ours);
            const g = new Graphics();
            drawSearchlight(g, 40);
            expect(drawn(g)).to.deep.equal([...SEARCHLIGHT, ...ROPE]);
        });

        it('is installed once', () => {
            const Graphics = freshClass();
            expect(installLegacyGraphics({ Graphics, GraphicsContext: pixi.GraphicsContext })).to.equal(true);
            const ours = Graphics.prototype.drawRect;
            expect(installLegacyGraphics({ Graphics, GraphicsContext: pixi.GraphicsContext })).to.equal(true);
            expect(Graphics.prototype.drawRect).to.equal(ours);
        });

        it('leaves a Pixi alone whose context is not the one it draws with', () => {
            const Graphics = freshClass();
            const before = Graphics.prototype.drawRect;
            expect(installLegacyGraphics({ Graphics, GraphicsContext: class {} })).to.equal(false);
            expect(installLegacyGraphics({ Graphics })).to.equal(false);
            expect(Graphics.prototype.drawRect).to.equal(before);
        });
    });
});
