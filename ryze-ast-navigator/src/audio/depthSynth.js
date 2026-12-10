class DepthSynth {
  context = null

  async play(depth) {
    const AudioContextConstructor =
      window.AudioContext ?? window.webkitAudioContext
    if (!AudioContextConstructor) {
      throw new Error('Audio playback is not available in this browser.')
    }

    this.context ??= new AudioContextConstructor()
    await this.context.resume()

    const oscillator = this.context.createOscillator()
    const gain = this.context.createGain()
    const now = this.context.currentTime
    const frequency = Math.max(180, 660 - depth * 45)

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, now)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28)
    oscillator.connect(gain)
    gain.connect(this.context.destination)
    oscillator.start(now)
    oscillator.stop(now + 0.3)
  }
}

export const depthSynth = new DepthSynth()
