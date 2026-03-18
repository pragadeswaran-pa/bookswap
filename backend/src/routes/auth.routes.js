const express = require('express');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { registerBody, loginBody, refreshBody } = require('../validators/auth.validators');
const { register, login, me, refresh, logout } = require('../controllers/auth.controller');

const router = express.Router();

router.post('/register', validate({ body: registerBody }), register);
router.post('/login', validate({ body: loginBody }), login);
router.post('/refresh', validate({ body: refreshBody }), refresh);
router.get('/me', requireAuth, me);
router.post('/logout', requireAuth, logout);

module.exports = { authRouter: router };

