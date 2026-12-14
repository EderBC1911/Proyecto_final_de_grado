require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    res.json({ ok: true, db: 'conectada' });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/usuarios', require('./routes/usuarios.routes'));
app.use('/api/laboratorios', require('./routes/laboratorios.routes'));
app.use('/api/mesas', require('./routes/mesas.routes'));
app.use('/api/equipos', require('./routes/equipos.routes'));
app.use('/api/elementos', require('./routes/elementos.routes'));
app.use('/api/reportes', require('./routes/reportes.routes'));
app.use('/api/observaciones', require('./routes/observaciones.routes'));
app.use('/api/prestamos', require('./routes/prestamos.routes'));
app.use('/api/horarios', require('./routes/horarios.routes'));
app.use('/api/aperturas', require('./routes/aperturas.routes'));

// Ruta no encontrada
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
