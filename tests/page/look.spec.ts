import { expect, test, type Locator, type Page } from '@playwright/test';

const firstPiece = (page: Page) => page.locator('[data-state="current"]').first();
const px = (side: number) => `${side}px`;

const approvedSizes = [
    [320, 568, 42],
    [375, 667, 48],
    [768, 1024, 72],
    [1024, 768, 64],
    [1280, 800, 64],
];

async function overflow(page: Page) {
    return page.evaluate(() => {
        const root = document.documentElement;
        return { x: root.scrollWidth - root.clientWidth, y: root.scrollHeight - root.clientHeight };
    });
}

for (const [width, height, side] of approvedSizes) {
    test(`the board and keyboard fit ${width} × ${height} (design 1–2)`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/pt');
        await expect(firstPiece(page)).toHaveCSS('width', px(side));
        await expect(firstPiece(page)).toHaveCSS('height', px(side));
        for (const button of await page.locator('button[aria-disabled]').all()) {
            await expect(button).toBeInViewport({ ratio: 1 });
        }
        expect(await overflow(page)).toEqual({ x: 0, y: 0 });
    });
}

for (const [width, height] of [
    [320, 480],
    [844, 390],
]) {
    test(`${width} × ${height} scrolls downward to the keyboard (design 1–2)`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/pt');
        await expect(firstPiece(page)).toHaveCSS('width', '36px');
        const scroll = await overflow(page);
        expect(scroll.x).toBe(0);
        expect(scroll.y).toBeGreaterThan(0);
        await page.getByRole('button', { name: 'Apagar' }).scrollIntoViewIfNeeded();
        await expect(page.getByRole('button', { name: 'Apagar' })).toBeInViewport({ ratio: 1 });
    });
}

const boundaries = [
    [359, 800, 42, 48, 44, 70, 480, 12],
    [360, 800, 48, 52, 44, 70, 480, 14],
    [599, 800, 48, 52, 44, 70, 480, 14],
    [600, 800, 64, 56, 44, 70, 480, 14],
    [600, 999, 64, 56, 44, 70, 480, 14],
    [600, 1000, 72, 64, 56, 88, 600, 14],
    [844, 499, 36, 48, 44, 70, 480, 14],
] as const;

test('the side and keyboard change at the approved boundaries (design measures)', async ({
    page,
}) => {
    await page.goto('/pt');
    for (const [width, height, side, keyHeight, keyMax, wideMax, gameMax, font] of boundaries) {
        await page.setViewportSize({ width, height });
        const letter = page.getByRole('button', { name: 'Q', exact: true });
        const send = page.getByRole('button', { name: 'Enviar' });
        await expect(firstPiece(page)).toHaveCSS('width', px(side));
        await expect(letter).toHaveCSS('height', px(keyHeight));
        await expect(letter).toHaveCSS('max-width', px(keyMax));
        await expect(send).toHaveCSS('max-width', px(wideMax));
        await expect(send).toHaveCSS('font-size', px(font));
        await expect(page.locator('body > div').filter({ has: page.locator('main') })).toHaveCSS(
            'width',
            px(Math.min(width, gameMax))
        );
        expect((await letter.boundingBox())?.width).toBeGreaterThanOrEqual(26);
    }
    await page.setViewportSize({ width: 600, height: 550 });
    const side = (await firstPiece(page).boundingBox())!.width;
    expect(side).toBeGreaterThan(36);
    expect(side).toBeLessThan(64);
});

async function rect(locator: Locator) {
    const box = await locator.boundingBox();
    expect(box).not.toBeNull();
    return box!;
}

async function textRect(locator: Locator) {
    return locator.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().toJSON() as DOMRect;
    });
}

async function spacing(page: Page) {
    await page.evaluate(() => {
        const stylesheet = new CSSStyleSheet();
        stylesheet.replaceSync(`
            html { font-size: 200%; }
            * { line-height: 1.5 !important; letter-spacing: .12em !important;
                word-spacing: .16em !important; }
            p { margin-block-end: 2em !important; }
        `);
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, stylesheet];
    });
}

for (const [language, sendName, next] of [
    ['pt', 'Enviar', 'Z'],
    ['en', 'Send', 'Z'],
]) {
    test(`the ${language} send label fits at 320 px with user text spacing (WCAG 1.4.12)`, async ({
        page,
    }) => {
        await page.setViewportSize({ width: 320, height: 568 });
        await page.goto(`/${language}`);
        await page.evaluate(() => document.fonts.ready);
        const send = page.getByRole('button', { name: sendName });
        const key = await rect(send);
        const measure = await textRect(send);
        expect(measure.width).toBeLessThanOrEqual(key.width);
        const header = page.getByRole('heading', { name: 'Token', exact: true });
        const headerHeight = (await rect(page.getByRole('banner'))).height;
        await spacing(page);
        await expect(firstPiece(page)).toHaveCSS('width', '42px');
        expect((await rect(send)).height).toBe(key.height);
        await expect(header).toHaveCSS('font-size', '24px');
        expect((await rect(page.getByRole('banner'))).height).toBe(headerHeight);
        const spaced = await textRect(send);
        expect(spaced.width).toBeLessThanOrEqual(key.width + 2.1);
        expect(spaced.right).toBeLessThan(
            (await rect(page.getByRole('button', { name: next, exact: true }))).x
        );
        expect((await overflow(page)).x).toBe(0);
    });
}

