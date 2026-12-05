let activeSpeakBtn = null;
let isSlowSpeech = false;
let lastSpoken = null;

function toggleSpeechRate() {
    isSlowSpeech = !isSlowSpeech;
    const speedBtn = document.getElementById('btn-speed');
    if (speedBtn) {
        speedBtn.textContent = isSlowSpeech ? '0.7x' : '1x';
        speedBtn.classList.toggle('is-slow', isSlowSpeech);
        speedBtn.setAttribute('aria-pressed', String(isSlowSpeech));
    }
    if (lastSpoken && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
        const { text, lang, btn } = lastSpoken;
        stopSpeaking();
        speakText(text, lang, btn);
    }
}

function stopSpeaking() {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
    }
    if (activeSpeakBtn) {
        activeSpeakBtn.classList.remove('is-speaking');
        activeSpeakBtn = null;
    }
}

function pickVoice(langPrefix) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    const matching = voices.filter(v => v.lang.toLowerCase().startsWith(langPrefix));
    if (!matching.length) return null;

    if (langPrefix === 'en') {
        const femaleHints = [
            'female', 'woman', 'samantha', 'zira', 'aria', 'jenny', 'victoria',
            'karen', 'moira', 'tessa', 'fiona', 'serena', 'hazel', 'susan',
            'catherine', 'libby', 'sonia', 'natasha', 'ava', 'allison', 'joanna',
            'salli', 'kendra', 'kimberly', 'ivy', 'emma', 'amy', 'olivia',
            'claire', 'clara', 'kate', 'google us english', 'google uk english female'
        ];
        const maleHints = [
            'male', 'david', 'mark', 'george', 'daniel', 'alex', 'fred',
            'arthur', 'ryan', 'oliver', 'liam', 'guy', 'james', 'richard', 'thomas'
        ];

        const isFemale = (v) => {
            const name = v.name.toLowerCase();
            if (maleHints.some(m => name.includes(m)) && !name.includes('female')) return false;
            return femaleHints.some(f => name.includes(f));
        };

        return (
            matching.find(v => v.lang.toLowerCase() === 'en-us' && isFemale(v)) ||
            matching.find(isFemale) ||
            matching.find(v => v.lang.toLowerCase() === 'en-us' && !maleHints.some(m => v.name.toLowerCase().includes(m))) ||
            matching.find(v => v.lang.toLowerCase() === 'en-us') ||
            matching[0]
        );
    }

    return (
        matching.find(v => v.lang.toLowerCase() === 'zh-cn') ||
        matching[0]
    );
}

function speakText(text, lang, btn) {
    if (!('speechSynthesis' in window) || !text) return;

    if (activeSpeakBtn === btn && window.speechSynthesis.speaking) {
        stopSpeaking();
        return;
    }

    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'en' ? 'en-US' : 'zh-CN';
    utterance.rate = isSlowSpeech ? 0.65 : 0.95;
    const voice = pickVoice(lang);
    if (voice) utterance.voice = voice;

    lastSpoken = { text, lang, btn };
    activeSpeakBtn = btn;
    btn.classList.add('is-speaking');

    const cleanup = () => {
        if (activeSpeakBtn === btn) {
            btn.classList.remove('is-speaking');
            activeSpeakBtn = null;
        }
    };
    utterance.onend = cleanup;
    utterance.onerror = cleanup;

    window.speechSynthesis.speak(utterance);
}

function extractCardPhrases(card) {
    const enEl = card.querySelector('.en');
    if (!enEl) return { en: '', zh: '' };
    const raw = enEl.innerText.replace(/\s+/g, ' ').trim();
    const enMatch = raw.match(/^(.*?)\s*🔊/);
    const zhMatch = raw.match(/🇨🇳\s*(.*?)\s*🔊/);
    return {
        en: enMatch ? enMatch[1].trim() : '',
        zh: zhMatch ? zhMatch[1].trim() : ''
    };
}

function createSpeakButton(label, ariaLabel, text, lang) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'speak-btn';
    btn.setAttribute('aria-label', ariaLabel);
    btn.title = ariaLabel;
    btn.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>' +
        '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>' +
        '<path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>' +
        '</svg>' +
        '<span>' + label + '</span>';
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        speakText(text, lang, btn);
    });
    return btn;
}

if ('speechSynthesis' in window) {
    window.speechSynthesis.getVoices();
    if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
        window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }

    document.querySelectorAll('.card').forEach(card => {
        const numEl = card.querySelector('.num');
        const { en, zh } = extractCardPhrases(card);
        if (!numEl || (!en && !zh)) return;

        const topBar = document.createElement('div');
        topBar.className = 'card-top';
        numEl.parentNode.insertBefore(topBar, numEl);
        topBar.appendChild(numEl);

        const audioBar = document.createElement('div');
        audioBar.className = 'audio-bar';
        if (en) {
            audioBar.appendChild(
                createSpeakButton('EN', 'ฟังเสียงภาษาอังกฤษ', en, 'en')
            );
        }
        if (zh) {
            audioBar.appendChild(
                createSpeakButton('中文', 'ฟังเสียงภาษาจีน', zh, 'zh')
            );
        }
        topBar.appendChild(audioBar);
    });
}
