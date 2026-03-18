const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { User } = require('../models/User');
const { Message } = require('../models/Message');
const { Trade } = require('../models/Trade');
const { Notification } = require('../models/Notification');

const online = new Map(); // userId -> Set(socketId)
let ioRef = null;

function addOnline(userId, socketId) {
  const key = String(userId);
  const set = online.get(key) || new Set();
  set.add(socketId);
  online.set(key, set);
}

function removeOnline(userId, socketId) {
  const key = String(userId);
  const set = online.get(key);
  if (!set) return;
  set.delete(socketId);
  if (set.size === 0) online.delete(key);
}

function emitToUser(userId, event, payload) {
  if (!ioRef) return;
  const set = online.get(String(userId));
  if (!set) return;
  for (const sid of set) ioRef.to(sid).emit(event, payload);
}

function registerSocketHandlers(io) {
  ioRef = io;
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers.authorization || '').split(' ')[1];
      if (!token) return next(new Error('Missing token'));

      const payload = jwt.verify(token, env.jwt.accessSecret);
      const user = await User.findById(payload.sub).select('_id name email profileImage');
      if (!user) return next(new Error('User not found'));

      socket.user = user;
      return next();
    } catch (_e) {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const userId = String(socket.user._id);
    addOnline(userId, socket.id);
    io.emit('presence:update', { userId, online: true });

    socket.on('presence:whoami', () => {
      socket.emit('presence:whoami', { userId });
    });

    socket.on('chat:send', async (payload, ack) => {
      try {
        const { tradeId, toUserId, text } = payload || {};
        if (!tradeId || !toUserId || !text?.trim()) throw new Error('Invalid payload');

        const trade = await Trade.findById(tradeId).select('_id requester owner status');
        if (!trade) throw new Error('Trade not found');

        const isParty =
          String(trade.requester) === userId || String(trade.owner) === userId;
        if (!isParty) throw new Error('Not allowed');

        const msg = await Message.create({
          trade: trade._id,
          from: socket.user._id,
          to: toUserId,
          text: text.trim(),
        });

        const messageDto = await Message.findById(msg._id)
          .populate('from', 'name profileImage')
          .populate('to', 'name profileImage');

        emitToUser(toUserId, 'chat:message', messageDto);
        emitToUser(userId, 'chat:message', messageDto);

        const n = await Notification.create({
          user: toUserId,
          type: 'CHAT',
          title: 'New message',
          body: text.trim().slice(0, 140),
          meta: { tradeId: String(trade._id), fromUserId: userId },
        });
        emitToUser(toUserId, 'notification:new', n);

        if (ack) ack({ ok: true, id: String(msg._id) });
      } catch (e) {
        if (ack) ack({ ok: false, error: e.message || 'Failed' });
      }
    });

    socket.on('disconnect', () => {
      removeOnline(userId, socket.id);
      const stillOnline = online.has(userId);
      if (!stillOnline) io.emit('presence:update', { userId, online: false });
    });
  });
}

module.exports = { registerSocketHandlers, emitToUser };

