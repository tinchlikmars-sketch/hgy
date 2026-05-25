const textInput   = document.getElementById('textInput');
const voiceSelect = document.getElementById('voiceSelect');
const speakBtn    = document.getElementById('speakBtn');
const btnText     = document.getElementById('btnText');
const playIcon    = document.getElementById('playIcon');
const stopIcon    = document.getElementById('stopIcon');
const waveBars    = document.getElementById('waveBars');
const statusMsg   = document.getElementById('statusMsg');
const charCount   = document.getElementById('charCount');

let isSpeaking = false;
let voices = [];

// Harf hisoblagich
textInput.addEventListener('input', () => {
  const len = textInput.value.length;
  charCount.textContent = Math.min(len, 500);
  if (len > 500) textInput.value = textInput.value.slice(0, 500);
});

// Ovozlarni yuklash
function loadVoices() {
  voices = window.speechSynthesis.getVoices();
  if (!voices.length) return;

  voiceSelect.innerHTML = '';
  const grouped = {};
  voices.forEach((v, i) => {
    const lang = v.lang || 'Other';
    if (!grouped[lang]) grouped[lang] = [];
    grouped[lang].push({ voice: v, index: i });
  });

  Object.keys(grouped).sort().forEach(lang => {
    const group = document.createElement('optgroup');
    group.label = lang;
    grouped[lang].forEach(({ voice, index }) => {
      const opt = document.createElement('option');
      opt.value = index;
      opt.textContent = `${voice.name} (${voice.lang})`;
      group.appendChild(opt);
    });
    voiceSelect.appendChild(group);
  });

  const preferred = voices.findIndex(v => v.lang.startsWith('uz') || v.lang.startsWith('en'));
  if (preferred !== -1) voiceSelect.value = preferred;
}

window.speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();

// Gapirish / To'xtatish
function speakText() {
  if (isSpeaking) {
    window.speechSynthesis.cancel();
    isSpeaking = false;
    setStatus('Bekor qilindi', '');
    setSpeakingUI(false);
    setTimeout(() => setStatus(''), 1800);
    return;
  }

  const text = textInput.value.trim();
  if (!text) {
    setStatus('Iltimos, avval matn kiriting!', 'error');
    textInput.focus();
    shakeTextarea();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const idx = parseInt(voiceSelect.value, 10);
  if (!isNaN(idx) && voices[idx]) {
    utterance.voice = voices[idx];
    utterance.lang  = voices[idx].lang;
  }

  utterance.onstart = () => {
    isSpeaking = true;
    setStatus("O'qilmoqda...", 'success');
    setSpeakingUI(true);
  };
  utterance.onend = () => {
    isSpeaking = false;
    setStatus('Tugadi ✓', 'success');
    setSpeakingUI(false);
    setTimeout(() => setStatus(''), 2500);
  };
  utterance.onerror = (e) => {
    isSpeaking = false;
    setStatus(`Xato: ${e.error}`, 'error');
    setSpeakingUI(false);
  };

  window.speechSynthesis.speak(utterance);
}

function setSpeakingUI(on) {
  speakBtn.classList.toggle('speaking', on);
  waveBars.classList.toggle('active', on);
  playIcon.style.display = on ? 'none' : 'block';
  stopIcon.style.display = on ? 'block' : 'none';
  btnText.textContent = on ? "To'xtatish" : 'Ovoz chiqarish';
}

function setStatus(msg, type = '') {
  statusMsg.textContent = msg;
  statusMsg.className = 'status-msg ' + type;
}

function shakeTextarea() {
  textInput.style.animation = 'none';
  textInput.offsetHeight;
  textInput.style.animation = 'shake 0.35s ease';
  setTimeout(() => textInput.style.animation = '', 400);
}

const s = document.createElement('style');
s.textContent = `@keyframes shake {
  0%,100%{transform:translateX(0)} 20%{transform:translateX(-6px)}
  40%{transform:translateX(6px)} 60%{transform:translateX(-4px)} 80%{transform:translateX(4px)}
}`;
document.head.appendChild(s);

// Ctrl+Enter bilan ishga tushirish
textInput.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') speakText();
});