import { useEffect, useRef, useState, type Ref, type RefObject } from 'react'
import { Pause, Play } from 'lucide-react'
import { cn } from '@/lib/utils'

/*
 * A muted background film that keeps itself playing.
 *
 * Phones are hard on background video, so this handles the ways it goes wrong:
 * - only plays while on screen, and only starts downloading when it gets near,
 *   so two films never fight over a slow connection
 * - resumes after the tab or app comes back (iOS pauses it and doesn't restart)
 * - if the browser refuses autoplay (iOS Low Power Mode, data saver) it waits
 *   for the first touch anywhere, and shows a play button meanwhile
 * - if playback freezes with data in hand, it nudges the decoder
 * - always has a pause button, so moving footage can be stopped (WCAG 2.2.2)
 */

export type VideoSource = { src: string; media?: string }

type Props = {
  sources: VideoSource[]
  poster: string
  className?: string
  /** Where the play/pause button sits. */
  buttonClassName?: string
  /** Start fetching straight away (the hero) instead of when it nears the screen. */
  eager?: boolean
  ref?: Ref<HTMLVideoElement>
}

export function LoopVideo({ sources, poster, className, buttonClassName, eager = false, ref }: Props) {
  const own = useRef<HTMLVideoElement>(null)
  const [loaded, setLoaded] = useState(eager)
  const [playing, setPlaying] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const userPausedRef = useRef(false)

  // hand the element to the parent as well
  useEffect(() => {
    if (!ref) return
    if (typeof ref === 'function') ref(own.current)
    else (ref as RefObject<HTMLVideoElement | null>).current = own.current
  }, [ref])

  // start loading when it comes within a screen of view
  useEffect(() => {
    if (loaded) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLoaded(true), { rootMargin: '100% 0px' })
    io.observe(own.current!)
    return () => io.disconnect()
  }, [loaded])

  useEffect(() => {
    if (!loaded) return
    const v = own.current!
    // sources were just added: tell the element to pick one up
    if (v.networkState === HTMLMediaElement.NETWORK_EMPTY) v.load()
    let visible = false
    let lastT = -1
    let frozenFor = 0
    let retry = 0

    const wanted = () => visible && !userPausedRef.current && document.visibilityState === 'visible'

    const tryPlay = () => {
      if (!wanted() || !v.paused) return
      v.play().catch(() => {
        // autoplay refused: the next touch anywhere counts as permission
        const once = () => {
          removeEventListener('pointerdown', once)
          removeEventListener('touchend', once)
          removeEventListener('scroll', once)
          tryPlay()
        }
        addEventListener('pointerdown', once, { passive: true })
        addEventListener('touchend', once, { passive: true })
        addEventListener('scroll', once, { passive: true, once: true })
      })
    }

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting
        if (visible) tryPlay()
        else v.pause()
      },
      { threshold: 0.1 },
    )
    io.observe(v)

    const onVis = () => (document.visibilityState === 'visible' ? tryPlay() : v.pause())
    const onPlay = () => setPlaying(true)
    const onPause = () => {
      setPlaying(false)
      // paused by the system while we still want it: try again shortly
      if (wanted()) {
        clearTimeout(retry)
        retry = window.setTimeout(tryPlay, 400)
      }
    }
    const onReady = () => tryPlay()

    // watchdog: currentTime stuck while we should be playing
    const watch = window.setInterval(() => {
      if (!wanted()) {
        frozenFor = 0
        return
      }
      if (v.paused) {
        tryPlay()
        return
      }
      if (v.currentTime === lastT) {
        frozenFor += 1
        if (frozenFor >= 3 && v.readyState >= 3) {
          // has data but the picture has stopped: a small seek wakes the decoder
          v.currentTime = Math.max(0, v.currentTime - 0.05)
          void v.play().catch(() => {})
          frozenFor = 0
        } else if (frozenFor >= 8) {
          // still nothing after 8 s: reload from where it was
          const t = v.currentTime
          v.load()
          v.currentTime = t
          frozenFor = 0
        }
      } else frozenFor = 0
      lastT = v.currentTime
    }, 1000)

    document.addEventListener('visibilitychange', onVis)
    addEventListener('pageshow', onVis)
    v.addEventListener('play', onPlay)
    v.addEventListener('playing', onPlay)
    v.addEventListener('pause', onPause)
    v.addEventListener('canplay', onReady)
    return () => {
      io.disconnect()
      clearInterval(watch)
      clearTimeout(retry)
      document.removeEventListener('visibilitychange', onVis)
      removeEventListener('pageshow', onVis)
      v.removeEventListener('play', onPlay)
      v.removeEventListener('playing', onPlay)
      v.removeEventListener('pause', onPause)
      v.removeEventListener('canplay', onReady)
    }
  }, [loaded])

  const toggle = () => {
    const v = own.current!
    const pause = !v.paused
    userPausedRef.current = pause
    setUserPaused(pause)
    if (pause) v.pause()
    else {
      if (!loaded) setLoaded(true)
      void v.play().catch(() => {})
    }
  }

  return (
    <>
      <video
        ref={own}
        muted
        loop
        playsInline
        disablePictureInPicture
        preload={loaded ? 'auto' : 'none'}
        poster={poster}
        aria-hidden="true"
        className={className}
      >
        {loaded && sources.map((s) => <source key={s.src} src={s.src} media={s.media} type="video/mp4" />)}
      </video>
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause film' : 'Play film'}
        className={cn(
          'flex size-9 items-center justify-center border border-bone/25 bg-ink/50 text-bone/80 backdrop-blur-sm transition-colors hover:border-bone/50 hover:text-bone',
          buttonClassName,
        )}
      >
        {playing && !userPaused ? <Pause className="size-4" /> : <Play className="size-4" />}
      </button>
    </>
  )
}
