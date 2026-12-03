require('dotenv').config();
const express = require('express');
const cors = require('cors');
const conectarDB = require('./db');
const equipoRoutes = require('./routes/equipoRoutes');
const clienteRoutes = require('./routes/clienteRoutes');
const sesionRoutes = require('./routes/sesionRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, mensaje: 'Servidor Cybernet activo' });
});

app.use('/api/equipos', equipoRoutes);
app.use('/api/clientes', clienteRoutes);
app.use('/api/sesiones', sesionRoutes);

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
  try {
    await conectarDB();
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor:', error.message);
  }
}

iniciarServidor();