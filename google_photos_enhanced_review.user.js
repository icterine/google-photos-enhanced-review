// ==UserScript==
// @name         Google Photos Enhanced Review
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  50/50 side-by-side comparison for Google Photos with fast delete
// @author       Antigravity
// @match        https://photos.google.com/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    let photos = [];
    let currentIndex = 0;
    let nextPageId = null;
    let lastItemTimestamp = null;
    let isFetching = false;
    let overlayEl = null;

    let gptkLoaded = false;

    // Inject "Start Compare Mode" button
    const initBtn = document.createElement('button');
    initBtn.innerText = 'Start Compare Mode';
    initBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 9999;
        padding: 12px 24px;
        background: #3b82f6;
        color: white;
        border: none;
        border-radius: 8px;
        font-family: sans-serif;
        font-weight: bold;
        cursor: pointer;
        box-shadow: 0 4px 6px rgba(0,0,0,0.3);
    `;
    initBtn.onclick = startCompareMode;
    document.body.appendChild(initBtn);

    document.addEventListener('keydown', (e) => {
        if (!overlayEl) return;
        if (e.key === 'ArrowRight') {
            document.getElementById('btn-next')?.click();
        } else if (e.key === 'ArrowLeft') {
            document.getElementById('btn-prev')?.click();
        } else if (e.key === ' ' || e.code === 'Space') {
            e.preventDefault();
            document.getElementById('btn-delete-center')?.click();
        } else if (e.key === 'Escape') {
            document.getElementById('btn-close')?.click();
        }
    });

    async function loadToolkit() {
        if (gptkLoaded || window.gptkApi) return true;
        return new Promise((resolve, reject) => {
            initBtn.innerText = "Loading Toolkit...";
            const script = document.createElement('script');
            script.src = 'https://github.com/xob0t/Google-Photos-Toolkit/releases/latest/download/google_photos_toolkit.user.js';
            script.onload = () => {
                gptkLoaded = true;
                initBtn.innerText = "Start Compare Mode";
                resolve(true);
            };
            script.onerror = () => {
                initBtn.innerText = "Start Compare Mode";
                reject(new Error("Failed to load toolkit"));
            };
            document.head.appendChild(script);
        });
    }

    async function startCompareMode() {
        try {
            await loadToolkit();
        } catch (e) {
            alert("Failed to load Google Photos Toolkit.");
            return;
        }

        if (!window.gptkApi) {
            alert("Google Photos Toolkit API not found after loading!");
            return;
        }
        createOverlay();
        if (photos.length === 0) {
            await fetchMorePhotos();
        }
        renderOverlay();
    }

    function createOverlay() {
        if (overlayEl) return;
        overlayEl = document.createElement('div');
        overlayEl.style.cssText = `
            position: fixed;
            top: 0; left: 0; width: 100vw; height: 100vh;
            background: #111;
            z-index: 100000;
            display: flex;
            flex-direction: column;
            color: white;
            font-family: sans-serif;
        `;
        document.body.appendChild(overlayEl);
    }

    async function fetchMorePhotos() {
        if (isFetching) return;
        isFetching = true;
        renderOverlay(); // show loading state if needed
        try {
            const page = await window.gptkApi.getItemsByTakenDate(lastItemTimestamp, 'library', nextPageId);
            const newPhotos = (page.items || []).filter(i => i.thumb).map(item => ({
                mediaKey: item.mediaKey,
                thumbUrl: item.thumb + '=h1024',
                dedupKey: null // Fetched lazily
            }));
            photos = [...photos, ...newPhotos];
            nextPageId = page.nextPageId;
            lastItemTimestamp = page.lastItemTimestamp;
        } catch (e) {
            console.error("Error fetching photos:", e);
            alert("Error fetching photos. Check console.");
        } finally {
            isFetching = false;
            renderOverlay();
        }
    }

    async function ensureDedupKey(index) {
        if (!photos[index]) return;
        if (photos[index].dedupKey) return;
        
        try {
            const info = await window.gptkApi.getItemInfoExt(photos[index].mediaKey);
            photos[index].dedupKey = info.dedupKey;
        } catch (e) {
            console.error("Failed to fetch dedupKey for", photos[index].mediaKey);
        }
    }

    async function deletePhoto(index) {
        const photo = photos[index];
        if (!photo) return;
        
        const btn = document.getElementById('btn-delete-center');
        if (btn) {
            btn.innerText = "Deleting...";
            btn.disabled = true;
        }

        await ensureDedupKey(index);
        
        if (photo.dedupKey) {
            try {
                await window.gptkApi.moveItemsToTrash([photo.dedupKey]);
                // Remove from array
                photos.splice(index, 1);
                // Adjust index if necessary to keep pairs in sync
                if (currentIndex >= photos.length) currentIndex = Math.max(0, photos.length - 2);
                renderOverlay();
            } catch (e) {
                console.error("Failed to delete", e);
                alert("Deletion failed.");
                if (btn) { btn.innerText = "Fast Delete"; btn.disabled = false; }
            }
        } else {
            alert("Could not find dedupKey to delete this photo.");
            if (btn) { btn.innerText = "Fast Delete"; btn.disabled = false; }
        }
    }

    function renderOverlay() {
        if (!overlayEl) return;

        const leftPhoto = photos[currentIndex];
        const centerPhoto = photos[currentIndex + 1];
        const rightPhoto = photos[currentIndex + 2];

        // Prefetch dedup keys for fast deletion
        if (leftPhoto && !leftPhoto.dedupKey) ensureDedupKey(currentIndex);
        if (centerPhoto && !centerPhoto.dedupKey) ensureDedupKey(currentIndex + 1);
        if (rightPhoto && !rightPhoto.dedupKey) ensureDedupKey(currentIndex + 2);

        overlayEl.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: #222;">
                <h2 style="margin: 0; font-size: 18px;">Compare Mode</h2>
                <div style="display: flex; gap: 16px;">
                    <button id="btn-prev" style="padding: 8px 16px; background: #444; color: white; border: none; border-radius: 4px; cursor: pointer;">Previous</button>
                    <span style="align-self: center;">Photos ${currentIndex + 1}, ${currentIndex + 2}, & ${currentIndex + 3} of ${photos.length}</span>
                    <button id="btn-next" style="padding: 8px 16px; background: #444; color: white; border: none; border-radius: 4px; cursor: pointer;">Next</button>
                </div>
                <button id="btn-close" style="padding: 8px 16px; background: transparent; border: 1px solid white; color: white; border-radius: 4px; cursor: pointer;">Close</button>
            </div>
            
            <div style="display: flex; flex: 1; overflow: hidden; padding: 16px; gap: 16px;">
                ${renderPane(leftPhoto, 'left')}
                ${renderPane(centerPhoto, 'center')}
                ${renderPane(rightPhoto, 'right')}
            </div>
        `;

        document.getElementById('btn-close').onclick = () => {
            overlayEl.remove();
            overlayEl = null;
        };

        const prevBtn = document.getElementById('btn-prev');
        prevBtn.onclick = () => {
            if (currentIndex > 0) {
                currentIndex -= 1;
                renderOverlay();
            }
        };
        prevBtn.disabled = currentIndex === 0;

        const nextBtn = document.getElementById('btn-next');
        nextBtn.onclick = () => {
            if (currentIndex + 1 < photos.length) {
                currentIndex += 1;
                renderOverlay();
            }
            if (currentIndex + 4 >= photos.length && nextPageId) {
                fetchMorePhotos();
            }
        };
        if (currentIndex + 2 >= photos.length && !nextPageId) nextBtn.disabled = true;

        const delCenter = document.getElementById('btn-delete-center');
        if (delCenter) delCenter.onclick = () => deletePhoto(currentIndex + 1);
    }

    function renderPane(photo, side) {
        if (!photo) {
            return `<div style="flex: 1; display: flex; align-items: center; justify-content: center; background: #000; border-radius: 8px;">
                ${isFetching ? 'Loading...' : 'No more photos'}
            </div>`;
        }

        const btnId = 'btn-delete-' + side;
        const deleteBtnHtml = side === 'center' ? `
            <button id="${btnId}" style="position: absolute; bottom: 20px; background: #ef4444; color: white; font-weight: bold; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.5);">
                Fast Delete (Space)
            </button>
        ` : '';

        return `
            <div style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #000; border-radius: 8px; position: relative;">
                <img src="${photo.thumbUrl}" style="max-width: 100%; max-height: calc(100vh - 120px); object-fit: contain;" />
                ${deleteBtnHtml}
            </div>
        `;
    }

})();
