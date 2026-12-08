import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, Sparkles, ArrowDown, X, Mic, MicOff, Volume2 } from 'lucide-react'

type Stage = 'cake' | 'countdown' | 'celebration' | 'website'

function CakeExperience({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState<Stage>('cake')
  const [micActive, setMicActive] = useState(false)
  const [micError, setMicError] = useState('')
  const [flameOn, setFlameOn] = useState(true)
  const [count, setCount] = useState(3)
  const [cakeCut, setCakeCut] = useState(false)
  const [confetti, setConfetti] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number | null>(null)
  const blowFrames = useRef(0)

  const stopMic = () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach(track => track.stop())
    streamRef.current = null
    if (audioRef.current && audioRef.current.state !== 'closed') void audioRef.current.close()
    audioRef.current = null
    setMicActive(false)
  }

  useEffect(() => () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    streamRef.current?.getTracks().forEach(track => track.stop())
    if (audioRef.current && audioRef.current.state !== 'closed') void audioRef.current.close()
  }, [])

  const extinguish = () => {
    if (!flameOn) return
    setFlameOn(false)
    stopMic()
  }

  const startMic = async () => {
    setMicError('')
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicError('Microphone is unavailable here. Use the tap-to-blow button instead.')
      return
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } })
      streamRef.current = stream
      const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AudioContextClass) throw new Error('Audio analysis is not supported by this browser.')
      const context = new AudioContextClass()
      audioRef.current = context
      await context.resume()
      const analyser = context.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.15
      context.createMediaStreamSource(stream).connect(analyser)
      const data = new Uint8Array(analyser.fftSize)
      setMicActive(true)
      const listen = () => {
        analyser.getByteTimeDomainData(data)
        let sum = 0
        for (let i = 0; i < data.length; i++) {
          const sample = (data[i] - 128) / 128
          sum += sample * sample
        }
        const rms = Math.sqrt(sum / data.length)
        // A sustained burst of airflow-like sound triggers the candle.
        blowFrames.current = rms > 0.105 ? blowFrames.current + 1 : Math.max(0, blowFrames.current - 2)
        if (blowFrames.current >= 8) {
          extinguish()
          return
        }
        rafRef.current = requestAnimationFrame(listen)
      }
      rafRef.current = requestAnimationFrame(listen)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Microphone permission was not granted.'
      setMicError(message.includes('denied') ? 'Please allow microphone access, or use the tap-to-blow button.' : message)
      stopMic()
    }
  }

  const cutCake = () => {
    if (stage !== 'cake' || flameOn) return
    setCakeCut(true)
    setStage('countdown')
    setCount(3)
  }

  useEffect(() => {
    if (stage !== 'countdown') return
    if (count === 0) {
      setStage('celebration')
      setConfetti(true)
      const finish = window.setTimeout(onComplete, 2300)
      return () => window.clearTimeout(finish)
    }
    const timer = window.setTimeout(() => setCount(value => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [stage, count, onComplete])

  return (
    <AnimatePresence mode="wait">
      {stage !== 'website' && (
        <motion.main key="birthday-cake" className="cake-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.8 }}>
          <div className="cake-stars" />
          <div className="cake-topline"><span /> A LITTLE BIRTHDAY MAGIC <span /></div>
          {stage === 'cake' && (
            <>
              <motion.div className="cake-heading" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                <p>For the one who makes life sweeter</p>
                <h1>Make a wish, <em>Ponnahhh</em></h1>
                <span>Close your eyes. Take a breath. Make it beautiful.</span>
              </motion.div>
              <motion.button type="button" aria-label="Tap the cake to cut it" className={`cake-scene ${cakeCut ? 'is-cut' : ''}`} onClick={() => !flameOn && cutCake()} whileTap={{ scale: 0.97 }} animate={{ y: [0, -5, 0] }} transition={{ y: { duration: 4, repeat: Infinity, ease: 'easeInOut' } }}>
                <div className="cake-glow" />
                <div className="candle">
                  {flameOn ? <span className="flame"><i /></span> : <span className="smoke"><i /><i /><i /></span>}
                  <span className="wick" />
                  <span className="candle-wax" />
                </div>
                <div className="cake">
                  <div className="cake-top"><span className="cream cream-one" /><span className="cream cream-two" /><span className="berry berry-one">✦</span><span className="berry berry-two">✦</span></div>
                  <div className="cake-layer"><span className="icing-drip drip-one" /><span className="icing-drip drip-two" /><span className="icing-drip drip-three" /><span className="icing-drip drip-four" /><span className="cake-decoration">♡　✧　♡</span></div>
                  <div className="cake-bottom" />
                  {cakeCut && <div className="cake-slice" />}
                </div>
                <div className="cake-plate" />
                <div className="cake-shadow" />
              </motion.button>
              {flameOn ? (
                <div className="cake-controls">
                  <p className="wish-label"><Volume2 size={14} /> BLOW INTO YOUR MICROPHONE TO EXTINGUISH THE CANDLE</p>
                  <div className="cake-actions">
                    <button className="gold-button" onClick={startMic}><Mic size={15} /> {micActive ? 'LISTENING…' : 'ENABLE MICROPHONE'}</button>
                    <button className="quiet-button" onClick={extinguish}><MicOff size={14} /> TAP TO BLOW</button>
                  </div>
                  {micActive && <p className="mic-status"><span className="pulse-dot" /> Listening for your wish…</p>}
                  {micError && <p className="mic-error">{micError}</p>}
                  <p className="small-note">Microphone audio is analysed in your browser and is not recorded.</p>
                </div>
              ) : (
                <motion.div className="cake-controls" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                  <p className="wish-label">YOUR WISH IS IN THE UNIVERSE ✨</p>
                  <button className="gold-button cut-button" onClick={cutCake}>CUT THE CAKE <Heart size={15} /></button>
                  <p className="small-note">You can also tap the cake to cut it.</p>
                </motion.div>
              )}
            </>
          )}
          {stage === 'countdown' && (
            <motion.div className="countdown-wrap" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}>
              <p className="wish-label">SOMETHING MAGICAL IS COMING</p>
              <div className="count-number" key={count}>{count}</div>
              <h2>Get ready, birthday girl!</h2>
            </motion.div>
          )}
          {stage === 'celebration' && (
            <motion.div className="celebration-wrap" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
              <div className="celebration-sparkle"><Sparkles size={42} /></div>
              <p className="wish-label">LET THE CELEBRATION BEGIN</p>
              <h1>Happy Birthday,<br /><em>Ponnahhh!</em></h1>
              <p>Made with all my love. Your little world is waiting…</p>
              {confetti && <div className="confetti-layer">{Array.from({ length: 90 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 17) * -0.13}s`, animationDuration: `${2.1 + (i % 9) * 0.22}s`, transform: `rotate(${i * 31}deg)` }} />)}</div>}
              <div className="entering-label">ENTERING ETERNAL <span>✦</span></div>
            </motion.div>
          )}
          <div className="cake-footer">A MOMENT MADE JUST FOR YOU <span>♥</span> ETERNAL 2026</div>
        </motion.main>
      )}
    </AnimatePresence>
  )
}

function EternalWebsite() {
  const [entered, setEntered] = useState(false)
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#090909] text-[#f5ebdd]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-[#64142e]/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-[#c5a15b]/10 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'radial-gradient(#c5a15b 0.7px, transparent 0.7px)', backgroundSize: '35px 35px' }} />
      </div>
      <nav className="relative z-10 flex items-center justify-between px-6 py-7 md:px-16">
        <span className="luxury-font text-2xl tracking-[0.3em] text-[#c5a15b]">ETERNAL</span>
        <div className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-white/50"><Heart size={13} className="text-[#c5a15b]" /> MADE WITH LOVE</div>
      </nav>
      <section className="relative z-10 flex min-h-[82vh] flex-col items-center justify-center px-5 py-16 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2 }} className="mb-8 flex items-center gap-3">
          <span className="h-px w-10 bg-[#c5a15b]/50" /><span className="text-[10px] tracking-[0.4em] text-[#c5a15b]">A WORLD CREATED FOR YOU</span><span className="h-px w-10 bg-[#c5a15b]/50" />
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.5 }}>
          <Sparkles size={27} strokeWidth={1} className="mx-auto mb-6 text-[#c5a15b]" />
          <h1 className="luxury-font text-6xl font-light leading-tight sm:text-8xl md:text-9xl">For my<br /><span className="italic text-[#c5a15b]">Ponnahhh</span></h1>
        </motion.div>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 1 }} className="mt-8 max-w-md text-sm font-light leading-8 tracking-wide text-white/55">Some people make ordinary days extraordinary. This little world is for the person who makes my world a little more beautiful.</motion.p>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.96 }} onClick={() => setEntered(true)} className="mt-12 flex items-center gap-3 border border-[#c5a15b]/60 px-9 py-4 text-[10px] tracking-[0.3em] text-[#c5a15b] transition-all duration-300 hover:bg-[#c5a15b] hover:text-black">OPEN YOUR SURPRISE <Heart size={14} /></motion.button>
        <AnimatePresence>
          {entered && <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-12 max-w-lg border-t border-[#c5a15b]/30 pt-8">
            <button aria-label="Close birthday message" onClick={() => setEntered(false)} className="mb-4 text-white/40 transition hover:text-white"><X size={16} /></button>
            <p className="luxury-font text-3xl italic text-[#c5a15b]">Happy Birthday, Ponnahhh ❤️</p>
            <p className="mt-4 text-sm leading-7 text-white/60">Today is all about you. And this is only the beginning of something special.</p>
          </motion.div>}
        </AnimatePresence>
        {!entered && <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute bottom-8 flex flex-col items-center gap-2 text-white/30"><ArrowDown size={16} /><span className="text-[9px] tracking-[0.3em]">A LITTLE WORLD OF LOVE</span></motion.div>}
      </section>
      <footer className="relative z-10 border-t border-white/10 px-6 py-7 text-center"><p className="text-[9px] tracking-[0.3em] text-white/30">DESIGNED WITH LOVE · ETERNAL 2026</p></footer>
    </main>
  )
}

function App() {
  const [showWebsite, setShowWebsite] = useState(false)
  return showWebsite ? <EternalWebsite /> : <CakeExperience onComplete={() => setShowWebsite(true)} />
}

export default App
