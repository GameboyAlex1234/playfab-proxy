const express = require('express');
const fetch = require('node-fetch');

const app = express();

const TITLE_ID = process.env.TITLE_ID;
const SECRET_KEY = process.env.SECRET_KEY;

app.get('/players', async (req, res) => {
    try {
        const response = await fetch(`https://${TITLE_ID}.playfabapi.com/Server/ExecuteCloudScript`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-SecretKey': SECRET_KEY
            },
            body: JSON.stringify({
                FunctionName: "getPlayerCount"
            })
        });

        const data = await response.json();
        const count = data.data.FunctionResult.players;

        res.json({ players: count });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'failed' });
    }
});

app.listen(3000, () => console.log('Server running'));
