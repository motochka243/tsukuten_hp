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

    let closeTimer;

    hamburger.addEventListener("click", () => {
        const isOpen = !hamburger.classList.contains("active");
        hamburger.classList.toggle("active", isOpen);

        window.clearTimeout(closeTimer);

        if (isOpen) {
            mobileNav.classList.add("active");
            mobileNav.classList.remove("is-closing");
            mobileNav.style.height = `${mobileNav.scrollHeight}px`;
        } else {
            mobileNav.classList.add("is-closing");
            closeTimer = window.setTimeout(() => {
                mobileNav.style.height = "0px";
                closeTimer = window.setTimeout(() => {
                    mobileNav.classList.remove("active");
                    mobileNav.classList.remove("is-closing");
                }, 600);
            });
        }

        hamburger.setAttribute("aria-expanded", isOpen);
        hamburger.setAttribute(
            "aria-label",
            isOpen ? "メニューを閉じる" : "メニューを開く"
        );
    });
}

function setupHeroSlides() {
    const heroes = document.querySelectorAll(".top-hero, .hero");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    heroes.forEach((hero) => {
        const slides = [...hero.querySelectorAll(".hero-slide")];
        if (slides.length < 2) {
            return;
        }

        let activeIndex = slides.findIndex((slide) =>
            slide.classList.contains("is-active")
        );
        if (activeIndex < 0) {
            activeIndex = 0;
        }
        slides.forEach((slide, index) => {
            slide.classList.toggle("is-active", index === activeIndex);
        });

        window.setInterval(() => {
            slides[activeIndex].classList.remove("is-active");
            activeIndex = (activeIndex + 1) % slides.length;
            slides[activeIndex].classList.add("is-active");
        }, 6000);
    });
}

function setupScrollReveal() {
    const revealTargets = document.querySelectorAll(".scroll-reveal");
    if (!revealTargets.length) {
        return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        revealTargets.forEach((target) => target.classList.add("is-visible"));
        return;
    }

    const observer = new IntersectionObserver(
        (entries, currentObserver) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add("is-visible");
                currentObserver.unobserve(entry.target);
            });
        },
        {
            threshold: 0.15,
            rootMargin: "0px 0px -10% 0px",
        }
    );

    revealTargets.forEach((target) => observer.observe(target));
}

async function initializeCommonLayout() {
    await Promise.all([
        loadComponent("[data-component='header']", "header.html"),
        loadComponent("[data-component='footer']", "footer.html"),
    ]);
    resolveComponentPaths();
    setupHamburger();
    setupHeroSlides();
    setupScrollReveal();
}

initializeCommonLayout().catch((error) => {
    console.error(error);
});
