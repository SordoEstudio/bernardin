/**
 * Genera og-default.jpg, icon-192.png, icon-512.png
 * desde los logos oficiales del repo.
 * Uso: node scripts/generate-assets.mjs
 */
import sharp from 'sharp';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const CONDOR_PNG = path.join(root, 'public/brands/Bernardin/Logo - Condor con fondo.png');
const LOGO_BLANCO = path.join(root, 'public/brands/Bernardin/Logo Bernardin - Blanco.png');

// PWA icon 192×192
await sharp(CONDOR_PNG)
  .resize(192, 192, { fit: 'cover', position: 'center' })
  .png()
  .toFile(path.join(root, 'public/icon-192.png'));
console.log('✓ icon-192.png');

// PWA icon 512×512
await sharp(CONDOR_PNG)
  .resize(512, 512, { fit: 'cover', position: 'center' })
  .png()
  .toFile(path.join(root, 'public/icon-512.png'));
console.log('✓ icon-512.png');

// OG default image 1200×630 — fondo degradado verde + logo blanco centrado
const logoBlancoPng = readFileSync(LOGO_BLANCO);
const logoResized = await sharp(logoBlancoPng)
  .resize({ width: 520, height: 160, fit: 'inside' })
  .png()
  .toBuffer();

const logoMeta = await sharp(logoResized).metadata();
const logoW = logoMeta.width;
const logoH = logoMeta.height;

// Fondo SVG con degradado de marca
const bgSvg = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1f5e3c"/>
      <stop offset="50%" stop-color="#257446"/>
      <stop offset="100%" stop-color="#0b588f"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <rect x="0" y="0" width="1200" height="630" fill="rgba(0,0,0,0.08)"/>
  <!-- tagline -->
  <text x="600" y="420" font-family="Arial, sans-serif" font-size="28" font-weight="400"
        fill="rgba(255,255,255,0.75)" text-anchor="middle">
    Maquinaria agrícola y tecnología de precisión
  </text>
</svg>`;

const bgBuffer = Buffer.from(bgSvg);

const logoX = Math.round((1200 - logoW) / 2);
const logoY = Math.round((630 - logoH) / 2) - 30;

await sharp(bgBuffer)
  .composite([{ input: logoResized, left: logoX, top: logoY }])
  .jpeg({ quality: 92 })
  .toFile(path.join(root, 'public/og-default.jpg'));
console.log('✓ og-default.jpg (1200×630)');

console.log('\nTodos los assets generados en public/');
