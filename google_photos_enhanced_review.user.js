// ==UserScript==
// @name         Google Photos Enhanced Review
// @namespace    http://tampermonkey.net/
// @version      1.1
// @description  50/50 side-by-side comparison for Google Photos with fast delete and sliding transitions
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
            const btn = document.getElementById('btn-delete-center');
            if (btn && !btn.disabled) btn.click();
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
        
        let isJumping = false;
        const match = window.location.pathname.match(/\/photo\/([\w-]+)/);
        if (match) {
            const currentMediaKey = match[1];
            // If we have no photos, or they navigated to a completely different photo
            if (photos.length === 0 || (photos[currentIndex] && photos[currentIndex].mediaKey !== currentMediaKey)) {
                isJumping = true;
                photos = [];
                currentIndex = 0;
                nextPageId = null;
                lastItemTimestamp = null;
                
                const track = document.getElementById('carousel-track');
                if (track) track.innerHTML = '';
                
                const status = document.getElementById('header-status');
                if (status) status.innerText = "Finding photo in timeline...";

                try {
                    const info = await window.gptkApi.getItemInfoExt(currentMediaKey);
                    if (info && info.timestamp) {
                        // Use exact timestamp to start pagination from this photo downwards
                        lastItemTimestamp = info.timestamp; 
                    }
                } catch(e) {
                    console.error("Failed to fetch info for current photo", e);
                }
            }
        }

        // Re-populate the track if photos already exist in memory and we didn't jump
        const track = document.getElementById('carousel-track');
        if (track && photos.length > 0 && track.children.length === 0) {
            for (const photo of photos) {
                appendPhotoToTrack(photo);
            }
        }

        if (photos.length === 0) {
            await fetchMorePhotos();
        }
        updateCarousel();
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
        
        overlayEl.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 16px 24px; background: #222;">
                <h2 style="margin: 0; font-size: 18px;">Compare Mode</h2>
                <div style="display: flex; gap: 16px;">
                    <button id="btn-prev" style="padding: 8px 16px; background: #444; color: white; border: none; border-radius: 4px; cursor: pointer; transition: background 0.2s;">Previous</button>
                    <span id="header-status" style="align-self: center;"></span>
                    <button id="btn-next" style="padding: 8px 16px; background: #444; color: white; border: none; border-radius: 4px; cursor: pointer; transition: background 0.2s;">Next</button>
                </div>
                <button id="btn-close" style="padding: 8px 16px; background: transparent; border: 1px solid white; color: white; border-radius: 4px; cursor: pointer;">Close</button>
            </div>
            
            <div id="carousel-viewport" style="display: flex; flex: 1; overflow: hidden; padding: 16px; position: relative;">
                <div id="carousel-track" style="display: flex; gap: 16px; transition: transform 0.3s ease-in-out; height: 100%; width: 100%;">
                </div>
                <button id="btn-delete-center" style="position: absolute; bottom: 32px; left: 50%; transform: translateX(-50%); background: #ef4444; color: white; font-weight: bold; border: none; padding: 12px 24px; border-radius: 8px; cursor: pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.5); transition: opacity 0.2s;">
                    Fast Delete (Space)
                </button>
            </div>
        `;
        document.body.appendChild(overlayEl);

        document.getElementById('btn-close').onclick = () => {
            overlayEl.remove();
            overlayEl = null;
        };

        const prevBtn = document.getElementById('btn-prev');
        prevBtn.onclick = () => {
            if (currentIndex > 0) {
                currentIndex -= 1;
                updateCarousel();
            }
        };

        const nextBtn = document.getElementById('btn-next');
        nextBtn.onclick = () => {
            if (currentIndex + 1 < photos.length) {
                currentIndex += 1;
                updateCarousel();
            }
            if (currentIndex + 4 >= photos.length && nextPageId) {
                fetchMorePhotos();
            }
        };

        const delCenter = document.getElementById('btn-delete-center');
        delCenter.onclick = () => deletePhoto(currentIndex + 1);
    }

    function appendPhotoToTrack(photo) {
        const track = document.getElementById('carousel-track');
        if (!track) return;
        const div = document.createElement('div');
        div.style.cssText = `
            flex: 0 0 calc((100vw - 64px) / 3);
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #000;
            border-radius: 8px;
        `;
        div.innerHTML = `<img src="${photo.thumbUrl}" style="max-width: 100%; max-height: calc(100vh - 120px); object-fit: contain;" />`;
        track.appendChild(div);
    }

    async function fetchMorePhotos() {
        if (isFetching) return;
        isFetching = true;
        updateCarousel(); // to update status text
        try {
            const page = await window.gptkApi.getItemsByTakenDate(lastItemTimestamp, 'library', nextPageId);
            const newPhotos = (page.items || []).filter(i => i.thumb).map(item => ({
                mediaKey: item.mediaKey,
                thumbUrl: item.thumb + '=h1024',
                dedupKey: null
            }));
            
            for (const photo of newPhotos) {
                photos.push(photo);
                appendPhotoToTrack(photo);
            }
            
            nextPageId = page.nextPageId;
            lastItemTimestamp = page.lastItemTimestamp;
        } catch (e) {
            console.error("Error fetching photos:", e);
            alert("Error fetching photos. Check console.");
        } finally {
            isFetching = false;
            updateCarousel();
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
                photos.splice(index, 1);
                
                const track = document.getElementById('carousel-track');
                if (track && track.children[index]) {
                    track.removeChild(track.children[index]);
                }
                
                if (currentIndex >= photos.length) currentIndex = Math.max(0, photos.length - 2);
                updateCarousel();
            } catch (e) {
                console.error("Failed to delete", e);
                alert("Deletion failed.");
            } finally {
                if (btn) { btn.innerText = "Fast Delete (Space)"; btn.disabled = false; }
            }
        } else {
            alert("Could not find dedupKey to delete this photo.");
            if (btn) { btn.innerText = "Fast Delete (Space)"; btn.disabled = false; }
        }
    }

    function updateCarousel() {
        if (!overlayEl) return;
        const track = document.getElementById('carousel-track');
        if (track) {
            track.style.transform = `translateX(calc(-${currentIndex} * ((100vw - 64px) / 3 + 16px)))`;
        }

        // Prefetch dedup keys for current view
        if (photos[currentIndex] && !photos[currentIndex].dedupKey) ensureDedupKey(currentIndex);
        if (photos[currentIndex + 1] && !photos[currentIndex + 1].dedupKey) ensureDedupKey(currentIndex + 1);
        if (photos[currentIndex + 2] && !photos[currentIndex + 2].dedupKey) ensureDedupKey(currentIndex + 2);

        // Update status header
        const status = document.getElementById('header-status');
        if (status) {
            status.innerText = isFetching ? "Loading..." : "";
        }

        // Update buttons
        const prevBtn = document.getElementById('btn-prev');
        if (prevBtn) {
            prevBtn.disabled = currentIndex === 0;
            prevBtn.style.opacity = prevBtn.disabled ? '0.5' : '1';
        }

        const nextBtn = document.getElementById('btn-next');
        if (nextBtn) {
            if (currentIndex + 2 >= photos.length && !nextPageId && !isFetching) {
                nextBtn.disabled = true;
            } else {
                nextBtn.disabled = false;
            }
            nextBtn.style.opacity = nextBtn.disabled ? '0.5' : '1';
        }

        const delCenter = document.getElementById('btn-delete-center');
        if (delCenter) {
            delCenter.disabled = !photos[currentIndex + 1];
            if (delCenter.disabled) {
                delCenter.style.opacity = '0.5';
            } else {
                delCenter.style.opacity = '1';
                delCenter.innerText = "Fast Delete (Space)";
            }
        }
    }

})();
