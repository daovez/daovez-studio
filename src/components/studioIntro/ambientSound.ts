/* Optional ambient bed, synthesised with Web Audio (no file to download). Only ever started by a user gesture. */
export class AmbientSound {
  private context: AudioContext | null = null
  private master: GainNode | null = null

  get playing() { return !!this.context && this.context.state === 'running' && !!this.master }

  start() {
    if (this.context) return
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Context) return
    const context = new Context()
    const master = context.createGain()
    master.gain.value = 0
    const filter = context.createBiquadFilter()
    filter.type = 'lowpass'; filter.frequency.value = 900
    master.connect(context.destination)
    filter.connect(master)

    // Soft, slowly breathing chord (A2 / E3 / A3) with a gentle LFO on the level
    for (const [frequency, level] of [[110, .5], [164.8, .32], [220, .16]] as const) {
      const osc = context.createOscillator(); osc.type = 'sine'; osc.frequency.value = frequency
      osc.detune.value = (Math.random() - .5) * 8
      const gain = context.createGain(); gain.gain.value = level
      osc.connect(gain).connect(filter); osc.start()
    }
    const lfo = context.createOscillator(); lfo.frequency.value = .08
    const depth = context.createGain(); depth.gain.value = .008
    lfo.connect(depth).connect(master.gain); lfo.start()

    // A whisper of filtered air
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
    const channel = buffer.getChannelData(0)
    for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
    const noise = context.createBufferSource(); noise.buffer = buffer; noise.loop = true
    const band = context.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 520; band.Q.value = .7
    const air = context.createGain(); air.gain.value = .05
    noise.connect(band).connect(air).connect(filter); noise.start()

    master.gain.setTargetAtTime(.04, context.currentTime, 1.2)
    this.context = context; this.master = master
  }

  stop(fade = 1.2) {
    const { context, master } = this
    if (!context || !master) return
    master.gain.cancelScheduledValues(context.currentTime)
    master.gain.setTargetAtTime(0, context.currentTime, fade / 4)
    this.context = null; this.master = null
    window.setTimeout(() => { void context.close() }, fade * 1000 + 200)
  }
}
