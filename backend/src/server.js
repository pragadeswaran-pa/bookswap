const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const { env } = require('./config/env');
const { connectDB } = require('./config/db');
const { createApp } = require('./app');
const { registerSocketHandlers } = require('./sockets');    

async function bootstrap() {
  await connectDB(env.mongoUri);

  const app = createApp();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(',').map((s) => s.trim()),
      credentials: true,
    },
  });

  registerSocketHandlers(io);

  server.listen(env.port, () => {
    console.log(`API listening on :${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async () => {
    try {
      await io.close();
      await mongoose.connection.close();
      server.close(() => process.exit(0));
    } catch (_e) {
      process.exit(1);
    }
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});

