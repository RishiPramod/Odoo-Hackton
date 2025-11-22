import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { connectToDatabase } from './config/database';
import { UserModel } from './models/User';
import { ProductModel } from './models/Product';
import { ReceiptModel } from './models/Receipt';
import { DeliveryModel } from './models/Delivery';
import { TransferModel } from './models/Transfer';
import { WarehouseModel } from './models/Warehouse';
import { StockLedgerModel } from './models/StockLedger';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(cookieParser());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'StockMaster API is running' });
});

// Routes
import authRoutes from './routes/auth';
import dashboardRoutes from './routes/dashboard';
import productRoutes from './routes/products';
import warehouseRoutes from './routes/warehouses';
import receiptRoutes from './routes/receipts';
import deliveryRoutes from './routes/deliveries';
import stockRoutes from './routes/stock';
import moveHistoryRoutes from './routes/moveHistory';
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/products', productRoutes);
app.use('/api/warehouses', warehouseRoutes);
app.use('/api/receipts', receiptRoutes);
app.use('/api/deliveries', deliveryRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/move-history', moveHistoryRoutes);

// Error handling middleware
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// Start server
async function startServer() {
  try {
    await connectToDatabase();
    // Create indexes
    await UserModel.createIndexes();
    await ProductModel.createIndexes();
    await ReceiptModel.createIndexes();
    await DeliveryModel.createIndexes();
    await TransferModel.createIndexes();
    await WarehouseModel.createIndexes();
    await StockLedgerModel.createIndexes();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

