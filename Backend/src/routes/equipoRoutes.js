const express = require('express');
const router = express.Router();
const equipoController = require('../controllers/equipoController');

router.get('/', (req, res) => equipoController.obtenerTodos(req, res));
router.post('/', (req, res) => equipoController.crear(req, res));
router.put('/:id', (req, res) => equipoController.actualizar(req, res));
router.delete('/:id', (req, res) => equipoController.eliminar(req, res));

module.exports = router;
