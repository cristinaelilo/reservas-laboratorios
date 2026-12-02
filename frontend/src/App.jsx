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
import Reportes from './pages/admin/Reportes';

import Notificaciones from './pages/Notificaciones';
import Calendario from './pages/Calendario';

import SolicitarLaboratorio from './pages/docente/SolicitarLaboratorio';
import MisSolicitudes from './pages/docente/MisSolicitudes';
import LaboratoriosDocente from './pages/docente/Laboratorios';

import ReportarIncidencia from './pages/Incidencias/ReportarIncidencia';
import GestionIncidencias from './pages/Incidencias/GestionIncidencias';

import NuevaReserva from './pages/estudiante/NuevaReserva';
import MisReservas from './pages/estudiante/MisReservas';
import LaboratoriosEstudiante from './pages/LaboratoriosEstudiante';

import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          {/* Rutas generales */}

          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          {/* Rutas del administrador */}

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
            path="/admin/incidencias"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <GestionIncidencias />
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
            path="/admin/reportes"
            element={
              <ProtectedRoute roles={['ADMIN']}>
                <Reportes />
              </ProtectedRoute>
            }
          />

          {/* Rutas del docente */}

          <Route
            path="/docente"
            element={
              <ProtectedRoute roles={['DOCENTE']}>
                <DocenteLayout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/docente/solicitar"
            element={
              <ProtectedRoute roles={['DOCENTE']}>
                <SolicitarLaboratorio />
              </ProtectedRoute>
            }
          />

          <Route
            path="/docente/laboratorios"
            element={
              <ProtectedRoute roles={['DOCENTE']}>
                <LaboratoriosDocente />
              </ProtectedRoute>
            }
          />

          <Route
            path="/docente/mis-solicitudes"
            element={
              <ProtectedRoute roles={['DOCENTE']}>
                <MisSolicitudes />
              </ProtectedRoute>
            }
          />

          <Route
            path="/docente/incidencias"
            element={
              <ProtectedRoute roles={['DOCENTE']}>
                <ReportarIncidencia />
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

          {/* Rutas del estudiante */}

          <Route
            path="/estudiante"
            element={
              <ProtectedRoute roles={['ESTUDIANTE']}>
                <EstudianteLayout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/estudiante/laboratorios"
            element={
              <ProtectedRoute roles={['ESTUDIANTE']}>
                <LaboratoriosEstudiante />
              </ProtectedRoute>
            }
          />

          <Route
            path="/estudiante/reservas"
            element={
              <ProtectedRoute roles={['ESTUDIANTE']}>
                <NuevaReserva />
              </ProtectedRoute>
            }
          />

          <Route
            path="/estudiante/mis-reservas"
            element={
              <ProtectedRoute roles={['ESTUDIANTE']}>
                <MisReservas />
              </ProtectedRoute>
            }
          />

          <Route
            path="/estudiante/incidencias"
            element={
              <ProtectedRoute roles={['ESTUDIANTE']}>
                <ReportarIncidencia />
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

          {/* Ruta no encontrada */}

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