// Branch Out API: a small Express server that runs SQL on the Supabase database.
// Start it with:  npm install   then   npm start
import "dotenv/config";
import express from "express";
import cors from "cors";
import pg from "pg";

const app = express();
app.use(cors());          // lets the Expo web app call this server
app.use(express.json());  // lets us read JSON sent in POST requests


// ------------------------------------ Events ------------------------------------

// One connection pool to the database (uses the Session pooler link from .env)
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// GET /events -> all events, soonest first
app.get("/events", async (req, res) => {
  try {
    const result = await db.query("select * from events order by date");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /events/workshops -> only one category
app.get("/events/:category", async (req, res) => {
  try {
    // $1 is filled in with req.params.category safely.
    // NEVER build SQL by gluing strings together: that allows SQL injection.
    const result = await db.query(
      "select * from events where category = $1 order by date",
      [req.params.category]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /events -> add an event. Send JSON like { "category": "clubs", "title": "...", ... }
app.post("/events", async (req, res) => {
  try {
    const { category, title, date, location, description } = req.body;
    const result = await db.query(
      `insert into events (category, title, date, location, description)
       values ($1, $2, $3, $4, $5)
       returning *`,
      [category, title, date, location, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ------------------------------------ Users -------------------------------------



// ------------------------------------ Questions ---------------------------------


// ------------------------------------ Answers -----------------------------------








const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
