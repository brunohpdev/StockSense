import { Link } from 'react-router-dom';

import { useAuth } from '../contexts/AuthContext';
import { useResource } from '../services/useResource';

import type { Product } from '../types';

import Feedback from '../components/Feedback';
import StockBadge from '../components/StockBadge';

export default function Alerts() {
  const { token } = useAuth();

  const resource = useResource<Product[]>(
    '/stock/alerts',
    token
  );

  return (
    <>
      <div className="row between">
        <div className="page-title">
          <span className="eyebrow">REPOSIÇÃO</span>

          <h1>Alertas de estoque</h1>

          <p className="muted">
            Produtos ativos com saldo igual ou abaixo do mínimo.
          </p>
        </div>

        <button onClick={resource.reload}>
          Atualizar
        </button>
      </div>

      <Feedback
        loading={resource.loading}
        error={resource.error}
      />

      {resource.data && (
        <section className="panel stack">
          <h2>
            {resource.data.length} produto(s) em alerta
          </h2>

          {!resource.data.length ? (
            <p className="notice">
              Todos os produtos ativos estão acima do mínimo.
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
                    <th>Ação</th>
                  </tr>
                </thead>

                <tbody>
                  {resource.data.map(product => (
                    <tr key={product.id}>
                      <td>{product.name}</td>
                      <td>{product.quantity}</td>
                      <td>{product.minStock}</td>

                      <td>
                        <StockBadge
                          status={product.stockStatus}
                        />
                      </td>

                      <td>
                        <Link
                          to="/estoque"
                          className="eyebrow"
                        >
                          Repor estoque
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </>
  );
}