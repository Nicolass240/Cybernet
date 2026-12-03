const Equipo = require('../models/Equipo');

class EquipoRepository {
  async obtenerTodos() {
    return await Equipo.find().sort({ codigo: 1 });
  }

  async buscarPorCodigo(codigo) {
    return await Equipo.findOne({ codigo: codigo.toUpperCase() });
  }

  async crear(datos) {
    const equipo = new Equipo(datos);
    return await equipo.save();
  }

  async actualizar(id, datos) {
    return await Equipo.findByIdAndUpdate(id, datos, { new: true });
  }

  async eliminar(id) {
    return await Equipo.findByIdAndDelete(id);
  }
}

module.exports = new EquipoRepository();