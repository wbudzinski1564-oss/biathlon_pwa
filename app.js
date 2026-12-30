// ==========================================
// FENCING & BIATHLON OCR PWA - MAIN APP (v7)
// ==========================================

window.onerror = function(msg, url, line, col, error) {
    const errStr = "JS Error: " + msg + " (" + line + ":" + col + ")";
    console.error("[GLOBAL ERROR]", errStr, error);
    const bar = document.getElementById("debug-status-bar");
    if (bar) {
        bar.textContent = "[" + new Date().toLocaleTimeString() + "] " + errStr;
    }
};

window.onunhandledrejection = function(event) {
    const errStr = "Unhandled Rejection: " + (event.reason?.message || event.reason);
    console.error("[UNHANDLED REJECTION]", event.reason);
    const bar = document.getElementById("debug-status-bar");
    if (bar) {
        bar.textContent = "[" + new Date().toLocaleTimeString() + "] " + errStr;
    }
};


let videoElement = null;
let canvasElement = null;
let canvasCtx = null;
let ocrWorker = null;
let isScanningOCR = false;
let manualOverride = false;
let calibrationThreshold = 128;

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

let db = null;
const DB_NAME = "FencingScorerDB";
const STORE_NAME = "bouts";
const DB_VERSION = 1;

function logDebug(msg) {
    console.log("[DEBUG]", msg);
    const bar = document.getElementById("debug-status-bar");
    if (bar) {
        bar.textContent = "[" + new Date().toLocaleTimeString() + "] " + msg;
    }
}

// Lazy Tesseract OCR Initialization
async function getOCRWorker() {
    if (ocrWorker) return ocrWorker;
    if (typeof Tesseract === 'undefined') {
        logDebug("Tesseract library not loaded.");
        return null;
    }
    try {
        logDebug("Initializing Tesseract OCR lazily...");
        ocrWorker = await Tesseract.createWorker({
            workerPath: './vendor/worker.min.js',
            corePath: './vendor/core.js',
            langPath: './vendor/'
        });
        await ocrWorker.loadLanguage('eng');
        await ocrWorker.initialize('eng');
        logDebug("Tesseract OCR initialized successfully.");
        return ocrWorker;
    } catch (err) {
        logDebug("OCR Init Error: " + err.message);
        console.error("OCR Init Error:", err);
        return null;
    }
}

// IndexedDB Initialization
function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = (event) => {
            logDebug("IndexedDB error: " + event.target.error);
            reject(event.target.error);
        };
        request.onsuccess = (event) => {
            db = event.target.result;
            logDebug("IndexedDB initialized.");
            resolve(db);
        };
        request.onupgradeneeded = (event) => {
            const database = event.target.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
                const store = database.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
                store.createIndex("timestamp", "timestamp", { unique: false });
                store.createIndex("syncStatus", "syncStatus", { unique: false });
            }
        };
    });
}

// Camera & Computer Vision

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix

// Camera & Computer Vision - Build v6 iOS Safari Fix
async function startCameraAndCV() {
    logDebug("v6: Requesting camera permissions synchronously...");
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        logDebug("v6 Error: getUserMedia not supported.");
        alert("Camera API (getUserMedia) not supported in this browser.");
        return;
    }

    videoElement = document.getElementById('camera-stream');
    canvasElement = document.getElementById('cv-canvas');
    if (!videoElement || !canvasElement) {
        logDebug("v6 Error: Video or canvas element missing.");
        return;
    }
    canvasCtx = canvasElement.getContext('2d');

    try {
        logDebug("v6: Calling getUserMedia({ video: { facingMode: 'environment' }, audio: false })...");
        let stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'environment' },
            audio: false
        }).catch(async (errEnv) => {
            logDebug("v6: Environment camera failed (" + errEnv.message + "). Trying default video...");
            return await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false
            });
        });

        if (!stream) {
            throw new Error("Media stream is null.");
        }

        logDebug("v6: Stream acquired successfully. Configuring video attributes...");
        videoElement.playsInline = true;
        videoElement.muted = true;
        videoElement.autoplay = true;
        videoElement.setAttribute('playsinline', 'true');
        videoElement.setAttribute('autoplay', 'true');
        videoElement.setAttribute('muted', 'true');
        videoElement.srcObject = stream;

        logDebug("v6: Calling await videoElement.play()...");
        await videoElement.play();
        logDebug("v6: Video playback active!");
        requestAnimationFrame(processVideoFrame);

    } catch (err) {
        const errDetails = (err.name || "Error") + ": " + (err.message || err);
        logDebug("v6 Camera Error: " + errDetails);
        console.error("Camera Error:", err);
        alert("Camera Error: " + errDetails);
    }
}


