import { issue, cleanText, displayName, stateError, presets } from './model.js';
import type { Device, Prefs, Selected } from './model.js';
import { labels } from './text.js';
interface Bridge {
    core: {
        invoke: <T = void>(cmd: string, params?: Record<string, unknown>) => Promise<T>;
    };
    event: {
        listen: <T>(name: string, fn: (e: {
            payload: T;
        }) => void) => Promise<() => void>;
    };
}
const { core: { invoke }, event: { listen } } = (window as Window & typeof globalThis & {
    __TAURI__: Bridge;
}).__TAURI__;
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = (selector: string) => Array.from(document.querySelectorAll<HTMLElement>(selector));
const ip = $<HTMLInputElement>('#ip'), port = $<HTMLInputElement>('#port'), send = $<HTMLButtonElement>('#send');
const dialog = $<HTMLDialogElement>('dialog'), panel = $('#panel');
const prefs: Prefs = { en: null, mask: false, last: null, items: [] };
let system = 0, selected: Selected | null = null, picking = false, initialized = false;
let job = 0, pct = 0, phase = 'ready', problem = '', count = 0, reply = '', invalidated = false;
let saving = Promise.resolve();
const t = (key: string) => (labels[key] || labels.network)[prefs.en ? 1 : 0];
const busy = () => ['connecting', 'progress', 'stopping'].includes(phase);
const show = (sel: string, yes: boolean) => { $(sel).toggleAttribute('hidden', !yes); };
const label = (el: HTMLElement, s: string) => { el.title = s; el.setAttribute('aria-label', s); };
const symbol = (sel: string, id: string) => $(sel + ' use').setAttribute('href', '#' + id);
const address = (): Device => ({ ip: ip.value, port: port.value, system });
const match = () => prefs.items.some(x => x.ip === ip.value && x.port === port.value && x.system === system);
function node<K extends keyof HTMLElementTagNameMap>(tag: K, text: string, cls = '') {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    return el;
}
function save() {
    const snapshot = JSON.parse(JSON.stringify(prefs));
    saving = saving.then(() => invoke('save_preferences', { prefs: snapshot })).then(() => show('#prefError', false)).catch(() => show('#prefError', true));
}
function waves(selector: string, sizes: number[]) {
    sizes.forEach((d, i) => {
        const el = node('i', '');
        el.style.cssText = '--d:' + d + 'px;--fade:' + (.35 - i * .083) + ';--delay:-' + i * .55 + 's';
        $(selector).append(el);
    });
}
function human(n: number) {
    const i = n < 1024 ? 0 : n < 1048576 ? 1 : n < 1073741824 ? 2 : 3;
    return new Intl.NumberFormat(prefs.en ? 'en-US' : 'tr-TR', { maximumFractionDigits: 2 }).format(n / (1024 ** i)) + ' ' + ['B', 'KB', 'MB', 'GB'][i];
}
function translate() {
    document.documentElement.lang = prefs.en ? 'en' : 'tr';
    all('[data-i]').forEach(el => el.textContent = t(el.dataset.i!));
    all('#lang b').forEach((el, i) => el.classList.toggle('current', i === Number(prefs.en)));
    $('#lang').title = prefs.en ? 'Türkçe' : 'English';
    label($('#about'), 'modbyte cat · ' + t('about'));
    label($('#remove'), t('remove'));
    label($('#dismiss'), t('close'));
    $('.track').setAttribute('aria-label', t('progress'));
    render();
}
function progress(n: number) {
    pct = n;
    $('#pct').textContent = prefs.en ? n + '%' : '%' + n;
    $('.track').setAttribute('aria-valuenow', String(n));
    $('.track div').style.width = n + '%';
}
function render() {
    const mask = prefs.mask, running = busy(), locked = running || picking || !initialized;
    const missing = issue(ip.value, port.value, !!selected);
    const bad = invalidated && ['badIP', 'local', 'badPort'].includes(missing);
    const warn = phase === 'failed' || bad;
    $('.window').classList.toggle('sent', phase === 'sent');
    $('.window').classList.toggle('private', mask);
    $('.window').classList.toggle('busy', phase === 'progress');
    $('#mode').setAttribute('aria-pressed', String(mask));
    label($('#mode'), t('mode') + ' · ' + t(mask ? 'on' : 'off'));
    symbol('#mode', mask ? 'hiddenEye' : 'eye');
    show('#mask', mask);
    ip.placeholder = mask ? '' : t('example');
    if (ip.type !== (mask ? 'password' : 'text'))
        ip.type = mask ? 'password' : 'text';
    ip.autocomplete = mask ? 'new-password' : 'off';
    ip.setAttribute('aria-invalid', String(bad && missing !== 'badPort'));
    port.setAttribute('aria-invalid', String(bad && missing === 'badPort'));
    all('[data-system]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.system) === system)));
    for (const c of all('[data-system],#ip,#port,#saved,#save,#choose,#remove'))
        c.toggleAttribute('disabled', locked);
    $('#save').setAttribute('aria-pressed', String(match()));
    label($('#save'), t(match() ? 'saved' : 'save'));
    show('#dropTitle', !selected);
    show('#pickText', !selected);
    show('#filename', !!selected);
    show('#size', !!selected);
    show('#remove', !!selected && !locked);
    symbol('.art', selected ? 'doc' : 'upload');
    const shown = selected ? displayName(selected.name, mask, prefs.items) : '';
    $('#filename').textContent = shown;
    $('#size').textContent = selected ? human(selected.size) : '';
    if (selected)
        label($('#choose'), t('edit') + ' · ' + shown + ' · ' + human(selected.size));
    else {
        $('#choose').removeAttribute('title');
        $('#choose').removeAttribute('aria-label');
    }
    send.disabled = phase === 'stopping' || picking || !initialized || (!running && !!missing);
    $('#send span').textContent = t(running ? 'cancel' : 'send');
    symbol('#send', running ? 'x' : 'arrow');
    const icon = warn || phase === 'sent';
    show('.mark svg', icon);
    show('.mark b', !icon);
    show('.mark .ripples', phase === 'progress');
    symbol('.mark', warn ? 'alert' : 'ok');
    $('#status').classList.toggle('alert', warn);
    $('#state').textContent = t(bad ? 'check' : phase);
    const key = phase === 'failed' ? problem : phase === 'sent' ? 'done' : phase === 'stopped' ? 'retry' : running ? '' : missing || 'chosen';
    $('#detail').textContent = key ? t(key).replace('{n}', String(count)) : '';
    show('#detail', !!key);
    show('#settings', phase === 'failed' && problem === 'permission');
    const details = cleanText(reply, mask);
    $('#response').textContent = details;
    show('#more', !!details);
    if (!details)
        $('#more').removeAttribute('open');
    show('.track', phase === 'progress');
    show('#pct', phase === 'progress');
    progress(pct);
}
function revealStatus() {
    requestAnimationFrame(() => $('#status').scrollIntoView({ block: 'nearest' }));
}
function reset() { phase = 'ready'; problem = ''; count = pct = 0; reply = ''; invalidated = false; }
function change() { reset(); render(); }
function fail(err: unknown) {
    reset();
    [problem, count] = stateError(err);
    phase = problem === 'stopped' ? 'stopped' : 'failed';
    if (['changed', 'readError', 'badFile', 'zero'].includes(problem)) {
        selected = null;
        void invoke('forget_file');
    }
    render();
    revealStatus();
}
function openPanel(title: string) {
    $('#dialogtitle').textContent = title;
    panel.replaceChildren();
    if (!dialog.open)
        dialog.showModal();
}
function useDevice(v: Device) { system = v.system; ip.value = v.ip; port.value = v.port; change(); }
function showSaved() {
    openPanel(t('saved'));
    if (!prefs.items.length)
        panel.append(node('p', t('none')));
    prefs.items.forEach((entry, i) => {
        const row = node('div', '', 'row savedrow');
        const pick = node('button', prefs.mask ? t('number') + ' ' + (i + 1) : entry.name || ''), del = node('button', t('del'), 'plain');
        pick.append(node('small', ['PS5', 'PS4', t('other')][entry.system] + ' · ' + (prefs.mask ? '•••' : entry.ip) + ' · ' + entry.port));
        pick.onclick = () => { useDevice(entry); dialog.close(); };
        del.onclick = () => { prefs.items.splice(i, 1); save(); render(); showSaved(); $('#dismiss').focus(); };
        row.append(pick, del);
        panel.append(row);
    });
}
function saveDevice() {
    const key = issue(ip.value, port.value, true);
    if (key) {
        (key === 'badPort' ? port : ip).focus();
        invalidated = true;
        render();
        return;
    }
    if (match())
        return showSaved();
    openPanel(t('save'));
    if (prefs.mask || prefs.items.length >= 5) {
        panel.append(node('p', t(prefs.mask ? 'protected' : 'full')));
        return;
    }
    const field = node('input', ''), caption = node('label', t('giveName')), ok = node('button', t('store'), 'solid');
    field.id = caption.htmlFor = 'consoleName';
    field.maxLength = 32;
    field.autocomplete = 'off';
    ok.disabled = true;
    field.oninput = () => { ok.disabled = !field.value.trim(); };
    field.onkeydown = e => { if (e.key === 'Enter')
        ok.click(); };
    ok.onclick = () => { prefs.items.push({ ...address(), name: field.value.trim() }); save(); dialog.close(); render(); };
    panel.append(caption, field, ok);
    field.focus();
}
async function choose(dropped: boolean) {
    if (!initialized || busy() || picking || dialog.open)
        return;
    picking = true;
    render();
    try {
        const result = await invoke<Selected | null>('choose_file', { dropped });
        if (result) {
            selected = result;
            reset();
        }
    }
    catch (err) {
        fail(err);
    }
    finally {
        picking = false;
        render();
    }
}
function confirmElf() {
    openPanel(t('warn'));
    const row = node('div', '', 'actions'), yes = node('button', t('yes'), 'solid'), no = node('button', t('no'), 'plain');
    no.onclick = () => dialog.close();
    yes.onclick = () => { dialog.close(); void submit(true); };
    row.append(no, yes);
    panel.append(node('p', t('confirm'), 'warning'), row);
    no.focus();
}
async function submit(confirmed = false) {
    if (busy()) {
        if (phase !== 'stopping') {
            phase = 'stopping';
            render();
            try {
                await invoke('cancel', { job });
            }
            catch {
                if (phase === 'stopping') {
                    phase = 'progress';
                    render();
                }
            }
        }
        return;
    }
    if (picking || !selected || issue(ip.value, port.value, true) || !initialized)
        return;
    if (selected.suspicious && !confirmed) {
        confirmElf();
        return;
    }
    prefs.last = address();
    save();
    reset();
    phase = 'connecting';
    job++;
    render();
    revealStatus();
    try {
        reply = await invoke<string>('send_file', { job, revision: selected.revision, ip: ip.value, port: Number(port.value), confirmed });
        phase = 'sent';
        render();
        revealStatus();
    }
    catch (err) {
        if (stateError(err)[0] === 'confirm') {
            change();
            confirmElf();
        }
        else
            fail(err);
    }
}
async function openLink(link: string) {
    try {
        await invoke('open_link', { link });
    }
    catch {
        if (!busy()) {
            dialog.close();
            fail(['linkError', 0]);
        }
    }
}
function bind() {
    all('[data-system]').forEach(b => b.onclick = () => { system = Number(b.dataset.system); port.value = presets[system]; change(); });
    for (const el of [ip, port]) {
        el.oninput = change;
        el.onblur = () => { invalidated = true; render(); };
    }
    ip.addEventListener('copy', e => { if (prefs.mask)
        e.preventDefault(); });
    $('#mode').onclick = () => { prefs.mask = !prefs.mask; render(); save(); };
    $('#lang').onclick = () => { prefs.en = !prefs.en; translate(); save(); };
    $('#choose').onclick = () => void choose(false);
    $('#remove').onclick = () => { selected = null; change(); void invoke('forget_file'); $('#choose').focus(); };
    $('#dismiss').onclick = () => dialog.close();
    dialog.onclose = () => panel.replaceChildren();
    $('#help').onclick = () => { openPanel(t('ip')); panel.append(node('p', t('path' + system))); };
    $('#about').onclick = () => {
        openPanel('modbyte cat');
        panel.append(node('strong', 'ModByte · 1.0.0'), node('p', t('intro')), $('footer .links').cloneNode(true));
    };
    $('#settings').onclick = () => void openLink('settings');
    document.addEventListener('click', event => {
        const el = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-link]') : null;
        if (el?.dataset.link)
            void openLink(el.dataset.link);
    });
    $('#more').addEventListener('toggle', () => { if ($('#more').hasAttribute('open'))
        revealStatus(); });
    $('#saved').onclick = showSaved;
    $('#save').onclick = saveDevice;
    send.onclick = () => void submit();
}
async function init() {
    waves('.brand .ripples', [16, 25, 34, 43]);
    waves('.art .ripples', [40, 51, 62, 73]);
    waves('.mark .ripples', [14, 20, 26, 32]);
    try {
        Object.assign(prefs, await invoke<Prefs>('preferences'));
    }
    catch {
        show('#prefError', true);
    }
    prefs.en ??= !/^tr\b/i.test(navigator.language);
    if (prefs.last) {
        system = prefs.last.system;
        port.value = prefs.last.port;
        ip.value = prefs.last.ip;
    }
    translate();
    await listen<boolean>('mb-hover', e => $('#choose').classList.toggle('drag', e.payload && !busy() && !dialog.open));
    await listen<null>('mb-drop', () => { $('#choose').classList.remove('drag'); void choose(true); });
    await listen<[
        number,
        number
    ]>('mb-progress', ({ payload: [id, n] }) => {
        if (id !== job || !busy() || phase === 'stopping')
            return;
        if (phase === 'connecting') {
            phase = 'progress';
            render();
        }
        progress(Math.max(pct, n));
    });
    initialized = true;
    bind();
    render();
}
void init().catch(() => fail(['network', 0]));
