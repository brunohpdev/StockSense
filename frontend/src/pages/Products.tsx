import { useState } from 'react';
import type { FormEvent } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { useResource } from '../services/useResource';
import { api, errorMessage } from '../services/api';

import type {
  Category,
  Product,
  ProductInput
} from '../types';

import Feedback from '../components/Feedback';
import ProductTable from '../components/ProductTable';

const empty: ProductInput = {
  name: '',
  sku: '',
  categoryId: 0,
  price: 0,
  minStock: 0
};

export default function Products() {
  const { token, user } = useAuth();

  const [search, setSearch] = useState('');
  const [active, setActive] = useState('');
  const [category, setCategory] = useState('');

  const [form, setForm] = useState<ProductInput>(empty);

  const [editing, setEditing] =
    useState<number | null>(null);

  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const admin = user?.role === 'ADMIN';

  const params = new URLSearchParams();

  if (search.trim()) {
    params.set('search', search.trim());
  }

  if (active) {
    params.set('active', active);
  }

  if (category) {
    params.set('categoryId', category);
  }

  const products = useResource<Product[]>(
    `/products?${params}`,
    token
  );

  const categories = useResource<Category[]>(
    '/categories',
    token
  );

  function reset() {
    setForm(empty);
    setEditing(null);
    setShow(false);
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError('');
    setNotice('');
    setBusy(true);

    try {
      await api<Product>(
        editing === null
          ? '/products'
          : `/products/${editing}`,
        {
          token,
          method: editing === null ? 'POST' : 'PUT',
          body: form
        }
      );

      reset();
      products.reload();

      setNotice('Produto salvo.');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function toggle(product: Product) {
    const confirmed = window.confirm(
      product.active
        ? 'Inativar este produto?'
        : 'Reativar este produto?'
    );

    if (!confirmed) return;

    setError('');
    setNotice('');
    setBusy(true);

    try {
      await api<Product>(
        product.active
          ? `/products/${product.id}`
          : `/products/${product.id}/activate`,
        {
          token,
          method: product.active ? 'DELETE' : 'PUT'
        }
      );

      products.reload();

      setNotice('Situação atualizada.');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function edit(product: Product) {
    setEditing(product.id);

    setForm({
      name: product.name,
      sku: product.sku,
      categoryId: product.categoryId,
      price: product.price,
      minStock: product.minStock
    });

    setShow(true);
    setNotice('');
    setError('');
  }

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">CATÁLOGO</span>

        <h1>Produtos</h1>

        <p className="muted">
          Gerencie seu catálogo de produtos.
        </p>
      </div>

      {admin && (
        <div className="row">
          <button
            className="primary"
            onClick={() => {
              reset();
              setShow(true);
            }}
          >
            + Novo produto
          </button>
        </div>
      )}

      {admin && show && (
        <form className="panel stack" onSubmit={save}>
          <h2>
            {editing === null
              ? 'Cadastrar produto'
              : 'Editar produto'}
          </h2>

          <div className="form-grid">
            <label>
              Nome

              <input
                required
                maxLength={120}
                value={form.name}
                onChange={e =>
                  setForm({
                    ...form,
                    name: e.target.value
                  })
                }
              />
            </label>

            <label>
              SKU

              <input
                required
                maxLength={60}
                value={form.sku}
                onChange={e =>
                  setForm({
                    ...form,
                    sku: e.target.value
                  })
                }
              />
            </label>

            <label>
              Categoria

              <select
                required
                value={form.categoryId || ''}
                onChange={e =>
                  setForm({
                    ...form,
                    categoryId: Number(e.target.value)
                  })
                }
              >
                <option value="">Selecione</option>

                {categories.data?.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Preço (R$)

              <input
                type="number"
                min="0.01"
                max="9999999999.99"
                step="0.01"
                required
                value={form.price}
                onChange={e =>
                  setForm({
                    ...form,
                    price: Number(e.target.value)
                  })
                }
              />
            </label>

            <label>
              Estoque mínimo

              <input
                type="number"
                min="0"
                max="1000000000"
                step="1"
                required
                value={form.minStock}
                onChange={e =>
                  setForm({
                    ...form,
                    minStock: Number(e.target.value)
                  })
                }
              />
            </label>
          </div>

          <p className="muted">
            O saldo será atualizado pelas movimentações.
          </p>

          <div className="row">
            <button
              className="primary"
              disabled={busy}
            >
              Salvar
            </button>

            <button type="button" onClick={reset}>
              Cancelar
            </button>
          </div>
        </form>
      )}

      <section className="panel form-grid">
        <label>
          Pesquisar

          <input
            placeholder="Nome ou SKU"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </label>

        <label>
          Categoria

          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="">Todas</option>

            {categories.data?.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Situação

          <select
            value={active}
            onChange={e => setActive(e.target.value)}
          >
            <option value="">Todos</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>
        </label>
      </section>

      <Feedback
        loading={products.loading || categories.loading}
        error={error || products.error || categories.error}
      />

      {notice && (
        <p className="notice">{notice}</p>
      )}

      <section className="panel stack">
        <h2>Catálogo</h2>

        {products.data && (
          <ProductTable
            products={products.data}
            actions={
              admin
                ? product => (
                    <>
                      <button
                        disabled={busy}
                        onClick={() => edit(product)}
                      >
                        Editar
                      </button>

                      <button
                        disabled={busy}
                        className={
                          product.active ? 'danger' : ''
                        }
                        onClick={() => void toggle(product)}
                      >
                        {product.active
                          ? 'Inativar'
                          : 'Reativar'}
                      </button>
                    </>
                  )
                : undefined
            }
          />
        )}
      </section>
    </>
  );
}