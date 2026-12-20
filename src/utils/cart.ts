import type { CartItem } from 'types/cart';

export const getItemPrice = (item: Pick<CartItem, 'price' | 'currentPrice'>): number =>
  Number(item.price ?? item.currentPrice ?? 0);