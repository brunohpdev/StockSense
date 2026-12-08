import { useState } from 'react';
import type { FormEvent } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { api, errorMessage } from '../services/api';
import { useResource } from '../services/useResource';

import type { Product, Sale, SaleLine } from '../types';

import { money } from '../utils/format';
import Feedback from '../components/Feedback';

export default function Sales() {
  const { token } = useAuth();

  const products = useResource<Product[]>(
    '/products?active=true',
    token
  );

  const [productId, setProductId] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [cart, setCart] = useState<SaleLine[]>([]);

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const [sale, setSale] = useState<Sale | null>(null);

  const lookup = (id: number) =>
    products.data?.find(p => p.id === id);

  const total = cart.reduce(
    (sum, item) =>
      sum +
      (lookup(item.productId)?.price ?? 0) * item.quantity,
    0
  );

  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError('');
    setSale(null);

    const product = lookup(productId);

    const existing = cart.find(
      item => item.productId === productId
    );

    const combinedQuantity =
      quantity + (existing?.quantity ?? 0);

    if (
      !product ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      combinedQuantity > product.quantity ||
      combinedQuantity > 1000000
    ) {
      setError('Quantidade indisponível ou inválida.');
      return;
    }

    if (cart.length >= 100 && !existing) {
      setError('Limite de 100 produtos por venda.');
      return;
    }

    setCart(old =>
      existing
        ? old.map(item =>
            item.productId === productId
              ? {
                  ...item,
                  quantity: item.quantity + quantity
                }
              : item
          )
        : [...old, { productId, quantity }]
    );

    setQuantity(1);
  }

  async function checkout() {
    if (busy || !cart.length) return;

    setBusy(true);
    setError('');
    setSale(null);

    try {
      const response = await api<Sale>(
        '/sales',
        {
          token,
          method: 'POST',
          body: {
            items: cart
          }
        }
      );

      setSale(response);
      setCart([]);
      setProductId(0);

      products.reload();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">OPERAÇÕES</span>

        <h1>Nova venda</h1>

        <p className="muted">
          Monte o carrinho e registre a venda.
        </p>
      </div>

      <form className="panel stack" onSubmit={add}>
        <h2>Adicionar produto</h2>

        <div className="form-grid">
          <label>
            Produto

            <select
              disabled={busy}
              required
              value={productId || ''}
              onChange={e =>
                setProductId(Number(e.target.value))
              }
            >
              <option value="">Selecione</option>

              {products.data
                ?.filter(p => p.quantity > 0)
                .map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} - {money(p.price)}
                    {' - '}
                    {p.quantity} un.
                  </option>
                ))}
            </select>
          </label>

          <label>
            Quantidade

            <input
              disabled={busy}
              required
              type="number"
              min="1"
              max="1000000"
              step="1"
              value={quantity}
              onChange={e =>
                setQuantity(Number(e.target.value))
              }
            />
          </label>

          <button
            className="primary"
            disabled={busy}
          >
            Adicionar
          </button>
        </div>
      </form>

      <Feedback
        loading={products.loading}
        error={error || products.error}
      />

      {sale && (
        <p className="notice">
          Venda #{sale.id} registrada com sucesso.
          Total: {money(sale.total)}.
        </p>
      )}

      <section className="panel stack">
        <h2>Carrinho</h2>

        {!cart.length ? (
          <p className="muted">
            O carrinho está vazio.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Quantidade</th>
                  <th>Preço estimado</th>
                  <th>Subtotal</th>
                  <th>Ação</th>
                </tr>
              </thead>

              <tbody>
                {cart.map(item => (
                  <tr key={item.productId}>
                    <td>
                      {lookup(item.productId)?.name
                        ?? `Produto ${item.productId}`}
                    </td>

                    <td>{item.quantity}</td>

                    <td>
                      {money(
                        lookup(item.productId)?.price ?? 0
                      )}
                    </td>

                    <td>
                      {money(
                        (lookup(item.productId)?.price ?? 0)
                        * item.quantity
                      )}
                    </td>

                    <td>
                      <button
                        disabled={busy}
                        onClick={() =>
                          setCart(old =>
                            old.filter(
                              x => x.productId !== item.productId
                            )
                          )
                        }
                      >
                        Remover
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="row between">
          <div>
            <span className="muted">
              Total estimado
            </span>

            <div className="metric">
              {money(total)}
            </div>
          </div>

          <button
            className="primary"
            disabled={busy || !cart.length}
            onClick={() => void checkout()}
          >
            {busy
              ? 'Registrando...'
              : 'Finalizar venda'}
          </button>
        </div>

        <p className="muted">
          O servidor valida o estoque, calcula o total
          final e reduz o saldo automaticamente.
        </p>
      </section>
    </>
  );
}