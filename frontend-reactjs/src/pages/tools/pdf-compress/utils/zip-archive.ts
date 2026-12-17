export interface ZipEntryInput {
  fileName: string;
  blob: Blob;
}

interface PreparedZipEntry {
  nameBytes: Uint8Array;
  dataBytes: Uint8Array;
  crc32: number;
  localHeaderOffset: number;
}

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let crc = i;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc & 1) !== 0 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
    table[i] = crc >>> 0;
  }
  return table;
})();

function computeCrc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function getDosDateTime(date: Date): { dosTime: number; dosDate: number } {
  const dosTime =
    ((date.getHours() & 0x1f) << 11) | ((date.getMinutes() & 0x3f) << 5) | (Math.floor(date.getSeconds() / 2) & 0x1f);

  const year = Math.max(1980, date.getFullYear()) - 1980;
  const dosDate = ((year & 0x7f) << 9) | (((date.getMonth() + 1) & 0x0f) << 5) | (date.getDate() & 0x1f);

  return { dosTime, dosDate };
}

function ensureUniqueFileName(fileName: string, usedNames: Set<string>): string {
  if (!usedNames.has(fileName)) {
    usedNames.add(fileName);
    return fileName;
  }

  const dotIndex = fileName.lastIndexOf(".");
  const baseName = dotIndex > 0 ? fileName.slice(0, dotIndex) : fileName;
  const extension = dotIndex > 0 ? fileName.slice(dotIndex) : "";

  let counter = 1;
  let candidate = `${baseName} (${counter})${extension}`;
  while (usedNames.has(candidate)) {
    counter += 1;
    candidate = `${baseName} (${counter})${extension}`;
  }

  usedNames.add(candidate);
  return candidate;
}

export async function createZipBlob(items: ZipEntryInput[]): Promise<Blob> {
  const encoder = new TextEncoder();
  const usedNames = new Set<string>();
  const { dosTime, dosDate } = getDosDateTime(new Date());

  const preparedEntries: PreparedZipEntry[] = [];
  let localSectionSize = 0;
  let centralDirSize = 0;

  for (const item of items) {
    const uniqueName = ensureUniqueFileName(item.fileName, usedNames);
    const nameBytes = encoder.encode(uniqueName);
    const dataBytes = new Uint8Array(await item.blob.arrayBuffer());
    const crc32 = computeCrc32(dataBytes);

    preparedEntries.push({
      nameBytes,
      dataBytes,
      crc32,
      localHeaderOffset: localSectionSize,
    });

    localSectionSize += 30 + nameBytes.length + dataBytes.length;
    centralDirSize += 46 + nameBytes.length;
  }

  const totalSize = localSectionSize + centralDirSize + 22;
  const zipBuffer = new ArrayBuffer(totalSize);
  const zipBytes = new Uint8Array(zipBuffer);
  const view = new DataView(zipBuffer);

  let offset = 0;

  // 1. Local File Headers + File Data
  for (const entry of preparedEntries) {
    view.setUint32(offset, 0x04034b50, true);
    view.setUint16(offset + 4, 20, true);
    view.setUint16(offset + 6, 0x0800, true);
    view.setUint16(offset + 8, 0, true);
    view.setUint16(offset + 10, dosTime, true);
    view.setUint16(offset + 12, dosDate, true);
    view.setUint32(offset + 14, entry.crc32, true);
    view.setUint32(offset + 18, entry.dataBytes.length, true);
    view.setUint32(offset + 22, entry.dataBytes.length, true);
    view.setUint16(offset + 26, entry.nameBytes.length, true);
    view.setUint16(offset + 28, 0, true);
    offset += 30;

    zipBytes.set(entry.nameBytes, offset);
    offset += entry.nameBytes.length;

    zipBytes.set(entry.dataBytes, offset);
    offset += entry.dataBytes.length;
  }

  // 2. Central Directory
  const centralDirOffset = offset;
  for (const entry of preparedEntries) {
    view.setUint32(offset, 0x02014b50, true);
    view.setUint16(offset + 4, 20, true);
    view.setUint16(offset + 6, 20, true);
    view.setUint16(offset + 8, 0x0800, true);
    view.setUint16(offset + 10, 0, true);
    view.setUint16(offset + 12, dosTime, true);
    view.setUint16(offset + 14, dosDate, true);
    view.setUint32(offset + 16, entry.crc32, true);
    view.setUint32(offset + 20, entry.dataBytes.length, true);
    view.setUint32(offset + 24, entry.dataBytes.length, true);
    view.setUint16(offset + 28, entry.nameBytes.length, true);
    view.setUint16(offset + 30, 0, true);
    view.setUint16(offset + 32, 0, true);
    view.setUint16(offset + 34, 0, true);
    view.setUint16(offset + 36, 0, true);
    view.setUint32(offset + 38, 0, true);
    view.setUint32(offset + 42, entry.localHeaderOffset, true);
    offset += 46;

    zipBytes.set(entry.nameBytes, offset);
    offset += entry.nameBytes.length;
  }

  // 3. End of Central Directory (EOCD)
  view.setUint32(offset, 0x06054b50, true);
  view.setUint16(offset + 4, 0, true);
  view.setUint16(offset + 6, 0, true);
  view.setUint16(offset + 8, preparedEntries.length, true);
  view.setUint16(offset + 10, preparedEntries.length, true);
  view.setUint32(offset + 12, centralDirSize, true);
  view.setUint32(offset + 16, centralDirOffset, true);
  view.setUint16(offset + 20, 0, true);

  return new Blob([zipBuffer], { type: "application/zip" });
}
