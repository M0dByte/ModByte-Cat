import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { issue, displayName, cleanText, stateError, presets } from '../dist/model.js';
import { labels } from '../dist/text.js';
const html = readFileSync('dist/index.html', 'utf8');
const main = readFileSync('dist/main.js', 'utf8');
const backend = readFileSync('src-tauri/src/main.rs', 'utf8');
test('local IPv4, ports and mandatory fields', () => {
    assert.deepEqual(presets, ['9021', '9090', '9020']);
    for (const s of ['1', '192.168.1.300', '192.168.0.00', '1.2.3.4', '172.32.0.1', '::1', '0.0.0.0'])
        assert.ok(issue(s, '80', true));
    for (const p of ['', '65536', '0', '-1', '1e3', ' 9090'])
        assert.equal(issue('10.1.1.1', p, true), 'badPort');
    for (const ip of ['127.0.0.1', '169.254.1.2', '192.168.1.2', '172.16.0.1', '172.31.255.2', '10.1.1.1'])
        for (const p of ['1', '65535'])
            assert.equal(issue(ip, p, true), '');
    assert.equal(issue('', '9021', false), 'needBoth');
    assert.equal(issue('', '9021', true), 'needIP');
    assert.equal(issue('192.168.0.3', '9021', false), 'needFile');
});
test('stream mode and response redaction', () => {
    const devices = [{ name: 'Salon' }];
    assert.equal(displayName('Salon 10.1.2.3.elf', true, devices), '••• •••.elf');
    assert.equal(cleanText('10.0.0.1 Salon', true, devices), '');
    assert.equal(cleanText('ok\nfolder/file.bin\nfolder\\file.bin', false, devices), 'ok');
    assert.equal(displayName('Türkçe dosya.bin', false, devices), 'Türkçe dosya.bin');
});
test('real controls, translations, errors and IPC bindings', () => {
    assert.doesNotMatch(html, /data-view|@@|<script[^>]*src="http/);
    assert.doesNotMatch(main, /fetch\(|new WebSocket|setInterval\(|localStorage/);
    for (const [, key] of html.matchAll(/data-i="([^"]+)"/g))
        assert.ok(labels[key], key);
    for (const [, key] of main.matchAll(/\bt\(['"]([a-zA-Z]+)['"]\)/g))
        assert.ok(labels[key], key);
    for (const entry of Object.values(labels))
        assert.ok(entry.length === 2 && entry.every(Boolean));
    for (const [, cmd] of main.matchAll(/invoke\(['"]([a-z_]+)['"]/g))
        assert.ok(backend.includes('fn ' + cmd + '('), cmd);
    assert.equal(labels.done[0], 'Dosya konsola gönderildi. Konsolun ekranına bak.');
    assert.deepEqual(stateError(['broken', 1234]), ['broken', 1234]);
    for (const addr of ['https://www.youtube.com/@modbayt', 'https://t.me/modbytelab', 'https://x.com/modbayt'])
        assert.ok(backend.includes('"' + addr + '"'));
});
