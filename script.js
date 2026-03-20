// Elementos del DOM
const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const originalText = document.getElementById('originalText');
const translatedText = document.getElementById('translatedText');
const speakBtn = document.getElementById('speakBtn');
const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');
const swapBtn = document.querySelector('.swap');

// Variables de estado
let recognition;
let isRecognizing = false;

// Verificar soporte del navegador
if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
  alert('Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge.');
}

// Inicializar reconocimiento
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
recognition = new SpeechRecognition();
recognition.continuous = true;
recognition.interimResults = true;
recognition.lang = sourceLang.value;

// Resultado del reconocimiento
recognition.onresult = (event) => {
  let transcript = '';
  for (let i = event.resultIndex; i < event.results.length; i++) {
    transcript += event.results[i][0].transcript;
  }
  originalText.textContent = transcript.trim();
  translateText(transcript.trim(), sourceLang.value, targetLang.value);
};

// Errores
recognition.onerror = (event) => {
  console.error('Error en reconocimiento:', event.error);
  stopRecognition();
  originalText.textContent = 'Error al escuchar. Intenta de nuevo.';
};

// Fin del reconocimiento (reinicia si sigue activo)
recognition.onend = () => {
  if (isRecognizing) {
    recognition.start();
  }
};

// Función de traducción (MyMemory con tu email)
async function translateText(text, sourceLangCode, targetLangCode) {
  if (!text || text.trim() === '' || text === 'Escuchando...') {
    translatedText.textContent = '...';
    speakBtn.disabled = true;
    return;
  }

  try {
    translatedText.textContent = 'Traduciendo...';

    const source = sourceLangCode.split('-')[0];
    const target = targetLangCode.split('-')[0];

    const email = 'leittopr1992@gmail.com';
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${source}|${target}&de=${email}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    const data = await response.json();

    if (data.responseStatus !== 200) {
      throw new Error(data.responseDetails || 'Error en MyMemory');
    }

    translatedText.textContent = data.responseData.translatedText;
    speakBtn.disabled = false;
  } catch (error) {
  console.error('Error en traducción:', error);
  if (error.message.includes('429')) {
    translatedText.textContent = 'Límite de traducción alcanzado. Espera un rato o prueba más tarde.';
  } else {
    translatedText.textContent = 'Error al traducir. Intenta de nuevo.';
  }
}
}

// Botón Hablar
startBtn.addEventListener('click', () => {
  if (!isRecognizing) {
    recognition.lang = sourceLang.value;
    recognition.start();
    isRecognizing = true;
    startBtn.disabled = true;
    stopBtn.disabled = false;
    originalText.textContent = 'Escuchando...';
    startBtn.classList.add('listening');
  }
});

// Botón Detener
stopBtn.addEventListener('click', stopRecognition);

function stopRecognition() {
  recognition.stop();
  isRecognizing = false;
  startBtn.disabled = false;
  stopBtn.disabled = true;
  originalText.textContent = '...';
  startBtn.classList.remove('listening');
}

// Cambio de idioma fuente
sourceLang.addEventListener('change', () => {
  if (isRecognizing) {
    stopRecognition();
    startBtn.click();
  }
});

// Leer traducción
speakBtn.addEventListener('click', () => {
  const text = translatedText.textContent;
  if (text && text !== 'Traduciendo...' && text !== 'Error...' && text !== '...') {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = targetLang.value;
    speechSynthesis.speak(utterance);
  }
});

// Swap idiomas
swapBtn.addEventListener('click', () => {
  const temp = sourceLang.value;
  sourceLang.value = targetLang.value;
  targetLang.value = temp;

  const currentText = originalText.textContent;
  if (currentText && currentText !== 'Escuchando...' && currentText !== '...') {
    translateText(currentText.trim(), sourceLang.value, targetLang.value);
  }
});

// Copiar al portapapeles
function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast('¡Copiado! 📋');
  }).catch(err => {
    console.error('Error al copiar:', err);
    showToast('No se pudo copiar 😕');
  });
}

function showToast(message) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

document.querySelectorAll('.copy-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.target;
    const textElement = document.getElementById(targetId);
    const text = textElement.textContent.trim();
    if (text && text !== '...' && text !== 'Escuchando...' && text !== 'Traduciendo...') {
      copyToClipboard(text);
    } else {
      showToast('Nada para copiar aún.');
    }
  });
});const clearBtn = document.getElementById('clearBtn');
clearBtn.addEventListener('click', () => {
  originalText.textContent = '...';
  translatedText.textContent = '...';
  speakBtn.disabled = true;
});

// Inicialización
stopBtn.disabled = true;
speakBtn.disabled = true;