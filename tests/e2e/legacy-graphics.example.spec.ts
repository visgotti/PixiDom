import fs from 'node:fs/promises';

import { test, expect } from '@playwright/test';
import type { Page, TestInfo } from '@playwright/test';
import { setupDeterministicEnv, gotoExample, flushAnimationFrames } from './utils';

/**
 * The drawing calls of Pixi 4 to 7 draw the same picture on every Pixi.
 *
 * example/LegacyGraphics draws one thing to a cell of a grid, by `beginFill`, `lineStyle`, `drawEllipse`,
 * `moveTo`, `arc` and the rest. The page is drawn by Pixi 4, whose calls these are, and by the Pixi of the
 * project under test, and each cell of the one is laid over the same cell of the other. No picture is kept for
 * it: the two are made in the same run, on the same machine, so the check is the same on every system.
 *
 * On Pixi 8 the calls are PixiDom's (src/legacy-graphics.ts). Before that file, the first two cells were the
 * fault it was written for: a searchlight's cone and its pool of light missing, and with a rope drawn after
 * them, filled black.
 */

const EXAMPLE_PATH = '/example/LegacyGraphics/example.html';
const REFERENCE = 'pixi4';

type Grid = { cell: number; columns: number; rows: number; names: string[] };
type CellDifference = { name: string; differing: number; farthest: number };

/** Two colours are the same when no channel is further apart than this (of 255). */
const SAME_COLOUR = 10;

/**
 * The share of a cell's pixels that may differ. Two Pixis put an edge a pixel apart here and there (they cut a
 * curve into other pieces, and Pixi 8 moves every corner to a whole pixel): measured, at most 1.3% of a cell
 * between Pixi 4 and any other. A shape that is missing, or in the wrong colour, is 6% of its cell and more:
 * with PixiDom as it was before src/legacy-graphics.ts, fifteen of the eighteen cells on Pixi 8, up to 56%.
 */
const MOST_DIFFERING = 0.025;

const capture = async (page: Page, pixiVersion: string): Promise<{ png: Buffer; grid: Grid }> => {
  await gotoExample(page, EXAMPLE_PATH, pixiVersion);
  await page.waitForFunction(() => !!(window as any).__PIXIDOM__?.legacyGraphics, undefined, { timeout: 30_000 });
  await flushAnimationFrames(page);
  const grid = await page.evaluate(() => (window as any).__PIXIDOM__.legacyGraphics as Grid);
  const canvas = page.locator('#canvas');
  await expect(canvas).toBeVisible();
  const png = await canvas.screenshot({ animations: 'disabled' });
  return { png, grid };
};

/** For each cell, the share of its pixels whose colours differ, and how far apart the furthest pair is. */
const compareCells = (page: Page, one: Buffer, other: Buffer, grid: Grid, sameColour: number) =>
  page.evaluate(
    async ([a, b, grid, sameColour]) => {
      const pixelsOf = async (png: string) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        return context.getImageData(0, 0, canvas.width, canvas.height);
      };
      const [left, right] = [await pixelsOf(a), await pixelsOf(b)];
      if (left.width !== right.width || left.height !== right.height) {
        throw new Error(`the pictures are ${left.width}x${left.height} and ${right.width}x${right.height}`);
      }
      if (left.width !== grid.columns * grid.cell || left.height !== grid.rows * grid.cell) {
        throw new Error(`a picture of ${left.width}x${left.height} is not the grid's`);
      }
      const cells: { name: string; differing: number; farthest: number }[] = [];
      grid.names.forEach((name, index) => {
        const x0 = (index % grid.columns) * grid.cell;
        const y0 = Math.floor(index / grid.columns) * grid.cell;
        let differing = 0;
        let farthest = 0;
        for (let y = y0; y < y0 + grid.cell; y++) {
          for (let x = x0; x < x0 + grid.cell; x++) {
            const at = (y * left.width + x) * 4;
            const apart = Math.max(
              Math.abs(left.data[at] - right.data[at]),
              Math.abs(left.data[at + 1] - right.data[at + 1]),
              Math.abs(left.data[at + 2] - right.data[at + 2]),
            );
            if (apart > sameColour) differing++;
            if (apart > farthest) farthest = apart;
          }
        }
        cells.push({ name, differing: differing / (grid.cell * grid.cell), farthest });
      });
      return cells;
    },
    [one.toString('base64'), other.toString('base64'), grid, sameColour] as const,
  ) as Promise<CellDifference[]>;

/** Keep a picture with the test's results, for whoever looks into a failure. */
const attach = async (testInfo: TestInfo, name: string, png: Buffer) => {
  const file = testInfo.outputPath(name);
  await fs.writeFile(file, png);
  await testInfo.attach(name, { path: file, contentType: 'image/png' });
};

test.beforeEach(async ({ page }) => {
  await setupDeterministicEnv(page);
});

test('the drawing calls of Pixi 4 to 7 draw what Pixi 4 draws', async ({ page }, testInfo) => {
  const pixiVersion = testInfo.project.name;
  const reference = await capture(page, REFERENCE);
  const drawn = await capture(page, pixiVersion);
  await attach(testInfo, `${REFERENCE}.png`, reference.png);
  await attach(testInfo, `${pixiVersion}.png`, drawn.png);

  expect(drawn.grid).toEqual(reference.grid);
  expect(drawn.grid.names).toHaveLength(18);

  const cells = await compareCells(page, reference.png, drawn.png, drawn.grid, SAME_COLOUR);
  const told = (cell: CellDifference) => `${cell.name}: ${(cell.differing * 100).toFixed(2)}% of its pixels differ`;
  const table = testInfo.outputPath('cells.txt');
  await fs.writeFile(table, cells.map(told).join('\n') + '\n');
  await testInfo.attach('cells.txt', { path: table, contentType: 'text/plain' });

  expect(cells.map((cell) => cell.name)).toEqual(drawn.grid.names);
  expect(cells.filter((cell) => cell.differing > MOST_DIFFERING).map(told)).toEqual([]);
});
