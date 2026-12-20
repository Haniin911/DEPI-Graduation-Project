export interface OrderProduct {
  product?: { _id: string; name?: string } | string | null;
  name?: string;
  productName?: string;
  quantity: number;
}

export interface Order {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  notes?: string;
  paymentMethod?: string;
  shipping?: number;
  products?: OrderProduct[];
  totalAmount: number;
  isSubmitted?: boolean;
  orderDate?: string;
  createdAt?: string;
}

export const getOrderProductName = (item: OrderProduct): string =>
  (typeof item.product === 'object' && item.product?.name) || item.productName || item.name || 'Name unavailable';