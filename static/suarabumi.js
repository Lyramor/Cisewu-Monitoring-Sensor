/**
 * CISEWU SENSOR MONITORING SYSTEM
 * Main JavaScript Application - Responsive Sidebar Version
 */

// ============================================================================
// GLOBAL STATE
// ============================================================================

const state = {
    map: null,
    sensors: [],
    markers: {},
    selectedSensor: null,
    currentFilter: 'dashboard',
    autoRefreshEnabled: true,
    autoRefreshInterval: null,
    eventLogs: [],
    chartInstance: null,
    isPlaying: false,
    playbackSpeed: 1,
    chartUpdateInterval: null,
    currentProgress: 0
};

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener('DOMContentLoaded', async function() {
    console.log('🚀 Initializing Responsive Dashboard...');
    
    try {
        initializeMap();
        await loadSensors();
        setupEventListeners();
        startAutoRefresh();
        await loadEventLogs();
        await updateStatusPanel();
        startChartUpdateLoop();
        console.log('✅ Initialization complete');
    } catch (e) {
        console.error('❌ Initialization error:', e);
    }
});

function startChartUpdateLoop() {
    if (state.chartUpdateInterval) clearInterval(state.chartUpdateInterval);
    state.chartUpdateInterval = setInterval(() => {
        if (state.selectedSensor && state.isPlaying) {
            updateChartData();
        }
    }, 1000 / state.playbackSpeed);
}

// ============================================================================
// MAP INITIALIZATION
// ============================================================================

function initializeMap() {
    try {
        const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' });
        const satellite = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri' });
        const topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { attribution: 'Map data: &copy; OSM | Style: &copy; Topo' });

        state.map = L.map('sensor-map', { center: [-7.375, 107.499], zoom: 12, layers: [osm], zoomControl: false });
        L.control.layers({ "Default": osm, "Satelit": satellite, "Topografi": topo }, null, { position: 'topright' }).addTo(state.map);
        
        setupMapControls();
        state.map.on('mousemove', (e) => {
            const el = document.getElementById('coordinates');
            if (el) el.textContent = `${e.latlng.lat.toFixed(4)}° S, ${e.latlng.lng.toFixed(4)}° E`;
        });
    } catch (e) { console.error('Map Error:', e); }
}

function setupMapControls() {
    document.getElementById('map-zoom-in').onclick = () => state.map.zoomIn();
    document.getElementById('map-zoom-out').onclick = () => state.map.zoomOut();
    document.getElementById('map-center').onclick = () => state.map.setView([-7.375, 107.499], 12);
}

function normalizeSensorData(sensor) {
    const s = { ...sensor };
    s.sid = s.sid || s.Stasiun || s.File || '';
    const lat = s.lat ?? s.Lat ?? (Array.isArray(s.location) ? s.location[0] : s.location?.lat);
    const lng = s.lng ?? s.Lon ?? (Array.isArray(s.location) ? s.location[1] : s.location?.lng);
    s.lat = Number(lat); s.lng = Number(lng);
    s.type_name = s.type_name || s.type || (s.sid.startsWith('CS') ? 'vibration' : 'monitoring');
    s.status = s.status || 'green';
    s.last_update = s.last_update || new Date().toISOString();
    return s;
}

function createSensorIcon(color) {
    const svg = `<svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><circle cx="16" cy="16" r="15" fill="${color}" opacity="0.2" stroke="${color}" stroke-width="2"/><circle cx="16" cy="16" r="8" fill="${color}"/></svg>`;
    return L.icon({ iconUrl: 'data:image/svg+xml;base64,' + btoa(svg), iconSize: [32, 32], iconAnchor: [16, 16] });
}

function addSensorMarker(sensor) {
    const colors = { 'green': '#22c55e', 'yellow': '#f59e0b', 'red': '#ef4444', 'offline': '#6b7280' };
    const marker = L.marker([sensor.lat, sensor.lng], { icon: createSensorIcon(colors[sensor.status] || '#3b82f6') }).addTo(state.map);
    marker.on('click', () => selectSensor(sensor));
    state.markers[sensor.sid] = marker;
}