const boardName = 'Tabuleiro em andamento';
const markedName = 'Teclado com marcas';

test('attempts and marks are named, and the keyboard keeps the best mark (AC-KEY-03)', async ({
    page,
}) => {
    await page.goto('/pt/examples');
    const board = page.getByRole('region', { name: boardName });
    await expect(board.getByRole('group')).toHaveCount(6);
    await expect(
        board.getByRole('group', { name: 'Tentativa 4 de 6, em andamento' })
    ).toBeVisible();
    await expect(board.getByRole('group', { name: 'Tentativa 5 de 6, vazia' })).toBeVisible();
    await expect(board.getByRole('img', { name: 'Á, em outra posição' }).first()).toBeVisible();
    await expect(board.getByRole('img', { name: 'A, correta' })).toBeVisible();
    await expect(board.getByRole('img', { name: 'A, ausente' })).toBeVisible();
    const keyboard = page.getByRole('region', { name: markedName });
    await expect(keyboard.getByRole('button', { name: 'A, correta' })).toBeVisible();
    const waiting = page.getByRole('region', { name: 'Teclado aguardando resposta' });
    await expect(waiting.getByRole('button', { name: 'Enviando' })).toHaveText('•••');
    await expect(waiting.getByRole('status')).toHaveText('Enviando');
    await expect(waiting.locator('button[aria-disabled="true"]')).toHaveCount(28);
});

test('accented glyph boxes fit the tile at its minimum side (AC-LANG-05)', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 480 });
    await page.goto('/pt/examples');
    await page.evaluate(() => document.fonts.ready);
    const piece = page
        .getByRole('region', { name: boardName })
        .getByRole('img', { name: 'Á, em outra posição' })
        .first();
    for (const letter of ['Á', 'Ç']) {
        const bounds = await piece.evaluate((node, glyph) => {
            const style = getComputedStyle(node);
            const context = document.createElement('canvas').getContext('2d')!;
            context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const ink = context.measureText(glyph);
            const line = document.createElement('span');
            const baseline = document.createElement('span');
            baseline.style.display = 'inline-block';
            line.append(glyph, baseline);
            node.replaceChildren(line);
            // Read the glyph and tile in their shared coordinate system before rotation.
            node.style.transform = 'none';
            const base = baseline.getBoundingClientRect();
            const tile = node.getBoundingClientRect();
            return {
                top: base.top - ink.actualBoundingBoxAscent - tile.top,
                bottom: tile.bottom - base.top - ink.actualBoundingBoxDescent,
                left: base.left - ink.width - ink.actualBoundingBoxLeft - tile.left,
                right: tile.right - base.left + ink.width - ink.actualBoundingBoxRight,
                ratio: parseFloat(style.fontSize) / tile.height,
            };
        }, letter);
        expect(bounds.ratio).toBeCloseTo(0.56, 2);
        for (const clearance of [bounds.top, bounds.bottom, bounds.left, bounds.right]) {
            expect(clearance).toBeGreaterThanOrEqual(0);
        }
    }
});

test('forced colors distinguish the marks and the current row (design 10)', async ({ page }) => {
    await page.emulateMedia({ forcedColors: 'active' });
    await page.goto('/pt/examples');
    const board = page.getByRole('region', { name: boardName });
    for (const [mark, border] of [
        ['correct', 'double'],
        ['present', 'dashed'],
        ['absent', 'dotted'],
    ]) {
        await expect(board.locator(`[data-state="${mark}"]`).first()).toHaveCSS(
            'outline-style',
            border
        );
        const key = page
            .getByRole('region', { name: markedName })
            .locator(`[data-state="${mark}"]`)
            .first();
        await expect(key).toHaveCSS('border-top-style', border);
    }
    const keys = page.getByRole('region', { name: markedName }).getByRole('button');
    await keys.first().focus();
    const seen = new Set<string>();
    for (const key of await keys.all()) {
        await expect(key).toBeFocused();
        const mark = (await key.getAttribute('data-state'))!;
        if (!seen.has(mark)) {
            seen.add(mark);
            await expect(key).toHaveCSS('outline-width', '3px');
            await expect(key).toHaveCSS('outline-style', 'solid');
            await expect(key).toHaveCSS(
                'border-top-style',
                { correct: 'double', present: 'dashed', absent: 'dotted', unused: 'solid' }[mark]!
            );
        }
        await page.keyboard.press('Tab');
    }
    expect(seen.size).toBe(4);
    const present = page
        .getByRole('region', { name: markedName })
        .locator('[data-state="present"]')
        .first();
    expect(await present.evaluate((node) => getComputedStyle(node, '::after').content)).toBe(
        'none'
    );
    await expect(firstPiece(page)).toHaveCSS('outline-style', 'solid');
    await expect(board.locator('[aria-hidden="true"]:not([data-state])').first()).toHaveCSS(
        'outline-style',
        'none'
    );
});

