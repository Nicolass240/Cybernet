const Sesion = require('../models/Sesion');

class SesionRepository {
  async obtenerTodas() {
    return await Sesion.find().sort({ createdAt: -1 });
  }

  async crear(datos) {
    const sesion = new Sesion(datos);
    return await sesion.save();
  }

  async actualizar(id, datos) {
    return await Sesion.findByIdAndUpdate(id, datos, { new: true });
  }
}

module.exports = new SesionRepository();