// Database connection configuration
// MySQL: localhost, database: br-harness-openclaw

import mysql from 'mysql2/promise';

let pool: mysql.Pool | null = null;

export async function getPool() {
  if (!pool) {
    // Try password with dot suffix first
    try {
      pool = mysql.createPool({
        host: '127.0.0.1',
        user: 'root',
        password: 'Li123456.',
        database: 'br-harness-openclaw',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });
    } catch (e) {
      // Fall back to empty password
      pool = mysql.createPool({
        host: '127.0.0.1',
        user: 'root',
        password: '',
        database: 'br-harness-openclaw',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      });
    }
  }
  return pool;
}

export async function query<T>(sql: string, params?: any[]): Promise<T> {
  const pool = await getPool();
  const [rows] = await pool.execute(sql, params);
  return rows as T;
}

export default { getPool, query };
