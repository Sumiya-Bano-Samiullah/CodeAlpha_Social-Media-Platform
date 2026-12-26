const mysql = require('mysql2/promise');
/*
require node.js ka aik built-in function ha jo kisi dosri file ya installed library
(package) ka code is file mein import karta ha 
is ke ander package ka name ya file ka path likhte hain
*/
require('dotenv').config();
/*
dotenv is the name of package
.config() is the built-in function of dotenv package
It will find the file .env and asssign values to variables
like host : local host
*/

const pool = mysql.createPool({ //a function oof mysql library to make a connection with database
  host: process.env.DB_HOST,
  /*process Node.js ka ek built-in global object hai jo aapke 
  chalte hue program ki saari information rakhta hai. 
  .DB_HOST ==> variable written in .env file
  process.env: Yeh Node.js ki woh memory hai jahan saare secret environment variables store hote hain.
  .env is a file holding secret variables
  */
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval:true,
  waitForConnections: true,
  connectionLimit: 10
});

module.exports = pool;
