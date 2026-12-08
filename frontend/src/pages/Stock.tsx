import { useState } from 'react';
import type { FormEvent } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { api, errorMessage } from '../services/api';
import { useResource } from '../services/useResource';

import type {
  Product,
  Movement,
  MovementInput
} from '../types';

import { dateTime } from '../utils/format';
import Feedback from '../components/Feedback';

const empty: MovementInput = {
  productId: 0,
  kind: 'IN',
  quantity: 1,
  reason: ''
};

const labels = {
  IN: 'Entrada',
  OUT: 'Saída',
  SALE: 'Venda'
};

export default function Stock() {
  const { token } = useAuth();

  const products = useResource<Product[]>(
    '/products',
    token
  );

  const [filter, setFilter] = useState('');

  const movements = useResource<Movement[]>(
    `/stock/movements${filter ? '?productId=' + filter : ''}`,
    token
  );

  const [form, setForm] =
    useState<MovementInput>(empty);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const selected = products.data?.find(
    p => p.id === form.productId
  );

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy(true);
    setError('');
    setNotice('');

    try {
      const response = await api<Movement>(
        '/stock/movements',
        {
          token,
          method: 'POST',
          body: form
        }
      );

      setForm(empty);

      products.reload();
      movements.reload();

      setNotice(
        `Movimentação registrada. Novo saldo: ${response.balance}.`
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">INVENTÁRIO</span>

        <h1>Movimentações de estoque</h1>

        <p className="muted">
          Registre entradas e saídas manuais.
        </p>
      </div>

      <form className="panel stack" onSubmit={save}>
        <h2>Nova movimentação</h2>

        <div className="form-grid">
          <label>
            Tipo

            <select
              value={form.kind}
              onChange={e =>
                setForm({
                  ...form,
                  kind: e.target.value as MovementInput['kind'],
                  productId: 0
                })
              }
            >
              <option value="IN">Entrada</option>
              <option value="OUT">Saída</option>
            </select>
          </label>

          <label>
            Produto

            <select
              required
              value={form.productId || ''}
              onChange={e =>
                setForm({
                  ...form,
                  productId: Number(e.target.value)
                })
              }
            >
              <option value="">Selecione</option>

              {products.data
                ?.filter(p => form.kind === 'OUT' || p.active)
                .map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.quantity} un.)
                  </option>
                ))}
            </select>
          </label>

          <label>
            Quantidade

            <input
              required
              type="number"
              min="1"
              max={
                form.kind === 'OUT' && selected
                  ? Math.min(selected.quantity, 1000000)
                  : 1000000
              }
              step="1"
              value={form.quantity}
              onChange={e =>
                setForm({
                  ...form,
                  quantity: Number(e.target.value)
                })
              }
            />
          </label>

          <label>
            Motivo

            <input
              required
              maxLength={250}
              value={form.reason}
              onChange={e =>
                setForm({
                  ...form,
                  reason: e.target.value
                })
              }
            />
          </label>
        </div>

        <div>
          <button
            className="primary"
            disabled={busy}
          >
            Registrar movimentação
          </button>
        </div>
      </form>

      <Feedback
        loading={products.loading || movements.loading}
        error={error || products.error || movements.error}
      />

      {notice && (
        <p className="notice">{notice}</p>
      )}

      <section className="panel stack">
        <div className="row between">
          <h2>Histórico recente</h2>

          <label>
            Filtrar produto

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="">Todos</option>

              {products.data?.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {movements.data?.length === 0 && (
          <p className="muted">
            Nenhuma movimentação.
          </p>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Produto</th>
                <th>Tipo</th>
                <th>Quantidade</th>
                <th>Saldo</th>
                <th>Motivo</th>
              </tr>
            </thead>

            <tbody>
              {movements.data?.map(m => (
                <tr key={m.id}>
                  <td>{dateTime(m.createdAt)}</td>
                  <td>{m.productName}</td>
                  <td>{labels[m.kind]}</td>
                  <td>{m.quantity}</td>
                  <td>{m.balance}</td>
                  <td>{m.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}