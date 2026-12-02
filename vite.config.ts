import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, Plugin} from 'vite';

const STATIC_ROUTE_SEO = [
  {
    route: 'fleet',
    title: 'Our Fleet &amp; Rates | PAK E DRIVE - Corolla, Prado, Fortuner &amp; B6+',
    description:
      'Browse PAK E DRIVE verified fleet and transparent Karachi local and intercity rates: Corolla, Civic, BR-V, Prado, Fortuner, Land Cruiser V8, Audi A6 &amp; B6+ armored cars.',
  },
  {
    route: 'services',
    title: 'Car Rental Services | Chauffeur, Wedding, Corporate &amp; Airport - PAK E DRIVE',
    description:
      'Book chauffeur-driven car rentals, decorated bridal wedding cars, VIP corporate fleet, airport transfers, and 14-seater Grand Cabin family travel across Pakistan.',
  },
  {
    route: 'routes',
    title: 'Intercity Routes &amp; Motorway Fares | Karachi to Lahore &amp; Islamabad',
    description:
      'Fixed-rate intercity highway &amp; motorway chauffeur transfers from Karachi to Hyderabad, Sukkur, Multan, Faisalabad, Lahore, Rawalpindi, Islamabad &amp; Northern Areas.',
  },
  {
    route: 'about',
    title: 'About Us | PAK E DRIVE - Trusted Rent A Car in Karachi &amp; Pakistan',
    description:
      'Learn about PAK E DRIVE (parkedrive.com), our 100% inspected vehicles, CNIC-verified chauffeurs, 5.0-star customer service, and 24/7 dispatch across Pakistan.',
  },
  {
    route: 'contact',
    title: 'Contact &amp; 24/7 Booking Desk | PAK E DRIVE Karachi',
    description:
      'Contact PAK E DRIVE in Karachi via WhatsApp or phone (+92 315 2292493 / +92 300 2512201) for instant car rental quotes, airport pickups, and VIP protocol.',
  },
];

function seoRouteEntrypointsPlugin(): Plugin {
  return {
    name: 'seo-route-entrypoints',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      const baseHtml = fs.readFileSync(indexPath, 'utf-8');

      // Generate SPA 404 fallback for static hosting
      fs.writeFileSync(path.join(distDir, '404.html'), baseHtml);

      for (const page of STATIC_ROUTE_SEO) {
        const canonicalUrl = `https://parkedrive.com/${page.route}`;
        const pageHtml = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${page.title}</title>`)
          .replace(
            /<meta name="description" content="[^"]*"\s*\/>/,
            `<meta name="description" content="${page.description}" />`
          )
          .replace(
            /<link rel="canonical" href="[^"]*"\s*\/>/,
            `<link rel="canonical" href="${canonicalUrl}" />`
          )
          .replace(
            /<meta property="og:title" content="[^"]*"\s*\/>/,
            `<meta property="og:title" content="${page.title}" />`
          )
          .replace(
            /<meta property="og:description" content="[^"]*"\s*\/>/,
            `<meta property="og:description" content="${page.description}" />`
          )
          .replace(
            /<meta property="og:url" content="[^"]*"\s*\/>/,
            `<meta property="og:url" content="${canonicalUrl}" />`
          )
          .replace(
            /<meta name="twitter:title" content="[^"]*"\s*\/>/,
            `<meta name="twitter:title" content="${page.title}" />`
          )
          .replace(
            /<meta name="twitter:description" content="[^"]*"\s*\/>/,
            `<meta name="twitter:description" content="${page.description}" />`
          );

        const routeDir = path.join(distDir, page.route);
        fs.mkdirSync(routeDir, {recursive: true});
        fs.writeFileSync(path.join(routeDir, 'index.html'), pageHtml);
      }
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), seoRouteEntrypointsPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
