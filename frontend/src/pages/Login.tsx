import { useState } from 'react';
import type { FormEvent } from 'react';
import { Boxes } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { errorMessage } from '../services/api';

export default function Login() {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy(true);
    setError('');

    try {
      await login(email.trim(), password);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <section className="login-brand">
        <div className="brand">
          <Boxes size={36} />
          StockSense
        </div>

        <span className="eyebrow">
          GESTÃO EMPRESARIAL
        </span>

        <h1>
          Controle seu estoque.
          Decida com confiança.
        </h1>

        <p>
          Produtos, movimentações e vendas em um só lugar.
        </p>
      </section>

      <section className="login-main">
        <form className="panel" onSubmit={submit}>
          <span className="eyebrow">
            ACESSO AO SISTEMA
          </span>

          <h1>Bem-vindo</h1>

          <p className="muted">
            Entre com suas credenciais.
          </p>

          <label>
            E-mail
            <input
              type="email"
              placeholder="seu@email.com"
              autoComplete="username"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </label>

          <label>
            Senha
            <input
              type="password"
              placeholder="Digite sua senha"
              autoComplete="current-password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </label>

          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}

          <button
            className="primary"
            disabled={busy}
          >
            {busy ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </section>
    </main>
  );
}