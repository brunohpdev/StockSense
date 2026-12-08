import { useState } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { useResource } from '../services/useResource';

import type { Sale } from '../types';

import { money, dateTime } from '../utils/format';
import Feedback from '../components/Feedback';

interface DetailProps {
  id: number;
  token: string;
  close: () => void;
}

function SaleDetail({
  id,
  token,
  close
}: DetailProps) {
  const resource = useResource<Sale>(
    `/sales/${id}`,
    token
  );

  return (
    <section className="panel stack">
      <div className="row between">
        <h2>Detalhes da venda #{id}</h2>

        <button onClick={close}>
          Fechar
        </button>
      </div>

      <Feedback
        loading={resource.loading}
        error={resource.error}
      />

      {resource.data && (
        <>
          <p>
            {dateTime(resource.data.createdAt)}
            {' - '}
            {money(resource.data.total)}
          </p>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Quantidade</th>
                  <th>Preço unitário</th>
                  <th>Subtotal</th>
                </tr>
              </thead>

              <tbody>
                {resource.data.items.map(item => (
                  <tr key={item.productId}>
                    <td>{item.productName}</td>
                    <td>{item.quantity}</td>
                    <td>{money(item.unitPrice)}</td>
                    <td>{money(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

export default function SalesHistory() {
  const { token } = useAuth();

  const resource = useResource<Sale[]>(
    '/sales',
    token
  );

  const [id, setId] = useState<number | null>(null);

  return (
    <>
      <div className="row between">
        <div className="page-title">
          <span className="eyebrow">RELATÓRIOS</span>

          <h1>Histórico de vendas</h1>

          <p className="muted">
            Consulte as últimas 100 vendas.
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

      <section className="panel stack">
        {resource.data?.length === 0 && (
          <p className="muted">
            Nenhuma venda registrada.
          </p>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Venda</th>
                <th>Data</th>
                <th>Itens</th>
                <th>Total</th>
                <th>Ação</th>
              </tr>
            </thead>

            <tbody>
              {resource.data?.map(sale => (
                <tr key={sale.id}>
                  <td>#{sale.id}</td>

                  <td>
                    {dateTime(sale.createdAt)}
                  </td>

                  <td>
                    {sale.items.reduce(
                      (sum, item) => sum + item.quantity,
                      0
                    )}
                  </td>

                  <td>{money(sale.total)}</td>

                  <td>
                    <button onClick={() => setId(sale.id)}>
                      Detalhes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {id !== null && (
        <SaleDetail
          key={id}
          id={id}
          token={token}
          close={() => setId(null)}
        />
      )}
    </>
  );
}