export function speak(text) {
  if (!('speechSynthesis' in window)) {
    return Promise.reject(new Error('Speech synthesis is not available in this browser.'))
  }

  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)

  return new Promise((resolve, reject) => {
    utterance.onend = resolve
    utterance.onerror = () => reject(new Error('Speech could not be played.'))
    window.speechSynthesis.speak(utterance)
  })
}
