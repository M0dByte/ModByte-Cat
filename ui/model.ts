export interface Device {
    ip: string;
    port: string;
    system: number;
    name?: string;
}
export interface Prefs {
    en: boolean | null;
    mask: boolean;
    last: Device | null;
    items: Device[];
}
export interface Selected {
    name: string;
    size: number;
    suspicious: boolean;
    revision: number;
}
export const presets = ['9021', '9090', '9020'];
export function issue(address: string, port: string, selected: boolean): string {
    const parts = address.split('.');
    if (address) {
        if (parts.length !== 4 || parts.some(v => !/^(0|[1-9]\d{0,2})$/.test(v) || Number(v) > 255))
            return 'badIP';
        const [a, b] = parts.map(Number);
        if (!(a === 127 || a === 10 || (a === 192 && b === 168) || (a === 172 && b >= 16 && b <= 31) || (a === 169 && b === 254)))
            return 'local';
    }
    if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535)
        return 'badPort';
    return !address && !selected ? 'needBoth' : !address ? 'needIP' : !selected ? 'needFile' : '';
}
export function cleanText(text: string, hide: boolean): string {
    if (hide)
        return '';
    return text.slice(0, 4096).split(/\r?\n/).filter(line => !/[\\/]|[\u202a-\u202e\u2066-\u2069]/u.test(line)).join('\n').trim();
}
export function displayName(name: string, hide: boolean, devices: Device[]): string {
    if (!hide)
        return name;
    let shown = name.replace(/(?:\d{1,3}\.){3}\d{1,3}/g, '•••');
    for (const device of devices)
        if (device.name)
            shown = shown.split(device.name).join('•••');
    return shown;
}
export function stateError(err: unknown): [
    string,
    number
] {
    return Array.isArray(err) && typeof err[0] === 'string' ? [err[0], Number(err[1]) || 0] : ['network', 0];
}
