/**
 * Convert SVG to PNG using available tools
 * Requires: sharp, jimp, or ImageMagick
 */

const fs = require('fs');
const path = require('path');

async function convertSVGtoPNG() {
  const assetsDir = path.join(__dirname, '..', 'assets');
  
  // Try to use sharp if available
  try {
    const sharp = require('sharp');
    console.log('Using sharp to convert SVG to PNG...');
    
    const files = [
      { svg: 'icon.svg', png: 'icon.png', size: 1024 },
      { svg: 'adaptive-icon.svg', png: 'adaptive-icon.png', size: 1024 },
      { svg: 'splash.svg', png: 'splash.png', size: 2048 },
    ];
    
    for (const file of files) {
      const svgPath = path.join(assetsDir, file.svg);
      const pngPath = path.join(assetsDir, file.png);
      
      if (fs.existsSync(svgPath)) {
        await sharp(svgPath)
          .resize(file.size, file.size)
          .png()
          .toFile(pngPath);
        console.log(`✅ Converted ${file.svg} → ${file.png}`);
      }
    }
    
    return true;
  } catch (error) {
    console.log('Sharp not available, trying alternative...');
  }
  
  // Try puppeteer/playwright for browser-based conversion
  try {
    const { chromium } = require('playwright');
    console.log('Using Playwright to convert SVG to PNG...');
    
    const browser = await chromium.launch();
    const page = await browser.newPage();
    
    const files = [
      { svg: 'icon.svg', png: 'icon.png', size: 1024 },
      { svg: 'adaptive-icon.svg', png: 'adaptive-icon.png', size: 1024 },
      { svg: 'splash.svg', png: 'splash.png', size: 2048 },
    ];
    
    for (const file of files) {
      const svgPath = path.join(assetsDir, file.svg);
      const pngPath = path.join(assetsDir, file.png);
      
      if (fs.existsSync(svgPath)) {
        const svgContent = fs.readFileSync(svgPath, 'utf8');
        await page.setContent(`<div style="width:${file.size}px;height:${file.size}px">${svgContent}</div>`);
        await page.screenshot({ path: pngPath, width: file.size, height: file.size });
        console.log(`✅ Converted ${file.svg} → ${file.png}`);
      }
    }
    
    await browser.close();
    return true;
  } catch (error) {
    console.log('Playwright not available...');
  }
  
  console.log('');
  console.log('❌ No conversion tool available!');
  console.log('');
  console.log('Please install one of:');
  console.log('  npm install sharp');
  console.log('  npm install playwright');
  console.log('');
  console.log('Or convert manually:');
  console.log('  1. Open assets/icon-generator.html in browser');
  console.log('  2. Download icons as PNG');
  console.log('  3. Or use online tool: https://cloudconvert.com/svg-to-png');
  
  return false;
}

convertSVGtoPNG().catch(console.error);

