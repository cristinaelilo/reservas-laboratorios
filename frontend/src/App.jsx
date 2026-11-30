import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './guards/ProtectedRoute';

import Login from './pages/Login';

import AdminLayout from './layouts/AdminLayout';
import DocenteLayout from './layouts/DocenteLayout';
import EstudianteLayout from './layouts/EstudianteLayout';

import Laboratorios from './pages/admin/Laboratorios';
import Usuarios from './pages/admin/Usuarios';
import Horarios from './pages/admin/Horarios';
import Equipos from './pages/admin/Equipos';
import Bloqueos from './pages/admin/Bloqueos';
import Reservas from './pages/admin/Reservas';
import Notificaciones from './pages/Notificaciones';
import Calendario from './pages/Calendario';

import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/laboratorios"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <Laboratorios />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/usuarios"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <Usuarios />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/horarios"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <Horarios />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/equipos"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <Equipos />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/bloqueos"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <Bloqueos />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/reservas"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <Reservas />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/notificaciones"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <Notificaciones />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/calendario"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <Calendario />
              </ProtectedRoute>
            }
          />

          <Route
            path="/docente"
            element={
              <ProtectedRoute roles={['DOCENTE']}>
                <DocenteLayout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/docente/notificaciones"
            element={
              <ProtectedRoute roles={['DOCENTE']}>
                <Notificaciones />
              </ProtectedRoute>
            }
          />

          <Route
            path="/docente/calendario"
            element={
              <ProtectedRoute roles={['DOCENTE']}>
                <Calendario />
              </ProtectedRoute>
            }
          />

          <Route
            path="/estudiante"
            element={
              <ProtectedRoute roles={['ESTUDIANTE']}>
                <EstudianteLayout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/estudiante/notificaciones"
            element={
              <ProtectedRoute roles={['ESTUDIANTE']}>
                <Notificaciones />
              </ProtectedRoute>
            }
          />

          <Route
            path="/estudiante/calendario"
            element={
              <ProtectedRoute roles={['ESTUDIANTE']}>
                <Calendario />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;