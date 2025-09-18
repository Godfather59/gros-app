const express = require('express');
const calculationController = require('../controllers/calculationController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', calculationController.list);
router.post('/', calculationController.create);
router.delete('/:id', calculationController.remove);

module.exports = router;
