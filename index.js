const express = require('express');
const fetch = require('node-fetch');

const app = express();

const PORT = process.env.PORT || 3000;
const TITLE_ID = process.env.TITLE_ID;
const SECRET_KEY = process.env.SECRET_KEY;

app.get('/', (req, res) => {
    res.send('PlayFab Proxy is running');
});

app.get('/players', async (req, res) => {
    try {
        if (!TITLE_ID || !SECRET_KEY) {
            return res.status(500).json({
                error: "Missing TITLE_ID or SECRET_KEY in environment variables"
            });
        }

        const response = await fetch(`https://${TITLE_ID}.playfabapi.com/Server/ExecuteCloudScript`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-SecretKey': SECRET_KEY
            },
            body: JSON.stringify({
                FunctionName: "getPlayerCount",
                FunctionParameter: {},
                GeneratePlayStreamEvent: false
            })
        });

        const data = await response.json();

        // 🔥 IMPORTANT: show full PlayFab response for debugging
        console.log("PlayFab response:", data);

        if (!response.ok) {
            return res.status(500).json({
                error: "PlayFab request failed",
                details: data
            });
        }

        // Extract result safely
        const result = data?.data?.FunctionResult;

        if (!result) {
            return res.status(500).json({
                error: "No FunctionResult returned",
                playfab: data
            });
        }

        return res.json({
            players: result.players ?? 0
        });

    } catch (err) {
        console.error("Server error:", err);

        return res.status(500).json({
            error: err.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