test('reduced motion keeps a key still and a present piece crooked (design 8)', async ({
    page,
}) => {
    await page.goto('/pt/examples');
    const board = page.getByRole('region', { name: boardName });
    const key = page
        .getByRole('region', { name: markedName })
        .getByRole('button', { name: 'A, correta' });
    const piece = board.locator('[data-state="present"]').first();
    const transform = await piece.evaluate((node) => getComputedStyle(node).transform);
    expect(transform).not.toBe('none');
    await key.scrollIntoViewIfNeeded();
    const position = await rect(key);
    for (const [reducedMotion, translate] of [
        ['no-preference', '0px 3px'],
        ['reduce', 'none'],
    ] as const) {
        await page.emulateMedia({ reducedMotion });
        await page.mouse.move(position.x + position.width / 2, position.y + position.height / 2);
        await page.mouse.down();
        await expect(key).toHaveCSS('translate', translate);
        await page.mouse.up();
        await expect(piece).toHaveCSS('transform', transform);
    }
});

test('tab focus shows the white ring and a dark separator on a key (design 3–4)', async ({
    page,
}) => {
    await page.goto('/pt');
    for (const name of ['PT, Português', 'EN, English', 'Estatísticas', 'Ajuda', 'Q']) {
        await page.keyboard.press('Tab');
        const control = page.getByRole(name.includes(',') ? 'link' : 'button', {
            name,
            exact: true,
        });
        await expect(control).toBeFocused();
        await expect(control).toHaveCSS('outline-color', 'rgb(255, 255, 255)');
        await expect(control).toHaveCSS('outline-style', 'solid');
        await expect(control).toHaveCSS('outline-width', '3px');
        await expect(control).toHaveCSS('outline-offset', '2px');
        expect((await rect(control)).x).toBeGreaterThanOrEqual(5);
        if (name === 'Q')
            await expect(control).toHaveCSS('box-shadow', 'rgb(26, 8, 18) 0px 0px 0px 2px');
    }
});

test('the main button and window reflow at 200% with user text spacing (design 9)', async ({
    page,
}) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto('/pt/examples');
    await page.evaluate(() => document.fonts.ready);
    const label = 'Compartilhar resultado';
    const mainButton = page
        .getByRole('region', { name: 'Botão principal' })
        .getByRole('button', { name: label });
    const original = await rect(mainButton);
    await spacing(page);
    await expect(mainButton).toHaveCSS('font-size', '32px');
    const grown = await rect(mainButton);
    expect(grown.height).toBeGreaterThan(original.height);
    const text = await textRect(mainButton);
    expect(text.width).toBeLessThan(grown.width);
    expect(text.height).toBeLessThanOrEqual(grown.height);
    await page.getByRole('button', { name: 'Janela curta' }).click();
    const dialog = page.getByRole('dialog');
    const title = dialog.getByRole('heading');
    await expect(title).toHaveCSS('font-size', '36px');
    const close = await rect(dialog.getByRole('button', { name: 'Fechar' }));
    expect((await textRect(title)).right).toBeLessThan(close.x);
    const windowButton = dialog.getByRole('button', { name: label });
    const ink = await textRect(windowButton);
    const buttonBox = await rect(windowButton);
    const windowBox = await rect(dialog);
    for (const box of [buttonBox, windowBox]) {
        expect(ink.left).toBeGreaterThanOrEqual(box.x);
        expect(ink.right).toBeLessThanOrEqual(box.x + box.width);
        expect(ink.top).toBeGreaterThanOrEqual(box.y);
        expect(ink.bottom).toBeLessThanOrEqual(box.y + box.height);
    }
    expect((await overflow(page)).x).toBe(0);
});

test('the present key is straight with a dot and correct marks are engraved (design 5)', async ({
    page,
}) => {
    await page.goto('/pt/examples');
    const board = page.getByRole('region', { name: boardName });
    const keyboard = page.getByRole('region', { name: markedName });
    const present = keyboard.locator('[data-state="present"]').first();
    await expect(present).toHaveCSS('transform', 'none');
    await expect(board.locator('[data-state="present"]').first()).not.toHaveCSS(
        'transform',
        'none'
    );
    expect(
        await present.evaluate((node) => {
            const dot = getComputedStyle(node, '::after');
            return [
                dot.content,
                dot.width,
                dot.height,
                dot.bottom,
                dot.borderRadius,
                dot.backgroundColor,
            ];
        })
    ).toEqual(['""', '6px', '6px', '5px', '50%', 'rgb(64, 36, 0)']);
    for (const region of [board, keyboard]) {
        const correct = region.locator('[data-state="correct"]').first();
        expect(
            await correct.evaluate((node) => {
                const outline = getComputedStyle(node, '::after');
                return [
                    outline.content,
                    outline.borderTopWidth,
                    outline.borderTopStyle,
                    outline.top,
                ];
            })
        ).toEqual(['""', '2px', 'solid', '3px']);
    }
    await expect(keyboard.locator('[data-state="absent"]').first()).toHaveCSS(
        'background-clip',
        'padding-box'
    );
});
