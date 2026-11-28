/**
 * SPEECH & HAPTIC ASSISTIVE UTILITIES
 * Wraps browser-native Web Speech and Vibration APIs safely.
 */

export function speakText(text) {
  const announcer = document.getElementById('sr-announcer');
  if (announcer) {
    announcer.textContent = text;
  }

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel(); // Stop any active speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // Slightly slower for clarity
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }
}

export function triggerHapticHazard() {
  if ('vibrate' in navigator) {
    // Rapid pulse sequence indicating nearby physical hazard
    navigator.vibrate([100, 50, 100, 50, 300]);
  }
}