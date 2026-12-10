const MIN_FREQUENCY = 220
const MAX_FREQUENCY = 660
const DEPTH_RATIO = 0.88
const TONE_DURATION = 0.22

function isNode(value) {
  return value !== null && typeof value === 'object'
}

class DepthSynth {
  context = null

  async play(depthOrNode = 0, options = {}) {
    try {
      const node = isNode(depthOrNode) ? depthOrNode : null
      const depthValue = node ? node.depth : depthOrNode
      const numericDepth = Number(depthValue)
      const depth = Number.isFinite(numericDepth)
        ? Math.max(0, numericDepth)
        : 0
      const boundaries = {
        isRoot: options.isRoot ?? (node ? node.parentId == null : false),
        isLeaf:
          options.isLeaf ??
          (node && Array.isArray(node.childrenIds)
            ? node.childrenIds.length === 0
            : false),
        isFirstSibling:
          options.isFirstSibling ??
          (node ? node.parentId != null && node.prevSiblingId == null : false),
        isLastSibling:
          options.isLastSibling ??
          (node ? node.parentId != null && node.nextSiblingId == null : false),
      }

      const AudioContextConstructor =
        typeof window !== 'undefined'
          ? window.AudioContext ?? window.webkitAudioContext
          : null
      if (typeof AudioContextConstructor !== 'function') return false

      if (!this.context || this.context.state === 'closed') {
        this.context = new AudioContextConstructor()
      }

      if (this.context.state === 'suspended') {
        await this.context.resume()
      }

      const context = this.context
      const now = context.currentTime
      const frequency = Math.min(
        MAX_FREQUENCY,
        Math.max(MIN_FREQUENCY, MAX_FREQUENCY * DEPTH_RATIO ** depth),
      )

      this.scheduleTone(context, frequency, now, TONE_DURATION, 0.1)

      const boundaryType = this.getBoundaryType(boundaries)
      if (boundaryType) {
        const offsets = {
          root: 1.32,
          leaf: 1.18,
          edge: 0.82,
        }
        const boundaryFrequency = Math.min(
          MAX_FREQUENCY,
          Math.max(MIN_FREQUENCY, frequency * offsets[boundaryType]),
        )
        this.scheduleTone(
          context,
          boundaryFrequency,
          now + TONE_DURATION * 0.62,
          TONE_DURATION * 0.72,
          0.045,
        )
      }

      return true
    } catch {
      return false
    }
  }

  getBoundaryType({ isRoot, isLeaf, isFirstSibling, isLastSibling }) {
    if (isRoot) return 'root'
    if (isLeaf) return 'leaf'
    if (isFirstSibling || isLastSibling) return 'edge'
    return null
  }

  scheduleTone(context, frequency, start, duration, volume) {
    try {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const end = start + duration
      const fadeInEnd = start + Math.min(0.025, duration * 0.2)
      const fadeOutStart = end - Math.min(0.06, duration * 0.35)

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(frequency, start)
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(volume, fadeInEnd)
      gain.gain.setValueAtTime(volume, fadeOutStart)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(start)
      oscillator.stop(end)
    } catch {
      // Audio APIs can fail per-node; keep the rest of the app usable.
    }
  }
}

export const depthSynth = new DepthSynth()