function processVideoFrame() {
    if (!videoElement || videoElement.paused || videoElement.ended) return;

    if (canvasElement.width !== videoElement.videoWidth || canvasElement.height !== videoElement.videoHeight) {
        canvasElement.width = videoElement.videoWidth || 640;
        canvasElement.height = videoElement.videoHeight || 480;
    }

    try {
        canvasCtx.drawImage(videoElement, 0, 0, canvasElement.width, canvasElement.height);
        drawROIs();
        detectHits();

        if (!isScanningOCR && Math.random() < 0.02) {
            runLaneOCR();
        }
    } catch (e) {
        // Suppress frame drawing noise
    }

    requestAnimationFrame(processVideoFrame);
}

function drawROIs() {
    canvasCtx.strokeStyle = manualOverride ? '#ffc107' : '#00ff00';
    canvasCtx.lineWidth = 2;
    canvasCtx.strokeRect(laneBoxROI.x, laneBoxROI.y, laneBoxROI.w, laneBoxROI.h);

    targetROIs.forEach(t => {
        canvasCtx.strokeStyle = t.state ? '#0000ff' : '#ff0000';
        canvasCtx.strokeRect(t.x, t.y, t.w, t.h);
    });
}

async function runLaneOCR() {
    const worker = await getOCRWorker();
    if (!worker || manualOverride || isScanningOCR) return;
    isScanningOCR = true;
    try {
        const imageData = canvasCtx.getImageData(laneBoxROI.x, laneBoxROI.y, laneBoxROI.w, laneBoxROI.h);
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = laneBoxROI.w;
        tempCanvas.height = laneBoxROI.h;
        tempCanvas.getContext('2d').putImageData(imageData, 0, 0);

        const { data: { text } } = await worker.recognize(tempCanvas);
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
        calibrationThreshold = avgLum * 0.85;
        logDebug("Calibrated threshold: " + Math.round(calibrationThreshold));
        alert("Calibrated! Threshold set to " + Math.round(calibrationThreshold));
    } catch (err) {
        logDebug("Calibration Error: " + err.message);
        alert("Calibration failed: Please start camera first.");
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

        const isDark = (darkPixels / totalPixels) > 0.5;
        if (!isDark) allBlack = false;

        if (isDark && !target.state && (now - target.lastTransition > 200)) {
            target.state = true;
            target.lastTransition = now;
            handleTargetHit(index + 1, now);
        } else if (!isDark && target.state && (now - target.lastTransition > 200)) {
            target.state = false;
            target.lastTransition = now;
        }
    });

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
    logDebug("Bout started!");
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

    logDebug("Bout finalized: " + reason);
    saveBout(boutData);
    alert("Bout finalized! Total Hits: " + shotCount);
    targetROIs.forEach(t => t.state = false);
    updateHUD();
}

function updateHUD() {
    const hitsEl = document.getElementById('hud-hits');
    const timerEl = document.getElementById('hud-timer');
    if (hitsEl) hitsEl.textContent = shotCount;
    if (timerEl && boutStartTime) {
        const duration = ((Date.now() - boutStartTime) / 1000).toFixed(1);
        timerEl.textContent = duration + "s";
    }
}

// Storage & Sync
async function saveBout(boutData) {
    if (!db) await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const record = {
            timestamp: boutData.timestamp || new Date().toISOString(),
            laneNumber: boutData.laneNumber || 1,
            totalHits: boutData.totalHits || 0,
            targetOrder: boutData.targetOrder || [],
            splitTimes: boutData.splitTimes || [],
            syncStatus: "pending"
        };
        const request = store.add(record);
        request.onsuccess = () => {
            logDebug("Bout saved locally.");
            updateBoutHistoryUI();
            resolve(request.result);
            if (navigator.onLine) syncBoutsWithCloud();
        };
        request.onerror = (e) => reject(e.target.error);
    });
}

async function getAllBouts() {
    if (!db) await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], "readonly");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();
        request.onsuccess = () => resolve(request.result);
        request.onerror = (e) => reject(e.target.error);
    });
}

