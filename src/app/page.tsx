'use client';

import { useEffect, useState } from 'react';
import { getProducts, getCustomers, getSales, formatCurrency } from '@/lib/storage';
import { Product, Customer, Sale } from '@/lib/types';
import { ShoppingBag, Users, ShoppingCart, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import styles from './page.module.css';

interface StatCard {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  sub?: string;
}

export default function DashboardPage() {
  const [products,  setProducts]  = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales,     setSales]     = useState<Sale[]>([]);

  useEffect(() => {
    setProducts(getProducts());
    setCustomers(getCustomers());
    setSales(getSales());
  }, []);

  const now         = new Date();
  const thisMonth   = sales.filter((s) => {
    const d = new Date(s.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const monthRevenue = thisMonth.reduce((a, s) => a + s.total, 0);
  const pendingSales = sales.filter((s) => s.status === 'pendente').length;
  const lowStock     = products.filter((p) => p.stock <= 2).length;

  const stats: StatCard[] = [
    {
      label: 'Receita do Mês',
      value: formatCurrency(monthRevenue),
      icon: <TrendingUp size={22} />,
      color: 'var(--rose-500)',
      sub: `${thisMonth.length} venda${thisMonth.length !== 1 ? 's' : ''}`,
    },
    {
      label: 'Total de Clientes',
      value: String(customers.length),
      icon: <Users size={22} />,
      color: '#a78bfa',
      sub: 'cadastrados',
    },
    {
      label: 'Produtos',
      value: String(products.length),
      icon: <ShoppingBag size={22} />,
      color: '#34d399',
      sub: lowStock > 0 ? `${lowStock} com estoque baixo` : 'em estoque',
    },
    {
      label: 'Vendas Pendentes',
      value: String(pendingSales),
      icon: <Clock size={22} />,
      color: '#fbbf24',
      sub: `de ${sales.length} total`,
    },
  ];

  const recentSales = [...sales]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
      concluida: 'badge badge-green',
      pendente:  'badge badge-yellow',
      cancelada: 'badge badge-red',
    };
    const labels: Record<string, string> = {
      concluida: 'Concluída',
      pendente:  'Pendente',
      cancelada: 'Cancelada',
    };
    return <span className={map[status] ?? 'badge'}>{labels[status] ?? status}</span>;
  };

  return (
    <div className="page-wrapper">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          Bem-vinda! Aqui está o resumo do seu negócio 💖
        </p>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        {stats.map((s, i) => (
          <div
            key={i}
            className={`card ${styles.statCard}`}
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className={styles.statIcon} style={{ background: `${s.color}22`, color: s.color }}>
              {s.icon}
            </div>
            <div>
              <p className={styles.statLabel}>{s.label}</p>
              <p className={styles.statValue}>{s.value}</p>
              {s.sub && <p className={styles.statSub}>{s.sub}</p>}
            </div>
          </div>
        ))}
      </div>

      {/* Recent Sales */}
      <div className="card" style={{ marginTop: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <ShoppingCart size={18} style={{ color: 'var(--rose-400)' }} />
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1rem', fontWeight: 600 }}>
            Vendas Recentes
          </h2>
        </div>

        {recentSales.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={40} />
            <p>Nenhuma venda registrada ainda.</p>
            <a href="/vendas" className="btn btn-primary btn-sm" style={{ marginTop: 4 }}>
              Registrar primeira venda
            </a>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Cliente</th>
                  <th>Itens</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.map((sale) => (
                  <tr key={sale.id}>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {new Date(sale.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                    <td style={{ fontWeight: 500 }}>{sale.customerName}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {sale.items.length} item{sale.items.length !== 1 ? 's' : ''}
                    </td>
                    <td style={{ color: '#fb7185', fontWeight: 600 }}>
                      {formatCurrency(sale.total)}
                    </td>
                    <td>{statusBadge(sale.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick links */}
      {(products.length === 0 || customers.length === 0) && (
        <div className="card" style={{ marginTop: 20, background: 'rgba(244,63,94,0.05)', borderColor: 'rgba(244,63,94,0.15)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <CheckCircle size={18} style={{ color: 'var(--rose-400)' }} />
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', fontWeight: 600 }}>
              Comece por aqui 🚀
            </h3>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {products.length === 0 && (
              <a href="/produtos" className="btn btn-primary btn-sm">
                <ShoppingBag size={14} /> Cadastrar Produtos
              </a>
            )}
            {customers.length === 0 && (
              <a href="/clientes" className="btn btn-outline btn-sm">
                <Users size={14} /> Cadastrar Clientes
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
