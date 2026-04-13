import { Product, Customer, Sale } from './types';

// ─── Products ─────────────────────────────────────────────────────────────────

export function getProducts(): Product[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem('preciosa_products');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveProduct(product: Product): void {
  const products = getProducts();
  const idx = products.findIndex((p) => p.id === product.id);
  if (idx >= 0) {
    products[idx] = product;
  } else {
    products.push(product);
  }
  localStorage.setItem('preciosa_products', JSON.stringify(products));
}

export function deleteProduct(id: string): void {
  const products = getProducts().filter((p) => p.id !== id);
  localStorage.setItem('preciosa_products', JSON.stringify(products));
}

// ─── Customers ────────────────────────────────────────────────────────────────

export function getCustomers(): Customer[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem('preciosa_customers');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveCustomer(customer: Customer): void {
  const customers = getCustomers();
  const idx = customers.findIndex((c) => c.id === customer.id);
  if (idx >= 0) {
    customers[idx] = customer;
  } else {
    customers.push(customer);
  }
  localStorage.setItem('preciosa_customers', JSON.stringify(customers));
}

export function deleteCustomer(id: string): void {
  const customers = getCustomers().filter((c) => c.id !== id);
  localStorage.setItem('preciosa_customers', JSON.stringify(customers));
}

// ─── Sales ────────────────────────────────────────────────────────────────────

export function getSales(): Sale[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem('preciosa_sales');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveSale(sale: Sale): void {
  const sales = getSales();
  const idx = sales.findIndex((s) => s.id === sale.id);
  if (idx >= 0) {
    sales[idx] = sale;
  } else {
    sales.push(sale);
  }
  localStorage.setItem('preciosa_sales', JSON.stringify(sales));
}

export function deleteSale(id: string): void {
  const sales = getSales().filter((s) => s.id !== id);
  localStorage.setItem('preciosa_sales', JSON.stringify(sales));
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function generateId(): string {
  return crypto.randomUUID();
}

export function formatCurrency(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function paymentMethodLabel(method: string): string {
  const map: Record<string, string> = {
    pix: 'PIX',
    cartao_credito: 'Cartão de Crédito',
    cartao_debito: 'Cartão de Débito',
    dinheiro: 'Dinheiro',
    crediario: 'Crediário',
  };
  return map[method] ?? method;
}
