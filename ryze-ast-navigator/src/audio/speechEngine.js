export async function speak(text, options = {}) {
  let synthesis

  try {
    const { speechRate = 1, muted = false, enabled = true } = options ?? {}
    synthesis = typeof window !== 'undefined' ? window.speechSynthesis : null
    if (!synthesis) return false

    synthesis.cancel()
    if (!enabled || muted || typeof text !== 'string' || !text.trim()) {
      return false
    }

    const Utterance =
      window.SpeechSynthesisUtterance ??
      globalThis.SpeechSynthesisUtterance
    if (typeof Utterance !== 'function') return false

    const utterance = new Utterance(text)
    const rate = Number(speechRate)
    utterance.rate = Number.isFinite(rate) ? Math.min(10, Math.max(0.1, rate)) : 1

    return await new Promise((resolve) => {
      try {
        utterance.onend = () => resolve(true)
        utterance.onerror = () => resolve(false)
        synthesis.speak(utterance)
      } catch {
        resolve(false)
      }
    })
  } catch {
    return false
  }
}
