/* =========================
   PUBLIC TRACKING PAGE (tracking.html — EXPEDITION ONLY)
   ========================= */

const API_BASE = window.VELACOOKIES_API_BASE || "https://velacookies-production-d6e05223.up.railway.app";
const ADMIN_WA_NUMBER = "6285117122454";

const lookupCard = document.getElementById("tracking-lookup-card");
const prefillNoteEl = document.getElementById("tracking-prefill-note");
const lookupForm = document.getElementById("tracking-lookup-form");
const orderInput = document.getElementById("tracking-order-input");
const wa4Input = document.getElementById("tracking-wa4-input");
const submitBtn = document.getElementById("tracking-submit-btn");
const errorBox = document.getElementById("tracking-error-box");

const resultSection = document.getElementById("tracking-result-section");
const compactBarEl = document.getElementById("tracking-compact-bar");
const activeChipEl = document.getElementById("tracking-active-chip");
const lastCheckedEl = document.getElementById("tracking-last-checked");
const refreshBtn = document.getElementById("tracking-refresh-btn");
const changeOrderBtn = document.getElementById("tracking-change-order-btn");
const refreshErrorBox = document.getElementById("tracking-refresh-error");

const resOrderIdEl = document.getElementById("tracking-res-order-id");
const resCustomerEl = document.getElementById("tracking-res-customer");
const resStatusBadge = document.getElementById("tracking-res-status-badge");
const resColdBadge = document.getElementById("tracking-res-cold-badge");

const progressBarEl = document.getElementById("tracking-progress-bar");
const stepEls = [
    document.getElementById("tracking-step-1"),
    document.getElementById("tracking-step-2"),
    document.getElementById("tracking-step-3"),
    document.getElementById("tracking-step-4")
];
const connEls = [
    document.getElementById("tracking-conn-1"),
    document.getElementById("tracking-conn-2"),
    document.getElementById("tracking-conn-3")
];

const waybillBoxEl = document.getElementById("tracking-waybill-box");
const waybillValEl = document.getElementById("tracking-waybill-val");
const copyWaybillBtn = document.getElementById("tracking-copy-waybill-btn");
const copyFeedbackEl = document.getElementById("tracking-copy-feedback");

const courierValEl = document.getElementById("tracking-courier-val");
const etdValEl = document.getElementById("tracking-etd-val");
const destAreaValEl = document.getElementById("tracking-dest-area-val");

const mapCardEl = document.getElementById("tracking-map-card");
const mapRouteSummaryEl = document.getElementById("tracking-map-route-summary");
const recenterMapBtn = document.getElementById("tracking-recenter-map-btn");
const mapContainerEl = document.getElementById("tracking-map");
const mapFallbackNoteEl = document.getElementById("tracking-map-fallback-note");

const timelineCardEl = document.getElementById("tracking-timeline-card");
const timelineCountEl = document.getElementById("tracking-timeline-count");
const timelineListEl = document.getElementById("tracking-timeline-list");

const copyLinkBtn = document.getElementById("tracking-copy-link-btn");
const waHelpBtn = document.getElementById("tracking-wa-help-btn");

let trackingMap = null;
let trackingLayerGroup = null;
let lastMapBoundsPts = [];
let currentOrderId = "";
let currentWaybillValue = "";
let lastLookupOrderCode = "";
let lastLookupWa4 = "";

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

