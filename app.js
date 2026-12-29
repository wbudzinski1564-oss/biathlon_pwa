// ==========================================
// WORKER 1: OFFLINE OCR & COMPUTER VISION ENGINE
// ==========================================

let videoElement = null;
let canvasElement = null;
let canvasCtx = null;
let ocrWorker = null;
let isScanningOCR = false;
let manualOverride = false;
let calibrationThreshold = 128;

// ROIs
let laneBoxROI = { x: 50, y: 50, w: 100, h: 50 };
let targetROIs = [
    { id: 1, x: 50, y: 150, w: 40, h: 40, state: false, lastTransition: 0 },
    { id: 2, x: 100, y: 150, w: 40, h: 40, state: false, lastTransition: 0 },
    { id: 3, x: 150, y: 150, w: 40, h: 40, state: false, lastTransition: 0 },
    { id: 4, x: 200, y: 150, w: 40, h: 40, state: false, lastTransition: 0 },
    { id: 5, x: 250, y: 150, w: 40, h: 40, state: false, lastTransition: 0 }
];

let boutActive = false;
let boutStartTime = null;
let shotCount = 0;
let targetOrderLog = [];
let splitTimesLog = [];
let lastHitTime = null;
let inactivityTimer = null;

async function initOCR() {
    try {
        ocrWorker = await Tesseract.createWorker({
            workerPath: './vendor/worker.min.js',
            corePath: './vendor/core.js',
            langPath: './vendor/'
        });
        await ocrWorker.loadLanguage('eng');
        await ocrWorker.initialize('eng');
        console.log("Tesseract OCR initialized locally from ./vendor/");
    } catch (err) {
        console.error("Failed to initialize offline OCR:", err);
    }
}

async function startCameraAndCV() {
    videoElement = document.getElementById('camera-stream');
    canvasElement = document.getElementById('cv-canvas');
    if (!videoElement || !canvasElement) return;

    canvasCtx = canvasElement.getContext('2d');

    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        videoElement.srcObject = stream;
        await videoElement.play();
        requestAnimationFrame(processVideoFrame);
    } catch (err) {
        console.error("Camera access failed:", err);
        alert("Camera access required for OCR and Target Scoring.");
    }
}

function processVideoFrame() {
    if (!videoElement || videoElement.paused || videoElement.ended) return;

    if (canvasElement.width !== videoElement.videoWidth || canvasElement.height !== videoElement.videoHeight) {
        canvasElement.width = videoElement.videoWidth || 640;
        canvasElement.height = videoElement.videoHeight || 480;
    }

    canvasCtx.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);

    // Draw ROIs on overlay
    drawROIs();

    // Sample pixels for hit detection
    detectHits();

    // Periodically run OCR for Lane Number (every ~30 frames)
    if (!isScanningOCR && Math.random() < 0.033) {
        runLaneOCR();
    }

    requestAnimationFrame(processVideoFrame);
}

function drawROIs() {
    canvasCtx.strokeStyle = manualOverride ? '#ffc107' : '#00ff00';
    canvasCtx.lineWidth = 2;

    // Lane Box
    canvasCtx.strokeRect(laneBoxROI.x, laneBoxROI.y, laneBoxROI.w, laneBoxROI.h);

    // Targets
    targetROIs.forEach(t => {
        canvasCtx.strokeStyle = t.state ? '#0000ff' : '#ff0000';
        canvasCtx.strokeRect(t.x, t.y, t.w, t.h);
    });
}

async function runLaneOCR() {
    if (!ocrWorker || manualOverride) return;
    isScanningOCR = true;
    try {
        const imageData = canvasCtx.getImageData(laneBoxROI.x, laneBoxROI.y, laneBoxROI.w, laneBoxROI.h);
        // Create temporary canvas for OCR crop
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = laneBoxROI.w;
        tempCanvas.height = laneBoxROI.h;
        tempCanvas.getContext('2d').putImageData(imageData, 0, 0);

        const { data: { text } } = await ocrWorker.recognize(tempCanvas);
        const cleaned = text.replace(/\\D/g, '');
        if (cleaned) {
            const laneNum = parseInt(cleaned, 10);
            const laneDisplay = document.getElementById('current-lane-display');
            if (laneDisplay) laneDisplay.textContent = laneNum;
        }
    } catch (err) {
        console.error("OCR recognition error:", err);
    } finally {
        isScanningOCR = false;
    }
}

