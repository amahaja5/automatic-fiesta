const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const router = express.Router();

const client = new Anthropic();

function groupTweets(tweets) {
  let numPeriods;
  if (tweets.length < 50) numPeriods = 3;
  else if (tweets.length <= 150) numPeriods = 4;
  else numPeriods = tweets.length >= 300 ? 6 : 5;

  const size = Math.ceil(tweets.length / numPeriods);
  const groups = [];
  for (let i = 0; i < numPeriods; i++) {
    const slice = tweets.slice(i * size, (i + 1) * size);
    if (slice.length === 0) break;
    groups.push(slice);
  }
  return groups;
}

function buildPrompt(username, tweets, groupedTweets) {
  const N = groupedTweets.length;
  return `You are analyzing the Twitter history of @${username}.

Here are their tweets in chronological order, grouped into ${N} time periods:
${JSON.stringify(groupedTweets)}

Task: Identify how their interests shifted across these periods.
For each period, determine 2–4 dominant topic clusters.

Return ONLY valid JSON — no markdown fences, no explanation:
{
  "username": "${username}",
  "tweetCount": ${tweets.length},
  "summary": "2–3 sentence narrative of how their interests evolved",
  "allTopics": ["Topic1", "Topic2", ...],
  "periods": [
    {
      "label": "Jan 2022",
      "topics": [
        { "name": "Topic1", "percentage": 60, "keywords": ["word1", "word2", "word3"] },
        { "name": "Topic2", "percentage": 40, "keywords": ["word4", "word5", "word6"] }
      ]
    }
  ]
}

Rules:
- percentages per period must sum to exactly 100
- use short, human-readable topic names (e.g. "Crypto", "AI/ML", "Parenting")
- keywords should be actual words from the tweets, not generic labels
- label each period by its dominant month + year (e.g. "Mar 2023")`;
}

async function callClaude(prompt, retryInstruction = '') {
  const fullPrompt = retryInstruction ? `${prompt}\n\n${retryInstruction}` : prompt;
  const message = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    messages: [{ role: 'user', content: fullPrompt }],
  });
  return message.content[0].text;
}

router.post('/', async (req, res) => {
  const { username, tweets } = req.body;

  if (!tweets || tweets.length < 5) {
    return res.status(400).json({ error: 'Not enough tweets to analyze (minimum 5)' });
  }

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
    // Retry once with stricter instruction
    try {
      raw = await callClaude(prompt, 'Return ONLY the raw JSON object, nothing else.');
      parsed = JSON.parse(raw);
    } catch {
      return res.status(500).json({ error: 'Failed to parse Claude response as JSON' });
    }
  }

  res.json(parsed);
});

module.exports = { router, groupTweets, buildPrompt, callClaude };
