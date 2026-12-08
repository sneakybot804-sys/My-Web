import { COLORS } from '@/data/constants';

export const formatPrice = (n: number): string => `₹${n.toLocaleString('en-IN')}`;

export const colorHex = (name: string): string =>
  COLORS.find((c) => c.name === name)?.hex ?? '#CCCCCC';