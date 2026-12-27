/**
 * Give Pixi 8's `Graphics` the drawing calls of Pixi 4 to 7. `pixi` is Pixi 8's namespace (`Graphics` and
 * `GraphicsContext` are read from it). True when its `Graphics` has them, from this copy of PixiDom or a newer
 * one; false for a Pixi whose `GraphicsContext` is not the one these are written for, which is left as it is.
 */
export declare const installLegacyGraphics: (pixi: any) => boolean;
//# sourceMappingURL=legacy-graphics.d.ts.map