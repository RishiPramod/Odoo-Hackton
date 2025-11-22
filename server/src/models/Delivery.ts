import { Collection, ObjectId } from 'mongodb';
import { getDatabase } from '../config/database';
import { Delivery } from '../../../shared/types';

export class DeliveryModel {
  private static collectionName = 'deliveries';

  static async getCollection(): Promise<Collection<Delivery>> {
    const db = getDatabase();
    return db.collection<Delivery>(this.collectionName);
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
  }): Promise<Delivery[]> {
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

  static async findById(id: string): Promise<Delivery | null> {
    const collection = await this.getCollection();
    return collection.findOne({ _id: new ObjectId(id) as any });
  }

  static async findByReference(reference: string): Promise<Delivery | null> {
    const collection = await this.getCollection();
    return collection.findOne({ reference });
  }

  static async create(delivery: Omit<Delivery, '_id' | 'createdAt'>): Promise<Delivery> {
    const collection = await this.getCollection();
    const newDelivery: Delivery = {
      ...delivery,
      createdAt: new Date(),
    };
    const result = await collection.insertOne(newDelivery as any);
    return { ...newDelivery, _id: result.insertedId.toString() };
  }

  static async update(id: string, updates: Partial<Delivery>): Promise<Delivery | null> {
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
    const prefix = `${warehouseCode}/OUT/`;
    const lastDelivery = await collection
      .findOne({ reference: { $regex: `^${prefix}` } }, { sort: { reference: -1 } });

    if (!lastDelivery) {
      return `${prefix}0001`;
    }

    const lastNum = parseInt(lastDelivery.reference.split('/').pop() || '0', 10);
    const nextNum = lastNum + 1;
    return `${prefix}${nextNum.toString().padStart(4, '0')}`;
  }
}

