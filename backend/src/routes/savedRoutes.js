const express = require('express');
const savedController = require('../controllers/savedController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', savedController.list);
router.post('/', savedController.create);
router.delete('/:id', savedController.remove);
router.get('/export/csv', savedController.exportCsv);

module.exports = router;
