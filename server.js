const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const crypto = require('crypto');

const app = express();
const PORT = 3000;
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const ACCESS_KEY = 'your-secure-access-key'; // Change this to something strong

// Serve static files
app.use(express.static(__dirname));

if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR);
}

app.use(bodyParser.json({ limit: '10mb' }));

app.post('/upload', (req, res) => {
    const images = req.body.images;
    if (!images || !Array.isArray(images)) {
        return res.status(400).json({ error: 'No images provided.' });
    }
    const saved = [];
    images.forEach((img, idx) => {
        const matches = img.match(/^data:image\/(png|jpeg);base64,(.+)$/);
        if (!matches) return;
        const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
        const data = matches[2];
        const filename = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}.${ext}`;
        const filepath = path.join(UPLOAD_DIR, filename);
        fs.writeFileSync(filepath, Buffer.from(data, 'base64'));
        saved.push(filename);
    });
    res.json({ success: true, files: saved });
});

app.get('/photos', (req, res) => {
    const key = req.query.key;
    if (key !== ACCESS_KEY) return res.status(403).send('Forbidden');
    const files = fs.readdirSync(UPLOAD_DIR);
    res.json({ files });
});

app.get('/photo/:name', (req, res) => {
    const key = req.query.key;
    if (key !== ACCESS_KEY) return res.status(403).send('Forbidden');
    const file = path.join(UPLOAD_DIR, req.params.name);
    if (!fs.existsSync(file)) return res.status(404).send('Not found');
    res.sendFile(file);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
