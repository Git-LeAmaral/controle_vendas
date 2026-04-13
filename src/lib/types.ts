export type ProductCategory =
  | 'Vestidos'
  | 'Blusas'
  | 'Saias'
  | 'Calças'
  | 'Acessórios'
  | 'Moda Íntima'
  | 'Outros';

export type ProductSize = 'PP' | 'P' | 'M' | 'G' | 'GG' | 'XGG' | 'Único';

export type PaymentMethod = 'pix' | 'cartao_credito' | 'cartao_debito' | 'dinheiro' | 'crediario';

export type SaleStatus = 'concluida' | 'pendente' | 'cancelada';

export interface Product {
  id: string;
  name: string;
  description: string;
  category: ProductCategory;
  size: ProductSize;
  color: string;
  price: number;
  costPrice: number;
  stock: number;
  imageUrl?: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  notes?: string;
  createdAt: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Sale {
  id: string;
  customerId: string;
  customerName: string;
  items: SaleItem[];
  total: number;
  discount: number;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  notes?: string;
  createdAt: string;
}
