import { Collection, ObjectId } from 'mongodb';
import { getDatabase } from '../config/database';
import { Receipt } from '../../../shared/types';

export class ReceiptModel {
  private static collectionName = 'receipts';

  static async getCollection(): Promise<Collection<Receipt>> {
    const db = getDatabase();
    return db.collection<Receipt>(this.collectionName);
  }

  static async createIndexes(): Promise<void> {
    const collection = await this.getCollection();
    await collection.createIndex({ reference: 1 }, { unique: true });
    await collection.createIndex({ status: 1 });
    await collection.createIndex({ contact: 1 });
  }

  static async findAll(filters?: {
    status?: string;
    search?: string;
  }): Promise<Receipt[]> {
    const collection = await this.getCollection();
    let query: any = {};

    if (filters?.status) {
      query.status = filters.status;
    }

    if (filters?.search) {
      query.$or = [
        { reference: { $regex: filters.search, $options: 'i' } },
        { contact: { $regex: filters.search, $options: 'i' } },
      ];
    }

    return collection.find(query).sort({ createdAt: -1 }).toArray();
  }

  static async findById(id: string): Promise<Receipt | null> {
    const collection = await this.getCollection();
    return collection.findOne({ _id: new ObjectId(id) as any });
  }

  static async findByReference(reference: string): Promise<Receipt | null> {
    const collection = await this.getCollection();
    return collection.findOne({ reference });
  }

  static async create(receipt: Omit<Receipt, '_id' | 'createdAt'>): Promise<Receipt> {
    const collection = await this.getCollection();
    const newReceipt: Receipt = {
      ...receipt,
      createdAt: new Date(),
    };
    const result = await collection.insertOne(newReceipt as any);
    return { ...newReceipt, _id: result.insertedId.toString() };
  }

  static async update(id: string, updates: Partial<Receipt>): Promise<Receipt | null> {
    const collection = await this.getCollection();
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) as any },
      { $set: updates },
      { returnDocument: 'after' }
    );
    return result || null;
  }

  static async getNextReference(warehouseCode: string): Promise<string> {
    const collection = await this.getCollection();
    const prefix = `${warehouseCode}/IN/`;
    const lastReceipt = await collection
      .findOne({ reference: { $regex: `^${prefix}` } }, { sort: { reference: -1 } });

    if (!lastReceipt) {
      return `${prefix}0001`;
    }

    const lastNum = parseInt(lastReceipt.reference.split('/').pop() || '0', 10);
    const nextNum = lastNum + 1;
    return `${prefix}${nextNum.toString().padStart(4, '0')}`;
  }
}