async function syncBoutsWithCloud() {
    const webAppUrl = localStorage.getItem("gas_webapp_url");
    if (!webAppUrl) {
        logDebug("Google Apps Script URL not set.");
        showSyncStatus("?? Google Sheets URL not configured.", "warning");
        return;
    }
    try {
        const bouts = await getAllBouts();
        const pending = bouts.filter(b => b.syncStatus === "pending");
        if (pending.length === 0) {
            showSyncStatus("? All bouts synced.", "success");
            return;
        }
        showSyncStatus("?? Syncing " + pending.length + " bout(s)...", "info");
        for (const bout of pending) {
            await fetch(webAppUrl, {
                method: "POST",
                mode: "no-cors",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: bout.id,
                    timestamp: bout.timestamp,
                    laneNumber: bout.laneNumber,
                    totalHits: bout.totalHits,
                    targetOrder: JSON.stringify(bout.targetOrder),
                    splitTimes: JSON.stringify(bout.splitTimes)
                })
            });
            await markBoutSynced(bout.id);
        }
        showSyncStatus("? Sync completed!", "success");
        updateBoutHistoryUI();
    } catch (err) {
        logDebug("Sync error: " + err.message);
        showSyncStatus("? Sync failed.", "error");
    }
}

async function markBoutSynced(id) {
    if (!db) await initDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const req = store.get(id);
        req.onsuccess = () => {
            const data = req.result;
            if (data) {
                data.syncStatus = "synced";
                store.put(data);
                resolve();
            }
        };
        req.onerror = (e) => reject(e.target.error);
    });
}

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
        const badge = b.syncStatus === "synced" ? "badge bg-success" : "badge bg-warning text-dark";
        html += "<tr><td>#" + b.id + "</td><td>" + new Date(b.timestamp).toLocaleTimeString() + "</td><td>" + b.laneNumber + "</td><td>" + b.totalHits + "</td><td><span class='" + badge + "'>" + b.syncStatus + "</span></td><td>" + b.targetOrder.join(', ') + "</td></tr>";
    });
    html += "</tbody></table></div>";
    container.innerHTML = html;
}

async function exportJSON() {
    logDebug("v7: Exporting JSON...");
    try {
        const bouts = await getAllBouts();
        logDebug("v7: Found " + bouts.length + " bouts to export JSON.");
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(bouts, null, 2));
        const a = document.createElement('a');
        a.href = dataStr;
        a.download = "fencing_bouts_" + Date.now() + ".json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        logDebug("v7: JSON export triggered successfully (" + bouts.length + " bouts).");
    } catch (err) {
        logDebug("v7 Export JSON Error: " + err.message);
        alert("Export JSON Error: " + err.message);
    }
}

async function exportCSV() {
    logDebug("v7: Exporting CSV...");
    try {
        const bouts = await getAllBouts();
        logDebug("v7: Found " + bouts.length + " bouts to export CSV.");
        let csv = "ID,Timestamp,Lane,TotalHits,TargetOrder,SplitTimes,SyncStatus\n";
        bouts.forEach(b => {
            csv += b.id + ","" + b.timestamp + ""," + b.laneNumber + "," + b.totalHits + ","" + (b.targetOrder || []).join(';') + "","" + (b.splitTimes || []).join(';') + ""," + b.syncStatus + "\n";
        });
        const a = document.createElement('a');
        a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
        a.download = "fencing_bouts_" + Date.now() + ".csv";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        logDebug("v7: CSV export triggered successfully (" + bouts.length + " bouts).");
    } catch (err) {
        logDebug("v7 Export CSV Error: " + err.message);
        alert("Export CSV Error: " + err.message);
    }
}

function showSyncStatus(msg, type) {
    const el = document.getElementById("sync-status-banner");
    if (!el) return;
    el.textContent = msg;
    el.className = "alert alert-" + (type === 'success' ? 'success' : type === 'warning' ? 'warning' : 'info') + " mt-2";
    el.style.display = "block";
    setTimeout(() => { el.style.display = "none"; }, 5000);
}

