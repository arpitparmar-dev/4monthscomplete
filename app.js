// 1. Build pure-code Hydrangea clusters (every 4-petal floret, petal, and stamen)
function renderHydrangeaCluster(targetId) {
    const host = document.getElementById(targetId);
    if (!host) return;

    const florets = [
        { x: 42, y: 18, s: 1.05, r: 14, c: 'shade-1' },
        { x: 84, y: 14, s: 0.95, r: 32, c: 'shade-2' },
        { x: 124, y: 28, s: 1.0, r: -18, c: 'shade-3' },
        { x: 18, y: 54, s: 1.0, r: 24, c: 'shade-4' },
        { x: 60, y: 50, s: 1.15, r: -10, c: 'shade-2' },
        { x: 102, y: 54, s: 1.1, r: 18, c: 'shade-5' },
        { x: 140, y: 68, s: 0.92, r: 40, c: 'shade-1' },
        { x: 14, y: 94, s: 0.96, r: -26, c: 'shade-3' },
        { x: 52, y: 90, s: 1.15, r: 8, c: 'shade-4' },
        { x: 92, y: 88, s: 1.2, r: -22, c: 'shade-1' },
        { x: 130, y: 102, s: 1.0, r: 16, c: 'shade-2' },
        { x: 34, y: 128, s: 1.02, r: 28, c: 'shade-5' },
        { x: 74, y: 126, s: 1.1, r: -14, c: 'shade-3' },
        { x: 112, y: 134, s: 0.96, r: 20, c: 'shade-4' },
        { x: 66, y: 70, s: 1.1, r: 42, c: 'shade-2' },
        { x: 86, y: 108, s: 1.06, r: -34, c: 'shade-1' }
    ];

    florets.forEach((f) => {
        const floret = document.createElement('div');
        floret.className = `floret ${f.c}`;
        floret.style.left = `${f.x}px`;
        floret.style.top = `${f.y}px`;
        floret.style.transform = `scale(${f.s}) rotate(${f.r}deg)`;

        floret.innerHTML = `
      <span class="petal p-top"></span>
      <span class="petal p-right"></span>
      <span class="petal p-bottom"></span>
      <span class="petal p-left"></span>
      <span class="stamen"></span>
    `;
        host.appendChild(floret);
    });
}

['hydrangea-tl', 'hydrangea-tr', 'hydrangea-bl', 'hydrangea-br'].forEach(renderHydrangeaCluster);

// 2. Shared Navigation Links across all 8 HTML files
const pagesList = [
    { href: 'home.html', label: 'Home' },
    { href: 'photos.html', label: 'Photos' },
    { href: 'video.html', label: 'Videos' },
    { href: 'letter.html', label: 'Letter' },
    { href: 'chapters.html', label: '4 Chapters' },
    { href: 'open-when.html', label: 'Open When' },
    { href: 'promises.html', label: 'Wada Karo' },
    { href: 'future.html', label: 'Ahead' }
];

const currentFile = window.location.pathname.split('/').pop() || 'home.html';
const navContainer = document.getElementById('nav-links');

if (navContainer) {
    pagesList.forEach((p) => {
        const a = document.createElement('a');
        a.href = p.href;
        a.textContent = p.label;
        a.className = `nav-link${currentFile === p.href ? ' active' : ''}`;
        navContainer.appendChild(a);
    });
}

// 3. Avoid duplicate audio if loaded inside the parent index.html iframe shell
const localAudio = document.getElementById('bg-music');
if (localAudio) {
    if (window.self !== window.top) {
        localAudio.pause();
        localAudio.remove();
    } else {
        const unlock = () => {
            localAudio.play().catch(() => { });
            document.removeEventListener('pointerdown', unlock);
        };
        localAudio.play().catch(() => { });
        document.addEventListener('pointerdown', unlock);
    }
}

// 4. Blurred-Backdrop Tile Zoom (Enlarges Photo & Video tiles without fullscreen)
(function setupTileLightbox() {
    const tiles = document.querySelectorAll('.photo-card, .big-video-tile');
    if (!tiles.length) return;

    const backdrop = document.createElement('div');
    backdrop.className = 'tile-backdrop';
    backdrop.innerHTML = `
    <div class="tile-modal-box">
      <button type="button" class="tile-close-btn" aria-label="Close">×</button>
      <div class="tile-modal-content"></div>
    </div>
  `;
    document.body.appendChild(backdrop);

    const modalBox = backdrop.querySelector('.tile-modal-box');
    const modalContent = backdrop.querySelector('.tile-modal-content');
    const closeBtn = backdrop.querySelector('.tile-close-btn');

    let activeSourceVideo = null;
    let activeModalVideo = null;

    function closeModal() {
        if (activeModalVideo) {
            if (activeSourceVideo) {
                activeSourceVideo.currentTime = activeModalVideo.currentTime;
            }
            activeModalVideo.pause();
            activeModalVideo.removeAttribute('src');
            activeModalVideo.load();
        }
        backdrop.classList.remove('open');
        document.body.classList.remove('modal-blurred');
        modalContent.innerHTML = '';
        activeSourceVideo = null;
        activeModalVideo = null;
    }

    tiles.forEach((tile) => {
        tile.addEventListener('click', (e) => {
            if (e.target.closest('video') && e.target.tagName === 'VIDEO') {
                const rect = e.target.getBoundingClientRect();
                const clickedBottomControls = e.clientY > rect.bottom - 48;
                if (clickedBottomControls) return;
            }

            const img = tile.querySelector('img');
            const vid = tile.querySelector('video');

            if (img) {
                modalContent.innerHTML = '';
                const bigImg = document.createElement('img');
                bigImg.src = img.currentSrc || img.src;
                bigImg.alt = img.alt || 'Memory';
                modalContent.appendChild(bigImg);
                backdrop.classList.add('open');
                document.body.classList.add('modal-blurred');
            } else if (vid) {
                e.preventDefault();
                const wasPlaying = !vid.paused;
                const currentPos = vid.currentTime;
                vid.pause();

                modalContent.innerHTML = '';
                const bigVid = document.createElement('video');
                bigVid.controls = true;
                bigVid.playsInline = true;
                bigVid.preload = 'auto';
                const srcEl = vid.querySelector('source');
                bigVid.src = srcEl ? srcEl.getAttribute('src') : vid.currentSrc;
                modalContent.appendChild(bigVid);

                activeSourceVideo = vid;
                activeModalVideo = bigVid;

                bigVid.addEventListener('loadedmetadata', () => {
                    if (currentPos > 0) bigVid.currentTime = currentPos;
                    if (wasPlaying) bigVid.play().catch(() => { });
                }, { once: true });

                backdrop.classList.add('open');
                document.body.classList.add('modal-blurred');
            }
        });
    });

    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', (e) => {
        if (!modalBox.contains(e.target)) {
            closeModal();
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.classList.contains('open')) {
            closeModal();
        }
    });
})();