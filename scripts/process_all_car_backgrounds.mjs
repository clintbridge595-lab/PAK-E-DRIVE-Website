import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { removeBackground } = await import('@imgly/background-removal-node');

const CARS = [
  'corolla_altis.jpg',
  'bulletproof_v8_b6.jpg',
  'fortuner_legender.jpg',
  'honda_brv.jpg',
  'honda_civic.jpg',
  'toyota_prado.jpg',
  'audi_wedding.jpg',
  'bulletproof_fortuner_b6.jpg',
  'bulletproof_prado_b6.jpg',
  'bulletproof_revo_b6.jpg',
  'land_cruiser_v8.jpg',
  'hilux_revo.jpg',
  'hiace_grand_cabin.jpg',
  'changan_karvaan.jpg',
  'toyota_noah.jpg',
  'toyota_yaris.jpg',
  'suzuki_alto.jpg',
  'copen_convertible.jpg',
  'oshan_x7.jpg',
  'oshan_x7_angle.jpg',
  'oshan_x7_front.jpg',
  'oshan_x7_rear.jpg',
  'oshan_x7_side.jpg',
];

async function processCar(filename) {
  const inputPath = path.join(__dirname, '../public/cars_backup', filename);
  if (!fs.existsSync(inputPath)) {
    console.warn(`Input file not found: ${inputPath}`);
    return;
  }

  console.log(`\n[${filename}] 1/4 Removing background...`);
  const t0 = Date.now();
  const blob = await removeBackground(inputPath);
  const cutoutBuffer = Buffer.from(await blob.arrayBuffer());
  console.log(`[${filename}] Cutout ready in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  // Inspect cutout dimensions and bounding box
  const { data, info } = await sharp(cutoutBuffer).raw().toBuffer({ resolveWithObject: true });
  const width = info.width;
  const height = info.height;

  let minX = width, maxX = 0, minY = height, maxY = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a > 25) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Fallback if not found
  if (maxX <= minX || maxY <= minY) {
    minX = Math.round(width * 0.15);
    maxX = Math.round(width * 0.85);
    minY = Math.round(height * 0.2);
    maxY = Math.round(height * 0.85);
  }

  const carW = maxX - minX;
  const carH = maxY - minY;
  const centerX = Math.round((minX + maxX) / 2);
  const bottomY = maxY;

  // Ground shadow parameters tailored to the car wheels
  const shadowRx = Math.round(carW * 0.48);
  const shadowRy = Math.round(height * 0.045);
  const shadowY = Math.min(height - 15, bottomY + Math.round(shadowRy * 0.3));
  const floorLineY = Math.min(height - 30, Math.round(bottomY - height * 0.1));

  // Pristine, clean automotive studio off-white background SVG
  const studioBgSvg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <!-- Soft Off-White Studio Wall-to-Floor Gradient -->
      <linearGradient id="wallGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#F9FAFB" />
        <stop offset="50%" stop-color="#F4F5F7" />
        <stop offset="70%" stop-color="#EEEFF2" />
        <stop offset="100%" stop-color="#E5E7EB" />
      </linearGradient>

      <!-- Soft Diffuse Ambient Vignette -->
      <radialGradient id="studioLighting" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.9" />
        <stop offset="60%" stop-color="#F4F5F7" stop-opacity="0.4" />
        <stop offset="100%" stop-color="#E5E7EB" stop-opacity="0.8" />
      </radialGradient>

      <!-- Vehicle Ground Contact Shadow 1 (Core tire contact) -->
      <radialGradient id="coreShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#111827" stop-opacity="0.38" />
        <stop offset="45%" stop-color="#1F2937" stop-opacity="0.22" />
        <stop offset="80%" stop-color="#374151" stop-opacity="0.06" />
        <stop offset="100%" stop-color="#4B5563" stop-opacity="0" />
      </radialGradient>

      <!-- Vehicle Ground Ambient Shadow 2 (Wider soft glow) -->
      <radialGradient id="ambientShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#1F2937" stop-opacity="0.18" />
        <stop offset="50%" stop-color="#374151" stop-opacity="0.08" />
        <stop offset="100%" stop-color="#4B5563" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- Base Off-White Studio -->
    <rect width="${width}" height="${height}" fill="url(#wallGradient)" />
    <rect width="${width}" height="${height}" fill="url(#studioLighting)" />

    <!-- Subtle Studio Horizon Line -->
    <line x1="0" y1="${floorLineY}" x2="${width}" y2="${floorLineY}" stroke="#E5E7EB" stroke-width="1.2" opacity="0.4" />

    <!-- Shadows under wheels -->
    <ellipse cx="${centerX}" cy="${shadowY}" rx="${shadowRx * 1.08}" ry="${shadowRy * 1.5}" fill="url(#ambientShadow)" />
    <ellipse cx="${centerX}" cy="${shadowY - 2}" rx="${shadowRx}" ry="${shadowRy}" fill="url(#coreShadow)" />
    <ellipse cx="${centerX}" cy="${shadowY - 1}" rx="${Math.round(shadowRx * 0.85)}" ry="${Math.round(shadowRy * 0.55)}" fill="url(#coreShadow)" />
  </svg>
  `;

  const bgBuffer = await sharp(Buffer.from(studioBgSvg)).png().toBuffer();

  // Composite cutout on top of off-white studio background
  const finalJpgBuffer = await sharp(bgBuffer)
    .composite([
      {
        input: cutoutBuffer,
        top: 0,
        left: 0,
      },
    ])
    .jpeg({ quality: 93, mozjpeg: true })
    .toBuffer();

  // Write to public/cars and src/assets/images
  const outPublic = path.join(__dirname, '../public/cars', filename);
  const outSrc = path.join(__dirname, '../src/assets/images', filename);

  fs.writeFileSync(outPublic, finalJpgBuffer);
  if (fs.existsSync(path.dirname(outSrc))) {
    fs.writeFileSync(outSrc, finalJpgBuffer);
  }

  console.log(`[${filename}] Saved 100% off-white studio car to public/cars and src/assets/images!`);
}

async function main() {
  console.log(`Starting off-white background transformation for ${CARS.length} vehicles...`);
  const startTime = Date.now();

  for (let i = 0; i < CARS.length; i++) {
    const car = CARS[i];
    console.log(`\n========================================`);
    console.log(`Processing [${i + 1}/${CARS.length}]: ${car}`);
    console.log(`========================================`);
    try {
      await processCar(car);
    } catch (err) {
      console.error(`Error processing ${car}:`, err);
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n\nALL ${CARS.length} CAR BACKGROUNDS TRANSFORMED TO OFF-WHITE IN ${elapsed}s!`);
}

main().catch(console.error);