function formatClockWib(dateObj) {
    try {
        const hm = dateObj.toLocaleTimeString("id-ID", {
            timeZone: "Asia/Jakarta",
            hour: "2-digit",
            minute: "2-digit"
        });
        return `${hm} WIB`;
    } catch (_e) {
        return "Baru saja";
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

function showRefreshError(msg) {
    if (!refreshErrorBox) return;
    if (!msg) {
        refreshErrorBox.hidden = true;
        refreshErrorBox.innerText = "";
        return;
    }
    refreshErrorBox.hidden = false;
    refreshErrorBox.innerText = msg;
}

function showLookupView(keepCodeFocus = false) {
    if (resultSection) resultSection.hidden = true;
    if (lookupCard) lookupCard.hidden = false;
    if (keepCodeFocus && orderInput) {
        orderInput.focus();
        orderInput.select();
    }
}

function copyTextWithFeedback(textValue, btnEl, successLabel, feedbackEl = null) {
    if (!textValue) return;
    const applyFeedback = () => {
        if (feedbackEl) {
            if (feedbackEl._feedbackTimer) clearTimeout(feedbackEl._feedbackTimer);
            feedbackEl.hidden = false;
            feedbackEl._feedbackTimer = setTimeout(() => {
                feedbackEl.hidden = true;
            }, 1500);
        }
        if (btnEl) {
            const labelSpan = btnEl.querySelector("span");
            if (labelSpan && successLabel) {
                if (btnEl._feedbackTimer) clearTimeout(btnEl._feedbackTimer);
                const prev = labelSpan.dataset.origLabel || labelSpan.innerText;
                labelSpan.dataset.origLabel = prev;
                labelSpan.innerText = successLabel;
                btnEl._feedbackTimer = setTimeout(() => {
                    labelSpan.innerText = prev;
                }, 1500);
            }
        }
    };

    const fallbackCopy = () => {
        try {
            const ta = document.createElement("textarea");
            ta.value = textValue;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            if (document.execCommand("copy")) applyFeedback();
            document.body.removeChild(ta);
        } catch (_e) {}
    };

    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(textValue).then(applyFeedback).catch(fallbackCopy);
    } else {
        fallbackCopy();
    }
}

function makePinIcon(colorHex, labelChar) {
    if (typeof L === "undefined" || typeof L.divIcon !== "function") return undefined;
    const html = `<div style="width:28px;height:28px;border-radius:50%;background:${colorHex};color:#FAF6EF;border:2.5px solid #FFFFFF;box-shadow:0 3px 8px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;font-family:Helvetica Neue,Helvetica,Arial,sans-serif;font-size:12px;font-weight:700;">${escapeTrackHtml(labelChar)}</div>`;
    return L.divIcon({
        html: html,
        className: "vela-map-pin-icon",
        iconSize: [28, 28],
        iconAnchor: [14, 14]
    });
}

function renderTrackingMap(data) {
    if (!mapContainerEl || !mapCardEl) return;

    const origin = data.originPoint;
    const dest = data.destinationPoint;
    const transits = Array.isArray(data.transitPoints) ? data.transitPoints : [];
    const stageIdx = Number(data.stageIndex || 0);

    lastMapBoundsPts = [];

    if (!origin || origin.lat == null || origin.lng == null) {
        if (trackingLayerGroup && typeof trackingLayerGroup.clearLayers === "function") {
            trackingLayerGroup.clearLayers();
        }
        mapContainerEl.hidden = true;
        if (recenterMapBtn) recenterMapBtn.hidden = true;
        if (mapFallbackNoteEl) {
            mapFallbackNoteEl.hidden = false;
            mapFallbackNoteEl.innerText = "Koordinat titik kirim belum tersedia untuk pemetaan rute.";
        }
        return;
    }

    mapContainerEl.hidden = false;

    if (mapFallbackNoteEl) {
        if (!dest) {
            mapFallbackNoteEl.hidden = false;
            mapFallbackNoteEl.innerText = "Menunggu koordinat wilayah tujuan untuk memetakan jalur penuh.";
        } else {
            mapFallbackNoteEl.hidden = true;
        }
    }

    if (typeof L === "undefined") {
        if (recenterMapBtn) recenterMapBtn.hidden = true;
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
        const mk = L.marker(pt, { icon: makePinIcon("#A8761C", String(idx + 1)) }).bindPopup(
            `<strong>Transit: ${escapeTrackHtml(tp.displayName || tp.cityKey || "Hub Kurir")}</strong>${tp.note ? `<br>${escapeTrackHtml(tp.note)}` : ""}`
        );
        trackingLayerGroup.addLayer(mk);
    });

    if (dest && dest.lat != null && dest.lng != null) {
        const dLatLng = [Number(dest.lat), Number(dest.lng)];
        boundsPts.push(dLatLng);
        const destMarker = L.marker(dLatLng, { icon: makePinIcon("#103B29", "T") }).bindPopup(
            `<strong>Tujuan: ${escapeTrackHtml(dest.label || "Kota Tujuan")}</strong>`
        );
        trackingLayerGroup.addLayer(destMarker);

        if (stageIdx >= 4) {
            traversedPts.push(dLatLng);
            if (traversedPts.length >= 2) {
                trackingLayerGroup.addLayer(
                    L.polyline(traversedPts, { color: "#145337", weight: 4, opacity: 0.92 })
                );
            }
        } else {
            if (traversedPts.length >= 2) {
                trackingLayerGroup.addLayer(
                    L.polyline(traversedPts, { color: "#145337", weight: 4, opacity: 0.92 })
                );
            }
            const lastKnown = traversedPts[traversedPts.length - 1];
            trackingLayerGroup.addLayer(
                L.polyline([lastKnown, dLatLng], { color: "#A8761C", weight: 3.5, dashArray: "8, 8", opacity: 0.88 })
            );
        }
    }

    lastMapBoundsPts = boundsPts;
    if (recenterMapBtn) recenterMapBtn.hidden = boundsPts.length === 0;

    if (boundsPts.length >= 2) {
        trackingMap.fitBounds(boundsPts, { padding: [36, 36] });
    } else if (boundsPts.length === 1) {
        trackingMap.setView(boundsPts[0], 11);
    }

    setTimeout(() => {
        if (trackingMap && typeof trackingMap.invalidateSize === "function") {
            trackingMap.invalidateSize();
            if (boundsPts.length >= 2) {
                trackingMap.fitBounds(boundsPts, { padding: [36, 36] });
            } else if (boundsPts.length === 1) {
                trackingMap.setView(boundsPts[0], 11);
            }
        }
    }, 150);
}

