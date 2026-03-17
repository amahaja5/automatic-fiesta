require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { router: tweetsRouter, fetchTweets } = require('./routes/tweets');
const { router: analyzeRouter, groupTweets, buildPrompt, callClaude } = require('./routes/analyze');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/tweets', tweetsRouter);
app.use('/api/analyze', analyzeRouter);

// Combined drift route
app.get('/api/drift/:username', async (req, res) => {
  const { username } = req.params;

  const tweets = await fetchTweets(username);
  if (tweets && tweets.error) {
    return res.status(400).json(tweets);
  }

  res.setHeader('X-Tweet-Count', tweets.length);

  const groupedTweets = groupTweets(tweets);
  const prompt = buildPrompt(username, tweets, groupedTweets);

  let raw;
  try {
    raw = await callClaude(prompt);
  } catch (err) {
    return res.status(500).json({ error: 'Claude API error', details: err.message });
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    try {
      raw = await callClaude(prompt, 'Return ONLY the raw JSON object, nothing else.');
      parsed = JSON.parse(raw);
    } catch {
      return res.status(500).json({ error: 'Failed to parse Claude response as JSON' });
    }
  }

  res.json(parsed);
});

app.listen(PORT, () => {
  console.log(`Interest Drift backend running on port ${PORT}`);
});
