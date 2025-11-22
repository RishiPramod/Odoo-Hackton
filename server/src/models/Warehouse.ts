import { Collection, ObjectId } from 'mongodb';
import { getDatabase } from '../config/database';
import { Warehouse } from '../../../shared/types';

export class WarehouseModel {
  private static collectionName = 'warehouses';

  static async getCollection(): Promise<Collection<Warehouse>> {
    const db = getDatabase();
    return db.collection<Warehouse>(this.collectionName);
  }

  static async createIndexes(): Promise<void> {
    const collection = await this.getCollection();
    await collection.createIndex({ shortCode: 1 }, { unique: true });
  }

  static async findAll(): Promise<Warehouse[]> {
    const collection = await this.getCollection();
    return collection.find({}).toArray();
  }

  static async findById(id: string): Promise<Warehouse | null> {
    const collection = await this.getCollection();
    return collection.findOne({ _id: new ObjectId(id) as any });
  }

  static async findByShortCode(shortCode: string): Promise<Warehouse | null> {
    const collection = await this.getCollection();
    return collection.findOne({ shortCode });
  }

  static async create(warehouse: Omit<Warehouse, '_id' | 'createdAt'>): Promise<Warehouse> {
    const collection = await this.getCollection();
    const newWarehouse: Warehouse = {
      ...warehouse,
      locations: warehouse.locations || [],
      createdAt: new Date(),
    };
    const result = await collection.insertOne(newWarehouse as any);
    return { ...newWarehouse, _id: result.insertedId.toString() };
  }

  static async update(id: string, updates: Partial<Warehouse>): Promise<Warehouse | null> {
    const collection = await this.getCollection();
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) as any },
      { $set: updates },
      { returnDocument: 'after' }
    );
    return result || null;
  }

  static async delete(id: string): Promise<boolean> {
    const collection = await this.getCollection();
    const result = await collection.deleteOne({ _id: new ObjectId(id) as any });
    return result.deletedCount > 0;
  }
}

