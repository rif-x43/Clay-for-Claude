import esbuild from 'esbuild';
import fs from 'fs';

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

fs.copyFileSync('manifest.json', 'dist/manifest.json');
console.log('Built -> dist/');