import {
  Navigate,
  Route,
  Routes
} from 'react-router-dom';

import { useAuth } from './contexts/AuthContext';

import AppLayout from './layouts/AppLayout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import Products from './pages/Products';
import Stock from './pages/Stock';
import Alerts from './pages/Alerts';
import Sales from './pages/Sales';
import SalesHistory from './pages/SalesHistory';
import Users from './pages/Users';

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user
            ? <Navigate to="/" replace />
            : <Login />
        }
      />

      <Route
        element={
          user
            ? <AppLayout />
            : <Navigate to="/login" replace />
        }
      >
        <Route path="/" element={<Dashboard />} />

        <Route
          path="/categorias"
          element={<Categories />}
        />

        <Route
          path="/produtos"
          element={<Products />}
        />

        <Route
          path="/estoque"
          element={<Stock />}
        />

        <Route
          path="/alertas"
          element={<Alerts />}
        />

        <Route
          path="/vendas"
          element={<Sales />}
        />

        <Route
          path="/historico"
          element={<SalesHistory />}
        />

        <Route
          path="/usuarios"
          element={
            user?.role === 'ADMIN'
              ? <Users />
              : <Navigate to="/" replace />
          }
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}