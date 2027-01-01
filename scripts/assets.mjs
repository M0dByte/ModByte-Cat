import { copyFileSync, cpSync } from 'node:fs';
for (const name of ['index.html', 'style.css'])
    copyFileSync('ui/' + name, 'dist/' + name);
cpSync('ui/marka', 'dist/marka', { recursive: true });