function calibrateThreshold() {
    try {
        const t1 = targetROIs[0];
        const imgData = canvasCtx.getImageData(t1.x, t1.y, t1.w, t1.h);
        let totalLum = 0;
        for (let i = 0; i < imgData.data.length; i += 4) {
            const r = imgData.data[i];
            const g = imgData.data[i+1];
            const b = imgData.data[i+2];
            totalLum += (0.299 * r + 0.587 * g + 0.114 * b);
        }
        const avgLum = totalLum / (imgData.data.length / 4);
        calibrationThreshold = avgLum * 0.85; // set threshold relative to current ambient light
        console.log("Calibrated threshold:", calibrationThreshold);
        alert(Calibrated! Threshold set to \\);
    } catch (err) {
        console.error("Calibration error:", err);
    }
}

function detectHits() {
    const now = Date.now();
    let allBlack = true;

    targetROIs.forEach((target, index) => {
        const imgData = canvasCtx.getImageData(target.x, target.y, target.w, target.h);
        let darkPixels = 0;
        const totalPixels = imgData.data.length / 4;

        for (let i = 0; i < imgData.data.length; i += 4) {
            const r = imgData.data[i];
            const g = imgData.data[i+1];
            const b = imgData.data[i+2];
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;
            if (lum < calibrationThreshold) {
                darkPixels++;
            }
        }

        const isDark = (darkPixels / totalPixels) > 0.5; // >50% black
        if (!isDark) allBlack = false;

        // Debounce transition white -> black
        if (isDark && !target.state && (now - target.lastTransition > 200)) {
            target.state = true;
            target.lastTransition = now;
            handleTargetHit(index + 1, now);
        } else if (!isDark && target.state && (now - target.lastTransition > 200)) {
            target.state = false; // reset when white again
            target.lastTransition = now;
        }
    });

    // Check pull-cord trigger (all 5 targets turn black simultaneously)
    if (allBlack && boutActive && (now - lastHitTime > 1000)) {
        finalizeBout("Pull-cord trigger");
    }
}

function handleTargetHit(targetNum, now) {
    if (!boutActive) {
        startBout(now);
    }

    shotCount++;
    targetOrderLog.push(targetNum);

    const split = lastHitTime ? (now - lastHitTime) : 0;
    splitTimesLog.push(split);
    lastHitTime = now;

    updateHUD();

    // Reset inactivity timer (auto finalize after 15s inactivity)
    if (inactivityTimer) clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
        if (boutActive) finalizeBout("Inactivity timeout");
    }, 15000);
}

function startBout(now) {
    boutActive = true;
    boutStartTime = now;
    shotCount = 0;
    targetOrderLog = [];
    splitTimesLog = [];
    lastHitTime = now;
    console.log("Bout started!");
}

function finalizeBout(reason) {
    if (!boutActive) return;
    boutActive = false;
    if (inactivityTimer) clearTimeout(inactivityTimer);

    const laneNum = parseInt(document.getElementById('current-lane-display')?.textContent || '1', 10);
    const boutData = {
        timestamp: new Date().toISOString(),
        laneNumber: laneNum,
        totalHits: shotCount,
        targetOrder: [...targetOrderLog],
        splitTimes: [...splitTimesLog]
    };

    console.log("Bout finalized due to:", reason, boutData);
    saveBout(boutData);
    alert(Bout finalized! Total Hits: \\. Saved to local storage.);
    
    // Reset targets state
    targetROIs.forEach(t => t.state = false);
    updateHUD();
}

