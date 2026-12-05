function openPage(id) {
    if (typeof stopSpeaking === 'function') stopSpeaking();

    document.querySelectorAll('#home, .page').forEach(p => {
        p.style.display = 'none';
    });

    const targetPage = document.getElementById(id);
    if (targetPage) {
        targetPage.style.display = 'grid';
    }

    const practiceBar = document.getElementById('practice-bar');
    if (practiceBar) {
        practiceBar.classList.add('is-visible');
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    updateScrollButtons();
}

function goHome() {
    if (typeof stopSpeaking === 'function') stopSpeaking();

    document.querySelectorAll('.page').forEach(p => {
        p.style.display = 'none';
    });

    const home = document.getElementById('home');
    if (home) {
        home.style.display = 'grid';
    }

    const practiceBar = document.getElementById('practice-bar');
    if (practiceBar) {
        practiceBar.classList.remove('is-visible');
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    updateScrollButtons();
}

function scrollToTop() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
        top: 0,
        behavior: reduceMotion ? 'auto' : 'smooth'
    });
}

function scrollToBottom() {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: reduceMotion ? 'auto' : 'smooth'
    });
}

const btnTop = document.getElementById('btn-scroll-top');
const btnBottom = document.getElementById('btn-scroll-bottom');
const sentinelTop = document.getElementById('sentinel-top');
const sentinelBottom = document.getElementById('sentinel-bottom');

function updateScrollButtons() {
    if (!btnTop || !btnBottom) return;
    const scrollY = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    btnTop.classList.toggle('is-at-edge', scrollY <= 8);
    btnBottom.classList.toggle('is-at-edge', maxScroll - scrollY <= 8);
}

if (sentinelTop && sentinelBottom) {
    const sentinelObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.target === sentinelTop && btnTop) {
                btnTop.classList.toggle('is-at-edge', entry.isIntersecting);
            }
            if (entry.target === sentinelBottom && btnBottom) {
                btnBottom.classList.toggle('is-at-edge', entry.isIntersecting);
            }
        });
    }, { threshold: 0 });

    sentinelObserver.observe(sentinelTop);
    sentinelObserver.observe(sentinelBottom);
}

window.addEventListener('resize', updateScrollButtons, { passive: true });
updateScrollButtons();
