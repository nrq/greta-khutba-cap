import fs from 'fs';
import { createCanvas } from 'canvas';

const width = 2732;
const height = 2732;
const canvas = createCanvas(width, height);
const ctx = canvas.getContext('2d');

// Background
ctx.fillStyle = '#2D2D2D';
ctx.fillRect(0, 0, width, height);

// Text placeholder
ctx.fillStyle = '#FFFFFF';
ctx.font = 'bold 400px Sans';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText('GK', width / 2, height / 2);

const buffer = canvas.toBuffer('image/png');
fs.writeFileSync('resources/splash.png', buffer);

console.log('✅ Generated valid splash screen at resources/splash.png');