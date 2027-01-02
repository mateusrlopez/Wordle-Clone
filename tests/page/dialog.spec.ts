import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function open(page: Page, title: string) {
    const trigger = page.getByRole('button', { name: title, exact: true });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.getByRole('dialog', { name: title });
    await expect(dialog).toBeVisible();
    return { trigger, dialog };
}

for (const [language, short, tall, close] of [
    ['pt', 'Janela curta', 'Janela longa', 'Fechar'],
    ['en', 'Short window', 'Tall window', 'Close'],
]) {
    test.describe(`${language} windows (design Window)`, () => {
        test.beforeEach(async ({ page }) => {
            await page.goto(`/${language}/examples`);
        });

        test('close button, Escape, and a backdrop click each return focus', async ({ page }) => {
            for (const method of ['button', 'escape', 'backdrop']) {
                const { trigger, dialog } = await open(page, short);
                const button = dialog.getByRole('button', { name: close });
                await expect(button).toBeFocused();
                await expect(button).toHaveCSS('outline-color', 'rgb(255, 255, 255)');
                await expect(button).toHaveCSS('outline-style', 'solid');
                await expect(button).toHaveCSS('outline-width', '3px');
                await expect(dialog.getByRole('region')).toHaveAttribute('tabindex', '-1');
                if (method === 'button') await page.keyboard.press('Enter');
                if (method === 'escape') await page.keyboard.press('Escape');
                if (method === 'backdrop') await page.mouse.click(4, 4);
                await expect(dialog).toBeHidden();
                await expect(trigger).toBeFocused();
            }
        });

        test('returns focus to a pointer opener that never took focus', async ({ page }) => {
            const opener = page.getByRole('button', { name: short, exact: true });
            const other = page.getByRole('button', { name: tall, exact: true });
            await other.focus();
            await opener.evaluate((button) => {
                button.addEventListener('mousedown', (event) => event.preventDefault(), {
                    once: true,
                });
            });
            await opener.click();
            const dialog = page.getByRole('dialog', { name: short });
            await expect(dialog.getByRole('button', { name: close })).toBeFocused();
            await page.keyboard.press('Escape');
            await expect(opener).toBeFocused();
        });

        test('updates keyboard scrolling on viewport and content changes', async ({ page }) => {
            await page.setViewportSize({ width: 1280, height: 2400 });
            const { dialog } = await open(page, tall);
            const content = dialog.getByRole('region', { name: tall });
            const button = dialog.getByRole('button', { name: close });
            await expect(content).toHaveAttribute('tabindex', '-1');

            async function scrollWithKeys() {
                await expect(content).toHaveAttribute('tabindex', '0');
                await button.focus();
                await page.keyboard.press('Tab');
                await expect(content).toBeFocused();
                await page.keyboard.press('PageDown');
                await expect
                    .poll(() => content.evaluate((node) => node.scrollTop))
                    .toBeGreaterThan(0);
            }

            await page.setViewportSize({ width: 375, height: 667 });
            await scrollWithKeys();
            await page.setViewportSize({ width: 1280, height: 2400 });
            await expect(content).toHaveAttribute('tabindex', '-1');

            await content.evaluate((node) => {
                const extra = document.createElement('div');
                extra.textContent = 'Overflow '.repeat(1800);
                node.firstElementChild!.append(extra);
            });
            await scrollWithKeys();
            await content.evaluate((node) => node.firstElementChild!.lastElementChild!.remove());
            await expect(content).toHaveAttribute('tabindex', '-1');
            await button.focus();
            await page.keyboard.press('Tab');
            await expect(content).not.toBeFocused();
        });

        test('either direction of a pointer gesture across the window edge leaves it open', async ({
            page,
        }) => {
            const { dialog } = await open(page, short);
            const bounds = (await dialog.boundingBox())!;
            const inside = [bounds.x + 12, bounds.y + 12] as const;
            const outside = [4, 4] as const;

            for (const [start, end] of [
                [inside, outside],
                [outside, inside],
            ]) {
                await page.mouse.move(...start);
                await page.mouse.down();
                await page.mouse.move(...end);
                await page.mouse.up();
                await expect(dialog).toBeVisible();
            }
        });

        test('overflowing content owns scroll and focus, and both windows pass axe', async ({
            page,
        }) => {
            await page.setViewportSize({ width: 375, height: 667 });
            for (const title of [short, tall]) {
                const { dialog } = await open(page, title);
                const content = dialog.getByRole('region', { name: title });
                const closeButton = dialog.getByRole('button', { name: close });
                const hasScroll = await content.evaluate(
                    (node) => node.scrollHeight > node.clientHeight
                );
                expect(hasScroll).toBe(title === tall);

                if (hasScroll) {
                    await expect(closeButton).toBeFocused();
                    await page.keyboard.press('Tab');
                    await expect(content).toBeFocused();
                    await expect(content).toHaveAccessibleName(title);
                    const scrollBefore = await page.evaluate(() => scrollY);
                    await content.hover();
                    await page.mouse.wheel(0, 300);
                    await expect
                        .poll(() => content.evaluate((node) => node.scrollTop))
                        .toBeGreaterThan(0);
                    expect(await page.evaluate(() => scrollY)).toBe(scrollBefore);
                    const headerBefore = await closeButton.boundingBox();
                    await content.evaluate((node) => {
                        node.scrollTop = node.scrollHeight;
                    });
                    expect(await closeButton.boundingBox()).toEqual(headerBefore);
                } else {
                    await expect(closeButton).toBeFocused();
                    await page.keyboard.press('Tab');
                    await expect(content).not.toBeFocused();
                }

                // The browser keeps the document behind an open modal out of the tab order.
                for (let index = 0; index < 4; index++) {
                    await page.keyboard.press('Tab');
                    expect(
                        await page.evaluate(() => {
                            const target = document.activeElement;
                            return target === document.body || !!target?.closest('dialog');
                        })
                    ).toBe(true);
                }

                const { violations } = await new AxeBuilder({ page })
                    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
                    .analyze();
                expect(violations).toEqual([]);
                await page.keyboard.press('Escape');
                await expect(dialog).toBeHidden();
            }
        });
    });
}