function updateStepperProgress(stageIdx) {
    if (!progressBarEl) return;
    stepEls.forEach((stepEl, i) => {
        if (!stepEl) return;
        const stepNum = i + 1;
        const isDone = stageIdx > 0 && (stepNum < stageIdx || (stageIdx >= 4 && stepNum === 4));
        const isActive = stageIdx > 0 && stepNum === stageIdx && stageIdx < 4;

        stepEl.classList.toggle("done", isDone);
        stepEl.classList.toggle("active", isActive);

        const baseShort = stepEl.dataset.short || "";
        const shortEl = stepEl.querySelector(".step-short");
        if (shortEl && baseShort) {
            shortEl.innerText = baseShort;
        }
    });

    connEls.forEach((connEl, idx) => {
        if (!connEl) return;
        const connNum = idx + 1;
        connEl.classList.toggle("filled", stageIdx > connNum || stageIdx >= 4);
    });
}

function updateStatusBadge(data) {
    if (!resStatusBadge) return;
    resStatusBadge.classList.remove("tone-warning", "tone-danger");
    const sStatus = String(data.shipmentStatus || "").toLowerCase();

    if (["returned", "cancelled", "booking_failed", "failed_booking"].includes(sStatus)) {
        resStatusBadge.classList.add("tone-danger");
    } else if (sStatus === "on_hold") {
        resStatusBadge.classList.add("tone-warning");
    }

    const textEl = resStatusBadge.querySelector(".pill-text");
    if (textEl) {
        textEl.innerText = data.statusLabel || "-";
    } else {
        resStatusBadge.innerText = data.statusLabel || "-";
    }
}

