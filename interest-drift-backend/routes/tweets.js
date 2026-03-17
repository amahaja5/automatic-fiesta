const express = require('express');
const axios = require('axios');
const router = express.Router();

const X_BASE = 'https://api.twitter.com/2';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchTweets(username) {
  const bearerToken = process.env.X_BEARER_TOKEN;
  const headers = { Authorization: `Bearer ${bearerToken}` };

  // Step 1: Resolve username to user ID
  let userId;
  try {
    const userRes = await axios.get(`${X_BASE}/users/by/username/${username}`, { headers });
    userId = userRes.data.data.id;
  } catch (err) {
    const status = err.response?.status;
    if (status === 404) return { error: 'User not found or account is private' };
    if (status === 401) return { error: 'Invalid Bearer Token' };
    if (status === 429) {
      const retryAfter = err.response?.headers['retry-after'] || 60;
      return { error: 'X API rate limit hit', retryAfter: Number(retryAfter) };
    }
    return { error: 'X API error', status };
  }

  // Step 2: Paginate tweets up to 500
  const allTweets = [];
  let nextToken = undefined;

  while (allTweets.length < 500) {
    const params = {
      max_results: 100,
      'tweet.fields': 'created_at,text,public_metrics',
      expansions: 'author_id',
    };
    if (nextToken) params.pagination_token = nextToken;

    let pageRes;
    try {
      pageRes = await axios.get(`${X_BASE}/users/${userId}/tweets`, { headers, params });
    } catch (err) {
      const status = err.response?.status;
      if (status === 401) return { error: 'Invalid Bearer Token' };
      if (status === 429) {
        const retryAfter = err.response?.headers['retry-after'] || 60;
        return { error: 'X API rate limit hit', retryAfter: Number(retryAfter) };
      }
      return { error: 'X API error', status };
    }

    const tweets = pageRes.data.data || [];
    allTweets.push(...tweets);

    nextToken = pageRes.data.meta?.next_token;
    if (!nextToken) break;

    await sleep(300);
  }

  // Step 3: Shape and return
  const shaped = allTweets
    .filter((t) => !t.text.startsWith('RT '))
    .map((t) => ({
      date: t.created_at ? t.created_at.slice(0, 10) : '',
      text: t.text,
    }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));

  return shaped;
}

router.get('/:username', async (req, res) => {
  const { username } = req.params;
  const result = await fetchTweets(username);
  if (result && result.error) {
    return res.status(400).json(result);
  }
  res.json(result);
});

module.exports = { router, fetchTweets };