// IMMEDIATE DOM CONTENT LOADED BUTTON BINDING (v7)
document.addEventListener("DOMContentLoaded", () => {
    logDebug("v7 DOMContentLoaded: Binding all buttons immediately...");

    // 1. Start Camera Button
    try {
        const startCamBtn = document.getElementById("start-camera-btn");
        if (startCamBtn) {
            startCamBtn.addEventListener("click", () => {
                logDebug("v7 Click: Start Camera clicked");
                try {
                    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
                            .then(stream => {
                                logDebug("v7: getUserMedia success.");
                                const v = document.getElementById('camera-stream');
                                if (v) {
                                    v.playsInline = true;
                                    v.muted = true;
                                    v.autoplay = true;
                                    v.srcObject = stream;
                                    v.play().then(() => {
                                        logDebug("v7: video.play() active!");
                                        requestAnimationFrame(processVideoFrame);
                                    }).catch(e => logDebug("v7 video play error: " + e.message));
                                }
                            })
                            .catch(err => {
                                logDebug("v7 getUserMedia env error: " + err.message);
                                navigator.mediaDevices.getUserMedia({ video: true, audio: false })
                                    .then(stream => {
                                        const v = document.getElementById('camera-stream');
                                        if (v) {
                                            v.playsInline = true;
                                            v.muted = true;
                                            v.srcObject = stream;
                                            v.play().then(() => requestAnimationFrame(processVideoFrame));
                                        }
                                    })
                                    .catch(e2 => logDebug("v7 fallback error: " + e2.message));
                            });
                    } else {
                        logDebug("v7 Error: getUserMedia undefined.");
                    }
                    startCameraAndCV();
                } catch (exCam) {
                    logDebug("v7 Start Camera inner error: " + exCam.message);
                }
            });
        }
    } catch (e1) {
        logDebug("Bind Start Camera Error: " + e1.message);
    }

    // 2. Export JSON Button
    try {
        const jsonBtn = document.getElementById("export-json-btn");
        if (jsonBtn) {
            jsonBtn.addEventListener("click", () => {
                logDebug("v7 Click: Export JSON clicked");
                exportJSON();
            });
        }
    } catch (e2) {
        logDebug("Bind Export JSON Error: " + e2.message);
    }

    // 3. Export CSV Button
    try {
        const csvBtn = document.getElementById("export-csv-btn");
        if (csvBtn) {
            csvBtn.addEventListener("click", () => {
                logDebug("v7 Click: Export CSV clicked");
                exportCSV();
            });
        }
    } catch (e3) {
        logDebug("Bind Export CSV Error: " + e3.message);
    }

    // 4. Sync Now Button
    try {
        const syncBtn = document.getElementById("sync-now-btn");
        if (syncBtn) {
            syncBtn.addEventListener("click", () => {
                logDebug("v7 Click: Sync Now clicked");
                syncBoutsWithCloud();
            });
        }
    } catch (e4) {
        logDebug("Bind Sync Now Error: " + e4.message);
    }

    // 5. Save URL Button
    try {
        const saveUrlBtn = document.getElementById("save-url-btn");
        if (saveUrlBtn) {
            saveUrlBtn.addEventListener("click", () => {
                logDebug("v7 Click: Save URL clicked");
                const input = document.getElementById("gas-url-input");
                if (input) {
                    localStorage.setItem("gas_webapp_url", input.value.trim());
                    alert("Google Apps Script Web App URL saved successfully!");
                    logDebug("GAS URL saved.");
                }
            });
        }
    } catch (e5) {
        logDebug("Bind Save URL Error: " + e5.message);
    }

    // 6. Calibrate Button
    try {
        const calibrateBtn = document.getElementById("calibrate-btn");
        if (calibrateBtn) {
            calibrateBtn.addEventListener("click", () => {
                logDebug("v7 Click: Calibrate clicked");
                calibrateThreshold();
            });
        }
    } catch (e6) {
        logDebug("Bind Calibrate Error: " + e6.message);
    }

    // 7. Force Update Button
    try {
        const forceUpdateBtn = document.getElementById("force-update-btn");
        if (forceUpdateBtn) {
            forceUpdateBtn.addEventListener("click", () => {
                logDebug("v7 Click: Force Update clicked");
                if ('serviceWorker' in navigator) {
                    navigator.serviceWorker.getRegistrations().then(registrations => {
                        for (let registration of registrations) {
                            registration.unregister();
                        }
                    });
                }
                if ('caches' in window) {
                    caches.keys().then(names => {
                        for (let name of names) {
                            caches.delete(name);
                        }
                    });
                }
                logDebug("v7: Service workers unregistered and caches cleared. Reloading...");
                setTimeout(() => {
                    window.location.href = window.location.pathname + "?v=7&t=" + Date.now();
                }, 500);
            });
        }
    } catch (e7) {
        logDebug("Bind Force Update Error: " + e7.message);
    }

    try {
        const input = document.getElementById("gas-url-input");
        if (input) {
            input.value = localStorage.getItem("gas_webapp_url"] || "";
        }
    } catch (e) {}

    logDebug("All button event listeners bound successfully before DB/OCR init.");

    // Now initialize DB and UI safely
    try {
        initDB().then(() => updateBoutHistoryUI()).catch(e => logDebug("DB Init Err: " + e.message));
    } catch (dbErr) {
        logDebug("DB Init Exception: " + dbErr.message);
    }
});