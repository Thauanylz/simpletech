export function falar(texto) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = "pt-BR";
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

export function pararFala() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

export function ouvir(onTexto, onFim) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return false;
  const rec = new SR();
  rec.lang = "pt-BR";
  rec.interimResults = false;
  rec.onresult = (e) => onTexto(e.results[0][0].transcript);
  rec.onend = onFim;
  rec.onerror = onFim;
  rec.start();
  return true;
}