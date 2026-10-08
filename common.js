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
        hamburger.setAttribute("aria-expanded", isOpen);
        hamburger.setAttribute(
            "aria-label",
            isOpen ? "メニューを閉じる" : "メニューを開く"
        );
    });
}

async function initializeCommonLayout() {
    await Promise.all([
        loadComponent("[data-component='header']", "header.html"),
        loadComponent("[data-component='footer']", "footer.html"),
    ]);
    resolveComponentPaths();
    setupHamburger();
}

initializeCommonLayout().catch((error) => {
    console.error(error);
});
