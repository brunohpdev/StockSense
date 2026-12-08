import { NavLink, Outlet } from 'react-router-dom';

import {
  Boxes,
  LayoutDashboard,
  Tags,
  Package,
  ArrowLeftRight,
  Bell,
  ShoppingCart,
  Receipt,
  Users,
  LogOut
} from 'lucide-react';

import { useAuth } from '../contexts/AuthContext';

const links = [
  {
    to: '/',
    label: 'Visão geral',
    icon: LayoutDashboard
  },
  {
    to: '/categorias',
    label: 'Categorias',
    icon: Tags
  },
  {
    to: '/produtos',
    label: 'Produtos',
    icon: Package
  },
  {
    to: '/estoque',
    label: 'Estoque',
    icon: ArrowLeftRight
  },
  {
    to: '/alertas',
    label: 'Alertas',
    icon: Bell
  },
  {
    to: '/vendas',
    label: 'Nova venda',
    icon: ShoppingCart
  },
  {
    to: '/historico',
    label: 'Histórico de vendas',
    icon: Receipt
  },
  {
    to: '/usuarios',
    label: 'Usuários',
    icon: Users,
    admin: true
  }
];

export default function AppLayout() {
  const { user, logout } = useAuth();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <Boxes size={28} />
          StockSense
        </div>

        <nav aria-label="Menu principal">
          {links
            .filter(link =>
              !link.admin || user?.role === 'ADMIN'
            )
            .map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
        </nav>

        <span className="muted">
          Gestão de estoque e vendas
        </span>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <span className="muted">
            Área de trabalho / StockSense
          </span>

          <div className="row">
            <div>
              <strong>{user?.name}</strong>

              {' '}

              <span className="pill">
                {user?.role}
              </span>
            </div>

            <button
              onClick={logout}
              className="row"
            >
              <LogOut size={16} />
              Sair
            </button>
          </div>
        </header>

        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}