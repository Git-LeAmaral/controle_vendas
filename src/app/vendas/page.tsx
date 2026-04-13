'use client';

import { useEffect, useState } from 'react';
import { Sale } from '@/lib/types';
import {
  getSales, saveSale, deleteSale,
  getCustomers, getProducts,
  formatCurrency, formatDate, paymentMethodLabel,
} from '@/lib/storage';
import { Customer, Product } from '@/lib/types';
import Modal from '@/components/Modal';
import SaleForm from '@/components/SaleForm';
import { Plus, ShoppingCart, Search, Trash2, Eye, ChevronDown } from 'lucide-react';

export default function VendasPage() {
  const [sales,     setSales]     = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products,  setProducts]  = useState<Product[]>([]);
  const [search,    setSearch]    = useState('');
  const [modal,     setModal]     = useState(false);
  const [detail,    setDetail]    = useState<Sale | null>(null);
  const [filter,    setFilter]    = useState<string>('todas');

  useEffect(() => {
    setSales(getSales());
    setCustomers(getCustomers());
    setProducts(getProducts());
  }, []);

  const refresh = () => setSales(getSales());

  const handleSave = (s: Sale) => {
    // Descontar estoque dos produtos
    const prods = getProducts();
    s.items.forEach((item) => {
      const p = prods.find((x) => x.id === item.productId);
      if (p) {
        p.stock = Math.max(0, p.stock - item.quantity);
        const { saveProduct } = require('@/lib/storage');
        saveProduct(p);
      }
    });
    saveSale(s);
    refresh();
    setProducts(getProducts());
    setModal(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Excluir esta venda?')) {
      deleteSale(id);
      refresh();
    }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, [string, string]> = {
      concluida: ['badge badge-green', 'Concluída'],
      pendente:  ['badge badge-yellow', 'Pendente'],
      cancelada: ['badge badge-red', 'Cancelada'],
    };
    const [cls, label] = map[status] ?? ['badge', status];
    return <span className={cls}>{label}</span>;
  };

  const filtered = sales
    .filter((s) => {
      if (filter === 'concluida') return s.status === 'concluida';
      if (filter === 'pendente')  return s.status === 'pendente';
      if (filter === 'cancelada') return s.status === 'cancelada';
      return true;
    })
    .filter((s) =>
      s.customerName.toLowerCase().includes(search.toLowerCase()) ||
      s.id.includes(search)
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const totalFiltered = filtered.reduce((a, s) => a + s.total, 0);

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1 className="page-title">Vendas</h1>
        <p className="page-subtitle">Registre e acompanhe todas as vendas da loja</p>
      </div>

      <div className="controls-row">
        <div style={{ display: 'flex', gap: 10, flex: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-wrap">
            <Search size={16} />
            <input
              className="search-input"
              placeholder="Buscar por cliente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            style={{ width: 150 }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="todas">Todas</option>
            <option value="concluida">Concluídas</option>
            <option value="pendente">Pendentes</option>
            <option value="cancelada">Canceladas</option>
          </select>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => setModal(true)}
          id="btn-nova-venda"
          disabled={customers.length === 0 || products.length === 0}
          title={customers.length === 0 || products.length === 0 ? 'Cadastre clientes e produtos antes de registrar uma venda' : ''}
        >
          <Plus size={16} /> Nova Venda
        </button>
      </div>

      {/* Resumo do filtro */}
      {filtered.length > 0 && (
        <div style={{
          display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8,
          marginBottom: 12, color: 'var(--text-secondary)', fontSize: '0.85rem',
        }}>
          <span>{filtered.length} venda{filtered.length !== 1 ? 's' : ''}</span>
          <span>·</span>
          <span style={{ color: '#fb7185', fontWeight: 600 }}>Total: {formatCurrency(totalFiltered)}</span>
        </div>
      )}

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={48} />
            <p>{search || filter !== 'todas' ? 'Nenhuma venda encontrada.' : 'Nenhuma venda registrada ainda.'}</p>
            {customers.length === 0 && (
              <p style={{ fontSize: '0.82rem' }}>
                Primeiro <a href="/clientes" style={{ color: 'var(--rose-400)' }}>cadastre clientes</a> e{' '}
                <a href="/produtos" style={{ color: 'var(--rose-400)' }}>produtos</a>.
              </p>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Cliente</th>
                  <th>Itens</th>
                  <th>Pagamento</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s) => (
                  <tr key={s.id}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                      {formatDate(s.createdAt)}
                    </td>
                    <td style={{ fontWeight: 500 }}>{s.customerName}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {s.items.length} item{s.items.length !== 1 ? 's' : ''}
                    </td>
                    <td>
                      <span className="badge badge-blue">{paymentMethodLabel(s.paymentMethod)}</span>
                    </td>
                    <td style={{ color: '#fb7185', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {formatCurrency(s.total)}
                    </td>
                    <td>{statusBadge(s.status)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost btn-icon" title="Ver detalhes"
                          onClick={() => setDetail(s)}>
                          <Eye size={15} />
                        </button>
                        <button className="btn btn-danger btn-icon" title="Excluir"
                          onClick={() => handleDelete(s.id)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Nova Venda */}
      <Modal
        isOpen={modal}
        onClose={() => setModal(false)}
        title="Nova Venda"
        size="lg"
      >
        <SaleForm
          customers={customers}
          products={products}
          onSave={handleSave}
          onCancel={() => setModal(false)}
        />
      </Modal>

      {/* Modal Detalhes */}
      <Modal
        isOpen={!!detail}
        onClose={() => setDetail(null)}
        title="Detalhes da Venda"
        size="md"
      >
        {detail && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[
                ['Cliente',    detail.customerName],
                ['Data',       formatDate(detail.createdAt)],
                ['Pagamento',  paymentMethodLabel(detail.paymentMethod)],
                ['Status',     detail.status],
              ].map(([label, value]) => (
                <div key={label}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
                  <p style={{ fontWeight: 500, marginTop: 2 }}>{value}</p>
                </div>
              ))}
            </div>

            <div className="divider" />

            <div className="table-wrapper" style={{ marginBottom: 20 }}>
              <table>
                <thead>
                  <tr><th>Produto</th><th>Qtd</th><th>Unitário</th><th>Subtotal</th></tr>
                </thead>
                <tbody>
                  {detail.items.map((item, i) => (
                    <tr key={i}>
                      <td>{item.productName}</td>
                      <td>{item.quantity}</td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td style={{ color: '#fb7185', fontWeight: 600 }}>{formatCurrency(item.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ textAlign: 'right' }}>
              {detail.discount > 0 && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  Desconto: −{formatCurrency(detail.discount)}
                </p>
              )}
              <p style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fb7185', fontFamily: 'var(--font-heading)' }}>
                Total: {formatCurrency(detail.total)}
              </p>
            </div>

            {detail.notes && (
              <>
                <div className="divider" />
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--text-primary)' }}>Obs:</strong> {detail.notes}
                </p>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
