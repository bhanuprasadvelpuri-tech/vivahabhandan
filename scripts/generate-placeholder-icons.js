/**
 * Placeholder Icon Generator Script
 * 
 * This script generates placeholder icons for development.
 * Replace with actual design assets before production release.
 * 
 * Usage: node scripts/generate-placeholder-icons.js
 */

const fs = require('fs');
const path = require('path');

// Brand colors
const colors = {
  primaryRed: '#D7263D',
  primaryBlue: '#003B73',
  accentYellow: '#FCEABB',
  gold: '#F9D423',
  white: '#FFFFFF',
};

// SVG template for icon (1024x1024)
const iconSVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <!-- Background gradient -->
  <defs>
    <linearGradient id="bgGradient" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#FCEABB;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#FFFFFF;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- Background -->
  <rect width="1024" height="1024" fill="url(#bgGradient)"/>
  
  <!-- Heart shape -->
  <path d="M512 800 C512 800, 200 600, 200 400 C200 300, 300 250, 400 300 C450 250, 512 200, 512 200 C512 200, 574 250, 624 300 C724 250, 824 300, 824 400 C824 600, 512 800, 512 800 Z" 
        fill="${colors.primaryRed}" 
        stroke="${colors.white}" 
        stroke-width="20"/>
  
  <!-- VB Text -->
  <text x="512" y="500" 
        font-family="Arial, sans-serif" 
        font-size="200" 
        font-weight="bold" 
        fill="${colors.white}" 
        text-anchor="middle" 
        dominant-baseline="middle">VB</text>
  
  <!-- Decorative elements -->
  <circle cx="300" cy="350" r="30" fill="${colors.gold}" opacity="0.8"/>
  <circle cx="724" cy="350" r="30" fill="${colors.gold}" opacity="0.8"/>
</svg>`;

// SVG template for adaptive icon foreground
const adaptiveIconSVG = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <!-- Heart shape (centered, safe zone) -->
  <path d="M512 700 C512 700, 300 550, 300 400 C300 350, 350 320, 400 340 C425 320, 462 300, 512 300 C562 300, 599 320, 624 340 C674 320, 724 350, 724 400 C724 550, 512 700, 512 700 Z" 
        fill="${colors.primaryRed}"/>
  
  <!-- VB Text -->
  <text x="512" y="450" 
        font-family="Arial, sans-serif" 
        font-size="180" 
        font-weight="bold" 
        fill="${colors.white}" 
        text-anchor="middle" 
        dominant-baseline="middle">VB</text>
</svg>`;

// Create assets directory if it doesn't exist
const assetsDir = path.join(__dirname, '..', 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

console.log('⚠️  Placeholder icons generated!');
console.log('📝 Note: These are SVG templates. You need to:');
console.log('   1. Convert SVG to PNG (1024x1024px)');
console.log('   2. Use a design tool (Figma, Canva, etc.)');
console.log('   3. Create professional icons with brand colors');
console.log('   4. Replace placeholder files before production');
console.log('');
console.log('📁 Files created:');
console.log('   - assets/icon-design.svg (reference design)');
console.log('   - assets/adaptive-icon-design.svg (reference design)');
console.log('');
console.log('🎨 Brand Colors:');
console.log(`   Primary Red: ${colors.primaryRed}`);
console.log(`   Primary Blue: ${colors.primaryBlue}`);
console.log(`   Accent Yellow: ${colors.accentYellow}`);
console.log(`   Gold: ${colors.gold}`);

// Write SVG files
fs.writeFileSync(path.join(assetsDir, 'icon-design.svg'), iconSVG);
fs.writeFileSync(path.join(assetsDir, 'adaptive-icon-design.svg'), adaptiveIconSVG);

console.log('');
console.log('✅ SVG templates saved!');
console.log('📖 See assets/icon-design-guide.md for design guidelines');

