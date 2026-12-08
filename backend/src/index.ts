import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes'
import productRoutes from './routes/productRoutes'
import orderRoutes from './routes/orderRoutes'
import messageRoutes from './routes/messageRoutes'

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders",orderRoutes)
app.use("/api/messages",messageRoutes)

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'FitWit backend is running' });
});

app.listen(PORT, () => {
  console.log(`FitWit backend running on http://localhost:${PORT}`);
});