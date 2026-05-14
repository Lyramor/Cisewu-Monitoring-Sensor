# 🛰️ SensorMap Dashboard - Cisewu Monitoring System

**SensorMap Dashboard** adalah platform visualisasi dan monitoring real-time yang dirancang khusus untuk memantau aktivitas sensor geofisika dan getaran di wilayah Cisewu. Aplikasi ini menggabungkan peta interaktif, grafik data langsung, dan sistem log kejadian dalam satu antarmuka yang modern dan responsif.

## 🚀 Fitur Utama

- **Peta Interaktif (Leaflet.js)**: 
  - Visualisasi 61 titik sensor (Monitoring & Vibration).
  - Kontrol Layer: Ganti tampilan antara Peta Jalan, Satelit (Esri), dan Topografi (Kontur).
  - Marker Dinamis: Warna marker berubah otomatis berdasarkan status (Hijau = Normal, Merah = Alert, Abu-abu = Offline).
- **Grafik Real-time (Chart.js)**:
  - Aliran data langsung untuk saluran SN, WE, dan V.
  - Kontrol Playback: Play, Pause, dan pilihan kecepatan (0.5x, 1x, 2x).
  - Timeline interaktif untuk navigasi data.
- **Mobile Responsive & Sidebar**:
  - Desain khusus seluler dengan **Menu Hamburger**.
  - Navigasi Sidebar yang elegan untuk kategori sensor.
  - Peta tetap terlihat (Always Visible) di semua ukuran layar.
- **Monitoring & Log Kejadian**:
  - Auto-Refresh setiap 5 detik.
  - Quick Status Panel untuk ringkasan kesehatan jaringan dan total sensor aktif.
  - Event Log mandiri yang bisa di-scroll untuk melacak riwayat peringatan sistem.

## 🛠️ Teknologi yang Digunakan

- **Backend**: Python, Flask (Ringan dan cepat).
- **Frontend**: Vanilla JavaScript, Tailwind CSS (Styling modern).
- **Maps**: Leaflet.js (Peta interaktif open-source).
- **Charts**: Chart.js (Visualisasi data performa tinggi).
- **Data**: JSON (Penyimpanan data berbasis file yang fleksibel).

## 📂 Struktur Proyek

- `main.py`: Server Flask dan API endpoints.
- `templates/main.html`: Antarmuka Dashboard utama.
- `static/suarabumi.js`: Logika aplikasi frontend (Peta, Grafik, Refresh).
- `data/`: Folder penyimpanan data JSON untuk sensor Cisewu.
- `GEMINI.md` & `FLOW_DESIGN.md`: Dokumentasi teknis mendalam.

## ⚙️ Cara Menjalankan

1.  Pastikan Anda memiliki **Python 3.10+** terinstal.
2.  Instal dependensi (Flask):
    ```bash
    pip install flask
    ```
3.  Jalankan server:
    ```bash
    python main.py
    ```
4.  Buka browser dan akses:
    ```
    http://localhost:5000
    ```

## 📝 Catatan
Proyek ini merupakan prototipe fungsional yang mensimulasikan monitoring real-time menggunakan data statis dan generator kejadian acak untuk tujuan demonstrasi.

---
**Version**: 1.1  
**Author**: Gemini CLI Assistant  
**Status**: Feature Complete Prototype
