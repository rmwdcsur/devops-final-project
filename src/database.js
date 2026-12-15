const mysql = require('mysql2');
const { promisify } = require('util');

const { database } = require('./keys');

const pool = mysql.createPool(database);

// Promisify Pool Queries
pool.query = promisify(pool.query);

module.exports = pool;
