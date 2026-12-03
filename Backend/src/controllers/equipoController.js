const equipoService = require('../services/equipoService');

class EquipoController {
  async obtenerTodos(req, res) {
    try {
      const equipos = await equipoService.listarEquipos();
      res.json(equipos);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async crear(req, res) {
    try {
      const nuevo = await equipoService.crearEquipo(req.body);
      res.status(201).json(nuevo);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async actualizar(req, res) {
    try {
      const actualizado = await equipoService.actualizarEquipo(req.params.id, req.body);
      res.json(actualizado);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async eliminar(req, res) {
    try {
      await equipoService.eliminarEquipo(req.params.id);
      res.json({ mensaje: 'Equipo eliminado correctamente' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new EquipoController();