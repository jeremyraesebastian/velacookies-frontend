/* =========================
   PUBLIC TRACKING PAGE (tracking.html)
   ========================= */

const API_BASE = window.VELACOOKIES_API_BASE || "https://velacookies-production-d6e05223.up.railway.app";

const lookupForm = document.getElementById("tracking-lookup-form");
const orderInput = document.getElementById("tracking-order-input");
const wa4Input = document.getElementById("tracking-wa4-input");
const submitBtn = document.getElementById("tracking-submit-btn");
const errorBox = document.getElementById("tracking-error-box");

const resultSection = document.getElementById("tracking-result-section");
const resOrderIdEl = document.getElementById("tracking-res-order-id");
const resCustomerEl = document.getElementById("tracking-res-customer");
const resStatusBadge = document.getElementById("tracking-res-status-badge");
const resColdBadge = document.getElementById("tracking-res-cold-badge");

const stepEls = [
    document.getElementById("tracking-step-1"),
    document.getElementById("tracking-step-2"),
    document.getElementById("tracking-step-3"),
    document.getElementById("tracking-step-4")
];

const courierValEl = document.getElementById("tracking-courier-val");
const waybillValEl = document.getElementById("tracking-waybill-val");
const copyWaybillBtn = document.getElementById("tracking-copy-waybill-btn");
const copyFeedbackEl = document.getElementById("tracking-copy-feedback");
const destAreaValEl = document.getElementById("tracking-dest-area-val");
const etdValEl = document.getElementById("tracking-etd-val");

const mapContainerEl = document.getElementById("tracking-map");
const mapFallbackNoteEl = document.getElementById("tracking-map-fallback-note");
const timelineListEl = document.getElementById("tracking-timeline-list");

let trackingMap = null;
let trackingLayerGroup = null;
let currentWaybillValue = "";