function renderTrackingResult(data) {
    if (!data || !resultSection) return;

    currentOrderId = String(data.orderId || lastLookupOrderCode || "").trim().toUpperCase();
    currentWaybillValue = String(data.waybillId || "").trim();

    showRefreshError("");
    if (lookupCard) lookupCard.hidden = true;
    resultSection.hidden = false;

    if (compactBarEl && activeChipEl) {
        activeChipEl.innerText = `${currentOrderId} · WA •••• ${lastLookupWa4}`;
    }
    if (lastCheckedEl) {
        lastCheckedEl.innerText = `Diperbarui ${formatClockWib(new Date())}`;
    }

    if (resOrderIdEl) resOrderIdEl.innerText = currentOrderId || "-";
    if (resCustomerEl) {
        resCustomerEl.innerText = `Pemesan: ${data.customerNameMasked || "-"} · Pengiriman Ekspedisi / Kurir`;
    }

    updateStatusBadge(data);

    if (resColdBadge) {
        resColdBadge.hidden = !(data.isColdChain || data.requiresIceGel);
    }

    const stageIdx = Number(data.stageIndex || 0);
    updateStepperProgress(stageIdx);

    if (waybillBoxEl) {
        waybillBoxEl.classList.toggle("has-waybill", Boolean(currentWaybillValue));
    }
    if (waybillValEl) {
        waybillValEl.innerText = currentWaybillValue || "Menunggu resi (diproses saat Hari Produksi PO)";
    }
    if (copyWaybillBtn) {
        copyWaybillBtn.hidden = !currentWaybillValue;
    }
    if (copyFeedbackEl) {
        copyFeedbackEl.hidden = true;
    }

    if (courierValEl) {
        const cName = data.courierName || "-";
        const cSvc = data.courierServiceName ? ` · ${data.courierServiceName}` : "";
        courierValEl.innerText = `${cName}${cSvc}`;
    }
    if (etdValEl) etdValEl.innerText = data.etdText || "-";
    if (destAreaValEl) destAreaValEl.innerText = data.destinationAreaLabel || "-";

    if (mapRouteSummaryEl) {
        const areaText = data.destinationAreaLabel || "Kota Tujuan";
        mapRouteSummaryEl.innerText = `Dapur Karawang menuju ${areaText}`;
    }

    renderTrackingMap(data);

    if (timelineCardEl && timelineListEl) {
        const items = Array.isArray(data.timeline) ? data.timeline : [];
        if (timelineCountEl) {
            timelineCountEl.innerText = `${items.length} Pembaruan`;
        }
        if (items.length === 0) {
            timelineListEl.innerHTML = `
                <li class="tracking-timeline-item is-latest">
                    <span class="timeline-node" aria-hidden="true"></span>
                    <div class="timeline-body">
                        <time>TERBARU</time>
                        <strong>Menunggu Pembaruan</strong>
                        <p>Belum ada catatan kurir terbaru.</p>
                    </div>
                </li>
            `;
        } else {
            const ordered = items.slice().reverse();
            timelineListEl.innerHTML = ordered.map((entry, idx) => {
                const isLatest = idx === 0;
                const timeStr = escapeTrackHtml(formatTrackTime(entry.updatedAt));
                return `
                    <li class="tracking-timeline-item${isLatest ? " is-latest" : ""}">
                        <span class="timeline-node" aria-hidden="true"></span>
                        <div class="timeline-body">
                            <time>${timeStr}${isLatest ? " · TERBARU" : ""}</time>
                            <strong>${escapeTrackHtml(entry.status || "Pembaruan Status")}</strong>
                            ${entry.note ? `<p>${escapeTrackHtml(entry.note)}</p>` : ""}
                        </div>
                    </li>
                `;
            }).join("");
        }
    }

    if (waHelpBtn) {
        const msgLines = [
            `Halo Admin VelaCookies, saya ingin menanyakan status pengiriman pesanan ${currentOrderId}.`
        ];
        if (currentWaybillValue) {
            msgLines.push(`Nomor Resi: ${currentWaybillValue}`);
        }
        waHelpBtn.href = `https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent(msgLines.join(" "))}`;
    }
}

function validatePaidExpeditionPayload(data) {
    if (data.isExpedition === false) {
        return "Fitur pelacakan hanya tersedia untuk pesanan pengiriman ekspedisi/kurir. Pesanan COD / ambil langsung di sekolah tidak menggunakan layanan tracking resi.";
    }
    const oStatus = String(data.orderStatus || "").toLowerCase();
    const sStatus = String(data.shipmentStatus || "").toLowerCase();
    if (oStatus === "pending" || sStatus === "awaiting_payment") {
        return "Pesanan ini belum dibayar. Fitur pelacakan hanya tersedia untuk pesanan ekspedisi yang sudah lunas.";
    }
    return null;
}

