const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;
const VOTES_FILE = path.join(__dirname, 'votes.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve static files (HTML, CSS, JS)

// Initialize votes file if it doesn't exist
if (!fs.existsSync(VOTES_FILE)) {
    fs.writeFileSync(VOTES_FILE, JSON.stringify({ bjp: 150, sp: 120, congress: 100, rjd: 80, aap: 60 }, null, 2));
}

// API: Get vote counts
app.get('/api/votes', (req, res) => {
    try {
        const votes = JSON.parse(fs.readFileSync(VOTES_FILE, 'utf8'));
        res.json(votes);
    } catch (error) {
        res.status(500).json({ error: 'Failed to load votes' });
    }
});

// API: Cast a vote
app.post('/api/vote', (req, res) => {
    const { partyId } = req.body;
    if (!partyId) return res.status(400).json({ error: 'Party ID required' });

    try {
        const votes = JSON.parse(fs.readFileSync(VOTES_FILE, 'utf8'));
        votes[partyId] = (votes[partyId] || 0) + 1;
        fs.writeFileSync(VOTES_FILE, JSON.stringify(votes, null, 2));
        res.json({ success: true, votes });
    } catch (error) {
        res.status(500).json({ error: 'Failed to save vote' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});