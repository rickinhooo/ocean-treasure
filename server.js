const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));
app.use("/assets", express.static("assets"));

const db = new sqlite3.Database("./database.db");

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY,
      username TEXT,
      coins INTEGER DEFAULT 0,
      level INTEGER DEFAULT 1,
      xp INTEGER DEFAULT 0,
      energy INTEGER DEFAULT 5,
      last_reset TEXT
    )
  `);
});

app.get("/coins/:id", (req, res) => {
  const id = req.params.id;

  db.get(
    "SELECT * FROM users WHERE id = ?",
    [id],
    (err, row) => {

      if (row) {
        return res.json(row);
      }

      db.run(
        `
        INSERT INTO users
        (id, username, coins, level, xp, energy)
        VALUES (?, '', 0, 1, 0, 5)
        `,
        [id],
        () => {

          res.json({
            id,
            coins: 0,
            level: 1,
            xp: 0,
            energy: 5
          });

        }
      );
    }
  );
});

app.post("/open-chest/:id", (req, res) => {

  const id = req.params.id;

  db.get(
    "SELECT * FROM users WHERE id = ?",
    [id],
    (err, user) => {

      if (!user) {
        return res.json({
          error: "Usuário não encontrado"
        });
      }

      if (user.energy <= 0) {
        return res.json({
          error: "Sem energia"
        });
      }

      const rewards = [10, 20, 50, 100, 500];

      const reward =
        rewards[Math.floor(Math.random() * rewards.length)];

      const xpGain = 10;

      let newXp = user.xp + xpGain;
      let newLevel = user.level;

      if (newXp >= 100) {
        newLevel++;
        newXp = 0;
      }

      db.run(
        `
        UPDATE users
        SET
          coins = coins + ?,
          energy = energy - 1,
          xp = ?,
          level = ?
        WHERE id = ?
        `,
        [
          reward,
          newXp,
          newLevel,
          id
        ],
        () => {

          db.get(
            "SELECT * FROM users WHERE id = ?",
            [id],
            (err, updatedUser) => {

              res.json({
                reward,
                total: updatedUser.coins,
                energy: updatedUser.energy,
                level: updatedUser.level,
                xp: updatedUser.xp
              });

            }
          );

        }
      );

    }
  );

});

app.get("/ranking", (req, res) => {

  db.all(
    `
    SELECT
      id,
      coins,
      level
    FROM users
    ORDER BY coins DESC
    LIMIT 10
    `,
    [],
    (err, rows) => {

      res.json(rows);

    }
  );

});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});