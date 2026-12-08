import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from 'recharts';

import {
  Package,
  AlertTriangle,
  ShoppingCart,
  Wallet
} from 'lucide-react';

import { useAuth } from '../contexts/AuthContext';
import { useResource } from '../services/useResource';

import type { DashboardData } from '../types';

import { money } from '../utils/format';
import Feedback from '../components/Feedback';
import StockBadge from '../components/StockBadge';

export default function Dashboard() {
  const { token } = useAuth();

  const { data, loading, error, reload } =
    useResource<DashboardData>('/dashboard', token);

  const metrics = data
    ? [
        {
          name: 'Faturamento do mês',
          value: money(data.monthlyRevenue),
          icon: Wallet
        },
        {
          name: 'Vendas do mês',
          value: data.monthlySales,
          icon: ShoppingCart
        },
        {
          name: 'Produtos ativos',
          value: data.activeProducts,
          icon: Package
        },
        {
          name: 'Estoque baixo',
          value: data.lowStockProducts,
          icon: AlertTriangle
        }
      ]
    : [];

  return (
    <>
      <div className="row between">
        <div className="page-title">
          <span className="eyebrow">
            VISÃO GERAL
          </span>

          <h1>Dashboard</h1>

          <p className="muted">
            Indicadores reais do mês corrente.
          </p>
        </div>

        <button onClick={reload}>
          Atualizar
        </button>
      </div>

      <Feedback loading={loading} error={error} />

      {data && (
        <>
          <div className="grid">
            {metrics.map(({ name, value, icon: Icon }) => (
              <section key={name} className="panel stack">
                <Icon
                  className="metric-icon"
                  size={22}
                />

                <p className="muted">{name}</p>

                <div className="metric">{value}</div>
              </section>
            ))}
          </div>

          <section className="panel stack">
            <h2>Faturamento diário</h2>

            <div className="chart">
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <AreaChart data={data.dailyRevenue}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="date"
                    tickFormatter={v => String(v).slice(8)}
                  />

                  <YAxis width={75} />

                  <Tooltip
                    formatter={v => money(Number(v ?? 0))}
                  />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name="Receita"
                    stroke="#2563eb"
                    fill="#c6dcff"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="panel stack">
            <h2>Alertas de reposição</h2>

            {!data.alerts.length ? (
              <p className="muted">
                Nenhum alerta no momento.
              </p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Saldo</th>
                      <th>Mínimo</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.alerts.map(p => (
                      <tr key={p.id}>
                        <td>{p.name}</td>
                        <td>{p.quantity}</td>
                        <td>{p.minStock}</td>

                        <td>
                          <StockBadge status={p.stockStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}