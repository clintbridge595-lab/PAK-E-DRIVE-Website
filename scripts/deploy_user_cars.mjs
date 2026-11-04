import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { removeBackground } = await import('@imgly/background-removal-node');

const UPLOADS_DIR = path.join(__dirname, '../public/assets/aistudio');
const PUBLIC_CARS_DIR = path.join(__dirname, '../public/cars');
const SRC_IMAGES_DIR = path.join(__dirname, '../src/assets/images');
const BACKUP_DIR = path.join(__dirname, '../public/cars_backup');

const MAPPINGS = [
  { target: 'corolla_altis.jpg', source: 'Cover_7e848b9b.jpg' },
  { target: 'fortuner_legender.jpg', source: 'images__14__d8d873a7.jpg' },
  { target: 'bulletproof_fortuner_b6.jpg', source: 'images__1__37d9c31c.jpg' },
  { target: 'land_cruiser_v8.jpg', source: 'Screenshot_2026-11-04_202050_60aa9a45.png' },
  { target: 'bulletproof_v8_b6.jpg', source: 'images__13__88eb66bc.jpg' },
  { target: 'toyota_prado.jpg', source: 'images__4__ffff071d.jpg' },
  { target: 'bulletproof_prado_b6.jpg', source: 'images__4__ffff071d.jpg' },
  { target: 'hilux_revo.jpg', source: 'images__15__41be6d38.jpg' },
  { target: 'bulletproof_revo_b6.jpg', source: 'images__3__b6158259.jpg' },
  { target: 'honda_civic.jpg', source: 'images__2__4e8aafcc.jpg' },
  { target: 'honda_brv.jpg', source: 'images__11__6692460c.jpg' },
  { target: 'hiace_grand_cabin.jpg', source: 'images_225ac1aa.jpg' },
  { target: 'changan_karvaan.jpg', source: 'images__12__679ea30c.jpg' },
  { target: 'toyota_noah.jpg', source: 'images__8__5ade0edf.jpg' },
  { target: 'toyota_yaris.jpg', source: 'images__9__f573f0a6.jpg' },
  { target: 'suzuki_alto.jpg', source: 'images__10__c0aa0ec7.jpg' },
  { target: 'copen_convertible.jpg', source: 'images__7__4cb6a719.jpg' },
  { target: 'audi_wedding.jpg', source: 'images__6__00da49d9.jpg' },
  { target: 'oshan_x7.jpg', source: 'images__5__a6ed6a26.jpg' },
  { target: 'oshan_x7_angle.jpg', source: 'images__5__a6ed6a26.jpg' },
];

const CANVAS_W = 1376;
const CANVAS_H = 768;

