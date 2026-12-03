const clienteService = require('../services/clienteService');

class ClienteController {
  async obtenerTodos(req, res) {
    try {
      const clientes = await clienteService.listarClientes();
      res.json(clientes);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async crear(req, res) {
    try {
      const nuevo = await clienteService.crearCliente(req.body);
      res.status(201).json(nuevo);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async actualizar(req, res) {
    try {
      const actualizado = await clienteService.actualizarCliente(req.params.id, req.body);
      res.json(actualizado);
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }

  async eliminar(req, res) {
    try {
      await clienteService.eliminarCliente(req.params.id);
      res.json({ mensaje: 'Cliente eliminado correctamente' });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new ClienteController();