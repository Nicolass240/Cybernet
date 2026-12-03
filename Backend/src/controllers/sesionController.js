const sesionService = require('../services/sesionService');

class SesionController {
  async obtenerTodas(req, res) {
    try {
      const sesiones = await sesionService.listarSesiones();
      res.json(sesiones);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async iniciar(req, res) {
    try {
      const sesion = await sesionService.iniciarSesion(req.body);
      res.status(201).json(sesion);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async finalizar(req, res) {
    try {
      const sesion = await sesionService.finalizarSesion(req.params.id, req.body);
      res.json(sesion);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async cobrar(req, res) {
    try {
      const sesion = await sesionService.cobrarSesion(req.params.id);
      res.json(sesion);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new SesionController();