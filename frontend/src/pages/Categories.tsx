import { useState } from 'react';
import type { FormEvent } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { api, errorMessage } from '../services/api';
import { useResource } from '../services/useResource';

import type { Category, CategoryInput } from '../types';

import Feedback from '../components/Feedback';

const empty = {
  name: '',
  description: ''
};

export default function Categories() {
  const { token, user } = useAuth();

  const resource =
    useResource<Category[]>('/categories', token);

  const [form, setForm] =
    useState<CategoryInput>(empty);

  const [editing, setEditing] =
    useState<number | null>(null);

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  function reset() {
    setEditing(null);
    setForm(empty);
  }

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await api<Category>(
        editing === null
          ? '/categories'
          : `/categories/${editing}`,
        {
          token,
          method: editing === null ? 'POST' : 'PUT',
          body: form
        }
      );

      reset();
      resource.reload();

      setNotice('Categoria salva.');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!window.confirm('Excluir esta categoria?')) {
      return;
    }

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await api(`/categories/${id}`, {
        token,
        method: 'DELETE'
      });

      if (editing === id) {
        reset();
      }

      resource.reload();

      setNotice('Categoria excluída.');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">CADASTROS</span>

        <h1>Categorias</h1>

        <p className="muted">
          Organize os produtos por grupo.
        </p>
      </div>

      {user?.role === 'ADMIN' && (
        <form className="panel stack" onSubmit={save}>
          <h2>
            {editing === null
              ? 'Nova categoria'
              : 'Editar categoria'}
          </h2>

          <div className="form-grid">
            <label>
              Nome

              <input
                required
                maxLength={100}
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
              Descrição

              <input
                maxLength={500}
                value={form.description}
                onChange={e =>
                  setForm({
                    ...form,
                    description: e.target.value
                  })
                }
              />
            </label>
          </div>

          <div className="row">
            <button
              className="primary"
              disabled={busy}
            >
              Salvar
            </button>

            {editing !== null && (
              <button type="button" onClick={reset}>
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}

      <Feedback
        loading={resource.loading}
        error={error || resource.error}
      />

      {notice && (
        <p className="notice">{notice}</p>
      )}

      <section className="panel stack">
        <h2>Categorias cadastradas</h2>

        {resource.data?.length === 0 && (
          <p className="muted">
            Nenhuma categoria cadastrada.
          </p>
        )}

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>Descrição</th>

                {user?.role === 'ADMIN' && (
                  <th>Ações</th>
                )}
              </tr>
            </thead>

            <tbody>
              {resource.data?.map(category => (
                <tr key={category.id}>
                  <td>{category.name}</td>

                  <td>
                    {category.description || '—'}
                  </td>

                  {user?.role === 'ADMIN' && (
                    <td>
                      <div className="table-actions">
                        <button
                          disabled={busy}
                          onClick={() => {
                            setEditing(category.id);

                            setForm({
                              name: category.name,
                              description:
                                category.description || ''
                            });

                            setNotice('');
                            setError('');
                          }}
                        >
                          Editar
                        </button>

                        <button
                          className="danger"
                          disabled={busy}
                          onClick={() =>
                            void remove(category.id)
                          }
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}