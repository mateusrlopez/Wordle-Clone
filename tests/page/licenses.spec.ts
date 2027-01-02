import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

for (const notice of ['fserb-pt-br.txt', 'scowl.txt']) {
    test(`AC-LANG-05 and AC-LANG-06 publish the complete source notice ${notice}`, async ({
        request,
    }) => {
        const path = `/licenses/${notice}`;
        const expected = await readFile(`public${path}`);
        const response = await request.get(path);

        expect(response.status()).toBe(200);
        expect(await response.body()).toEqual(expected);
    });
}

test('publishes the complete Bricolage Grotesque license (design Type and shape)', async ({
    request,
}) => {
    const path = '/licenses/Bricolage-Grotesque-OFL.txt';
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(await response.body()).toEqual(await readFile(`public${path}`));
});
