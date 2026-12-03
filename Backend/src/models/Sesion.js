const mongoose = require('mongoose');

const sesionSchema = new mongoose.Schema(
  {
    clienteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Cliente' },
    cliente: { type: String, required: true, trim: true },
    equipo: { type: String, required: true, trim: true },
    fecha: { type: String, required: true },
    duracion: { type: String, default: '0 min' },
    minutos: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    estado: {
      type: String,
      enum: ['activa', 'pendiente_cobro', 'cobrada'],
      default: 'activa'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Sesion', sesionSchema);