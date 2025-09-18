const express = require('express');
const supplierController = require('../controllers/supplierController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', supplierController.list);
router.get('/:id', supplierController.getById);
router.post('/', authMiddleware, supplierController.create);
router.put('/:id', authMiddleware, supplierController.update);
router.delete('/:id', authMiddleware, supplierController.remove);

module.exports = router;
