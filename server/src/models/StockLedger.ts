import { Collection, ObjectId } from 'mongodb';
import { getDatabase } from '../config/database';
import { StockLedger } from '../../../shared/types';

export class StockLedgerModel {
  private static collectionName = 'stockledger';

  static async getCollection(): Promise<Collection<StockLedger>> {
    const db = getDatabase();
    return db.collection<StockLedger>(this.collectionName);
  }

  static async createIndexes(): Promise<void> {
    const collection = await this.getCollection();
    await collection.createIndex({ productId: 1, locationId: 1 });
    await collection.createIndex({ date: -1 });
    await collection.createIndex({ operationType: 1 });
    await collection.createIndex({ reference: 1 });
  }

  static async create(entry: Omit<StockLedger, '_id' | 'createdAt'>): Promise<StockLedger> {
    const collection = await this.getCollection();
    const newEntry: StockLedger = {
      ...entry,
      createdAt: new Date(),
    };
    const result = await collection.insertOne(newEntry as any);
    return { ...newEntry, _id: result.insertedId.toString() };
  }

  static async findByProductAndLocation(
    productId: string,
    locationId: string
  ): Promise<StockLedger[]> {
    const collection = await this.getCollection();
    return collection
      .find({ productId, locationId })
      .sort({ date: -1 })
      .toArray();
  }

  static async findByFilters(filters: {
    warehouseId?: string;
    locationId?: string;
    productId?: string;
    operationType?: string;
    startDate?: Date;
    endDate?: Date;
  }): Promise<StockLedger[]> {
    const collection = await this.getCollection();
    let query: any = {};

    if (filters.locationId) {
      query.locationId = filters.locationId;
    }

    if (filters.productId) {
      query.productId = filters.productId;
    }

    if (filters.operationType) {
      query.operationType = filters.operationType;
    }

    if (filters.startDate || filters.endDate) {
      query.date = {};
      if (filters.startDate) {
        query.date.$gte = filters.startDate;
      }
      if (filters.endDate) {
        query.date.$lte = filters.endDate;
      }
    }

    return collection.find(query).sort({ date: -1 }).toArray();
  }
}

