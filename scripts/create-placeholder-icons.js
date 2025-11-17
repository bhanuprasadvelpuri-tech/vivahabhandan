/**
 * Create placeholder icon files for build
 * These are temporary placeholders - replace with actual icons before production release
 */

const fs = require('fs');
const path = require('path');

// Create a simple 1024x1024 PNG placeholder using a base64 encoded image
// This is a minimal 1x1 red pixel expanded to 1024x1024
// In production, replace with actual designed icons

const createPlaceholderPNG = (size, bgColor, textColor, text) => {
  // For now, we'll create a simple SVG that can be converted
  // Or use a library like sharp or jimp if available
  
  // Simple approach: Create a data URL PNG
  // This creates a minimal valid PNG
  const canvas = `
<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#FCEABB;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#FFFFFF;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="${size}" height="${size}" fill="url(#bg)"/>
  <circle cx="${size/2}" cy="${size/2}" r="${size/3}" fill="${bgColor}" opacity="0.9"/>
  <text x="${size/2}" y="${size/2}" font-size="${size/4}" font-weight="bold" 
        text-anchor="middle" dominant-baseline="middle" 
        fill="${textColor}" font-family="Arial, sans-serif">${text}</text>
</svg>`;
  
  return canvas;
};

const assetsDir = path.join(__dirname, '..', 'assets');

// Ensure assets directory exists
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

console.log('⚠️  Creating placeholder icons...');
console.log('📝 Note: Replace these with actual designed icons before production!');
console.log('');

// Create placeholder icon (will be converted to PNG)
const iconSVG = createPlaceholderPNG(1024, '#D7263D', '#FFFFFF', 'VB');
fs.writeFileSync(path.join(assetsDir, 'icon.svg'), iconSVG);

// Create placeholder adaptive icon (transparent background)
const adaptiveIconSVG = `
<svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
  <circle cx="512" cy="512" r="350" fill="#D7263D" opacity="0.95"/>
  <text x="512" y="512" font-size="200" font-weight="bold" 
        text-anchor="middle" dominant-baseline="middle" 
        fill="#FFFFFF" font-family="Arial, sans-serif">VB</text>
</svg>`;
fs.writeFileSync(path.join(assetsDir, 'adaptive-icon.svg'), adaptiveIconSVG);

// Create placeholder splash screen
const splashSVG = `
<svg width="2048" height="2048" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="splashBg" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#FCEABB;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#FFFFFF;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="2048" height="2048" fill="url(#splashBg)"/>
  <text x="1024" y="900" font-size="150" font-weight="bold" 
        text-anchor="middle" fill="#003B73" font-family="Arial, sans-serif">వివాహబంధన్</text>
  <text x="1024" y="1050" font-size="80" 
        text-anchor="middle" fill="#333" font-family="Arial, sans-serif">VivahaBandhan</text>
  <rect x="824" y="1150" width="400" height="80" rx="40" fill="#D7263D"/>
  <text x="1024" y="1195" font-size="50" font-weight="bold" 
        text-anchor="middle" fill="#FFFFFF" font-family="Arial, sans-serif">100% ఉచితం</text>
</svg>`;
fs.writeFileSync(path.join(assetsDir, 'splash.svg'), splashSVG);

console.log('✅ Created SVG placeholder files:');
console.log('   - assets/icon.svg');
console.log('   - assets/adaptive-icon.svg');
console.log('   - assets/splash.svg');
console.log('');
console.log('⚠️  IMPORTANT: Convert SVG to PNG before building!');
console.log('');
console.log('Quick conversion options:');
console.log('1. Use online tool: https://cloudconvert.com/svg-to-png');
console.log('2. Use ImageMagick: magick assets/icon.svg assets/icon.png');
console.log('3. Use Inkscape: inkscape assets/icon.svg --export-filename=assets/icon.png');
console.log('4. Open SVG in browser, screenshot, resize to 1024x1024');
console.log('');
console.log('Or use the HTML generator: Open assets/icon-generator.html in browser');

