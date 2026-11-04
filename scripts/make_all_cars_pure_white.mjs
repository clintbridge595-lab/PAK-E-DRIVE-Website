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

const CANVAS_W = 1376;
const CANVAS_H = 768;

async function processCar(filename, customInputPath = null, customOutPath = null) {
  const inputPath = customInputPath || path.join(__dirname, '../public/cars_backup', filename);
  if (!fs.existsSync(inputPath)) {
    console.warn(`Input file not found: ${inputPath}`);
    return;
  }

  console.log(`\n[${filename}] 1/4 Removing background with neural isolation...`);
  const t0 = Date.now();
  const blob = await removeBackground(inputPath);
  const cutoutBuffer = Buffer.from(await blob.arrayBuffer());
  console.log(`[${filename}] Cutout ready in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

  // Inspect raw pixels to get tight bounding box of car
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

  // Safety fallback
  if (maxX <= minX || maxY <= minY) {
    minX = Math.round(w * 0.1);
    maxX = Math.round(w * 0.9);
    minY = Math.round(h * 0.15);
    maxY = Math.round(h * 0.85);
  }

  const rawCarW = maxX - minX;
  const rawCarH = maxY - minY;

  // Crop tightly to car
  const croppedCar = await sharp(cutoutBuffer)
    .extract({ left: minX, top: minY, width: rawCarW, height: rawCarH })
    .toBuffer();

  // Target proportions: car occupies 80% canvas width, max 73% canvas height
  const maxW = Math.round(CANVAS_W * 0.80);
  const maxH = Math.round(CANVAS_H * 0.73);
  const scale = Math.min(maxW / rawCarW, maxH / rawCarH);

  const scaledW = Math.round(rawCarW * scale);
  const scaledH = Math.round(rawCarH * scale);

  const resizedCar = await sharp(croppedCar)
    .resize(scaledW, scaledH)
    .toBuffer();

  // Perfect horizontal centering
  const posX = Math.round((CANVAS_W - scaledW) / 2);

  // Vertical placement: tires sit cleanly grounded near bottom
  // Leaving balanced ~80px bottom space for soft tire contact shadow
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
      <!-- Diffuse ambient tire shadow -->
      <radialGradient id="ambShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.28" />
        <stop offset="45%" stop-color="#000000" stop-opacity="0.12" />
        <stop offset="75%" stop-color="#000000" stop-opacity="0.03" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>
      <!-- Darker core contact shadow under wheels -->
      <radialGradient id="coreShadow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.45" />
        <stop offset="50%" stop-color="#000000" stop-opacity="0.20" />
        <stop offset="85%" stop-color="#000000" stop-opacity="0.04" />
        <stop offset="100%" stop-color="#000000" stop-opacity="0" />
      </radialGradient>
    </defs>
    <!-- 100% PURE WHITE BACKGROUND -->
    <rect width="${CANVAS_W}" height="${CANVAS_H}" fill="#FFFFFF" />
    <!-- Soft Diffuse Shadow under chassis -->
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

  // Save outputs
  if (customOutPath) {
    fs.writeFileSync(customOutPath, finalJpgBuffer);
    console.log(`[${filename}] Saved to custom output: ${customOutPath}`);
    return;
  }

  const outPublic = path.join(__dirname, '../public/cars', filename);
  const outSrc = path.join(__dirname, '../src/assets/images', filename);

  fs.writeFileSync(outPublic, finalJpgBuffer);
  if (fs.existsSync(path.dirname(outSrc))) {
    fs.writeFileSync(outSrc, finalJpgBuffer);
  }

  console.log(`[${filename}] Saved 100% PURE WHITE centered car to public/cars and src/assets/images!`);
}

async function main() {
  console.log(`Starting PURE WHITE background transformation for ${CARS.length} vehicles...`);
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

  // Also process and adjust the user uploaded reference image so it has the same pure white centered catalog look
  const userRefPath = path.join(__dirname, '../public/assets/aistudio/Gemini_Generated_Image_yv6slpyv6slpyv6s_5b2aa29a.jpg');
  if (fs.existsSync(userRefPath)) {
    console.log(`\n========================================`);
    console.log(`Adjusting user uploaded reference image...`);
    console.log(`========================================`);
    try {
      await processCar('user_reference.jpg', userRefPath, userRefPath);
    } catch (err) {
      console.error(`Error processing user reference image:`, err);
    }
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n\nALL ${CARS.length} CAR BACKGROUNDS TRANSFORMED TO PURE WHITE IN ${elapsed}s!`);
}

main().catch(console.error);
