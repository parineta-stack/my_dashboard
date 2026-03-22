const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "analytics"
});

db.connect(err => {
  if (err) {
    console.log("Error:", err);
  } else {
    console.log("MySQL Connected ✅");
  }
});

app.get("/data", (req, res) => {
  db.query("SELECT * FROM sales", (err, result) => {
    if (err) res.send(err);
    else res.json(result);
  });
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});