async function performTrackingLookup(orderCode, waLast4, options = {}) {
    const isRefresh = Boolean(options.isRefresh);
    showTrackError("");
    showRefreshError("");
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

    const prevLastCheckedText = lastCheckedEl ? lastCheckedEl.innerText : "";
    if (submitBtn && !isRefresh) submitBtn.disabled = true;
    if (refreshBtn && isRefresh) {
        refreshBtn.disabled = true;
        if (lastCheckedEl) lastCheckedEl.innerText = "Memuat ulang...";
    }

    try {
        const url = `${API_BASE}/api/tracking/${encodeURIComponent(cleanCode)}?waLast4=${encodeURIComponent(cleanWa4)}`;
        const res = await fetch(url);
        let data = null;
        try {
            data = await res.json();
        } catch (_parseErr) {
            data = null;
        }

        if (!res.ok || !data || !data.success) {
            const errMsg = (data && data.message) || `Gagal melacak pesanan (HTTP ${res.status}).`;
            if (isRefresh && res.status !== 403 && res.status !== 404) {
                if (lastCheckedEl) lastCheckedEl.innerText = prevLastCheckedText;
                showRefreshError(errMsg);
            } else {
                showLookupView(false);
                showTrackError(errMsg);
            }
            return;
        }

        const guardError = validatePaidExpeditionPayload(data);
        if (guardError) {
            showLookupView(false);
            showTrackError(guardError);
            return;
        }

        lastLookupOrderCode = cleanCode;
        lastLookupWa4 = cleanWa4;
        renderTrackingResult(data);
    } catch (_err) {
        const netMsg = "Gagal terhubung ke server pelacakan. Silakan coba lagi.";
        if (isRefresh) {
            if (lastCheckedEl) lastCheckedEl.innerText = prevLastCheckedText;
            showRefreshError(netMsg);
        } else {
            showLookupView(false);
            showTrackError(netMsg);
        }
    } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (refreshBtn) refreshBtn.disabled = false;
    }
}

if (lookupForm) {
    lookupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        performTrackingLookup(orderInput ? orderInput.value : "", wa4Input ? wa4Input.value : "");
    });
}

if (orderInput) {
    orderInput.addEventListener("input", () => {
        if (prefillNoteEl && !prefillNoteEl.hidden) {
            prefillNoteEl.hidden = true;
        }
    });
}

if (wa4Input) {
    wa4Input.addEventListener("input", () => {
        wa4Input.value = wa4Input.value.replace(/\D/g, "").slice(0, 4);
    });
}

if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
        if (!lastLookupOrderCode || !lastLookupWa4) return;
        performTrackingLookup(lastLookupOrderCode, lastLookupWa4, { isRefresh: true });
    });
}

if (changeOrderBtn) {
    changeOrderBtn.addEventListener("click", () => {
        showTrackError("");
        showRefreshError("");
        if (prefillNoteEl) prefillNoteEl.hidden = true;
        showLookupView(true);
    });
}

if (copyWaybillBtn) {
    copyWaybillBtn.addEventListener("click", () => {
        copyTextWithFeedback(currentWaybillValue, copyWaybillBtn, "Resi Disalin", copyFeedbackEl);
    });
}

if (copyLinkBtn) {
    copyLinkBtn.addEventListener("click", () => {
        const cleanCode = currentOrderId || lastLookupOrderCode;
        const shareUrl = cleanCode
            ? `${window.location.origin}${window.location.pathname}?order=${encodeURIComponent(cleanCode)}`
            : window.location.href;
        copyTextWithFeedback(shareUrl, copyLinkBtn, "Link Disalin");
    });
}

if (recenterMapBtn) {
    recenterMapBtn.addEventListener("click", () => {
        if (!trackingMap || !Array.isArray(lastMapBoundsPts) || lastMapBoundsPts.length === 0) return;
        if (lastMapBoundsPts.length >= 2) {
            trackingMap.fitBounds(lastMapBoundsPts, { padding: [36, 36] });
        } else {
            trackingMap.setView(lastMapBoundsPts[0], 11);
        }
        const spanEl = recenterMapBtn.querySelector("span");
        if (spanEl) {
            if (recenterMapBtn._feedbackTimer) clearTimeout(recenterMapBtn._feedbackTimer);
            const orig = spanEl.dataset.origLabel || spanEl.innerText;
            spanEl.dataset.origLabel = orig;
            spanEl.innerText = "Dipusatkan";
            recenterMapBtn._feedbackTimer = setTimeout(() => {
                spanEl.innerText = orig;
            }, 1200);
        }
    });
}

(function initTrackingPage() {
    try {
        const params = new URLSearchParams(window.location.search);
        const qOrder = (params.get("order") || params.get("orderId") || "").trim().toUpperCase();
        if (qOrder && orderInput) {
            orderInput.value = qOrder;
            if (prefillNoteEl) prefillNoteEl.hidden = false;
            if (wa4Input) wa4Input.focus();
        }
    } catch (_e) {}
})();
