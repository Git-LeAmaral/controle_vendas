'use client';

import { useEffect, useState } from 'react';
import { Product } from '@/lib/types';
import { getProducts, saveProduct, deleteProduct, formatCurrency, formatDate } from '@/lib/storage';
import Modal from '@/components/Modal';
import ProductForm from '@/components/ProductForm';
import { Plus, ShoppingBag, Search, Pencil, Trash2, Package } from 'lucide-react';

export default function ProdutosPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [search,   setSearch]   = useState('');
  const [modal,    setModal]    = useState(false);
  const [editing,  setEditing]  = useState<Product | null>(null);

  useEffect(() => { setProducts(getProducts()); }, []);

  const refresh = () => setProducts(getProducts());

  const handleSave = (p: Product) => {
    saveProduct(p);
    refresh();
    setModal(false);
    setEditing(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este produto?')) {
      deleteProduct(id);
      refresh();
    }
  };

  const handleEdit = (p: Product) => {
    setEditing(p);
    setModal(true);
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase()) ||
    p.color.toLowerCase().includes(search.toLowerCase())
  );

  const stockBadge = (stock: number) => {
    if (stock === 0) return <span className="badge badge-red">Sem estoque</span>;
    if (stock <= 2)  return <span className="badge badge-yellow">{stock}</span>;
    return <span className="badge badge-green">{stock}</span>;
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <h1 className="page-title">Produtos</h1>
        <p className="page-subtitle">Gerencie o catálogo de produtos da loja</p>
      </div>

      <div className="controls-row">
        <div className="search-wrap">
          <Search size={16} />
          <input
            className="search-input"
            placeholder="Buscar por nome, categoria ou cor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setEditing(null); setModal(true); }}
          id="btn-novo-produto"
        >
          <Plus size={16} /> Novo Produto
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <Package size={48} />
            <p>{search ? 'Nenhum produto encontrado.' : 'Nenhum produto cadastrado ainda.'}</p>
            {!search && (
              <button className="btn btn-primary btn-sm" onClick={() => setModal(true)}>
                <Plus size={14} /> Cadastrar primeiro produto
              </button>
            )}
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th>Tam.</th>
                  <th>Cor</th>
                  <th>Custo</th>
                  <th>Preço</th>
                  <th>Estoque</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      {p.description && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                          {p.description.slice(0, 50)}{p.description.length > 50 ? '…' : ''}
                        </div>
                      )}
                    </td>
                    <td><span className="badge badge-rose">{p.category}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{p.size}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{p.color || '—'}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{formatCurrency(p.costPrice)}</td>
                    <td style={{ color: '#fb7185', fontWeight: 600 }}>{formatCurrency(p.price)}</td>
                    <td>{stockBadge(p.stock)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost btn-icon" onClick={() => handleEdit(p)} title="Editar">
                          <Pencil size={15} />
                        </button>
                        <button className="btn btn-danger btn-icon" onClick={() => handleDelete(p.id)} title="Excluir">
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

      <Modal
        isOpen={modal}
        onClose={() => { setModal(false); setEditing(null); }}
        title={editing ? 'Editar Produto' : 'Novo Produto'}
        size="md"
      >
        <ProductForm
          product={editing}
          onSave={handleSave}
          onCancel={() => { setModal(false); setEditing(null); }}
        />
      </Modal>
    </div>
  );
}
