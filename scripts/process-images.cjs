const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

async function processImages() {
  const imageDir = path.join(__dirname, '..', 'image');
  const publicDir = path.join(__dirname, '..', 'public', 'images');
  
  // Create public/images directory if not exists
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true });
  }
  
  const images = ['01.png', '02.png'];
  const targetWidth = 1920;
  const targetHeight = 1080; // 16:9 ratio
  
  for (const img of images) {
    const inputPath = path.join(imageDir, img);
    const outputName = `banner-${img.replace('.png', '.jpg')}`;
    const outputPath = path.join(publicDir, outputName);
    
    console.log(`Processing ${img}...`);
    
    await sharp(inputPath)
      .resize(targetWidth, targetHeight, {
        fit: 'cover',
        position: 'center'
      })
      .jpeg({
        quality: 85,
        progressive: true,
        mozjpeg: true
      })
      .toFile(outputPath);
    
    const stats = fs.statSync(outputPath);
    console.log(`✓ ${outputName} created (${(stats.size / 1024).toFixed(1)} KB)`);
  }
  
  console.log('\nImage processing complete!');
}

processImages().catch(console.error);
