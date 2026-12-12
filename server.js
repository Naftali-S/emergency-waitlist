/**
 * server.js
 * Hospital Triage App: Express server for the emergency waitlist database
 */

const express = require("express");
const path = require("path");
const pool = require("./db");
const staffRoutes = require("./routes/staff");
const patientRoutes = require("./routes/patient");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(
  express.static(path.join(__dirname, "public"), { extensions: ["html"] }),
);
app.use("/api/staff", staffRoutes);
app.use("/api/patient", patientRoutes);

/**
 * GET /api/priorities
 * Gets the CTAS levels for the severity dropdown
 */
app.get("/api/priorities", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT level, name, approximate_time FROM PRIORITIES ORDER BY level",
    );
    res.json(rows);
  } catch (err) {
    console.error("Database error:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
