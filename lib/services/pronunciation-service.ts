export interface PronunciationService {
  speak(word: string): void;
}

class BrowserSpeechPronunciationService implements PronunciationService {
  speak(word: string): void {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    utterance.rate = 0.95;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }
}

export const pronunciationService: PronunciationService = new BrowserSpeechPronunciationService();