function escapeTrackHtml(str) {
    return String(str == null ? "" : str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function formatTrackTime(isoStr) {
    if (!isoStr) return "-";
    try {
        const hasTz = /[Zz]$/.test(isoStr) || /[+-]\d{2}:?\d{2}$/.test(isoStr);
        const dt = new Date(hasTz ? isoStr : isoStr + "Z");
        if (isNaN(dt.getTime())) return String(isoStr);
        return dt.toLocaleString("id-ID", {
            timeZone: "Asia/Jakarta",
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }) + " WIB";
    } catch (_e) {
        return String(isoStr);
    }
}

function showTrackError(msg) {
    if (!errorBox) return;
    if (!msg) {
        errorBox.hidden = true;
        errorBox.innerText = "";
        return;
    }
    errorBox.hidden = false;
    errorBox.innerText = msg;
}

function makePinIcon(colorHex, labelChar) {
    if (typeof L === "undefined" || typeof L.divIcon !== "function") return undefined;
    const svg = `<div style="width:28px;height:28px;border-radius:50%;background:${colorHex};color:#FAF6EF;border:2px solid #ffffff;box-shadow:0 3px 8px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;font-family:Helvetica Neue,Helvetica,Arial,sans-serif;font-size:12px;font-weight:700;">${escapeTrackHtml(labelChar)}</div>`;
    return L.divIcon({
        html: svg,
        className: "vela-map-pin-icon",
        iconSize: [28, 28],
        iconAnchor: [14, 14]
    });
}

function renderTrackingMap(data) {
    if (!mapContainerEl) return;

    const origin = data.originPoint;
    const dest = data.destinationPoint;
    const transits = Array.isArray(data.transitPoints) ? data.transitPoints : [];
    const stageIdx = Number(data.stageIndex || 0);

    if (!origin || origin.lat == null || origin.lng == null) {
        if (mapFallbackNoteEl) {
            mapFallbackNoteEl.hidden = false;
            mapFallbackNoteEl.innerText = "Pesanan COD / ambil langsung di sekolah tidak menggunakan peta rute ekspedisi.";
        }
        return;
    }
    if (mapFallbackNoteEl) {
        if (!dest) {
            mapFallbackNoteEl.hidden = false;
            mapFallbackNoteEl.innerText = "Menunggu koordinat wilayah tujuan untuk memetakan jalur penuh.";
        } else {
            mapFallbackNoteEl.hidden = true;
        }
    }

    if (typeof L === "undefined") {
        if (mapFallbackNoteEl) {
            mapFallbackNoteEl.hidden = false;
            mapFallbackNoteEl.innerText = "Peta interaktif tidak dapat dimuat (periksa koneksi ke OpenStreetMap / Leaflet).";
        }
        return;
    }

    if (!trackingMap) {
        trackingMap = L.map(mapContainerEl, { zoomControl: true }).setView([origin.lat, origin.lng], 9);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 18,
            attribution: "&copy; OpenStreetMap"
        }).addTo(trackingMap);
        trackingLayerGroup = L.layerGroup().addTo(trackingMap);
    } else if (trackingLayerGroup) {
        trackingLayerGroup.clearLayers();
    }

    const boundsPts = [];
    const oLatLng = [Number(origin.lat), Number(origin.lng)];
    boundsPts.push(oLatLng);

    const originMarker = L.marker(oLatLng, { icon: makePinIcon("#145337", "V") }).bindPopup(
        `<strong>${escapeTrackHtml(origin.label || "Dapur VelaCookies Karawang")}</strong><br>Titik Asal Pengiriman`
    );
    trackingLayerGroup.addLayer(originMarker);

    const traversedPts = [oLatLng];
    transits.forEach((tp, idx) => {
        if (tp.lat == null || tp.lng == null) return;
        const pt = [Number(tp.lat), Number(tp.lng)];
        boundsPts.push(pt);
        traversedPts.push(pt);
        const mk = L.marker(pt, { icon: makePinIcon("#a8761c", String(idx + 1)) }).bindPopup(
            `<strong>Transit: ${escapeTrackHtml(tp.displayName || tp.cityKey || "Hub Kurir")}</strong>${tp.note ? `<br>${escapeTrackHtml(tp.note)}` : ""}`
        );
        trackingLayerGroup.addLayer(mk);
    });

    if (dest && dest.lat != null && dest.lng != null) {
        const dLatLng = [Number(dest.lat), Number(dest.lng)];
        boundsPts.push(dLatLng);
        const destMarker = L.marker(dLatLng, { icon: makePinIcon("#103b29", "T") }).bindPopup(
            `<strong>Tujuan: ${escapeTrackHtml(dest.label || "Kota Tujuan")}</strong>`
        );
        trackingLayerGroup.addLayer(destMarker);

        if (stageIdx >= 4) {
            traversedPts.push(dLatLng);
            if (traversedPts.length >= 2) {
                trackingLayerGroup.addLayer(
                    L.polyline(traversedPts, { color: "#145337", weight: 4, opacity: 0.9 })
                );
            }
        } else {
            if (traversedPts.length >= 2) {
                trackingLayerGroup.addLayer(
                    L.polyline(traversedPts, { color: "#145337", weight: 4, opacity: 0.9 })
                );
            }
            const lastKnown = traversedPts[traversedPts.length - 1];
            trackingLayerGroup.addLayer(
                L.polyline([lastKnown, dLatLng], { color: "#a8761c", weight: 3, dashArray: "8, 8", opacity: 0.85 })
            );
        }
    }

    if (boundsPts.length >= 2) {
        trackingMap.fitBounds(boundsPts, { padding: [36, 36] });
    } else if (boundsPts.length === 1) {
        trackingMap.setView(boundsPts[0], 11);
    }

    setTimeout(() => {
        if (trackingMap && typeof trackingMap.invalidateSize === "function") {
            trackingMap.invalidateSize();
        }
    }, 120);
}

