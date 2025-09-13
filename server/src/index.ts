// import express from 'express';
// import cors from 'cors';
// import helmet from 'helmet';
// import dotenv from 'dotenv';
// import authRoutes from './routes/auth.routes';
// import teamRoutes from './routes/team.routes';
// import projectRoutes from './routes/project.routes';
// import taskRoutes from './routes/task.routes';
// import commentRoutes from './routes/comment.routes';



// dotenv.config();

// const app = express();
// const PORT = process.env.PORT || 5000;

// app.use(helmet());
// app.use(cors());
// app.use(express.json());

// app.get('/api/health', (req, res) => {
//   res.json({ message: 'Server is running!' });
// });

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });

// app.use('/api/auth', authRoutes);
// app.use('/api/teams', teamRoutes);
// app.use('/api/projects', projectRoutes);
// app.use('/api/tasks', taskRoutes);
// app.use('/api/comments', commentRoutes);

// src/index.ts - Full Replacement
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
// Import your routes (adjust paths as needed)
import authRoutes from './routes/auth.routes';
import teamRoutes from './routes/team.routes';
import projectRoutes from './routes/project.routes';
import taskRoutes from './routes/task.routes';
// Add other routes if you have them (e.g., commentRoutes)

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(express.json());
app.use(cors());
app.use(helmet());

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
// app.use('/api/comments', commentRoutes); // Uncomment if needed

// Health check
app.get('/', (req, res) => res.json({ message: 'Server is running!' }));

// Only start listening if not in test mode
const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

export default app;
