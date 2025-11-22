import { ProductModel } from '../models/Product';
import { StockLedgerModel } from '../models/StockLedger';
import { StockLocation } from '../../../shared/types';

export async function updateStockOnReceipt(
  productId: string,
  locationId: string,
  quantity: number,
  reference: string,
  userId: string
): Promise<void> {
  const product = await ProductModel.findById(productId);
  if (!product) {
    throw new Error('Product not found');
  }

  const stock = product.stock || [];
  const locationStock = stock.find((s) => s.locationId === locationId);

  if (locationStock) {
    locationStock.quantity += quantity;
    locationStock.freeToUse += quantity;
  } else {
    stock.push({
      locationId,
      quantity,
      freeToUse: quantity,
    });
  }

  await ProductModel.update(productId, { stock });

  // Log to stock ledger
  await StockLedgerModel.create({
    productId,
    locationId,
    quantity,
    operationType: 'Receipt',
    reference,
    date: new Date(),
    userId,
  });
}

export async function updateStockOnDelivery(
  productId: string,
  locationId: string,
  quantity: number,
  reference: string,
  userId: string
): Promise<void> {
  const product = await ProductModel.findById(productId);
  if (!product) {
    throw new Error('Product not found');
  }

  const stock = product.stock || [];
  const locationStock = stock.find((s) => s.locationId === locationId);

  if (!locationStock || locationStock.quantity < quantity) {
    throw new Error('Insufficient stock');
  }

  locationStock.quantity -= quantity;
  locationStock.freeToUse -= quantity;

  await ProductModel.update(productId, { stock });

  // Log to stock ledger
  await StockLedgerModel.create({
    productId,
    locationId,
    quantity: -quantity,
    operationType: 'Delivery',
    reference,
    date: new Date(),
    userId,
  });
}

export async function checkStockAvailability(
  productId: string,
  locationId: string,
  quantity: number
): Promise<boolean> {
  const product = await ProductModel.findById(productId);
  if (!product) {
    return false;
  }

  const stock = product.stock || [];
  const locationStock = stock.find((s) => s.locationId === locationId);

  if (!locationStock) {
    return false;
  }

  return locationStock.freeToUse >= quantity;
}

export async function getStockPerLocation(
  productId: string
): Promise<StockLocation[]> {
  const product = await ProductModel.findById(productId);
  if (!product) {
    return [];
  }

  return product.stock || [];
}

