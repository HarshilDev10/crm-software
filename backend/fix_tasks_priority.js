const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createConnection({
    host: process.env.MYSQLHOST,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    database: process.env.MYSQLDATABASE,
    port: process.env.MYSQLPORT
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to database:', err);
        process.exit(1);
    }

    console.log('Connected to database');

    const sql = "ALTER TABLE tasks MODIFY COLUMN priority ENUM('LOW','MEDIUM','HIGH','URGENT') DEFAULT 'MEDIUM'";

    db.query(sql, (err, result) => {
        if (err) {
            console.error('Error updating tasks table:', err);
            process.exit(1);
        }

        console.log('✅ Successfully updated tasks table priority column');
        console.log('Result:', result);

        db.end();
        process.exit(0);
    });
});
