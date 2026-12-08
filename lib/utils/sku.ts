/**
 * SKU Generation Utilities
 * Format: VYRO-{category}-{color}-{size}-{sequence}
 * Example: VYRO-TSHIRT-BLK-M-001
 */

const CATEGORY_CODES: Record<string, string> = {
  'T-Shirts': 'TEE',
  Shirts: 'SHT',
  Hoodies: 'HOD',
  Jackets: 'JKT',
  Bottomwear: 'BOT',
  'Co-ords': 'COO',
  Dresses: 'DRS',
  Accessories: 'ACC',
};

const COLOR_CODES: Record<string, string> = {
  Black: 'BLK',
  White: 'WHT',
  Grey: 'GRY',
  Beige: 'BEG',
  Green: 'GRN',
  Brown: 'BRN',
  Navy: 'NAV',
  Red: 'RED',
  Pink: 'PNK',
};

export function generateSKU(
  category: string,
  color: string,
  size: string,
  sequence: number = 1
): string {
  const catCode = CATEGORY_CODES[category] ?? category.slice(0, 3).toUpperCase();
  const colorCode = COLOR_CODES[color] ?? color.slice(0, 3).toUpperCase();
  const sizeCode = size.toUpperCase();
  const seq = sequence.toString().padStart(3, '0');

  return `VYRO-${catCode}-${colorCode}-${sizeCode}-${seq}`;
}

export function generateVariantSKUs(
  category: string,
  colors: string[],
  sizes: string[],
  productId: number
): Record<string, Record<string, string>> {
  const skus: Record<string, Record<string, string>> = {};

  for (const color of colors) {
    skus[color] = {};
    for (let i = 0; i < sizes.length; i++) {
      const size = sizes[i];
      // Include productId in SKU to ensure uniqueness across products
      const seq = (productId * 1000 + i + 1).toString();
      skus[color][size] = generateSKU(category, color, size, Number(seq));
    }
  }

  return skus;
}