require("dotenv").config();
const mysql = require("mysql2/promise"); // ✅ Promise version
const { faker } = require("@faker-js/faker");

async function seedTasks(total = 20) {
  // ✅ Create DB Connection Pool
  const db = await mysql.createPool({
    connectionLimit: 10,
    host: process.env.MYSQLHOST,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    database: process.env.MYSQLDATABASE,
    port: Number(process.env.MYSQLPORT),
  });

  console.log("✅ DB Connected Successfully");

  const sql = `
    INSERT INTO tasks
    (title, description, status, priority, due_date, assigned_to)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  for (let i = 0; i < total; i++) {
    const title = faker.helpers.arrayElement([
      "Call Client",
      "Schedule Meeting",
      "Send Proposal",
      "Follow-up Lead",
      "Prepare Report",
      "Payment Reminder",
      "Demo Presentation",
    ]);

    const description = faker.lorem.sentence(10);

    const status = faker.helpers.arrayElement([
      "TO_DO",
      "IN_PROGRESS",
      "COMPLETED",
    ]);

    const priority = faker.helpers.arrayElement([
      "LOW",
      "MEDIUM",
      "HIGH",
    ]);

    const due_date = faker.date.soon({ days: 30 })
      .toISOString()
      .split("T")[0];

    const assigned_to = 1;

    // ✅ Wait until insert completes
    await db.query(sql, [
      title,
      description,
      status,
      priority,
      due_date,
      assigned_to,
    ]);
  }

  console.log(`✅ ${total} Dummy Tasks Inserted Successfully`);

  // ✅ Close DB Properly AFTER loop finishes
  await db.end();
}

seedTasks(20);