function updateHUD() {
    const hitsEl = document.getElementById('hud-hits');
    const timerEl = document.getElementById('hud-timer');
    if (hitsEl) hitsEl.textContent = shotCount;
    if (timerEl && boutStartTime) {
        const duration = ((Date.now() - boutStartTime) / 1000).toFixed(1);
        timerEl.textContent = \\s;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initOCR();
    const startCamBtn = document.getElementById("start-camera-btn");
    if (startCamBtn) startCamBtn.addEventListener("click", startCameraAndCV);

    const calibrateBtn = document.getElementById("calibrate-btn");
    if (calibrateBtn) calibrateBtn.addEventListener("click", calibrateThreshold);
});\n\n
// ==========================================
// WORKER 2: OFFLINE STORAGE & GOOGLE SHEETS AUTO-SYNC
// ==========================================

const DB_NAME = "FencingScorerDB";
const STORE_NAME = "bouts";
const DB_VERSION = 1;

let db = null;

// Initialize IndexedDB
function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = (event) => {
            console.error("IndexedDB error:", event.target.error);
            reject(event.target.error);
        };
        request.onsuccess = (event) => {
            db = event.target.result;
            console.log("IndexedDB initialized successfully.");
            resolve(db);
        };
        request.onupgradeneeded = (event) => {
            const database = event.target.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
                const store = database.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
                store.createIndex("timestamp", "timestamp", { unique: false });
                store.createIndex("syncStatus", "syncStatus", { unique: false });
                console.log("Object store 'bouts' created.");
            }
        };
    });
}

// Save a completed bout
async function saveBout(boutData) {
    if (!db) await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        
        const record = {
            timestamp: boutData.timestamp || new Date().toISOString(),
            laneNumber: boutData.laneNumber || 1,
            totalHits: boutData.totalHits || 0,
            targetOrder: boutData.targetOrder || [], // shot-by-shot target order
            splitTimes: boutData.splitTimes || [],     // split times between hits
            syncStatus: "pending"                      // pending | synced
        };

        const request = store.add(record);
        request.onsuccess = () => {
            console.log("Bout saved locally:", record);
            updateBoutHistoryUI();
            resolve(request.result);
            // Attempt background sync if online
            if (navigator.onLine) {
                syncBoutsWithCloud();
            }
        };
        request.onerror = (event) => {
            console.error("Error saving bout:", event.target.error);
            reject(event.target.error);
        };
    });
}

// Fetch all saved bouts
async function getAllBouts() {
    if (!db) await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], "readonly");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = (event) => reject(event.target.error);
    });
}

// Background sync manager & manual Sync Now button
async function syncBoutsWithCloud() {
    const webAppUrl = localStorage.getItem("gas_webapp_url");
    if (!webAppUrl) {
        console.warn("Google Apps Script Web App URL not configured.");
        showSyncStatus("?? Google Sheets URL not configured in settings.", "warning");
        return;
    }

    try {
        const bouts = await getAllBouts();
        const pendingBouts = bouts.filter(b => b.syncStatus === "pending");

        if (pendingBouts.length === 0) {
            showSyncStatus("? All bouts already synced.", "success");
            return;
        }

        showSyncStatus(`?? Syncing ${pendingBouts.length} bout(s) to Google Sheets...`, "info");

        for (const bout of pendingBouts) {
            const payload = {
                id: bout.id,
                timestamp: bout.timestamp,
                laneNumber: bout.laneNumber,
                totalHits: bout.totalHits,
                targetOrder: JSON.stringify(bout.targetOrder),
                splitTimes: JSON.stringify(bout.splitTimes)
            };

            const response = await fetch(webAppUrl, {
                method: "POST",
                mode: "no-cors", // Standard for simple Google Apps Script webhooks
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            // Mark as synced locally
            await markBoutSynced(bout.id);
        }

        showSyncStatus("? Sync completed successfully!", "success");
        updateBoutHistoryUI();

    } catch (err) {
        console.error("Sync failed:", err);
        showSyncStatus("? Sync failed. Will retry when online.", "error");
    }
}

// Mark bout as synced in IndexedDB
async function markBoutSynced(id) {
    if (!db) await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(id);
        request.onsuccess = () => {
            const data = request.result;
            if (data) {
                data.syncStatus = "synced";
                store.put(data);
                resolve();
            }
        };
        request.onerror = (event) => reject(event.target.error);
    });
}

