// Quick script to inspect database
import mysql from 'mysql2/promise';

async function inspectDB() {
  // Try different password options
  const configs = [
    { host: '127.0.0.1', user: 'root', password: 'Li123456.', database: 'br-harness-openclaw' },
    { host: '127.0.0.1', user: 'root', password: '', database: 'br-harness-openclaw' },
  ];

  for (const config of configs) {
    console.log('\\n🔑 Trying: ' + config.user + '@' + config.host + ' (db: ' + config.database + ')');
    
    try {
      const connection = await mysql.createConnection(config);
      console.log('✅ Connected!');
      
      // Show tables
      const [tables] = await connection.query('SHOW TABLES');
      console.log('\\n📊 Tables in ' + config.database + ':');
      console.log(tables.map(t => Object.values(t)[0]));
      
      // Get row counts for each table
      console.log('\\n📈 Row counts:');
      for (const row of tables) {
        const tableName = Object.values(row)[0];
        const [count] = await connection.query('SELECT COUNT(*) as count FROM ' + tableName);
        console.log('  ' + tableName + ': ' + count[0].count);
      }
      
      await connection.end();
      return;
    } catch (error) {
      console.log('❌ Failed: ' + error.message);
    }
  }
  
  console.log('\\n⚠️ All connection attempts failed');
}

inspectDB();
