import type { ReactNode } from 'react';
import type { Product } from '../types';

import { money } from '../utils/format';
import StockBadge from './StockBadge';

interface Props {
  products: Product[];
  actions?: (product: Product) => ReactNode;
}

export default function ProductTable({
  products,
  actions
}: Props) {
  if (products.length === 0) {
    return (
      <p className="muted">
        Nenhum produto encontrado.
      </p>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Produto / SKU</th>
            <th>Categoria</th>
            <th>Preço</th>
            <th>Saldo</th>
            <th>Status</th>

            {actions && <th>Ações</th>}
          </tr>
        </thead>

        <tbody>
          {products.map(product => (
            <tr key={product.id}>
              <td>
                <strong>{product.name}</strong>

                <div className="muted">
                  {product.sku}
                </div>
              </td>

              <td>{product.categoryName}</td>

              <td>{money(product.price)}</td>

              <td>
                {product.quantity} / mín. {product.minStock}
              </td>

              <td>
                {product.active ? (
                  <StockBadge status={product.stockStatus} />
                ) : (
                  <span className="pill">
                    Inativo
                  </span>
                )}
              </td>

              {actions && (
                <td>
                  <div className="table-actions">
                    {actions(product)}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}