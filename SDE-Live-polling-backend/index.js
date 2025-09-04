const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// In-memory data (resets when server restarts)
let poll = null;
let answers = [];

// Teacher creates a poll
app.post("/create-poll", (req, res) => {
  const { question, options, timeLimit = 60 } = req.body;

  if (!question || !options || options.length < 2) {
    return res.status(400).json({ success: false, message: "Invalid poll data" });
  }

  poll = {
    id: Date.now(),
    question,
    options,
    timeLimit,
    createdAt: Date.now(),
  };
  answers = [];

  res.json({ success: true, poll });
});

// Anyone gets current poll
app.get("/poll", (req, res) => {
  if (!poll) return res.json({ poll: null, answers: [] });

  const elapsed = Math.floor((Date.now() - poll.createdAt) / 1000);
  const remaining = poll.timeLimit - elapsed;
  const isActive = remaining > 0;

  res.json({ poll, answers, remaining, isActive });
});

// Student submits answer
app.post("/answer", (req, res) => {
  const { student, option } = req.body;

  if (!poll) {
    return res.status(400).json({ success: false, message: "No active poll" });
  }

  const alreadyAnswered = answers.find((a) => a.student === student);
  if (alreadyAnswered) {
    return res.status(400).json({ success: false, message: "Already answered" });
  }

  if (!poll.options.includes(option)) {
    return res.status(400).json({ success: false, message: "Invalid option" });
  }

  answers.push({ student, option });
  res.json({ success: true });
});

// Teacher clears poll
app.post("/clear-poll", (req, res) => {
  poll = null;
  answers = [];
  res.json({ success: true });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));

