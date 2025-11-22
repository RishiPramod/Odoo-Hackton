import { Collection, ObjectId } from 'mongodb';
import { getDatabase } from '../config/database';
import { Product } from '../../../shared/types';

export class ProductModel {
  private static collectionName = 'products';

  static async getCollection(): Promise<Collection<Product>> {
    const db = getDatabase();
    return db.collection<Product>(this.collectionName);
  }

  static async createIndexes(): Promise<void> {
    const collection = await this.getCollection();
    await collection.createIndex({ sku: 1 }, { unique: true });
    await collection.createIndex({ category: 1 });
  }

  static async findAll(filters?: {
    category?: string;
    locationId?: string;
    lowStock?: boolean;
  }): Promise<Product[]> {
    const collection = await this.getCollection();
    let query: any = {};

    if (filters?.category) {
      query.category = filters.category;
    }

    if (filters?.locationId) {
      query['stock.locationId'] = filters.locationId;
    }

    const products = await collection.find(query).toArray();

    if (filters?.lowStock) {
      return products.filter((p) => {
        const totalStock = p.stock?.reduce((sum, s) => sum + s.quantity, 0) || 0;
        return totalStock <= (p.reorderLevel || 0);
      });
    }

    return products;
  }

  static async findById(id: string): Promise<Product | null> {
    const collection = await this.getCollection();
    return collection.findOne({ _id: new ObjectId(id) as any });
  }

  static async findBySku(sku: string): Promise<Product | null> {
    const collection = await this.getCollection();
    return collection.findOne({ sku });
  }

  static async create(product: Omit<Product, '_id' | 'createdAt'>): Promise<Product> {
    const collection = await this.getCollection();
    const newProduct: Product = {
      ...product,
      stock: product.stock || [],
      createdAt: new Date(),
    };
    const result = await collection.insertOne(newProduct as any);
    return { ...newProduct, _id: result.insertedId.toString() };
  }

  static async update(id: string, updates: Partial<Product>): Promise<Product | null> {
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

