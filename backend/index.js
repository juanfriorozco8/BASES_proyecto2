const express        = require('express');
const session        = require('express-session');
const cors           = require('cors');
const pool           = require('./db/pool');

const authRoutes      = require('./routes/auth');
const productosRoutes = require('./routes/productos');
const clientesRoutes  = require('./routes/clientes');
const ventasRoutes    = require('./routes/ventas');
const reportesRoutes  = require('./routes/reportes');
const catalogosRoutes = require('./routes/catalogos');

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Middlewares ──────────────────────────────────────────────
app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json());

app.use(session({
  secret:            process.env.SESSION_SECRET || 'dev-secret',
  resave:            false,
  saveUninitialized: false,
  cookie: {
    secure:   false,   // true en producción con HTTPS
    httpOnly: true,
    maxAge:   1000 * 60 * 60 * 8, // 8 horas
  },
}));

// ── Rutas ────────────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/clientes',  clientesRoutes);
app.use('/api/ventas',    ventasRoutes);
app.use('/api/reportes',  reportesRoutes);
app.use('/api',           catalogosRoutes);

// ── Health check ─────────────────────────────────────────────
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'connected' });
  } catch {
    res.status(500).json({ status: 'error', db: 'disconnected' });
  }
});

// ── Error handler ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
