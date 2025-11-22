// User Types
export interface User {
  _id?: string;
  loginId: string;
  email: string;
  password?: string;
  role?: 'inventory_manager' | 'warehouse_staff';
  createdAt?: Date;
}

// Product Types
export interface Product {
  _id?: string;
  name: string;
  sku: string;
  category: string;
  unitOfMeasure: string;
  stock: StockLocation[];
  reorderLevel?: number;
  perUnitCost?: number;
  createdAt?: Date;
}

export interface StockLocation {
  locationId: string;
  quantity: number;
  freeToUse: number;
}

// Warehouse Types
export interface Warehouse {
  _id?: string;
  name: string;
  shortCode: string;
  address: string;
  locations: Location[];
  createdAt?: Date;
}

export interface Location {
  _id?: string;
  name: string;
  code: string;
}

// Receipt Types
export interface Receipt {
  _id?: string;
  reference: string;
  from: string;
  to: string; // warehouse location
  contact: string;
  scheduleDate?: Date;
  status: 'Draft' | 'Ready' | 'Done';
  responsible: string;
  products: ReceiptProduct[];
  createdAt?: Date;
}

export interface ReceiptProduct {
  productId: string;
  quantity: number;
}

// Delivery Types
export interface Delivery {
  _id?: string;
  reference: string;
  from: string; // warehouse
  to: string;
  deliveryAddress: string;
  contact: string;
  scheduleDate?: Date;
  status: 'Draft' | 'Waiting' | 'Ready' | 'Done';
  responsible: string;
  operationType?: string;
  products: DeliveryProduct[];
  createdAt?: Date;
}

export interface DeliveryProduct {
  productId: string;
  quantity: number;
  inStock?: boolean; // for validation
}

// Transfer Types
export interface Transfer {
  _id?: string;
  reference: string;
  fromLocation: string;
  toLocation: string;
  products: TransferProduct[];
  status: string;
  responsible: string;
  date: Date;
  createdAt?: Date;
}

export interface TransferProduct {
  productId: string;
  quantity: number;
}

// Adjustment Types
export interface Adjustment {
  _id?: string;
  reference: string;
  locationId: string;
  productId: string;
  countedQuantity: number;
  recordedQuantity: number;
  difference: number;
  reason?: string;
  date: Date;
  createdAt?: Date;
}

// Stock Ledger Types
export interface StockLedger {
  _id?: string;
  productId: string;
  locationId: string;
  quantity: number;
  operationType: 'Receipt' | 'Delivery' | 'Transfer' | 'Adjustment';
  reference: string;
  date: Date;
  userId: string;
  createdAt?: Date;
}

// Dashboard Types
export interface DashboardKPIs {
  totalProducts: number;
  lowStockItems: number;
  outOfStockItems: number;
  pendingReceipts: number;
  pendingDeliveries: number;
  scheduledTransfers: number;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

