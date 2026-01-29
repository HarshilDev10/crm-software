const { faker } = require("@faker-js/faker");
const db = require("./db"); // ✅ now works

const seedLeads = () => {
  for (let i = 0; i < 100; i++) {
    const sql = `
      INSERT INTO leads
      (name, company, email, phone, lead_source, lead_status, priority, description, assigned_to)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [
      faker.person.fullName(),
      faker.company.name(),
      faker.internet.email(),
      faker.phone.number("9#########"),
      faker.helpers.arrayElement(["CALL", "WEBSITE"]),
      faker.helpers.arrayElement(["NEW", "IN_PROGRESS", "LOST"]),
      faker.helpers.arrayElement(["LOW", "MEDIUM", "HIGH"]),
      faker.lorem.sentence(8),
      1,
    ]);
  }

  console.log("✅ 100 Leads Inserted Successfully");
};

seedLeads();
