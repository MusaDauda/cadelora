import { useCallback, useEffect, useRef, useState } from 'react'

type SpeechResult = { isFinal: boolean; 0: { transcript: string } }
type SpeechEvent = { results: { length: number; [index: number]: SpeechResult } }
type SpeechErrorEvent = { error?: string }
type SpeechRecognitionLike = {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((event: SpeechEvent) => void) | null
  onerror: ((event: SpeechErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type SpeechCtor = new () => SpeechRecognitionLike

function speechCtor(): SpeechCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: SpeechCtor; webkitSpeechRecognition?: SpeechCtor }
  return w.SpeechRecognition || w.webkitSpeechRecognition || null
}

export function useVoiceInput({ value, onChange, onError, autoSubmit = false, onSubmit }: {
  value: string
  onChange: (next: string) => void
  onError?: (message: string) => void
  autoSubmit?: boolean
  onSubmit?: (text: string) => void
}) {
  const [listening, setListening] = useState(false)
  const [supported, setSupported] = useState(false)
  const recRef = useRef<SpeechRecognitionLike | null>(null)
  const baseRef = useRef('')
  const latestRef = useRef('')
  const manualStopRef = useRef(false)
  const onChangeRef = useRef(onChange)
  const onErrorRef = useRef(onError)
  const onSubmitRef = useRef(onSubmit)
  const valueRef = useRef(value)
  const autoSubmitRef = useRef(autoSubmit)
  const listeningRef = useRef(false)
  onChangeRef.current = onChange
  onErrorRef.current = onError
  onSubmitRef.current = onSubmit
  valueRef.current = value
  autoSubmitRef.current = autoSubmit
  listeningRef.current = listening

  useEffect(() => {
    setSupported(Boolean(speechCtor()))
    return () => {
      try { recRef.current?.abort() } catch { /* ignore */ }
      recRef.current = null
    }
  }, [])

  const stop = useCallback(() => {
    manualStopRef.current = true
    const rec = recRef.current
    recRef.current = null
    if (rec) {
      try { rec.stop() } catch { /* ignore */ }
    }
    setListening(false)
  }, [])

  const start = useCallback(() => {
    const Ctor = speechCtor()
    if (!Ctor) {
      onErrorRef.current?.('Voice input is not supported in this browser. Try Chrome or Edge.')
      return
    }
    if (listeningRef.current) return
    try { recRef.current?.abort() } catch { /* ignore */ }
    const rec = new Ctor()
    manualStopRef.current = false
    latestRef.current = ''
    rec.continuous = !autoSubmitRef.current
    rec.interimResults = true
    rec.lang = navigator.language || 'en-US'
    baseRef.current = valueRef.current.trimEnd()
    rec.onresult = (event) => {
      let transcript = ''
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i]?.[0]?.transcript ?? ''
      }
      latestRef.current = transcript.trim()
      const base = baseRef.current
      onChangeRef.current(base + (base && transcript ? ' ' : '') + transcript)
    }
    rec.onerror = (event) => {
      recRef.current = null
      setListening(false)
      const code = event.error || ''
      if (code === 'aborted' || manualStopRef.current) return
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        onErrorRef.current?.('Microphone permission was denied. Allow microphone access and try again.')
      } else if (code === 'no-speech') {
        onErrorRef.current?.('No speech detected. Try again.')
      } else if (code === 'audio-capture') {
        onErrorRef.current?.('No microphone was found.')
      } else {
        onErrorRef.current?.('Voice input stopped. Check your microphone and try again.')
      }
    }
    rec.onend = () => {
      recRef.current = null
      setListening(false)
      if (autoSubmitRef.current && !manualStopRef.current) {
        const text = latestRef.current.trim()
        latestRef.current = ''
        if (text) onSubmitRef.current?.(text)
      }
    }
    recRef.current = rec
    try {
      rec.start()
      setListening(true)
    } catch {
      recRef.current = null
      setListening(false)
      onErrorRef.current?.('Could not start voice input. Check your microphone permission.')
    }
  }, [])

  const toggle = useCallback(() => {
    if (listeningRef.current) stop()
    else start()
  }, [start, stop])

  return { listening, supported, start, stop, toggle }
}
