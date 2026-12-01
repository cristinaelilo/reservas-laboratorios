const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { iniciarCronReservas } = require('./jobs/reservas.cron');

const authRoutes = require('./routes/auth.routes');

const laboratoriosRoutes = require('./routes/laboratorios.routes');

const solicitudesRoutes = require('./routes/solicitudes.routes');

const equiposRoutes = require('./routes/equipos.routes');

const disponibilidadRoutes = require('./routes/disponibilidad.routes');

const incidenciasRoutes = require('./routes/incidencias.routes');

const usuariosRoutes = require('./routes/usuarios.routes');

const horariosRoutes = require('./routes/horarios.routes');

const bloqueosRoutes = require('./routes/bloqueos.routes');

const notificacionesRoutes = require('./routes/notificaciones.routes');

const gestionReservasRoutes = require('./routes/gestionReservas.routes'); // Gestiona reservas del admin

const estReservasRoutes = require('./routes/reservas.routes'); // Gestiona reservas de estudiantes

const calendarioRoutes = require('./routes/calendario.routes');

const reportesRoutes = require('./routes/reportes.routes');

const app = express();

// Configuracion del servidor
app.use(cors());
app.use(express.json());

// Ruta para comprobar que el servidor funciona
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

// Rutas de autenticacion
app.use('/api/auth', authRoutes);

// Rutas de laboratorios
app.use('/api/laboratorios', laboratoriosRoutes);

// Rutas de solicitudes del Docente
app.use('/api/solicitudes', solicitudesRoutes);

// Rutas de equipos
app.use('/api/equipos', equiposRoutes);

// Rutas de disponibilidad
app.use('/api/disponibilidad', disponibilidadRoutes);

// Rutas de incidencias
app.use('/api/incidencias', incidenciasRoutes);

// Rutas de usuarios
app.use('/api/usuarios', usuariosRoutes);

// Rutas de horarios
app.use('/api/horarios', horariosRoutes);

// Rutas de bloqueos
app.use('/api/bloqueos', bloqueosRoutes);

// Rutas de notificaciones
app.use('/api/notificaciones', notificacionesRoutes);

// Rutas de gestion de reservas
app.use('/api/gestion-reservas', gestionReservasRoutes);

// Rutas de gestión de reservas (estudiantes)
app.use('/api/reservas', estReservasRoutes);

// Rutas del calendario semanal
app.use('/api/calendario', calendarioRoutes);

// Rutas de reportes del Admin
app.use('/api/reportes', reportesRoutes);

// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
  iniciarCronReservas();
});