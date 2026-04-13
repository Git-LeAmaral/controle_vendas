'use client';

import { useState, useEffect } from 'react';
import { Customer } from '@/lib/types';
import { generateId } from '@/lib/storage';

interface Props {
  customer?: Customer | null;
  onSave: (c: Customer) => void;
  onCancel: () => void;
}

const empty = (): Customer => ({
  id: '',
  name: '',
  phone: '',
  email: '',
  address: '',
  notes: '',
  createdAt: new Date().toISOString(),
});

export default function CustomerForm({ customer, onSave, onCancel }: Props) {
  const [form, setForm] = useState<Customer>(empty());

  useEffect(() => {
    setForm(customer ? { ...customer } : empty());
  }, [customer]);

  const set = (field: keyof Customer, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...form, id: form.id || generateId() });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid form-grid-2" style={{ marginBottom: 16 }}>
        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Nome *</label>
          <input className="form-input" required value={form.name}
            onChange={(e) => set('name', e.target.value)} placeholder="Nome completo" />
        </div>

        <div className="form-group">
          <label className="form-label">Telefone / WhatsApp *</label>
          <input className="form-input" required value={form.phone}
            onChange={(e) => set('phone', e.target.value)} placeholder="(11) 99999-9999" />
        </div>

        <div className="form-group">
          <label className="form-label">E-mail</label>
          <input className="form-input" type="email" value={form.email ?? ''}
            onChange={(e) => set('email', e.target.value)} placeholder="email@exemplo.com" />
        </div>

        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Endereço</label>
          <input className="form-input" value={form.address ?? ''}
            onChange={(e) => set('address', e.target.value)} placeholder="Rua, número, bairro, cidade" />
        </div>

        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Observações</label>
          <textarea className="form-textarea" value={form.notes ?? ''}
            onChange={(e) => set('notes', e.target.value)}
            placeholder="Preferências, tamanhos habituais, datas especiais..." />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-outline" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary">
          {customer ? 'Salvar Alterações' : 'Cadastrar Cliente'}
        </button>
      </div>
    </form>
  );
}
