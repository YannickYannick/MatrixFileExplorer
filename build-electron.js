import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { build } from 'esbuild';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Build Electron main process and preload script
async function buildElectron() {
    const outdir = path.join(__dirname, 'dist-electron');

    // Create output directory
    if (!fs.existsSync(outdir)) {
        fs.mkdirSync(outdir, { recursive: true });
    }

    // Build main process
    await build({
        entryPoints: [path.join(__dirname, 'electron/main.ts')],
        bundle: true,
        platform: 'node',
        target: 'node18',
        format: 'esm',
        outfile: path.join(outdir, 'main.js'),
        external: ['electron'],
        sourcemap: true,
    });

    // Build preload script
    await build({
        entryPoints: [path.join(__dirname, 'electron/preload.ts')],
        bundle: true,
        platform: 'node',
        target: 'node18',
        format: 'cjs',
        outfile: path.join(outdir, 'preload.cjs'),
        external: ['electron'],
        sourcemap: true,
    });

    // Build IPC handlers
    await build({
        entryPoints: [path.join(__dirname, 'electron/ipc-handlers.ts')],
        bundle: true,
        platform: 'node',
        target: 'node18',
        format: 'esm',
        outfile: path.join(outdir, 'ipc-handlers.js'),
        external: ['electron'],
        sourcemap: true,
    });

    console.log('✓ Electron files built successfully');
}

buildElectron().catch((err) => {
    console.error('Build failed:', err);
    process.exit(1);
});
