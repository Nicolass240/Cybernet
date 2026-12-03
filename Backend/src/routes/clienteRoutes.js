const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/clienteController');

router.get('/', (req, res) => clienteController.obtenerTodos(req, res));
router.post('/', (req, res) => clienteController.crear(req, res));
router.put('/:id', (req, res) => clienteController.actualizar(req, res));
router.delete('/:id', (req, res) => clienteController.eliminar(req, res));

module.exports = router;
