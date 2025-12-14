const express = require('express');
const router = express.Router();
const authMiddleware = require('../Middleware/Auth');
const sessionController = require('../controller/sessionController');

router.post('/save', authMiddleware, sessionController.saveSession);
router.get('/', authMiddleware, sessionController.getSessions);
router.get('/:id', authMiddleware, sessionController.getSessionById);
router.put('/:id', authMiddleware, sessionController.renameSession);
router.delete('/:id', authMiddleware, sessionController.deleteSession);

module.exports = router;
