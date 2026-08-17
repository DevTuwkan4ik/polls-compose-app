import express from "express";

import { validatePollInput, validateVoteInput } from "./validation.js";

export function createApp(pool) {
  const app = express();
  app.use(express.json());

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.post("/polls", async (req, res, next) => {
    const error = validatePollInput(req.body);
    if (error) return res.status(400).json({ error });

    const { question, options } = req.body;
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const pollResult = await client.query(
        "INSERT INTO polls (question) VALUES ($1) RETURNING id, question",
        [question]
      );
      const poll = pollResult.rows[0];

      const insertedOptions = [];
      for (const label of options) {
        const optionResult = await client.query(
          "INSERT INTO options (poll_id, label) VALUES ($1, $2) RETURNING id, label, votes",
          [poll.id, label]
        );
        insertedOptions.push(optionResult.rows[0]);
      }
      await client.query("COMMIT");
      res.status(201).json({ ...poll, options: insertedOptions });
    } catch (err) {
      await client.query("ROLLBACK");
      next(err);
    } finally {
      client.release();
    }
  });

  app.get("/polls/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const pollResult = await pool.query("SELECT id, question FROM polls WHERE id = $1", [id]);
      const poll = pollResult.rows[0];
      if (!poll) return res.status(404).json({ error: "poll not found" });

      const optionsResult = await pool.query(
        "SELECT id, label, votes FROM options WHERE poll_id = $1 ORDER BY id",
        [id]
      );
      res.json({ ...poll, options: optionsResult.rows });
    } catch (err) {
      next(err);
    }
  });

  app.post("/polls/:id/vote", async (req, res, next) => {
    const error = validateVoteInput(req.body);
    if (error) return res.status(400).json({ error });

    try {
      const pollId = Number(req.params.id);
      const { optionId } = req.body;

      const voteResult = await pool.query(
        "UPDATE options SET votes = votes + 1 WHERE id = $1 AND poll_id = $2 RETURNING id",
        [optionId, pollId]
      );
      if (voteResult.rows.length === 0) {
        return res.status(404).json({ error: "option not found on this poll" });
      }

      const pollResult = await pool.query("SELECT id, question FROM polls WHERE id = $1", [pollId]);
      const optionsResult = await pool.query(
        "SELECT id, label, votes FROM options WHERE poll_id = $1 ORDER BY id",
        [pollId]
      );
      res.json({ ...pollResult.rows[0], options: optionsResult.rows });
    } catch (err) {
      next(err);
    }
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "internal error" });
  });

  return app;
}