function renderTrackingResult(data) {
    if (!data || !resultSection) return;
    resultSection.hidden = false;

    if (resOrderIdEl) resOrderIdEl.innerText = data.orderId || "-";
    if (resCustomerEl) {
        resCustomerEl.innerText = `Pemesan: ${data.customerNameMasked || "-"}`;
    }
    if (resStatusBadge) resStatusBadge.innerText = data.statusLabel || "-";
    if (resColdBadge) {
        resColdBadge.hidden = !(data.isColdChain || data.requiresIceGel);
    }

    const stageIdx = Number(data.stageIndex || 0);
    stepEls.forEach((stepEl, i) => {
        if (!stepEl) return;
        const stepNum = i + 1;
        stepEl.classList.toggle("done", stepNum < stageIdx || (stageIdx === 4 && stepNum === 4));
        stepEl.classList.toggle("active", stepNum === stageIdx);
    });

    if (courierValEl) {
        const cName = data.courierName || "-";
        const cSvc = data.courierServiceName ? ` - ${data.courierServiceName}` : "";
        courierValEl.innerText = `${cName}${cSvc}`;
    }

    currentWaybillValue = String(data.waybillId || "").trim();
    if (waybillValEl) {
        waybillValEl.innerText = currentWaybillValue || "Menunggu resi (diproses saat Hari Produksi)";
    }
    if (copyWaybillBtn) {
        copyWaybillBtn.hidden = !currentWaybillValue;
    }
    if (copyFeedbackEl) copyFeedbackEl.hidden = true;

    if (destAreaValEl) destAreaValEl.innerText = data.destinationAreaLabel || "-";
    if (etdValEl) etdValEl.innerText = data.etdText || "-";

    renderTrackingMap(data);

    if (timelineListEl) {
        const items = Array.isArray(data.timeline) ? data.timeline : [];
        if (items.length === 0) {
            timelineListEl.innerHTML = `<li class="tracking-timeline-item"><strong>Menunggu Pembaruan</strong><p>Belum ada catatan kurir.</p></li>`;
        } else {
            timelineListEl.innerHTML = items.slice().reverse().map((entry) => `
                <li class="tracking-timeline-item">
                    <time>${escapeTrackHtml(formatTrackTime(entry.updatedAt))}</time>
                    <strong>${escapeTrackHtml(entry.status || "Pembaruan Status")}</strong>
                    ${entry.note ? `<p>${escapeTrackHtml(entry.note)}</p>` : ""}
                </li>
            `).join("");
        }
    }
}

async function performTrackingLookup(orderCode, waLast4) {
    showTrackError("");
    const cleanCode = String(orderCode || "").trim().toUpperCase();
    const cleanWa4 = String(waLast4 || "").replace(/\D/g, "");

    if (!cleanCode) {
        showTrackError("Masukkan Kode Pesanan terlebih dahulu.");
        return;
    }
    if (cleanWa4.length !== 4) {
        showTrackError("Masukkan tepat 4 digit terakhir nomor WhatsApp pemesan.");
        return;
    }

    if (submitBtn) {
        submitBtn.disabled = true;
    }

    try {
        const url = `${API_BASE}/api/tracking/${encodeURIComponent(cleanCode)}?waLast4=${encodeURIComponent(cleanWa4)}`;
        const res = await fetch(url);
        const data = await res.json();
        if (!res.ok || !data.success) {
            if (resultSection) resultSection.hidden = true;
            showTrackError((data && data.message) || "Gagal melacak pesanan.");
            return;
        }
        renderTrackingResult(data);
    } catch (_err) {
        showTrackError("Gagal terhubung ke server pelacakan. Silakan coba lagi.");
    } finally {
        if (submitBtn) submitBtn.disabled = false;
    }
}

if (lookupForm) {
    lookupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        performTrackingLookup(orderInput ? orderInput.value : "", wa4Input ? wa4Input.value : "");
    });
}

if (copyWaybillBtn) {
    copyWaybillBtn.addEventListener("click", () => {
        if (!currentWaybillValue) return;
        const markCopied = () => {
            if (copyFeedbackEl) copyFeedbackEl.hidden = false;
        };
        const fallbackCopy = () => {
            try {
                const ta = document.createElement("textarea");
                ta.value = currentWaybillValue;
                ta.setAttribute("readonly", "");
                ta.style.position = "fixed";
                ta.style.opacity = "0";
                document.body.appendChild(ta);
                ta.select();
                if (document.execCommand("copy")) markCopied();
                document.body.removeChild(ta);
            } catch (_e) {}
        };
        if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard.writeText(currentWaybillValue).then(markCopied).catch(fallbackCopy);
        } else {
            fallbackCopy();
        }
    });
}

(function initTrackingPage() {
    try {
        const params = new URLSearchParams(window.location.search);
        const qOrder = (params.get("order") || params.get("orderId") || "").trim();
        if (qOrder && orderInput) {
            orderInput.value = qOrder.toUpperCase();
        }
    } catch (_e) {}
})();
