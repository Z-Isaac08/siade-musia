import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import artworksRoutes from './routes/artworks';
import authRoutes from './routes/auth';
import robotRoutes from './routes/robot';
import trajectoriesRoutes from './routes/trajectories';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*', // For MVP, allow all
  },
});

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'MUSIA API Métier' });
});

app.use('/api/auth', authRoutes);
app.use('/api/artworks', artworksRoutes);
app.use('/api/trajectories', trajectoriesRoutes);
app.use('/api/robot', robotRoutes);

io.on('connection', socket => {
  console.log('Client connected:', socket.id);

  // Basic relay from dashboard/ros bridge
  socket.on('subscribe:dashboard', () => socket.join('dashboard'));

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;

httpServer.listen(PORT, () => {
  console.log(`Express server running on port ${PORT}`);
});