async function loadSensors() {
    try {
        const res = await fetch('/api/get?rep=cisewu&sty=all&sid=all');
        const data = await res.json();
        state.sensors = data.map(normalizeSensorData).filter(s => isFinite(s.lat) && isFinite(s.lng));
        state.sensors.forEach(s => {
            if (state.markers[s.sid]) {
                const colors = { 'green': '#22c55e', 'yellow': '#f59e0b', 'red': '#ef4444', 'offline': '#6b7280' };
                state.markers[s.sid].setIcon(createSensorIcon(colors[s.status] || '#3b82f6'));
            } else addSensorMarker(s);
        });
    } catch (e) {}
}

function filterSensors(type) {
    state.currentFilter = type;
    document.querySelectorAll('.nav-tab').forEach(tab => {
        const active = tab.dataset.tab === type;
        tab.classList.toggle('border-l-on-primary-container', active);
        tab.classList.toggle('bg-primary/40', active);
        tab.classList.toggle('text-white', active);
        tab.classList.toggle('border-l-transparent', !active);
        tab.classList.toggle('text-on-primary-container', !active);
    });
    Object.entries(state.markers).forEach(([sid, m]) => {
        const s = state.sensors.find(sensor => sensor.sid === sid);
        if (type === 'dashboard' || (s && s.type_name === type)) state.map.addLayer(m);
        else state.map.removeLayer(m);
    });
    if (window.innerWidth < 1024) closeSidebar();
}

function selectSensor(sensor) {
    state.selectedSensor = sensor;
    state.isPlaying = true;
    state.currentProgress = 0;
    updateSensorDetailPanel(sensor);
    generateChart(sensor);
    updatePlaybackUI();
    updateTimelineUI();
    addLocalEvent('info', sensor.sid, `Selected: ${sensor.sid}`);
}

function updateSensorDetailPanel(s) {
    const el = document.getElementById('sensor-info');
    if (el) el.textContent = `${s.sid} • ${s.type_name.toUpperCase()} • ${s.status.toUpperCase()}`;
    const lu = document.getElementById('last-update');
    if (lu) {
        const diff = Math.floor((new Date() - new Date(s.last_update)) / 60000);
        lu.textContent = diff < 1 ? 'Just now' : `${diff}m ago`;
    }
}

function generateChart(s) {
    const canvas = document.getElementById('sensorChart');
    if (!canvas) return;
    if (state.chartInstance) state.chartInstance.destroy();
    state.chartInstance = new Chart(canvas.getContext('2d'), {
        type: 'line',
        data: {
            labels: Array.from({length: 100}, (_, i) => i),
            datasets: [
                { label: 'SN', data: Array(100).fill(0).map(() => Math.random() * 5), borderColor: '#3b82f6', tension: 0.4, fill: true, pointRadius: 0 },
                { label: 'WE', data: Array(100).fill(0).map(() => Math.random() * 5), borderColor: '#f59e0b', tension: 0.4, fill: true, pointRadius: 0 },
                { label: 'V', data: Array(100).fill(0).map(() => Math.random() * 5), borderColor: '#10b981', tension: 0.4, fill: true, pointRadius: 0 }
            ]
        },
        options: { responsive: true, maintainAspectRatio: false, animation: false, scales: { y: { beginAtZero: true, max: 10 } } }
    });
}

function updateChartData() {
    if (!state.chartInstance) return;
    state.chartInstance.data.datasets.forEach(ds => {
        ds.data.shift();
        ds.data.push(Math.max(0, Math.min(10, ds.data[ds.data.length - 1] + (Math.random() - 0.5) * 2)));
    });
    state.chartInstance.update('none');
    state.currentProgress = (state.currentProgress + 0.5) % 100;
    updateTimelineUI();
}

function updateTimelineUI() {
    const p = document.getElementById('timeline-progress');
    const h = document.getElementById('timeline-handle');
    if (p) p.style.width = `${state.currentProgress}%`;
    if (h) h.style.left = `${state.currentProgress}%`;
}

