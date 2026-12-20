export interface CartItem {
  id: string;
  name: string;
  price?: number;
  currentPrice?: number; // اسم قديم، لسه مقبول
  image?: string;
  quantity: number;
}

export interface CartProductInput {
  id?: string;
  _id?: string;
  name: string;
  price?: number;
  currentPrice?: number;
  image?: string;
}