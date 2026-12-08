import { useState } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { useResource } from '../services/useResource';

import type { Category, Product } from '../types';

import Feedback from '../components/Feedback';
import ProductTable from '../components/ProductTable';

export default function Products() {
  const { token } = useAuth();

  const [search, setSearch] = useState('');
  const [active, setActive] = useState('');
  const [category, setCategory] = useState('');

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

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">CATÁLOGO</span>

        <h1>Produtos</h1>

        <p className="muted">
          Acompanhe seus produtos e preços.
        </p>
      </div>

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
        error={products.error || categories.error}
      />

      <section className="panel stack">
        <h2>Catálogo</h2>

        {products.data && (
          <ProductTable products={products.data} />
        )}
      </section>
    </>
  );
}