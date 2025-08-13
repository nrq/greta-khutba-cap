import fs from 'fs';
import { createCanvas } from 'canvas';

const size = 1024;
const canvas = createCanvas(size, size);
const ctx = canvas.getContext('2d');

// Background
ctx.fillStyle = '#2D2D2D';
ctx.fillRect(0, 0, size, size);

// Text placeholder
ctx.fillStyle = '#FFFFFF';
ctx.font = 'bold 200px Sans';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('GK', size / 2, size / 2);

const buffer = canvas.toBuffer('image/png');
fs.writeFileSync('resources/icon.png', buffer);

console.log('✅ Generated valid 1024x1024 icon at resources/icon.png');