import { useState } from 'react';
import type { FormEvent } from 'react';

import { useAuth } from '../contexts/AuthContext';
import { api, errorMessage } from '../services/api';
import { useResource } from '../services/useResource';

import type { User, UserInput, Role } from '../types';

import Feedback from '../components/Feedback';

const empty: UserInput = {
  name: '',
  email: '',
  password: '',
  role: 'OPERATOR'
};

export default function Users() {
  const { token } = useAuth();

  const resource = useResource<User[]>(
    '/users',
    token
  );

  const [form, setForm] = useState<UserInput>(empty);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError('');
    setNotice('');

    if (
      new TextEncoder().encode(form.password).length > 72
    ) {
      setError('A senha deve ter no máximo 72 bytes.');
      return;
    }

    setBusy(true);

    try {
      await api<User>('/users', {
        token,
        method: 'POST',
        body: form
      });

      setForm(empty);

      setNotice('Usuário criado.');

      resource.reload();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="page-title">
        <span className="eyebrow">
          ADMINISTRAÇÃO
        </span>

        <h1>Usuários</h1>

        <p className="muted">
          Cadastre operadores e administradores.
        </p>
      </div>

      <form className="panel stack" onSubmit={save}>
        <h2>Novo usuário</h2>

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
            E-mail

            <input
              type="email"
              required
              maxLength={160}
              value={form.email}
              onChange={e =>
                setForm({
                  ...form,
                  email: e.target.value
                })
              }
            />
          </label>

          <label>
            Senha inicial

            <input
              type="password"
              autoComplete="new-password"
              required
              minLength={10}
              maxLength={72}
              value={form.password}
              onChange={e =>
                setForm({
                  ...form,
                  password: e.target.value
                })
              }
            />
          </label>

          <label>
            Perfil

            <select
              value={form.role}
              onChange={e =>
                setForm({
                  ...form,
                  role: e.target.value as Role
                })
              }
            >
              <option value="OPERATOR">
                Operador
              </option>

              <option value="ADMIN">
                Administrador
              </option>
            </select>
          </label>
        </div>

        <div>
          <button
            className="primary"
            disabled={busy}
          >
            Cadastrar usuário
          </button>
        </div>
      </form>

      <Feedback
        loading={resource.loading}
        error={error || resource.error}
      />

      {notice && (
        <p className="notice">{notice}</p>
      )}

      <section className="panel stack">
        <h2>Usuários cadastrados</h2>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nome</th>
                <th>E-mail</th>
                <th>Perfil</th>
              </tr>
            </thead>

            <tbody>
              {resource.data?.map(user => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>

                  <td>
                    <span className="pill">
                      {user.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}