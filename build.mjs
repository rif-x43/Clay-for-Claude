import esbuild from 'esbuild';
import fs from 'fs';

fs.rmSync('dist', { recursive: true, force: true }); // no stale files

const common = {
  bundle: true,
  jsx: 'automatic',
  loader: { '.css': 'text' },
  define: { 'process.env.NODE_ENV': '"production"' },
  target: 'chrome110',
  outdir: 'dist',
};

await esbuild.build({
  ...common,
  entryPoints: { content: 'src/content/index.jsx' },
  format: 'iife',
});

await esbuild.build({
  ...common,
  entryPoints: { background: 'src/background.js' },
  format: 'esm',
});

await esbuild.build({
  ...common,
  entryPoints: { popup: 'src/popup/index.jsx' },
  format: 'iife',
});

fs.copyFileSync('manifest.json', 'dist/manifest.json');
fs.cpSync('public', 'dist', { recursive: true });                 // icons/ lands in dist/icons/
fs.cpSync('brandings', 'dist/brandings', { recursive: true });    // logos, for the popup later
console.log('Built -> dist/');