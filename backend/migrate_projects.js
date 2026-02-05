const mysql = require("mysql2");
require("dotenv").config({ path: "./.env" });

const db = mysql.createPool({
    host: process.env.MYSQLHOST,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    database: process.env.MYSQLDATABASE,
    port: Number(process.env.MYSQLPORT),
});

const sql = `
  ALTER TABLE projects 
  ADD COLUMN status ENUM('IN_PROGRESS', 'COMPLETED') DEFAULT 'IN_PROGRESS' AFTER due_date,
  ADD COLUMN attachments JSON DEFAULT NULL AFTER status;
`;

db.query(sql, (err, result) => {
    if (err) {
        if (err.errno === 1060) {
            console.log("Column already exists. Skipping.");
        } else {
            console.error("Error applying schema update:", err);
            process.exit(1);
        }
    } else {
        console.log("Schema update applied successfully!");
    }
    db.end();
    process.exit(0);
});