async function updateStatusPanel() {
    try {
        const res = await fetch('/api/status');
        const s = await res.json();
        document.getElementById('stat-total').textContent = s.total_sensors;
        document.getElementById('stat-active').textContent = s.active;
        document.getElementById('stat-offline').textContent = s.offline;
        document.getElementById('stat-alert').textContent = s.alert;
        document.getElementById('network-uptime').textContent = `${s.network_uptime}% Uptime`;
        document.getElementById('health-bar').style.width = `${s.network_uptime}%`;
    } catch (e) {}
}

async function loadEventLogs() {
    try {
        const res = await fetch('/api/events?limit=50');
        state.eventLogs = await res.json();
        const log = document.getElementById('event-log');
        if (!log) return;
        log.innerHTML = state.eventLogs.map(e => `<div class="p-2 mb-2 border-l-4 ${e.severity === 'error' ? 'border-red-500 bg-red-500/10' : 'border-blue-500 bg-blue-500/10'} rounded"><p class="text-[10px] font-bold uppercase">${e.type}</p><p class="text-[11px]">${e.message}</p></div>`).join('');
    } catch (e) {}
}

function addLocalEvent(sev, sid, msg) {
    state.eventLogs.unshift({ timestamp: new Date().toISOString(), type: 'LOCAL', sensor_id: sid, message: msg, severity: sev });
    if (state.eventLogs.length > 50) state.eventLogs.pop();
    loadEventLogs();
}

function startAutoRefresh() {
    const cb = document.getElementById('auto-refresh');
    if (cb) cb.onchange = () => { state.autoRefreshEnabled = cb.checked; state.autoRefreshEnabled ? startRefreshTimer() : stopRefreshTimer(); };
    if (state.autoRefreshEnabled) startRefreshTimer();
}

function startRefreshTimer() {
    const txt = document.getElementById('refresh-status');
    if (state.autoRefreshInterval) clearInterval(state.autoRefreshInterval);
    state.autoRefreshInterval = setInterval(async () => {
        if (txt) txt.textContent = 'Updating...';
        await loadSensors(); await updateStatusPanel(); await loadEventLogs();
        if (txt) txt.textContent = 'Last update: ' + new Date().toLocaleTimeString();
    }, 5000);
}

function stopRefreshTimer() {
    if (state.autoRefreshInterval) { clearInterval(state.autoRefreshInterval); state.autoRefreshInterval = null; }
    const txt = document.getElementById('refresh-status');
    if (txt) txt.textContent = 'Auto-refresh paused';
}

function openSidebar() {
    document.getElementById('sidebar').classList.remove('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.remove('hidden');
}

function closeSidebar() {
    document.getElementById('sidebar').classList.add('-translate-x-full');
    document.getElementById('sidebar-overlay').classList.add('hidden');
}

function updatePlaybackUI() {
    const pl = document.getElementById('chart-play');
    const pa = document.getElementById('chart-pause');
    if (pl) { pl.classList.toggle('text-blue-400', state.isPlaying); pl.classList.toggle('text-on-primary-container', !state.isPlaying); }
    if (pa) { pa.classList.toggle('text-red-400', !state.isPlaying); pa.classList.toggle('text-on-primary-container', state.isPlaying); }
}

function setupEventListeners() {
    document.getElementById('open-sidebar')?.addEventListener('click', openSidebar);
    document.getElementById('close-sidebar')?.addEventListener('click', closeSidebar);
    document.getElementById('sidebar-overlay')?.addEventListener('click', closeSidebar);
    document.querySelectorAll('.nav-tab').forEach(t => t.onclick = () => filterSensors(t.dataset.tab));
    document.getElementById('chart-play').onclick = () => { state.isPlaying = true; updatePlaybackUI(); };
    document.getElementById('chart-pause').onclick = () => { state.isPlaying = false; updatePlaybackUI(); };
    document.getElementById('speed-select').onchange = (e) => { state.playbackSpeed = parseFloat(e.target.value); startChartUpdateLoop(); };
    document.getElementById('timeline').onclick = (e) => { const r = e.currentTarget.getBoundingClientRect(); state.currentProgress = ((e.clientX - r.left) / r.width) * 100; updateTimelineUI(); };
    updatePlaybackUI();
}
