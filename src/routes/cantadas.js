const express = require('express');
const router = express.Router();
const cantadasData = require('../data/cantadas.json');

router.get('/', (req, res) => {
  const { cantadas } = cantadasData;
  const indice = Math.floor(Math.random() * cantadas.length);
  res.json({ cantada: cantadas[indice] });
});

router.get('/todas', (req, res) => {
  res.json(cantadasData);
});

module.exports = router;
