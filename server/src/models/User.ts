import { Collection, ObjectId } from 'mongodb';
import { getDatabase } from '../config/database';
import { User } from '../../../shared/types';

export class UserModel {
  private static collectionName = 'users';

  static async getCollection(): Promise<Collection<User>> {
    const db = getDatabase();
    return db.collection<User>(this.collectionName);
  }

  static async createIndexes(): Promise<void> {
    const collection = await this.getCollection();
    await collection.createIndex({ loginId: 1 }, { unique: true });
    await collection.createIndex({ email: 1 }, { unique: true });
  }

  static async findByLoginId(loginId: string): Promise<User | null> {
    const collection = await this.getCollection();
    return collection.findOne({ loginId });
  }

  static async findByEmail(email: string): Promise<User | null> {
    const collection = await this.getCollection();
    return collection.findOne({ email });
  }

  static async findById(id: string): Promise<User | null> {
    const collection = await this.getCollection();
    return collection.findOne({ _id: new ObjectId(id) as any });
  }

  static async create(user: Omit<User, '_id' | 'createdAt'>): Promise<User> {
    const collection = await this.getCollection();
    const newUser: User = {
      ...user,
      createdAt: new Date(),
    };
    const result = await collection.insertOne(newUser as any);
    return { ...newUser, _id: result.insertedId.toString() };
  }

  static async update(id: string, updates: Partial<User>): Promise<User | null> {
    const collection = await this.getCollection();
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) as any },
      { $set: updates },
      { returnDocument: 'after' }
    );
    return result || null;
  }
}

