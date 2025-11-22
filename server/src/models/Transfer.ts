import { Collection, ObjectId } from 'mongodb';
import { getDatabase } from '../config/database';
import { Transfer } from '../../../shared/types';

export class TransferModel {
  private static collectionName = 'transfers';

  static async getCollection(): Promise<Collection<Transfer>> {
    const db = getDatabase();
    return db.collection<Transfer>(this.collectionName);
  }

  static async createIndexes(): Promise<void> {
    const collection = await this.getCollection();
    await collection.createIndex({ reference: 1 }, { unique: true });
    await collection.createIndex({ status: 1 });
  }

  static async findAll(filters?: { status?: string }): Promise<Transfer[]> {
    const collection = await this.getCollection();
    let query: any = {};

    if (filters?.status) {
      query.status = filters.status;
    }

    return collection.find(query).sort({ createdAt: -1 }).toArray();
  }

  static async findById(id: string): Promise<Transfer | null> {
    const collection = await this.getCollection();
    return collection.findOne({ _id: new ObjectId(id) as any });
  }

  static async create(transfer: Omit<Transfer, '_id' | 'createdAt'>): Promise<Transfer> {
    const collection = await this.getCollection();
    const newTransfer: Transfer = {
      ...transfer,
      createdAt: new Date(),
    };
    const result = await collection.insertOne(newTransfer as any);
    return { ...newTransfer, _id: result.insertedId.toString() };
  }

  static async update(id: string, updates: Partial<Transfer>): Promise<Transfer | null> {
    const collection = await this.getCollection();
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) as any },
      { $set: updates },
      { returnDocument: 'after' }
    );
    return result || null;
  }
}

