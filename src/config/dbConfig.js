const sql = require('mssql');

const config = {
  server: process.env.DB_SERVER,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: {
    encrypt: false,
    trustServerCertificate: true,
    enableArithAbort: true
  }
};

// Creates a connection pool
let pool;

const poolPromise = async () => {
  try {
    if (!pool) {
      console.log('Attempting to connect to SQL Server...');
      console.log('Connection config:', {
        server: config.server,
        database: config.database,
        user: config.user,
        options: config.options
      });

      pool = await new sql.ConnectionPool(config).connect();
      console.log('Connected to SQL Server successfully!');
    }
    return pool;
  } catch (err) {
    console.error('Database Connection Failed! Error details:', {
      message: err.message,
      code: err.code,
      originalError: err.originalError
    });
    throw err;
  }
};

module.exports = {
  getConnection: poolPromise,
  sql
};