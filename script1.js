const pages = document.querySelectorAll(".page");
const navButtons = document.querySelectorAll("nav button");

const previousButton = document.getElementById("previous");
const nextButton = document.getElementById("next");
const pageNumber = document.getElementById("pageNumber");

let currentPage = 0;

function showPage(index) {

    currentPage = Math.max(
        0,
        Math.min(index, pages.length - 1)
    );

    pages.forEach((page, i) => {
        page.classList.toggle("active", i === currentPage);
    });

    navButtons.forEach((button, i) => {
        const pageId = pages[currentPage].id;

        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );
    });

    pageNumber.textContent =
        `Page ${currentPage + 1} of ${pages.length}`;

    previousButton.disabled = currentPage === 0;
    nextButton.disabled = currentPage === pages.length - 1;
}

navButtons.forEach(button => {

    button.addEventListener("click", () => {

        const index = [...pages].findIndex(
            page => page.id === button.dataset.page
        );

        showPage(index);
    });

});

previousButton.addEventListener("click", () => {
    showPage(currentPage - 1);
});

nextButton.addEventListener("click", () => {
    showPage(currentPage + 1);
});

showPage(0);

/* ===== Background music (added) ===== */
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
let musicPausedByUser = false;

function updateMusicButton() {
    const playing = !bgMusic.paused;
    musicToggle.classList.toggle("playing", playing);
    musicToggle.textContent = playing ? "🔊" : "🎵";
    musicToggle.title = playing ? "Pause music" : "Play music";
}

musicToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    if (bgMusic.paused) {
        musicPausedByUser = false;
        bgMusic.play().catch(() => {});
    } else {
        musicPausedByUser = true;
        bgMusic.pause();
    }
    updateMusicButton();
});

// Browsers block autoplay, so start softly on the first tap anywhere
document.addEventListener("click", () => {
    if (bgMusic.paused && !musicPausedByUser) {
        bgMusic.volume = 0.5;
        bgMusic.play().then(updateMusicButton).catch(() => {});
    }
}, { once: true });

bgMusic.addEventListener("play", updateMusicButton);
bgMusic.addEventListener("pause", updateMusicButton);
/* ===== Photo pop-out / lightbox (added) ===== */
(function () {
    let active = null; // { original, clone, backdrop }

    function fitSize(img) {
        const maxW = window.innerWidth * 0.9;
        const maxH = window.innerHeight * 0.85;
        const r = img.getBoundingClientRect();
        const ratio = (img.naturalWidth && img.naturalHeight)
            ? img.naturalWidth / img.naturalHeight
            : r.width / r.height;
        let w = maxW;
        let h = w / ratio;
        if (h > maxH) {
            h = maxH;
            w = h * ratio;
        }
        return { w, h };
    }

    function centerClone() {
        if (!active) return;
        const { w, h } = fitSize(active.original);
        Object.assign(active.clone.style, {
            width: w + "px",
            height: h + "px",
            left: (window.innerWidth - w) / 2 + "px",
            top: (window.innerHeight - h) / 2 + "px"
        });
    }

    function openPhoto(img) {
        if (active) return;

        const rect = img.getBoundingClientRect();

        const backdrop = document.createElement("div");
        backdrop.className = "lightbox-backdrop";

        const clone = document.createElement("img");
        clone.className = "lightbox-img";
        clone.src = img.currentSrc || img.src;
        clone.alt = img.alt;
        Object.assign(clone.style, {
            left: rect.left + "px",
            top: rect.top + "px",
            width: rect.width + "px",
            height: rect.height + "px"
        });

        document.body.appendChild(backdrop);
        document.body.appendChild(clone);
        document.body.style.overflow = "hidden";
        img.style.visibility = "hidden";

        active = { original: img, clone, backdrop };

        // next frame -> animate to the middle of the screen
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                backdrop.classList.add("show");
                centerClone();
            });
        });

        backdrop.addEventListener("click", closePhoto);
        clone.addEventListener("click", closePhoto);
    }

    function closePhoto() {
        if (!active) return;
        const { original, clone, backdrop } = active;
        const rect = original.getBoundingClientRect();

        backdrop.classList.remove("show");
        Object.assign(clone.style, {
            left: rect.left + "px",
            top: rect.top + "px",
            width: rect.width + "px",
            height: rect.height + "px"
        });

        active = null;

        setTimeout(() => {
            original.style.visibility = "";
            clone.remove();
            backdrop.remove();
            document.body.style.overflow = "";
        }, 400);
    }

    document.addEventListener("click", (e) => {
        const img = e.target.closest(".photo-card img");
        if (img && img.getAttribute("src")) openPhoto(img);
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closePhoto();
    });

    window.addEventListener("resize", centerClone);
})();
document.querySelectorAll(".photo-card video").forEach(video => {
    video.addEventListener("play", () => bgMusic.pause());
    video.addEventListener("pause", () => {
        if (!musicPausedByUser) bgMusic.play().catch(() => {});
    });
});