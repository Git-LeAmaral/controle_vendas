'use client';

import { useState, useEffect } from 'react';
import { Product, ProductCategory, ProductSize } from '@/lib/types';
import { generateId } from '@/lib/storage';

const CATEGORIES: ProductCategory[] = [
  'Vestidos', 'Blusas', 'Saias', 'Calças', 'Acessórios', 'Moda Íntima', 'Outros',
];
const SIZES: ProductSize[] = ['PP', 'P', 'M', 'G', 'GG', 'XGG', 'Único'];

interface Props {
  product?: Product | null;
  onSave: (p: Product) => void;
  onCancel: () => void;
}

const empty = (): Product => ({
  id: '',
  name: '',
  description: '',
  category: 'Vestidos',
  size: 'M',
  color: '',
  price: 0,
  costPrice: 0,
  stock: 0,
  createdAt: new Date().toISOString(),
});

export default function ProductForm({ product, onSave, onCancel }: Props) {
  const [form, setForm] = useState<Product>(empty());

  useEffect(() => {
    setForm(product ? { ...product } : empty());
  }, [product]);

  const set = (field: keyof Product, value: string | number) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...form, id: form.id || generateId() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid form-grid-2" style={{ marginBottom: 16 }}>
        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Nome do Produto *</label>
          <input className="form-input" required value={form.name}
            onChange={(e) => set('name', e.target.value)} placeholder="Ex: Vestido Floral Midi" />
        </div>

        <div className="form-group">
          <label className="form-label">Categoria *</label>
          <select className="form-select" required value={form.category}
            onChange={(e) => set('category', e.target.value as ProductCategory)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Tamanho</label>
          <select className="form-select" value={form.size}
            onChange={(e) => set('size', e.target.value as ProductSize)}>
            {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Cor</label>
          <input className="form-input" value={form.color}
            onChange={(e) => set('color', e.target.value)} placeholder="Ex: Rosa" />
        </div>

        <div className="form-group">
          <label className="form-label">Estoque *</label>
          <input className="form-input" type="number" min={0} required
            value={form.stock} onChange={(e) => set('stock', Number(e.target.value))} />
        </div>

        <div className="form-group">
          <label className="form-label">Preço de Custo (R$)</label>
          <input className="form-input" type="number" step="0.01" min={0}
            value={form.costPrice} onChange={(e) => set('costPrice', Number(e.target.value))} />
        </div>

        <div className="form-group">
          <label className="form-label">Preço de Venda (R$) *</label>
          <input className="form-input" type="number" step="0.01" min={0} required
            value={form.price} onChange={(e) => set('price', Number(e.target.value))} />
        </div>

        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Descrição</label>
          <textarea className="form-textarea" value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Descrição do produto..." />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary">
          {product ? 'Salvar Alterações' : 'Cadastrar Produto'}
        </button>
      </div>
    </form>
  );
}
