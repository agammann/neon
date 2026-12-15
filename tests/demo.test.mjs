import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('the preview leaves the opening book untouched and matches the demo fill', async () => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const elements = new Map([...html.matchAll(/ id="([^"]+)"/g)].map(([,id]) => [id, {
    addEventListener() {}, setAttribute() {}, classList: {toggle() {}},
  }]));
  const field = id => elements.get(id);
  field('owner').value = 'Bob';
  globalThis.document = {getElementById: field, body: {hasAttribute: () => false}};
  try {
    await import('../dist/app.js');
    assert.equal(field('last').textContent, 'No trades yet');
    assert.equal(field('volume').textContent, '0.000 ETH');
    assert.match(field('asks').innerHTML, /0\.120<\/span><span>Alice/);
    const fill = field('demo-fill').textContent;
    const remaining = field('demo-remaining').textContent;
    assert.equal(fill, '0.050 ETH');
    assert.equal(remaining, '0.070 ETH');
    const preview = html.match(/<p id="demo-preview">(.*?)<\/p>/s)[1];
    assert.ok(preview.includes(`<mark id="demo-fill">${fill}</mark>`));
    assert.ok(preview.includes(`<mark id="demo-remaining">${remaining}</mark>`));
    assert.match(html, /<button id="demo"[^>]*aria-describedby="demo-preview"/);
    field('demo').onclick();
    assert.equal(field('volume').textContent, fill);
    assert.ok(field('asks').innerHTML.includes('<span>'+remaining.split(' ')[0]+'</span><span>Alice</span>'));
    assert.match(field('feedback').textContent, /162\.50 USDT/);
  } finally {
    delete globalThis.document;
  }
});
