let isPracticeMode = false;

function togglePracticeMode() {
    isPracticeMode = !isPracticeMode;
    document.body.classList.toggle('practice-mode', isPracticeMode);

    const toggleBtn = document.getElementById('btn-practice');
    if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', String(isPracticeMode));
        toggleBtn.textContent = isPracticeMode ? '🎯 โหมดฝึกซ้อม: เปิด' : '🎯 โหมดฝึกซ้อม: ปิด';
    }

    const hintEl = document.getElementById('practice-hint');
    if (hintEl) {
        hintEl.textContent = isPracticeMode
            ? 'ซ่อนคำอ่านและคำแปลแล้ว — แตะที่การ์ดเพื่อดูเฉลย'
            : 'เปิดโหมดนี้เพื่อซ่อนคำอ่านและคำแปลไว้ฝึกจำ';
    }

    // Reset revealed state when toggling practice mode
    document.querySelectorAll('.card.revealed').forEach(card => {
        card.classList.remove('revealed');
    });
}

function toggle(el) {
    if (isPracticeMode) {
        el.classList.toggle('revealed');
        return;
    }
    el.classList.toggle('active');
}

// Wrap pronunciation lines (🔊 ...) so practice mode can blur them without changing text
document.querySelectorAll('.card').forEach(card => {
    const enEl = card.querySelector('.en');
    if (enEl) {
        enEl.innerHTML = enEl.innerHTML.replace(
            /(🔊\s*\([\s\S]*?\))/g,
            '<span class="pronunciation">$1</span>'
        );
    }

    const badge = document.createElement('div');
    badge.className = 'reveal-badge';
    badge.textContent = '👁️ แตะการ์ดเพื่อดูเฉลย';
    card.appendChild(badge);
});