// Listen to online/offline events
window.addEventListener("online", () => {
    console.log("Network online. Triggering automatic sync...");
    showSyncStatus("?? Back online. Auto-syncing bouts...", "info");
    syncBoutsWithCloud();
});

window.addEventListener("offline", () => {
    console.log("Network offline.");
    showSyncStatus("?? Offline mode. Bouts saved locally.", "warning");
});

// UI Helpers for Bout History Log & Export
async function updateBoutHistoryUI() {
    const container = document.getElementById("bout-history-list");
    if (!container) return;

    const bouts = await getAllBouts();
    if (bouts.length === 0) {
        container.innerHTML = "<p class='text-muted'>No completed bouts recorded yet.</p>";
        return;
    }

    let html = "<div class='table-responsive'><table class='table table-dark table-striped table-sm'><thead><tr><th>ID</th><th>Time</th><th>Lane</th><th>Hits</th><th>Status</th><th>Targets</th></tr></thead><tbody>";
    
    bouts.slice().reverse().forEach(b => {
        const badgeClass = b.syncStatus === "synced" ? "badge bg-success" : "badge bg-warning text-dark";
        html += `<tr>
            <td>#\${b.id}</td>
            <td>\${new Date(b.timestamp).toLocaleTimeString()}</td>
            <td>\${b.laneNumber}</td>
            <td>\${b.totalHits}</td>
            <td><span class="\${badgeClass}">\${b.syncStatus}</span></td>
            <td>\${b.targetOrder.join(', ')}</td>
        </tr>`;
    });
    html += "</tbody></table></div>";
    container.innerHTML = html;
}

// Export functions
async function exportJSON() {
    const bouts = await getAllBouts();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(bouts, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `fencing_bouts_\${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

async function exportCSV() {
    const bouts = await getAllBouts();
    if (bouts.length === 0) {
        alert("No bouts to export!");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,ID,Timestamp,Lane,TotalHits,TargetOrder,SplitTimes,SyncStatus\n";
    bouts.forEach(b => {
        const row = [
            b.id,
            `"\${b.timestamp}"`,
            b.laneNumber,
            b.totalHits,
            `"\${b.targetOrder.join(';')}"`,
            `"\${b.splitTimes.join(';')}"`,
            b.syncStatus
        ];
        csvContent += row.join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `fencing_bouts_\${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
}

function showSyncStatus(msg, type) {
    const el = document.getElementById("sync-status-banner");
    if (!el) return;
    el.textContent = msg;
    el.className = `alert alert-\${type === 'success' ? 'success' : type === 'warning' ? 'warning' : 'info'} mt-2`;
    el.style.display = "block";
    setTimeout(() => { el.style.display = "none"; }, 5000);
}

// Initialize on load
document.addEventListener("DOMContentLoaded", () => {
    initDB().then(() => updateBoutHistoryUI());
    
    // Bind buttons if present
    const syncBtn = document.getElementById("sync-now-btn");
    if (syncBtn) syncBtn.addEventListener("click", syncBoutsWithCloud);

    const jsonBtn = document.getElementById("export-json-btn");
    if (jsonBtn) jsonBtn.addEventListener("click", exportJSON);

    const csvBtn = document.getElementById("export-csv-btn");
    if (csvBtn) csvBtn.addEventListener("click", exportCSV);

    const saveUrlBtn = document.getElementById("save-url-btn");
    if (saveUrlBtn) {
        const input = document.getElementById("gas-url-input");
        if (input) input.value = localStorage.getItem("gas_webapp_url") || "";
        saveUrlBtn.addEventListener("click", () => {
            localStorage.setItem("gas_webapp_url", input.value.trim());
            alert("Google Apps Script Web App URL saved successfully!");
        });
    }
});

