'use client';

import { useEffect, useState } from 'react';
import { Customer, Sale } from '@/lib/types';
import {
  getCustomers, saveCustomer, deleteCustomer,
  getSales, formatCurrency, formatDate,
} from '@/lib/storage';
import Modal from '@/components/Modal';
import CustomerForm from '@/components/CustomerForm';
import { Plus, Users, Search, Pencil, Trash2, Phone, ShoppingBag, X } from 'lucide-react';

export default function ClientesPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales,     setSales]     = useState<Sale[]>([]);
  const [search,    setSearch]    = useState('');
  const [modal,     setModal]     = useState(false);
  const [editing,   setEditing]   = useState<Customer | null>(null);
  const [history,   setHistory]   = useState<Customer | null>(null);

  useEffect(() => {
    setCustomers(getCustomers());
    setSales(getSales());
  }, []);

  const refresh = () => {
    setCustomers(getCustomers());
    setSales(getSales());
  };

  const handleSave = (c: Customer) => {
    saveCustomer(c);
    refresh();
    setModal(false);
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este cliente?')) {
      deleteCustomer(id);
      refresh();
    }
  };

  const customerSales = (id: string) =>
    sales.filter((s) => s.customerId === id).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const customerTotal = (id: string) =>
    customerSales(id).reduce((a, s) => a + s.total, 0);

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    (c.email ?? '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1 className="page-title">Clientes</h1>
        <p className="page-subtitle">Gerencie sua base de clientes e histórico de compras</p>
      </div>

      <div className="controls-row">
        <div className="search-wrap">
          <Search size={16} />
          <input
            className="search-input"
            placeholder="Buscar por nome, telefone ou e-mail..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setEditing(null); setModal(true); }}
          id="btn-novo-cliente"
        >
          <Plus size={16} /> Novo Cliente
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <Users size={48} />
            <p>{search ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado ainda.'}</p>
            {!search && (
              <button className="btn btn-primary btn-sm" onClick={() => setModal(true)}>
                <Plus size={14} /> Cadastrar primeiro cliente
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Telefone</th>
                  <th>Compras</th>
                  <th>Total Gasto</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const totalSpent  = customerTotal(c.id);
                  const totalSales  = customerSales(c.id).length;
                  return (
                    <tr key={c.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{c.name}</div>
                        {c.email && (
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.email}</div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
                          <Phone size={13} /> {c.phone}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-purple">{totalSales} compra{totalSales !== 1 ? 's' : ''}</span>
                      </td>
                      <td style={{ color: '#fb7185', fontWeight: 600 }}>
                        {formatCurrency(totalSpent)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            className="btn btn-ghost btn-icon"
                            title="Histórico de compras"
                            onClick={() => setHistory(c)}
                          >
                            <ShoppingBag size={15} />
                          </button>
                          <button className="btn btn-ghost btn-icon" title="Editar"
                            onClick={() => { setEditing(c); setModal(true); }}>
                            <Pencil size={15} />
                          </button>
                          <button className="btn btn-danger btn-icon" title="Excluir"
                            onClick={() => handleDelete(c.id)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cadastro / Edição */}
      <Modal
        isOpen={modal}
        onClose={() => { setModal(false); setEditing(null); }}
        title={editing ? 'Editar Cliente' : 'Novo Cliente'}
        size="md"
      >
        <CustomerForm
          customer={editing}
          onSave={handleSave}
          onCancel={() => { setModal(false); setEditing(null); }}
        />
      </Modal>

      {/* Histórico */}
      <Modal
        isOpen={!!history}
        onClose={() => setHistory(null)}
        title={`Histórico — ${history?.name ?? ''}`}
        size="lg"
      >
        {history && (() => {
          const cSales = customerSales(history.id);
          return cSales.length === 0 ? (
            <div className="empty-state">
              <ShoppingBag size={36} />
              <p>Nenhuma compra registrada para este cliente.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Produtos</th>
                    <th>Pagamento</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {cSales.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {formatDate(s.createdAt)}
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>
                        {s.items.map((i) => `${i.productName} (${i.quantity})`).join(', ')}
                      </td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {s.paymentMethod.replace('_', ' ')}
                      </td>
                      <td style={{ color: '#fb7185', fontWeight: 600 }}>{formatCurrency(s.total)}</td>
                      <td>
                        <span className={`badge ${s.status === 'concluida' ? 'badge-green' : s.status === 'pendente' ? 'badge-yellow' : 'badge-red'}`}>
                          {s.status === 'concluida' ? 'Concluída' : s.status === 'pendente' ? 'Pendente' : 'Cancelada'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
