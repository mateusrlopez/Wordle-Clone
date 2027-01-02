import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const headers = {
    'content-security-policy':
        "default-src 'self'; script-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
};

const pages = [
    { path: '/', lang: 'en', title: 'Token' },
    { path: '/pt', lang: 'pt-BR', title: 'Token: a palavra do dia' },
    { path: '/en', lang: 'en', title: 'Token: the word of the day' },
    { path: '/pt/examples', lang: 'pt-BR', title: 'Token: a palavra do dia' },
    { path: '/en/examples', lang: 'en', title: 'Token: the word of the day' },
];

for (const { path, lang, title } of pages) {
    test.describe(path, () => {
        test('opens in its language, with the headers and no error', async ({ page }) => {
            const errors: string[] = [];
            const requests: string[] = [];
            page.on('request', (request) => requests.push(request.url()));
            page.on('pageerror', (error) => errors.push(error.message));
            page.on('console', (message) => {
                if (message.type() === 'error') errors.push(message.text());
            });

            const response = await page.goto(path, { waitUntil: 'networkidle' });

            expect(response?.status()).toBe(200);
            expect(response?.headers()).toMatchObject(headers);
            await expect(page.locator('html')).toHaveAttribute('lang', lang);
            await expect(page).toHaveTitle(title);
            const origin = new URL(page.url()).origin;
            expect(requests.filter((url) => new URL(url).origin !== origin)).toEqual([]);
            const icon = page.locator('link[rel="icon"]');
            await expect(icon).toHaveAttribute('href', /^\/icon\.svg(?:\?|$)/);
            const apple = page.locator('link[rel="apple-touch-icon"]');
            await expect(apple).toHaveAttribute('sizes', '180x180');
            for (const link of [icon, apple]) {
                const asset = await link.getAttribute('href');
                expect((await page.request.get(new URL(asset!, origin).href)).ok()).toBe(true);
            }
            expect(errors).toEqual([]);
        });

        test('has no accessibility violation', async ({ page }) => {
            await page.goto(path);
            const { violations } = await new AxeBuilder({ page })
                .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
                .analyze();

            expect(violations).toEqual([]);
        });
    });
}

test('/ links to each language', async ({ page }) => {
    await page.goto('/');

    for (const [name, lang, path] of [
        ['PT, Português', 'pt-BR', '/pt'],
        ['EN, English', 'en', '/en'],
    ]) {
        const link = page.getByRole('link', { name });
        await expect(link).toHaveAttribute('href', path);
        await expect(link).toHaveAttribute('lang', lang);
    }
});

for (const [path, current, later] of [
    ['/pt', 'Tentativa 1 de 6, em andamento', 'Tentativa 2 de 6, vazia'],
    ['/en', 'Attempt 1 of 6, in progress', 'Attempt 2 of 6, empty'],
]) {
    test(`${path} shows the opening board and disabled keyboard (AC-GAME-01)`, async ({ page }) => {
        await page.goto(path);
        await expect(page.getByRole('group', { name: current })).toHaveCount(1);
        await expect(page.getByRole('group', { name: later })).toHaveCount(1);
        await expect(page.locator('[data-state="current"]')).toHaveCount(5);
        await expect(page.getByRole('group').locator('[data-surface]')).toHaveCount(30);
        await expect(page.locator('button[aria-disabled="true"]')).toHaveCount(28);
    });
}

test('the examples are unlinked, unindexed, and available only in game languages', async ({
    page,
}) => {
    expect((await page.goto('/fr/examples'))?.status()).toBe(404);
    for (const path of ['/', '/pt', '/en', '/pt/examples', '/en/examples']) {
        await page.goto(path);
        await expect(page.locator('a[href$="/examples"]')).toHaveCount(0);
        if (path.endsWith('/examples')) {
            await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
        }
    }
});
