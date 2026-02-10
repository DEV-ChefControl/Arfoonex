import Database from 'better-sqlite3';
import { connectionManager } from '../database/connection-manager';
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseRepository {
  protected getDb(companyId: string): Database.Database {
    return connectionManager.getConnection(companyId);
  }

  protected generateId(): string {
    return uuidv4();
  }

  protected formatDate(date: Date = new Date()): string {
    return date.toISOString();
  }

  protected parseDate(dateString: string): Date {
    return new Date(dateString);
  }
}
