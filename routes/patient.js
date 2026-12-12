/**
 * routes/patient.js
 * Patient API: lets a patient check their place in the queue. Mounted at /api/patient in server.js.
 *
 * POST  /api/patient/status   last name + code, returns approximate wait
 */

const express = require("express");
const pool = require("../db");

const router = express.Router();

// Rough time staff spend per patient, used for the wait estimate
const MINUTES_PER_PATIENT = 15;

/**
 * POST /api/patient/status
 * Patient signs in with last name + code and gets their approximate wait
 */
router.post("/status", async (req, res) => {
  const { lastName, code } = req.body || {};

  // Check the input
  if (!lastName || !code) {
    return res.status(400).json({ error: "Last name and code are required" });
  }

  const cleanCode = code.trim().toUpperCase();

  try {
    // Find the patient
    const [rows] = await pool.query(
      "SELECT patient_id, first_name, status FROM PATIENTS WHERE code = ? AND last_name = ?",
      [cleanCode, lastName.trim()],
    );

    if (rows.length === 0) {
      return res
        .status(404)
        .json({ error: "No patient found with that last name and code" });
    }
    const patient = rows[0];

    // Already treated: nothing to wait for
    if (patient.status === "treated") {
      return res.json({ firstName: patient.first_name, status: "treated" });
    }

    // Place in line: same order as the staff queue
    const [queue] = await pool.query(
      `SELECT p.patient_id
       FROM PATIENTS p
       JOIN PRIORITIES pr ON pr.priority_id = p.priority_id
       WHERE p.status = 'waiting'
       ORDER BY pr.level, p.arrival_time, p.patient_id`,
    );

    // findIndex counts from 0, so the position is the number of patients ahead
    const patientsAhead = queue.findIndex(
      (row) => row.patient_id === patient.patient_id,
    );
    const estimatedMinutes = patientsAhead * MINUTES_PER_PATIENT;

    // Send back the wait
    res.json({
      firstName: patient.first_name,
      status: "waiting",
      patientsAhead: patientsAhead,
      estimatedMinutes: estimatedMinutes,
    });
  } catch (err) {
    console.error("Database error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
