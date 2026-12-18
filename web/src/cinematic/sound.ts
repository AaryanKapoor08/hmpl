/* Synthesised gun and impact sounds (no audio files). Off until the user turns it on,
 * because browsers block audio before a user gesture anyway. */

export class Sound {
  private ctx: AudioContext | null = null
  private noise: AudioBuffer | null = null
  enabled = false

  enable(on: boolean) {
    this.enabled = on
    if (on && !this.ctx) {
      this.ctx = new AudioContext()
      const len = this.ctx.sampleRate * 3
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
      const d = this.noise.getChannelData(0)
      // brown-ish noise: deeper than white, closer to a real blast
      let last = 0
      for (let i = 0; i < len; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
        d[i] = last * 3.5
      }
    }
    if (on) void this.ctx?.resume()
  }

  private boom(gain: number, lowHz: number, decay: number, crack: number) {
    const c = this.ctx
    if (!this.enabled || !c || !this.noise) return
    const t = c.currentTime
    const out = c.createGain()
    out.gain.value = gain
    out.connect(c.destination)

    // body: filtered noise with a long tail
    const n = c.createBufferSource()
    n.buffer = this.noise
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(1800, t)
    lp.frequency.exponentialRampToValueAtTime(140, t + decay)
    const ng = c.createGain()
    ng.gain.setValueAtTime(1, t)
    ng.gain.exponentialRampToValueAtTime(0.001, t + decay)
    n.connect(lp).connect(ng).connect(out)
    n.start(t)
    n.stop(t + decay + 0.1)

    // thump: a sine that drops in pitch
    const o = c.createOscillator()
    o.frequency.setValueAtTime(lowHz * 2.2, t)
    o.frequency.exponentialRampToValueAtTime(lowHz * 0.5, t + 0.5)
    const og = c.createGain()
    og.gain.setValueAtTime(1.2, t)
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.7)
    o.connect(og).connect(out)
    o.start(t)
    o.stop(t + 0.8)

    // crack: very short bright transient
    if (crack > 0) {
      const k = c.createBufferSource()
      k.buffer = this.noise
      const hp = c.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 900
      const kg = c.createGain()
      kg.gain.setValueAtTime(crack, t)
      kg.gain.exponentialRampToValueAtTime(0.001, t + 0.08)
      k.connect(hp).connect(kg).connect(out)
      k.start(t)
      k.stop(t + 0.1)
    }
  }

  fire() {
    this.boom(0.9, 48, 2.2, 1.4)
  }

  impact(scale = 1) {
    this.boom(0.8 * scale, 38, 2.8, 0.8 * scale)
  }

  /** small charge: used for click blasts */
  pop() {
    this.boom(0.35, 70, 0.6, 0.9)
  }

  dispose() {
    void this.ctx?.close()
    this.ctx = null
  }
}

/** One shared sound bank for the whole page, so a single toggle controls everything. */
export const sfx = new Sound()
