import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import socketHandler from './sockets';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*"
  }
});

// Archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Sockets
socketHandler(io);

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
