import mysql from 'mysql2/promise';
import { config } from '../config';

const initDb = async () => {
  const connection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: 'root',
    password: 'password', // Matching docker-compose MYSQL_ROOT_PASSWORD
  });

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${config.db.name}\`;`);
  console.log(`Database ${config.db.name} created or already exists.`);

  // Fix thomson permissions
  try {
    await connection.query(`CREATE USER IF NOT EXISTS 'thomson'@'%' IDENTIFIED BY 'password';`);
    await connection.query(`GRANT ALL PRIVILEGES ON *.* TO 'thomson'@'%';`);
    await connection.query(`FLUSH PRIVILEGES;`);
    console.log(`User 'thomson' permissions fixed.`);
  } catch (err) {
    console.error('Error fixing permissions:', err);
  }

  await connection.end();
};

initDb().catch(console.error);
