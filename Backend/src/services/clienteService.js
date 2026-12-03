const clienteRepository = require('../repositories/clienteRepository');

class ClienteService {
  async listarClientes() {
    return await clienteRepository.obtenerTodos();
  }

  async crearCliente(datos) {
    const nombre = datos.nombre?.trim();
    const correo = datos.correo?.trim().toLowerCase();

    if (!nombre || !correo) {
      throw new Error('El nombre y el correo del cliente son obligatorios');
    }

    const existente = await clienteRepository.buscarPorCorreo(correo);
    if (existente) {
      throw new Error('Ya existe un cliente con ese correo');
    }

    return await clienteRepository.crear({ nombre, correo });
  }

  async actualizarCliente(id, datos) {
    const actualizado = await clienteRepository.actualizar(id, datos);
    if (!actualizado) {
      throw new Error('Cliente no encontrado');
    }
    return actualizado;
  }

  async eliminarCliente(id) {
    const eliminado = await clienteRepository.eliminar(id);
    if (!eliminado) {
      throw new Error('Cliente no encontrado');
    }
    return eliminado;
  }
}

module.exports = new ClienteService();