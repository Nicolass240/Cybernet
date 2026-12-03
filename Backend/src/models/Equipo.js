const mongoose = require('mongoose');

const equipoSchema = new mongoose.Schema(
  {
    codigo: { type: String, required: true, unique: true, trim: true },
    ubicacion: { type: String, default: 'Zona A', trim: true },
    precio: { type: Number, required: true, default: 1500 },
    estado: {
      type: String,
      enum: ['disponible', 'ocupado', 'reservado', 'deshabilitado'],
      default: 'disponible'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Equipo', equipoSchema);