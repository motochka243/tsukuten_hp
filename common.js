const commonScript = document.currentScript;
const siteRoot = new URL(".", commonScript.src);

function resolveSitePath(path) {
    return new URL(path, siteRoot).href;
}

async function loadComponent(selector, fileName) {
    const container = document.querySelector(selector);
    if (!container) {
        return;
    }

    const response = await fetch(new URL(`components/${fileName}`, siteRoot));
    if (!response.ok) {
        throw new Error(`共通部品の読み込みに失敗しました: ${fileName}`);
    }

    container.outerHTML = await response.text();
}

function resolveComponentPaths() {
    document.querySelectorAll("[data-href]").forEach((element) => {
        element.href = resolveSitePath(element.dataset.href);
    });
    document.querySelectorAll("[data-src]").forEach((element) => {
        element.src = resolveSitePath(element.dataset.src);
    });
}

function setupHamburger() {
    const hamburger = document.querySelector(".hamburger");
    const mobileNav = document.querySelector(".mobile-nav");
    if (!hamburger || !mobileNav) {
        return;
    }

    hamburger.addEventListener("click", () => {
        const isOpen = hamburger.classList.toggle("active");
        mobileNav.classList.toggle("active");
        mobileNav.style.height = isOpen ? `${mobileNav.scrollHeight}px` : "0px";
        hamburger.setAttribute("aria-expanded", isOpen);
        hamburger.setAttribute(
            "aria-label",
            isOpen ? "メニューを閉じる" : "メニューを開く"
        );
    });
}

function setupHomeHero() {
    const hero = document.querySelector(".top-hero");
    if (!hero) {
        return;
    }

    const slides = [...hero.querySelectorAll(".hero-slide")];
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    let activeIndex = slides.findIndex((slide) =>
        slide.classList.contains("is-active")
    );
    if (activeIndex < 0) {
        activeIndex = 0;
        slides[activeIndex].classList.add("is-active");
    }

    window.setInterval(() => {
        slides[activeIndex].classList.remove("is-active");
        activeIndex = (activeIndex + 1) % slides.length;
        slides[activeIndex].classList.add("is-active");
    }, 6000);
}

async function initializeCommonLayout() {
    await Promise.all([
        loadComponent("[data-component='header']", "header.html"),
        loadComponent("[data-component='footer']", "footer.html"),
    ]);
    resolveComponentPaths();
    setupHamburger();
    setupHomeHero();
}

initializeCommonLayout().catch((error) => {
    console.error(error);
});
