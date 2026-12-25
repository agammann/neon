import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('the demo matches its preview and asks before replacing an active session', async () => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');
  const elements = new Map([...html.matchAll(/ id="([^"]+)"/g)].map(([,id]) => [id, {
    addEventListener() {}, setAttribute() {}, classList: {toggle() {}},
  }]));
  const field = id => elements.get(id);
  const dialog = field('reset-dialog');
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; };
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
    const preview = html.match(/<p id="demo-preview"[^>]*>(.*?)<\/p>/s)[1];
    assert.ok(preview.includes(`<mark id="demo-fill">${fill}</mark>`));
    assert.ok(preview.includes(`<mark id="demo-remaining">${remaining}</mark>`));
    assert.match(html, /<button id="demo"[^>]*aria-describedby="demo-preview"/);
    field('demo').onclick();
    assert.equal(field('volume').textContent, fill);
    assert.ok(field('asks').innerHTML.includes('<span>'+remaining.split(' ')[0]+'</span><span>Alice</span>'));
    assert.match(field('feedback').textContent, /162\.50 USDT/);
    const cancel = field('orders').innerHTML.match(/data-cancel="(\d+)"/)[1];
    field('orders').onclick({target: {closest: () => ({dataset: {cancel}})}});
    const progress = field('events').innerHTML;
    assert.match(progress, /CANCELLED/);
    field('demo').onclick();
    assert.ok(dialog.open);
    assert.match(field('confirm-reset').textContent, /demo/i);
    field('keep').onclick();
    assert.equal(dialog.open, false);
    assert.equal(field('events').innerHTML, progress);
    field('demo').onclick();
    field('confirm-reset').onclick();
    assert.equal(dialog.open, false);
    assert.doesNotMatch(field('events').innerHTML, /CANCELLED/);
    assert.equal(field('volume').textContent, fill);
    field('reset').onclick();
    field('confirm-reset').onclick();
    assert.equal(field('volume').textContent, '0.000 ETH');
    field('demo').onclick();
    assert.equal(field('volume').textContent, fill);
    field('demo-quantity').value = '0.200';
    field('demo-quantity').oninput();
    assert.equal(field('demo-fill').textContent, '0.120 ETH');
    assert.equal(field('demo-unfilled').textContent, '0.080 ETH');
    field('demo').onclick();
    field('confirm-reset').onclick();
    assert.equal(field('volume').textContent, '0.120 ETH');
    assert.match(field('orders').innerHTML, /0\.080 \/ 0\.200/);
    field('demo-limit').value = '3249.00';
    field('demo-limit').oninput();
    assert.equal(field('demo-fill').textContent, '0.000 ETH');
    assert.equal(field('demo-unfilled').textContent, '0.200 ETH');
    field('demo-quantity').value = 'bad';
    field('demo-quantity').oninput();
    assert.equal(field('demo').disabled, true);
    assert.match(field('demo-error').textContent, /valid/);
  } finally {
    delete globalThis.document;
  }
});
