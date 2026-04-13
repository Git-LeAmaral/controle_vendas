'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Users,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import styles from './Sidebar.module.css';

const navItems = [
  { href: '/',          label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/produtos',  label: 'Produtos',   icon: ShoppingBag },
  { href: '/clientes',  label: 'Clientes',   icon: Users },
  { href: '/vendas',    label: 'Vendas',     icon: ShoppingCart },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <Sparkles size={20} />
        </div>
        <div>
          <span className={styles.logoTitle}>Preciosa</span>
          <span className={styles.logoSub}>Moda Feminina</span>
        </div>
      </div>

      <div className={styles.divider} />

      {/* Nav */}
      <nav className={styles.nav}>
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`${styles.navItem} ${active ? styles.active : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
              {active && <div className={styles.activeDot} />}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className={styles.sidebarFooter}>
        <p className={styles.footerText}>MVP v1.0</p>
      </div>
    </aside>
  );
}
