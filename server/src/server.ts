// import app from './app';

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import taskRouter from './routes/task.routes'; // Import as needed

const app = express();

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: 'http://localhost:5173' } });

app.set('io', io); // Attach io instance to app for access in controllers

// Use routers as usual, e.g.:
app.use('/api/tasks', taskRouter);

server.listen(5000, () => console.log('Server running'));
