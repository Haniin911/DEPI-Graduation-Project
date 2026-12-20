export interface Product {
  _id: string;
  name: string;
  image: string;
  newPrice: number;
  deletedPrice?: number;
  stock?: number;
  description?: string;
  rating?: number;
  category?: number | string;
}