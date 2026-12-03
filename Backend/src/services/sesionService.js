const sesionRepository = require('../repositories/sesionRepository');
const equipoRepository = require('../repositories/equipoRepository');

class SesionService {
  async listarSesiones() {
    return await sesionRepository.obtenerTodas();
  }

  async iniciarSesion(datos) {
    const codigoEquipo = datos.equipo?.trim().toUpperCase();
    const clienteNombre = datos.cliente?.trim();

    if (!codigoEquipo || !clienteNombre) {
      throw new Error('Debes indicar el equipo y el cliente');
    }

    const equipo = await equipoRepository.buscarPorCodigo(codigoEquipo);
    if (!equipo || equipo.estado !== 'disponible') {
      throw new Error(`El equipo ${codigoEquipo} no está disponible`);
    }

    await equipoRepository.actualizar(equipo._id, { estado: 'ocupado' });

    const hoy = new Date().toISOString().slice(0, 10);
    return await sesionRepository.crear({
      clienteId: datos.clienteId || undefined,
      cliente: clienteNombre,
      equipo: codigoEquipo,
      fecha: datos.fecha || hoy,
      duracion: '0 min',
      minutos: 0,
      total: 0,
      estado: 'activa'
    });
  }

  async finalizarSesion(id, datos = {}) {
    const minutos = Math.max(1, Number(datos.minutos) || 1);
    const tarifaPorHora = Number(datos.tarifaPorHora) || 1500;
    const extras = Number(datos.extras) || 0;
    const total = Math.round((minutos / 60) * tarifaPorHora) + extras;
    const duracion = minutos < 60 ? `${minutos} min` : `${Math.floor(minutos / 60)} hr ${minutos % 60} min`.replace(' 0 min', '');

    const sesion = await sesionRepository.actualizar(id, {
      minutos,
      duracion,
      total,
      estado: 'pendiente_cobro'
    });

    if (!sesion) {
      throw new Error('Sesión no encontrada');
    }

    const equipo = await equipoRepository.buscarPorCodigo(sesion.equipo);
    if (equipo) {
      await equipoRepository.actualizar(equipo._id, { estado: 'disponible' });
    }

    return sesion;
  }

  async cobrarSesion(id) {
    const sesion = await sesionRepository.actualizar(id, { estado: 'cobrada' });
    if (!sesion) {
      throw new Error('Sesión no encontrada');
    }
    return sesion;
  }
}

module.exports = new SesionService();