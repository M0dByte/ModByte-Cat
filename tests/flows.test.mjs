// Minimal DOM fixture. This tests controller logic, not native rendering.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
const rows = JSON.parse(execFileSync(process.platform === 'win32' ? 'python' : 'python3', ['tests/dom.py'], { encoding: 'utf8' }));
const elements = [];
class E {
    constructor(tag, attrs = {}, parent) {
        this.tag = tag;
        this.attrs = attrs;
        this.parent = parent;
        this.disabled = 'disabled' in attrs;
        this.value = attrs.value || '';
        this.children = [];
        this.style = {};
        this.textContent = '';
        this.dataset = {};
        this.type = attrs.type;
        this.classList = new Set((attrs.class || '').split(' '));
        this.classList.remove = k => this.classList.delete(k);
        this.classList.toggle = (k, b) => b ? this.classList.add(k) : this.classList.delete(k);
        for (let k in attrs)
            if (k.startsWith('data-'))
                this.dataset[k.slice(5)] = attrs[k];
    }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    removeAttribute(k) { delete this.attrs[k]; }
    toggleAttribute(k, v) { if (k === 'disabled')
        this.disabled = v; if (v)
        this.attrs[k] = '';
    else
        delete this.attrs[k]; }
    addEventListener(type, fn) { this['on' + type] = fn; }
    append(...els) { els.forEach(e => { e.parent = this; this.children.push(e); }); }
    replaceChildren() { this.children = []; }
    focus() { }
    scrollIntoView() { }
    hasAttribute(k) { return k in this.attrs; }
    closest(selector) { return this.matches(selector) ? this : this.parent?.closest(selector); }
    cloneNode(deep) {
        const copy = new E(this.tag, { ...this.attrs });
        if (deep) copy.append(...this.children.map(child => child.cloneNode(true)));
        return copy;
    }
    showModal() { this.open = true; }
    close() { this.open = false; this.onclose?.(); }
    click() { if (!this.disabled)
        this.onclick(); }
    matches(s) { return s[0] === '#' ? this.attrs.id === s.slice(1) : s[0] === '.' ? this.classList.has(s.slice(1)) : s[0] === '[' ? s.slice(1, -1) in this.attrs : this.tag === s; }
    is(s) { const parts = s.trim().split(' '); let e = this; if (!e.matches(parts.pop()))
        return false; while (parts.length) {
        const sel = parts.pop();
        do {
            e = e.parent;
        } while (e && !e.matches(sel));
        if (!e)
            return false;
    } return true; }
}
for (let [t, a, i] of rows) {
    const item = new E(t, a, elements[i]);
    elements[i]?.append(item);
    elements.push(item);
}
const many = s => elements.filter(e => s.split(',').some(x => e.is(x))), one = s => { let e = many(s)[0]; assert(e, 'Missing ' + s); return e; };
const doc = { documentElement: one('html'), querySelector: one, querySelectorAll: many, createElement: t => new E(t),
    addEventListener(type, fn) { this['on' + type] = fn; } };
test('bridge simulation: cancel, retry, failure, privacy, ELF warning and save', async () => {
    const events = {}, calls = [];
    let pending, suspicious = false;
    const bridge = {
        core: { invoke: async (cmd, args) => {
                calls.push([cmd, args]);
                if (cmd === 'preferences')
                    return { en: false, mask: false, items: [], last: null };
                if (cmd === 'choose_file')
                    return { name: 'Örnek dosya.elf', revision: 2, size: 16384, suspicious };
                if (cmd === 'send_file')
                    return new Promise((resolve, reject) => { pending = { resolve, reject, id: args.job }; });
                if (cmd === 'cancel')
                    pending.reject(['stopped', 1024]);
            } },
        event: { listen: async (name, fn) => { events[name] = fn; } }
    };
    globalThis.Element = E;
    globalThis.document = doc;
    globalThis.window = { __TAURI__: bridge };
    globalThis.requestAnimationFrame = fn => fn();
    await import('../dist/main.js');
    const tick = () => new Promise(resolve => setImmediate(resolve));
    const click = async (s) => { one(s).click(); await tick(); };
    const value = (sel, v) => { const e = one(sel); e.value = v; e.oninput(); e.onblur(); };
    const attempts = () => calls.filter(([name]) => name === 'send_file').length;
    await tick();
    assert.equal(one('#state').textContent, 'Hazır');
    assert.ok(one('#send').disabled);
    const checkLinks = async container => {
        const before = calls.length;
        for (const target of container.children) {
            doc.onclick({ target });
            await tick();
        }
        assert.deepEqual(calls.slice(before), ['YouTube', 'Telegram', 'X'].map(link => ['open_link', { link }]));
    };
    await checkLinks(one('footer .links'));
    await click('#about');
    await checkLinks(one('#panel').children.at(-1));
    await click('#dismiss');
    many('[data-system]')[1].click();
    assert.equal(one('#port').value, '9090');
    value('#ip', '192.168.1.25');
    await click('#choose');
    assert.equal(one('#filename').textContent, 'Örnek dosya.elf');
    assert.equal(attempts(), 0);
    await click('#send');
    assert.equal(one('#state').textContent, 'Bağlanıyor');
    events['mb-progress']({ payload: [pending.id, 45] });
    assert.equal(one('#pct').textContent, '%45');
    await click('#send');
    assert.equal(one('#state').textContent, 'İptal edildi');
    await click('#send');
    pending.reject(['broken', 2048]);
    await tick();
    assert.match(one('#detail').textContent, /2048/);
    assert.equal(attempts(), 2);
    await click('#send');
    pending.resolve('192.168.1.25');
    await tick();
    assert.equal(one('#state').textContent, 'Gönderildi');
    await click('#save');
    const field = one('#panel').children[1];
    field.value = 'Salon';
    field.oninput();
    one('#panel').children[2].click();
    await tick();
    await click('#mode');
    await click('#saved');
    assert.equal(one('#panel').children[0].children[0].textContent, 'Konsol 1');
    assert.equal(one('#response').textContent, '');
    assert.equal(one('#ip').type, 'password');
    await click('#dismiss');
    await click('#lang');
    assert.equal(one('#state').textContent, 'Sent');
    await click('#remove');
    suspicious = true;
    events['mb-drop']({ payload: null });
    await tick();
    await click('#send');
    assert.ok(one('dialog').open);
    assert.equal(attempts(), 3);
    one('#panel').children[1].children[1].click();
    await tick();
    assert.equal(attempts(), 4);
    assert.equal(calls.filter(([n]) => n === 'send_file').at(-1)[1].confirmed, true);
    pending.resolve('ok');
    await tick();
    assert.equal(one('#state').textContent, 'Sent');
    suspicious = false;
    await click('#choose');
    for (const [problem, count, message] of [
        ['permission', 0, /Local Network/],
        ['timeout', 0, /reach the console/],
        ['stalled', 8192, /15 seconds.*8192 bytes/]
    ]) {
        const before = attempts();
        await click('#send');
        pending.reject([problem, count]);
        await tick();
        assert.equal(one('#state').textContent, 'Error');
        assert.match(one('#detail').textContent, message);
        assert.equal(one('#settings').hasAttribute('hidden'), problem !== 'permission');
        if (problem === 'permission') {
            await click('#settings');
            assert.deepEqual(calls.at(-1), ['open_link', { link: 'settings' }]);
        }
        assert.equal(attempts(), before + 1);
    }
    await click('#lang');
    assert.match(one('#detail').textContent, /15 saniye.*8192 bayt/);
});
