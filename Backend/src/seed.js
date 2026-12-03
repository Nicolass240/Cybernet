require('dotenv').config();
const conectarDB = require('./db');
const Equipo = require('./models/Equipo');
const Cliente = require('./models/Cliente');
const Sesion = require('./models/Sesion');

async function poblar() {
  await conectarDB();

  const equiposIniciales = [
    { codigo: 'PC-01', ubicacion: 'Zona A', precio: 1500, estado: 'disponible' },
    { codigo: 'PC-02', ubicacion: 'Zona A', precio: 1500, estado: 'disponible' },
    { codigo: 'PC-03', ubicacion: 'Zona B', precio: 1500, estado: 'reservado' },
    { codigo: 'PC-04', ubicacion: 'Zona B', precio: 1000, estado: 'deshabilitado' },
    { codigo: 'PC-05', ubicacion: 'Zona C', precio: 1500, estado: 'disponible' },
    { codigo: 'PC-06', ubicacion: 'Zona C', precio: 1500, estado: 'disponible' }
  ];

  const clientesIniciales = [
    { nombre: 'Juan Pérez', correo: 'juan.perez@email.com' },
    { nombre: 'María González', correo: 'maria.g@email.com' }
  ];

  for (const eq of equiposIniciales) {
    await Equipo.updateOne({ codigo: eq.codigo }, { $setOnInsert: eq }, { upsert: true });
  }

  for (const cl of clientesIniciales) {
    await Cliente.updateOne({ correo: cl.correo }, { $setOnInsert: cl }, { upsert: true });
  }

  const totalSesiones = await Sesion.countDocuments();
  if (totalSesiones === 0) {
    await Sesion.insertMany([
      {
        cliente: 'Juan Pérez',
        equipo: 'PC-01',
        fecha: '2026-09-13',
        duracion: '2 hrs',
        minutos: 120,
        total: 3000,
        estado: 'cobrada'
      },
      {
        cliente: 'María González',
        equipo: 'PC-03',
        fecha: '2026-09-13',
        duracion: '1 hr',
        minutos: 60,
        total: 1500,
        estado: 'cobrada'
      }
    ]);
  }

  console.log('Base de datos poblada correctamente');
  process.exit(0);
}

poblar().catch(err => {
  console.error('Error al poblar:', err);
  process.exit(1);
});