async function processMapping(item) {
  const sourcePath = path.join(UPLOADS_DIR, item.source);
  if (!fs.existsSync(sourcePath)) {
    console.error(`Source file not found: ${sourcePath}`);
    return;
  }

  console.log(`\n========================================`);
  console.log(`Processing: ${item.source} -> ${item.target}`);
  console.log(`========================================`);

  // Backup original user upload
  const backupPath = path.join(BACKUP_DIR, item.target);
  fs.copyFileSync(sourcePath, backupPath);

  // Extract cutout
  const t0 = Date.now();
  console.log(`Isolating car with background removal...`);
  const blob = await removeBackground(sourcePath);
  const cutoutBuffer = Buffer.from(await blob.arrayBuffer());
  console.log(`Cutout ready in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  // Inspect raw pixels to get tight bounding box
  const { data, info } = await sharp(cutoutBuffer).raw().toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;

  let minX = w, maxX = 0, minY = h, maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const a = data[(y * w + x) * 4 + 3];
      if (a > 30) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Fallback
  if (maxX <= minX || maxY <= minY) {
    minX = Math.round(w * 0.05);
    maxX = Math.round(w * 0.95);
    minY = Math.round(h * 0.05);
    maxY = Math.round(h * 0.95);
  }

  const rawCarW = maxX - minX;
  const rawCarH = maxY - minY;

  // Crop tightly to car
  const croppedCar = await sharp(cutoutBuffer)
    .extract({ left: minX, top: minY, width: rawCarW, height: rawCarH })
    .toBuffer();

  // Scale car to fit nicely (~80% width or max 73% height)
  const maxW = Math.round(CANVAS_W * 0.80);
  const maxH = Math.round(CANVAS_H * 0.73);
  const scale = Math.min(maxW / rawCarW, maxH / rawCarH);

  const scaledW = Math.round(rawCarW * scale);
  const scaledH = Math.round(rawCarH * scale);

  const resizedCar = await sharp(croppedCar)
    .resize(scaledW, scaledH)
    .toBuffer();

  // Horizontal centering
  const posX = Math.round((CANVAS_W - scaledW) / 2);

  // Vertical placement: tires sit cleanly grounded near bottom
  const bottomTiresY = Math.round(CANVAS_H * 0.87);
  const posY = bottomTiresY - scaledH;

  // Natural tire shadow parameters
  const shadowCx = CANVAS_W / 2;
  const shadowCy = bottomTiresY - Math.round(scaledH * 0.02);
  const shadowRx = Math.round(scaledW * 0.46);
  const shadowRy = Math.round(scaledH * 0.065);

  // Pure White Background (#FFFFFF) with Natural Realistic Tire Drop Shadow
  const pureWhiteSvg = `
  <svg width="${CANVAS_W}" height="${CANVAS_H}" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="ambShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.28" />
        <stop offset="45%" stop-color="#000000" stop-opacity="0.12" />
        <stop offset="75%" stop-color="#000000" stop-opacity="0.03" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="coreShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.45" />
        <stop offset="50%" stop-color="#000000" stop-opacity="0.20" />
        <stop offset="85%" stop-color="#000000" stop-opacity="0.04" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>
    </defs>
    <!-- 100% PURE WHITE BACKGROUND -->
    <rect width="${CANVAS_W}" height="${CANVAS_H}" fill="#FFFFFF" />
    <!-- Diffuse Shadow -->
    <ellipse cx="${shadowCx}" cy="${shadowCy + 6}" rx="${shadowRx * 1.05}" ry="${shadowRy * 1.4}" fill="url(#ambShadow)" />
    <!-- Core Ground Shadow -->
    <ellipse cx="${shadowCx}" cy="${shadowCy + 2}" rx="${shadowRx}" ry="${shadowRy}" fill="url(#coreShadow)" />
    <!-- Heavy Tire Contact Ground Strip -->
    <ellipse cx="${shadowCx}" cy="${shadowCy}" rx="${Math.round(shadowRx * 0.82)}" ry="${Math.round(shadowRy * 0.5)}" fill="url(#coreShadow)" />
  </svg>
  `;

  const bgBuffer = await sharp(Buffer.from(pureWhiteSvg)).png().toBuffer();

  const finalJpgBuffer = await sharp(bgBuffer)
    .composite([
      {
        input: resizedCar,
        top: posY,
        left: posX,
      },
    ])
    .jpeg({ quality: 95, mozjpeg: true })
    .toBuffer();

  // Save to public/cars and src/assets/images
  const outPublic = path.join(PUBLIC_CARS_DIR, item.target);
  const outSrc = path.join(SRC_IMAGES_DIR, item.target);

  fs.writeFileSync(outPublic, finalJpgBuffer);
  if (fs.existsSync(path.dirname(outSrc))) {
    fs.writeFileSync(outSrc, finalJpgBuffer);
  }

  console.log(`[SUCCESS] Saved ${item.target} to public/cars and src/assets/images!`);
}

async function main() {
  console.log(`Deploying ${MAPPINGS.length} newly uploaded cars on pure white catalog backgrounds...`);
  const start = Date.now();

  for (let i = 0; i < MAPPINGS.length; i++) {
    const item = MAPPINGS[i];
    console.log(`Progress: [${i + 1}/${MAPPINGS.length}]`);
    try {
      await processMapping(item);
    } catch (e) {
      console.error(`Error on ${item.target}:`, e);
    }
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`\nALL ${MAPPINGS.length} NEW CAR PICTURES PROCESSED AND DEPLOYED IN ${elapsed}s!`);
}

main().catch(console.error);
