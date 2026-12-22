const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const ts = require('typescript');

const load = async data => {
    const source = fs.readFileSync('src/app/lib/data.ts', 'utf8');
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            target: ts.ScriptTarget.ES2022,
        },
    });
    const lib = {};

    new Function('exports', 'process', 'fetch', outputText)(
        lib,
        { env: { NEXT_PUBLIC_API_LINK: 'https://test.invalid/' } },
        async () => Response.json(data),
    );

    return lib.getCardsInfo('ru', new AbortController().signal);
};

test('a malformed card cannot break its neighbours or the map', async () => {
    const malformed = {
        stats: 'wrong',
        media: [
            null,
            {},
            { image: { original: {} } },
            { image: { original: '//' } },
            { video: 'javascript:alert(1)' },
        ],
        short_description: {},
        title_to_display: 'A',
    };
    const good = {
        title_to_display: 'B',
        stats: [null, { main_text: '42', sub_text: 'tons' }],
        media: [
            { video: '/a.mp4', image: null },
            { image: { original: '/b.jpg', alt: 'b' } },
        ],
    };
    const cards = await load({
        map: { a: malformed, b: good, c: null },
    });

    assert.deepEqual(cards.get('a').stats, []);
    assert.deepEqual(cards.get('a').media, []);
    assert.equal(cards.get('a').short_description, '');
    assert.equal(cards.get('a').title_to_display, 'A');
    assert.deepEqual(cards.get('b').stats, [good.stats[1]]);
    assert.equal(cards.get('b').media[0].video, 'https://test.invalid/a.mp4');
    assert.deepEqual(cards.get('b').media[1], {
        image: 'https://test.invalid/b.jpg',
        alt: 'b',
        video: '',
    });
    assert.equal(cards.has('c'), false);
});

test('keeps only absolute http(s) links', async () => {
    const cards = await load({
        map: {
            ok: { extra_link: 'https://example.test/' },
            script: { extra_link: 'javascript:alert(1)' },
            bare: { extra_link: 'www.example.test' },
        },
    });

    assert.equal(cards.get('ok').extra_link, 'https://example.test/');
    assert.equal(cards.get('script').extra_link, '');
    assert.equal(cards.get('bare').extra_link, '');
});

test('rejects invalid root while allowing absent optional content', async () => {
    await assert.rejects(load({ map: [] }), /Invalid cards map/);
    const cards = await load({
        map: { x: { stats: [{ main_text: {} }], media: 'x' } },
    });

    assert.deepEqual(cards.get('x').stats, []);
    assert.deepEqual(cards.get('x').media, []);
});
