const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ICON_SIZE = 16;
const ACCENT_PIXEL = [137, 180, 250, 255];
const TRANSPARENT_PIXEL = [0, 0, 0, 0];
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Return the CRC32 checksum PNG chunks require. */
function computeCrc32(buffer) {
  let crcValue = 0xffffffff;
  for (let byteIndex = 0; byteIndex < buffer.length; byteIndex += 1) {
    crcValue ^= buffer[byteIndex];
    for (let bitIndex = 0; bitIndex < 8; bitIndex += 1) {
      crcValue = (crcValue >>> 1) ^ (0xedb88320 & -(crcValue & 1));
    }
  }
  return (crcValue ^ 0xffffffff) >>> 0;
}

/** Return one framed PNG chunk (length + type + data + crc). */
function buildPngChunk(chunkType, chunkData) {
  const typeAndData = Buffer.concat([Buffer.from(chunkType, 'ascii'), chunkData]);
  const lengthPrefix = Buffer.alloc(4);
  lengthPrefix.writeUInt32BE(chunkData.length, 0);
  const crcSuffix = Buffer.alloc(4);
  crcSuffix.writeUInt32BE(computeCrc32(typeAndData), 0);
  return Buffer.concat([lengthPrefix, typeAndData, crcSuffix]);
}

/** Return true when the pixel falls inside the icon's filled disc. */
function isPixelInsideDisc(columnIndex, rowIndex) {
  const deltaX = columnIndex - 7.5;
  const deltaY = rowIndex - 7.5;
  return deltaX * deltaX + deltaY * deltaY <= 49;
}

/** Return one raw RGBA scanline (filter byte 0 + 16 pixels) for a row. */
function buildScanline(rowIndex) {
  const rowBytes = [0];
  for (let columnIndex = 0; columnIndex < ICON_SIZE; columnIndex += 1) {
    const pixelBytes = isPixelInsideDisc(columnIndex, rowIndex) ? ACCENT_PIXEL : TRANSPARENT_PIXEL;
    rowBytes.push(...pixelBytes);
  }
  return Buffer.from(rowBytes);
}

/** Return the complete 16x16 RGBA PNG buffer for the tray icon. */
function generateIconPngBuffer() {
  const headerData = Buffer.alloc(13);
  headerData.writeUInt32BE(ICON_SIZE, 0);
  headerData.writeUInt32BE(ICON_SIZE, 4);
  headerData[8] = 8;
  headerData[9] = 6;
  const scanlines = [];
  for (let rowIndex = 0; rowIndex < ICON_SIZE; rowIndex += 1) scanlines.push(buildScanline(rowIndex));
  return Buffer.concat([
    PNG_SIGNATURE,
    buildPngChunk('IHDR', headerData),
    buildPngChunk('IDAT', zlib.deflateSync(Buffer.concat(scanlines))),
    buildPngChunk('IEND', Buffer.alloc(0)),
  ]);
}

/** Write assets/icon.png for the tray. */
function writeIconFile() {
  const iconPath = path.join(__dirname, '..', 'assets', 'icon.png');
  fs.mkdirSync(path.dirname(iconPath), { recursive: true });
  fs.writeFileSync(iconPath, generateIconPngBuffer());
  console.log(`icône écrite : ${iconPath}`);
}

module.exports = { generateIconPngBuffer };

if (require.main === module) writeIconFile();
