# 📍 SensorMap Dashboard - Dokumentasi Lengkap

## 📋 Table of Contents
1. [Pengenalan Project](#pengenalan-project)
2. [Arsitektur Sistem](#arsitektur-sistem)
3. [Fitur Utama](#fitur-utama)
4. [Panduan Setup](#panduan-setup)
5. [API Documentation](#api-documentation)

---

## 🎯 Pengenalan Project

### Apa itu SensorMap?
**SensorMap** adalah aplikasi web monitoring real-time untuk visualisasi sensor getaran (vibration) dan monitoring geofisika di lokasi **Cisewu**. Dashboard ini dirancang untuk memberikan kesadaran situasional yang cepat melalui peta interaktif dan grafik data langsung.

---

## 🏗️ Arsitektur Sistem

Aplikasi menggunakan arsitektur **Client-Server** yang ringan:
- **Backend**: Flask (Python) menyediakan API untuk akses file JSON dan simulasi status sensor.
- **Frontend**: Single Page Application (SPA) menggunakan Vanilla JavaScript, Tailwind CSS, Leaflet.js, dan Chart.js.
- **Mobile First**: Layout responsif dengan sistem sidebar untuk navigasi di perangkat seluler.

---

## 🚀 Fitur Utama (Ready)

### 1. Peta Interaktif & Layer Control
- Visualisasi 61 sensor (4 Monitoring, 57 Vibration) di Cisewu.
- **Layer Switcher**: Mendukung tampilan Default (Street), Satelit (Esri), dan Topografi (OpenTopoMap) untuk analisis kontur tanah.
- **Custom Markers**: Ikon SVG yang berubah warna secara dinamis berdasarkan status sensor (🟢 Hijau, 🟠 Oranye, 🔴 Merah, ⚫ Abu-abu).

### 2. Live Charting & Playback
- Klik pada marker akan membuka panel detail dan grafik.
- **Simulasi Real-time**: Grafik menampilkan aliran data SN, WE, dan V yang terus diperbarui setiap detik.
- **Playback Controls**: Play, Pause, dan Speed Control (0.5x, 1x, 2x) untuk meninjau aliran data.

### 3. Dashboard Responsif (Mobile Friendly)
- **Hamburger Menu**: Navigasi sidebar yang elegan untuk layar kecil.
- **Always Visible Map**: Peta tetap menjadi prioritas utama di semua ukuran layar.
- **Scrollable Event Log**: Log kejadian sistem yang bisa di-scroll tanpa merusak layout utama.

### 4. Simulasi Real-time & Auto-Refresh
- Sistem melakukan *polling* data setiap 5 detik.
- Backend mensimulasikan kejadian acak (alert/offline) untuk memverifikasi fungsionalitas monitoring.
- **Event Log**: Mencatat setiap perubahan status, koneksi gateway, dan aktivitas sensor secara kronologis.

---

## 🛠️ Panduan Setup

### Instalasi Lokal
1. **Instal Python 3.10+**
2. **Instal Flask**: `pip install flask`
3. **Jalankan Aplikasi**: `python main.py`
4. **Akses**: `http://localhost:5000`

---

## 📡 API Documentation

| Endpoint | Method | Keterangan |
|-----------|--------|-----------|
| `/api/get` | `GET` | Mengambil data sensor (repositori, tipe, ID) |
| `/api/status` | `GET` | Mengambil ringkasan status sistem (total, aktif, uptime) |
| `/api/events` | `GET` | Mengambil riwayat log kejadian terbaru |

---

**Version**: 1.1  
**Last Updated**: May 14, 2026  
**Status**: Feature Complete Prototype
