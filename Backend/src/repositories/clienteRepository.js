const Cliente = require('../models/Cliente');

class ClienteRepository {
  async obtenerTodos() {
    return await Cliente.find().sort({ nombre: 1 });
  }

  async buscarPorCorreo(correo) {
    return await Cliente.findOne({ correo: correo.trim().toLowerCase() });
  }

  async crear(datos) {
    const cliente = new Cliente(datos);
    return await cliente.save();
  }

  async actualizar(id, datos) {
    return await Cliente.findByIdAndUpdate(id, datos, { new: true });
  }

  async eliminar(id) {
    return await Cliente.findByIdAndDelete(id);
  }
}

module.exports = new ClienteRepository();