const express = require('express');
const router = express.Router();
const sesionController = require('../controllers/sesionController');

router.get('/', (req, res) => sesionController.obtenerTodas(req, res));
router.post('/iniciar', (req, res) => sesionController.iniciar(req, res));
router.put('/:id/finalizar', (req, res) => sesionController.finalizar(req, res));
router.put('/:id/cobrar', (req, res) => sesionController.cobrar(req, res));

module.exports = router;
