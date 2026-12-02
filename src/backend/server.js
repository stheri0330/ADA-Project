// Branch Out API: a small Express server that runs SQL on the Supabase database.
// Start it with:  npm install   then   npm start
import "dotenv/config";
import express from "express";
import cors from "cors";
import pg from "pg";

const app = express();
app.use(cors());          // lets the Expo web app call this server
app.use(express.json());  // lets us read JSON sent in POST requests

// One connection pool to the database (uses the Session pooler link from .env)
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

// ------------------------------------ Events ------------------------------------

// GET /events -> all events, soonest first
app.get("/events", async (req, res) => {
  try {
    const result = await db.query("select * from events order by time");
    res.json(result.rows);
  } catch (err) {
    console.error(req.method, req.path, err.message); // shows the real error in the terminal
    res.status(500).json({ error: err.message });
  }
});

// GET /events/workshops -> only one category
app.get("/events/:category", async (req, res) => {
  try {
    // $1 is filled in with req.params.category safely.
    // NEVER build SQL by gluing strings together: that allows SQL injection.
    const result = await db.query(
      "select * from events where category = $1 order by time",
      [req.params.category]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(req.method, req.path, err.message); // shows the real error in the terminal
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

//  POST /login -> checks email + password, returns the user (including their id)
// Send JSON like { "email": "user@example.com", "password": "password" }
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await db.query(
      "select id, name, username, email from users where email = $1 and password = $2",
      [email, password]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: "Invalid email or password." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /signup -> creates a new user and returns it (including the new id)
app.post("/signup", async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    // Stop two accounts from using the same email
    const existing = await db.query("select id from users where email = $1", [email]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: "An account with that email already exists." });
    }

    const result = await db.query(
      `insert into users (name, username, email, password, created_at)
       values ($1, $2, $3, $4, now())
       returning id, name, username, email`,
      [name, username, email, password]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(req.method, req.path, err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /users/3 -> the user with id 3 (never sends the password back)
app.get("/users/:id", async (req, res) => {
  try {
    const result = await db.query(
      "select id, name, username, email, created_at from users where id = $1",
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /users/3 -> updates user 3's name, username and email
// Send JSON like { "name": "Sam", "username": "sam1", "email": "sam@example.com" }
app.put("/users/:id", async (req, res) => {
  try {
    const { name, username, email } = req.body;
    const result = await db.query(
      `update users
       set name = $1, username = $2, email = $3
       where id = $4
       returning id, name, username, email`,
      [name, username, email, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "User not found." });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------------------------ Questions ---------------------------------
//GET /questions -> all questions, newest first
app.get("/questions", async (req, res) => {
  try {
    const result = await db.query(
      "select id, created_at, title, author, color from questions order by created_at desc"
    );
    res.json(result.rows);
  } catch (err) {
    console.error(req.method, req.path, err.message);
    res.status(500).json({ error: err.message });
  }
});
//POST /questions -> create a new question sticky note
app.post("/questions", async (req, res) => {
  try {
    const { title, color, author } = req.body;
    const result = await db.query(
      `insert into questions (title, color, author, created_at)
       values ($1, $2, $3, now())
       returning id, created_at, title, author, color`,
      [title, color, author]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(req.method, req.path, err.message);
    res.status(500).json({ error: err.message });
  }
});
app.delete("/questions/:id", async (req, res) => {
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    await client.query("delete from replies where question_id = $1", [req.params.id]);
    const result = await client.query(
      "delete from questions where id = $1 returning id",
      [req.params.id]
    );

    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Question not found." });
    }

    await client.query("COMMIT");
    res.json({ deletedId: result.rows[0].id });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(req.method, req.path, err.message);
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});
// ------------------------------------ Answers -----------------------------------
app.get("/questions/:id/answers", async (req, res) => {
  try {
    const result = await db.query(
      "select * from replies where question_id = $1 order by created_at asc",
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(req.method, req.path, err.message);
    res.status(500).json({ error: err.message });
  }
});
app.post("/questions/:id/answers", async (req, res) => {
  try {
    const { body, author_name } = req.body;
    const result = await db.query(
      `insert into replies (question_id, body, author_name, created_at)
       values ($1, $2, $3, now())
       returning *`,
      [req.params.id, body, author_name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(req.method, req.path, err.message);
    res.status(500).json({ error: err.message });
  }
});
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
