import { Server, Socket } from 'socket.io';

interface Mensaje {
  usuario: string;
  texto: string;
  hora: string;
  color: string;
}


const mensajes: Mensaje[] = []; // Aquí se guarda el historial

export default (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log(`Cliente conectado: ${socket.id}`);

    // Guardar nombre y color en socket
    socket.on('setUsuario', (nombre: string) => {
      (socket as any).usuario = nombre;
      (socket as any).color = generarColor();
      console.log(`Usuario asignado: ${nombre}`);

      
      // Avisar a todos menos a quien conecta
      socket.broadcast.emit('notificacion', `${nombre} se ha conectado`);
    });


    // Enviar historial al nuevo cliente
    socket.emit('historial', mensajes);

    // Mensajes nuevos
    socket.on('mensaje', (texto: string) => {
      const usuario = (socket as any).usuario || 'Anónimo';
      const color = (socket as any).color || '#000';
      const hora = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const nuevoMensaje: Mensaje = { usuario, texto, hora, color };
      mensajes.push(nuevoMensaje);

      io.emit('mensaje', nuevoMensaje);
    });

// Escuchar cuando el usuario está escribiendo
    socket.on('typing', (escribiendo: boolean) => {
      const usuario = (socket as any).usuario || 'Anónimo';
      socket.broadcast.emit('typing', { usuario, escribiendo });
    });

    socket.on('disconnect', () => {
      const usuario = (socket as any).usuario || 'Alguien';
      console.log(`Cliente desconectado: ${socket.id}`);

      // Avisar a todos que usuario se desconectó
      socket.broadcast.emit('notificacion', `${usuario} se ha desconectado`);
    });
  });
};

// Genera un color aleatorio pastel
function generarColor(): string {
  const colores = ['#FF6B6B', '#6BCB77', '#4D96FF', '#FFD93D', '#845EC2', '#FF9671'];
  return colores[Math.floor(Math.random() * colores.length)];
}