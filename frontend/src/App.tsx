import { useAuth } from './contexts/AuthContext';
import Login from './pages/Login';

export default function App() {
  const { user, logout } = useAuth();

  if (!user) {
    return <Login />;
  }

  return (
    <main className="preview">
      <h1>Olá, {user.name}!</h1>

      <p>Autenticação realizada com sucesso.</p>

      <button onClick={logout}>
        Sair
      </button>
    </main>
  );
}