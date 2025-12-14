const express = require('express');
const router = express.Router();
const comparisonController = require('../controller/comparisonController');
const usermiddleware = require('../Middleware/Auth.js');

router.use(usermiddleware);

router.post('/', comparisonController.createComparison);
router.get('/', comparisonController.getUserComparisons);
router.get('/:id', comparisonController.getComparison);
router.put('/:id', comparisonController.updateComparison);
router.delete('/:id', comparisonController.deleteComparison);

module.exports = router;
