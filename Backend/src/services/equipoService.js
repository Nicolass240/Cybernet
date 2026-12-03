const equipoRepository = require('../repositories/equipoRepository');

class EquipoService {
  async listarEquipos() {
    return await equipoRepository.obtenerTodos();
  }

  async crearEquipo(datos) {
    const codigo = datos.codigo?.trim().toUpperCase();
    if (!codigo) {
      throw new Error('El código del equipo es obligatorio');
    }

    const existente = await equipoRepository.buscarPorCodigo(codigo);
    if (existente) {
      throw new Error(`Ya existe un equipo con el código ${codigo}`);
    }

    return await equipoRepository.crear({
      codigo,
      ubicacion: datos.ubicacion || 'Zona A',
      precio: Number(datos.precio) || 1500,
      estado: datos.estado || 'disponible'
    });
  }

  async actualizarEquipo(id, datos) {
    const actualizado = await equipoRepository.actualizar(id, datos);
    if (!actualizado) {
      throw new Error('Equipo no encontrado');
    }
    return actualizado;
  }

  async eliminarEquipo(id) {
    const eliminado = await equipoRepository.eliminar(id);
    if (!eliminado) {
      throw new Error('Equipo no encontrado');
    }
    return eliminado;
  }
}

module.exports = new EquipoService();