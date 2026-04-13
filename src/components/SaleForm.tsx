'use client';

import { useState } from 'react';
import { Customer, Product, Sale, SaleItem, PaymentMethod } from '@/lib/types';
import { generateId, formatCurrency } from '@/lib/storage';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
  customers: Customer[];
  products: Product[];
  onSave: (s: Sale) => void;
  onCancel: () => void;
}

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'pix',           label: 'PIX' },
  { value: 'cartao_credito',label: 'Cartão de Crédito' },
  { value: 'cartao_debito', label: 'Cartão de Débito' },
  { value: 'dinheiro',      label: 'Dinheiro' },
  { value: 'crediario',     label: 'Crediário' },
];

export default function SaleForm({ customers, products, onSave, onCancel }: Props) {
  const [customerId, setCustomerId] = useState('');
  const [items, setItems]           = useState<SaleItem[]>([]);
  const [discount, setDiscount]     = useState(0);
  const [payment, setPayment]       = useState<PaymentMethod>('pix');
  const [notes, setNotes]           = useState('');

  // Add item line
  const [selProduct, setSelProduct] = useState('');
  const [selQty, setSelQty]         = useState(1);

  const addItem = () => {
    const prod = products.find((p) => p.id === selProduct);
    if (!prod || selQty <= 0) return;

    const existing = items.findIndex((i) => i.productId === prod.id);
    if (existing >= 0) {
      const updated = [...items];
      updated[existing].quantity += selQty;
      updated[existing].subtotal = updated[existing].quantity * updated[existing].unitPrice;
      setItems(updated);
    } else {
      setItems([...items, {
        productId:   prod.id,
        productName: prod.name,
        quantity:    selQty,
        unitPrice:   prod.price,
        subtotal:    prod.price * selQty,
      }]);
    }
    setSelProduct('');
    setSelQty(1);
  };

  const removeItem = (idx: number) => setItems(items.filter((_, i) => i !== idx));

  const subtotal = items.reduce((acc, i) => acc + i.subtotal, 0);
  const total    = Math.max(0, subtotal - discount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId || items.length === 0) return;
    const customer = customers.find((c) => c.id === customerId)!;
    onSave({
      id:            generateId(),
      customerId,
      customerName:  customer.name,
      items,
      total,
      discount,
      paymentMethod: payment,
      status:        'concluida',
      notes,
      createdAt:     new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Cliente */}
      <div className="form-group" style={{ marginBottom: 20 }}>
        <label className="form-label">Cliente *</label>
        <select className="form-select" required value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}>
          <option value="">Selecione um cliente...</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>{c.name} — {c.phone}</option>
          ))}
        </select>
      </div>

      {/* Adicionar produto */}
      <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: 16, marginBottom: 16 }}>
        <p className="form-label" style={{ marginBottom: 12 }}>Adicionar Produto</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select className="form-select" style={{ flex: '2 1 200px' }}
            value={selProduct} onChange={(e) => setSelProduct(e.target.value)}>
            <option value="">Selecione um produto...</option>
            {products.filter(p => p.stock > 0).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — {formatCurrency(p.price)} (estoque: {p.stock})
              </option>
            ))}
          </select>
          <input className="form-input" type="number" min={1} style={{ flex: '0 0 80px' }}
            value={selQty} onChange={(e) => setSelQty(Number(e.target.value))} placeholder="Qtd" />
          <button type="button" className="btn btn-primary" onClick={addItem} disabled={!selProduct}>
            <Plus size={16} /> Adicionar
          </button>
        </div>
      </div>

      {/* Itens */}
      {items.length > 0 && (
        <div className="table-wrapper" style={{ marginBottom: 20 }}>
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Qtd</th>
                <th>Unitário</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.productName}</td>
                  <td>{item.quantity}</td>
                  <td>{formatCurrency(item.unitPrice)}</td>
                  <td style={{ color: '#fb7185', fontWeight: 600 }}>{formatCurrency(item.subtotal)}</td>
                  <td>
                    <button type="button" className="btn btn-ghost btn-icon"
                      onClick={() => removeItem(idx)}>
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Totais e pagamento */}
      <div className="form-grid form-grid-2" style={{ marginBottom: 20 }}>
        <div className="form-group">
          <label className="form-label">Desconto (R$)</label>
          <input className="form-input" type="number" step="0.01" min={0}
            value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
        </div>

        <div className="form-group">
          <label className="form-label">Forma de Pagamento *</label>
          <select className="form-select" required value={payment}
            onChange={(e) => setPayment(e.target.value as PaymentMethod)}>
            {PAYMENT_METHODS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Observações</label>
          <textarea className="form-textarea" value={notes}
            onChange={(e) => setNotes(e.target.value)} placeholder="Informações adicionais..." />
        </div>
      </div>

      {/* Total */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(244,63,94,0.1), rgba(192,38,211,0.08))',
        border: '1px solid rgba(244,63,94,0.2)',
        borderRadius: 12,
        padding: '16px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
      }}>
        <div>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Subtotal: {formatCurrency(subtotal)}</p>
          {discount > 0 && <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Desconto: −{formatCurrency(discount)}</p>}
        </div>
        <div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'right' }}>TOTAL</p>
          <p style={{ fontSize: '1.6rem', fontWeight: 700, color: '#fb7185', fontFamily: 'var(--font-heading)' }}>
            {formatCurrency(total)}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary" disabled={!customerId || items.length === 0}>
          Finalizar Venda
        </button>
      </div>
    </form>
  );
}
