const express = require('express');
const router = express.Router();
const { subscribe, unsubscribe, getSubscriptionStatus } = require('../Controller/subscription');
const userAuth = require('../Middleware/auth');

router.post('/subscribe', subscribe);
router.post('/unsubscribe', userAuth, unsubscribe);
router.get('/status', userAuth, getSubscriptionStatus);

module.exports = router;
