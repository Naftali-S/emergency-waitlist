/**
 * routes/staff.js
 * Staff API for managing the waitlist. Mounted at /api/staff in server.js
 *
 * POST   /api/staff/login                  shared password, returns a token
 * POST   /api/staff/logout                 deletes the token
 * POST   /api/staff/patients               add a patient and generate their code
 * GET    /api/staff/queue                  waiting patients in triage order
 * PATCH  /api/staff/patients/:id/priority  change a patient's CTAS level
 * PATCH  /api/staff/patients/:id/treated   mark a patient as treated
 */

const express = require("express");
const pool = require("../db");
const { createToken, deleteToken, requireStaff } = require("../auth");
const router = express.Router();
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * POST /api/staff/login
 * Checks the shared staff password and returns a token
 */
router.post("/login", (req, res) => {
    const { password } = req.body || {};

    if (!password) {
        return res.status(400).json({ error: "Password is required" });
    }
    if (password !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ error: "Incorrect password" });
    }
    res.json({ token: createToken() });
});

/**
 * POST /api/staff/logout
 * Signs the staff member out by deleting their token
 */
router.post("/logout", requireStaff, (req, res) => {
  deleteToken(req);
  res.status(204).end();
});

/**
 * POST /api/staff/patients
 * Adds a patient to the waiting list and returns their sign-in code
 */
router.post("/patients", requireStaff, async (req, res) => {
  const { firstName, lastName, chiefComplaint, level } = req.body || {};

  // Check input
  if (!firstName || !lastName || !chiefComplaint || !level) {
    return res.status(400).json({ error: "All fields are required" });
  }
  if (!Number.isInteger(level) || level < 1 || level > 5) {
    return res
      .status(400)
      .json({ error: "Level must be a number from 1 to 5" });
  }

  try {
    // Get a code nobody else has
    const code = await generateUniqueCode();

    // Save the patient
    const [result] = await pool.query(
      `INSERT INTO PATIENTS (first_name, last_name, code, chief_complaint, priority_id)
             VALUES (?, ?, ?, ?, (SELECT priority_id FROM PRIORITIES WHERE level = ?))`,
      [firstName, lastName, code, chiefComplaint, level],
    );

    // Send back the new id and the code
    res.status(201).json({ patientId: result.insertId, code: code });
  } catch (err) {
    console.error("Database error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * GET /api/staff/queue
 * Gets all waiting patients, most severe first, then longest waiting
 */
router.get("/queue", requireStaff, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT p.patient_id, p.first_name, p.last_name, p.code, p.chief_complaint,
       p.arrival_time, UNIX_TIMESTAMP(p.arrival_time) AS arrival_seconds,
       pr.level, pr.name AS priority_name, pr.approximate_time,
       TIMESTAMPDIFF(MINUTE, p.arrival_time, NOW()) AS minutes_waited
        FROM PATIENTS p
        JOIN PRIORITIES pr ON pr.priority_id = p.priority_id
        WHERE p.status = 'waiting'
        ORDER BY pr.level, p.arrival_time, p.patient_id`,
    );
    res.json(rows);
  } catch (err) {
    console.error("Database error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * PATCH /api/staff/patients/:id/priority
 * Changes a waiting patient's CTAS level
 */
router.patch("/patients/:id/priority", requireStaff, async (req, res) => {
  const id = Number(req.params.id);
  const { level } = req.body || {};

  if (!Number.isInteger(level) || level < 1 || level > 5) {
    return res
      .status(400)
      .json({ error: "Level must be a number from 1 to 5" });
  }

  try {
    const [result] = await pool.query(
      `UPDATE PATIENTS
       SET priority_id = (SELECT priority_id FROM PRIORITIES WHERE level = ?)
       WHERE patient_id = ? AND status = 'waiting'`,
      [level, id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "No waiting patient with that id" });
    }
    res.json({ patientId: id, level: level });
  } catch (err) {
    console.error("Database error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * PATCH /api/staff/patients/:id/treated
 * Marks a waiting patient as treated, which takes them off the queue
 */
router.patch("/patients/:id/treated", requireStaff, async (req, res) => {
  const id = Number(req.params.id);

  try {
    const [result] = await pool.query(
      `UPDATE PATIENTS
       SET status = 'treated'
       WHERE patient_id = ? AND status = 'waiting'`,
      [id],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "No waiting patient with that id" });
    }
    res.json({ patientId: id, status: "treated" });
  } catch (err) {
    console.error("Database error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * Pseudo-randomly generates a single 3-letter alphabetical code
 * @returns {string}
 */
function generateCode() {
  let code = "";
  for (let i = 0; i < 3; i++) {
    code += LETTERS[Math.floor(Math.random() * LETTERS.length)];
  }
  return code;
}

/**
 * Generates a 3-letter alphabetical code that no other patient in the database has
 * @returns {Promise<string>}
 */
async function generateUniqueCode() {
  let code = generateCode();
  let [rows] = await pool.query(
    "SELECT patient_id FROM PATIENTS WHERE code = ?",
    [code],
  );

  while (rows.length > 0) {
    code = generateCode();
    [rows] = await pool.query(
      "SELECT patient_id FROM PATIENTS WHERE code = ?",
      [code],
    );
  }
  return code;
}

module.exports = router;
