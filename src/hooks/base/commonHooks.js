import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

/**
 * All common hooks — ONE file.
 * Feature folders (e.g. hooks/product) import from here and wire project config.
 *
 * React built-ins (use in components): useState, useEffect, useRef, useContext,
 * useMemo, useCallback, useReducer
 */

const isBrowser = typeof window !== 'undefined'
const useIsomorphicLayoutEffect = isBrowser ? useLayoutEffect : useEffect

// ─── Internal helpers ────────────────────────────────────────────────

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function createRafThrottle(fn, wait = 100) {
  let last = 0
  let rafId = null

  return (...args) => {
    const now = Date.now()
    const run = () => {
      last = Date.now()
      fn(...args)
    }

    if (now - last >= wait) {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
      run()
      return
    }

    if (!rafId) {
      rafId = requestAnimationFrame(() => {
        rafId = null
        if (Date.now() - last >= wait) run()
      })
    }
  }
}

const globalCache = new Map()

function readCache(key, ttl) {
  const entry = globalCache.get(key)
  if (!entry) return null
  if (ttl > 0 && Date.now() - entry.ts > ttl) {
    globalCache.delete(key)
    return null
  }
  return entry.data
}

function writeCache(key, data) {
  globalCache.set(key, { data, ts: Date.now() })
}

function invalidateCache(key) {
  globalCache.delete(key)
}

function parseHotkey(hotkey) {
  const parts = hotkey.toLowerCase().split('+').map((p) => p.trim())
  return {
    key: parts[parts.length - 1],
    ctrl: parts.includes('ctrl') || parts.includes('control'),
    shift: parts.includes('shift'),
    alt: parts.includes('alt'),
    meta: parts.includes('meta') || parts.includes('cmd') || parts.includes('command'),
  }
}

// ─── State & Utility hooks ──────────────────────────────────────────

export function useToggle(defaultValue = false) {
  const [value, setValue] = useState(defaultValue)
  const toggle = useCallback(() => setValue((prev) => !prev), [])
  const setTrue = useCallback(() => setValue(true), [])
  const setFalse = useCallback(() => setValue(false), [])
  return [value, { toggle, setTrue, setFalse, setValue }]
}

export function useBoolean(defaultValue = false) {
  const [value, setValue] = useState(defaultValue)
  const setTrue = useCallback(() => setValue(true), [])
  const setFalse = useCallback(() => setValue(false), [])
  const toggle = useCallback(() => setValue((prev) => !prev), [])
  return { value, setValue, setTrue, setFalse, toggle }
}

export function useDisclosure(defaultOpen = false) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const open = useCallback(() => setIsOpen(true), [])
  const close = useCallback(() => setIsOpen(false), [])
  const toggle = useCallback(() => setIsOpen((prev) => !prev), [])
  return { isOpen, open, close, toggle, setIsOpen }
}

export function usePrevious(value) {
  const ref = useRef()
  useEffect(() => {
    ref.current = value
  }, [value])
  return ref.current
}

export function useMounted() {
  const mountedRef = useRef(false)
  const isMounted = useCallback(() => mountedRef.current, [])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  return isMounted
}

export function useMountedState() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
    return () => setMounted(false)
  }, [])
  return mounted
}

export function useUpdateEffect(effect, deps) {
  const isFirst = useRef(true)

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      return
    }
    return effect()
  }, deps)
}

export function useUnmount(fn) {
  const fnRef = useRef(fn)
  fnRef.current = fn

  useEffect(
    () => () => {
      fnRef.current()
    },
    []
  )
}

export function useCounter(initial = 0, options = {}) {
  const { min = -Infinity, max = Infinity, step = 1 } = options
  const [count, setCount] = useState(initial)

  const clamp = useCallback((n) => Math.min(Math.max(n, min), max), [min, max])

  const increment = useCallback(() => setCount((c) => clamp(c + step)), [clamp, step])
  const decrement = useCallback(() => setCount((c) => clamp(c - step)), [clamp, step])
  const reset = useCallback(() => setCount(initial), [initial])
  const set = useCallback((n) => setCount(clamp(n)), [clamp])

  return { count, increment, decrement, reset, set, setCount }
}

export function useStep(maxStep, options = {}) {
  const { initialStep = 0, loop = false } = options
  const [step, setStep] = useState(initialStep)

  const next = useCallback(() => {
    setStep((s) => {
      if (s >= maxStep) return loop ? 0 : s
      return s + 1
    })
  }, [maxStep, loop])

  const prev = useCallback(() => {
    setStep((s) => {
      if (s <= 0) return loop ? maxStep : s
      return s - 1
    })
  }, [maxStep, loop])

  const goTo = useCallback(
    (n) => setStep(Math.min(Math.max(n, 0), maxStep)),
    [maxStep]
  )

  const reset = useCallback(() => setStep(initialStep), [initialStep])

  return {
    step,
    next,
    prev,
    goTo,
    reset,
    isFirst: step === 0,
    isLast: step === maxStep,
    canNext: step < maxStep || loop,
    canPrev: step > 0 || loop,
  }
}

export function useArray(initial = []) {
  const [array, setArray] = useState(initial)

  const push = useCallback((item) => setArray((a) => [...a, item]), [])
  const remove = useCallback((index) => setArray((a) => a.filter((_, i) => i !== index)), [])
  const removeBy = useCallback(
    (predicate) => setArray((a) => a.filter((item) => !predicate(item))),
    []
  )
  const update = useCallback(
    (index, value) =>
      setArray((a) => a.map((item, i) => (i === index ? value : item))),
    []
  )
  const insert = useCallback(
    (index, item) => setArray((a) => [...a.slice(0, index), item, ...a.slice(index)]),
    []
  )
  const clear = useCallback(() => setArray([]), [])
  const reset = useCallback(() => setArray(initial), [initial])

  return { array, setArray, push, remove, removeBy, update, insert, clear, reset }
}

export function useSet(initial = []) {
  const [set, setSet] = useState(() => new Set(initial))

  const add = useCallback((value) => {
    setSet((s) => new Set(s).add(value))
  }, [])

  const remove = useCallback((value) => {
    setSet((s) => {
      const next = new Set(s)
      next.delete(value)
      return next
    })
  }, [])

  const toggle = useCallback((value) => {
    setSet((s) => {
      const next = new Set(s)
      if (next.has(value)) next.delete(value)
      else next.add(value)
      return next
    })
  }, [])

  const clear = useCallback(() => setSet(new Set()), [])
  const reset = useCallback(() => setSet(new Set(initial)), [initial])
  const has = useCallback((value) => set.has(value), [set])

  return { set, add, remove, toggle, clear, reset, has, size: set.size }
}

export function useMap(initial = []) {
  const [map, setMap] = useState(() => new Map(initial))

  const set = useCallback((key, value) => {
    setMap((m) => new Map(m).set(key, value))
  }, [])

  const remove = useCallback((key) => {
    setMap((m) => {
      const next = new Map(m)
      next.delete(key)
      return next
    })
  }, [])

  const clear = useCallback(() => setMap(new Map()), [])
  const reset = useCallback(() => setMap(new Map(initial)), [initial])
  const get = useCallback((key) => map.get(key), [map])

  return { map, set, remove, clear, reset, get, size: map.size }
}

// ─── Timing hooks ────────────────────────────────────────────────────

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

export function useThrottle(value, interval = 300) {
  const [throttled, setThrottled] = useState(value)
  const lastRan = useRef(Date.now())

  useEffect(() => {
    const handler = setTimeout(() => {
      if (Date.now() - lastRan.current >= interval) {
        setThrottled(value)
        lastRan.current = Date.now()
      }
    }, interval - (Date.now() - lastRan.current))

    return () => clearTimeout(handler)
  }, [value, interval])

  return throttled
}

export function useTimeout(callback, delay) {
  const savedCallback = useRef(callback)

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (delay == null) return
    const id = setTimeout(() => savedCallback.current(), delay)
    return () => clearTimeout(id)
  }, [delay])
}

export function useInterval(callback, delay) {
  const savedCallback = useRef(callback)

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (delay == null) return
    const id = setInterval(() => savedCallback.current(), delay)
    return () => clearInterval(id)
  }, [delay])
}

// ─── Storage hooks ───────────────────────────────────────────────────

function createStorageHook(storageArea) {
  return function useStorage(key, initialValue) {
    const [value, setValue] = useState(() => {
      if (!isBrowser) return initialValue
      try {
        const raw = storageArea().getItem(key)
        return raw != null ? JSON.parse(raw) : initialValue
      } catch {
        return initialValue
      }
    })

    useEffect(() => {
      try {
        storageArea().setItem(key, JSON.stringify(value))
      } catch {
        // ignore (quota exceeded, private mode, etc.)
      }
    }, [key, value])

    const remove = useCallback(() => {
      try {
        storageArea().removeItem(key)
        setValue(initialValue)
      } catch {
        // ignore
      }
    }, [key])

    return [value, setValue, remove]
  }
}

export const useLocalStorage = createStorageHook(() => window.localStorage)
export const useSessionStorage = createStorageHook(() => window.sessionStorage)

// ─── Browser hooks ───────────────────────────────────────────────────

export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (!isBrowser) return false
    return window.matchMedia(query).matches
  })

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = (event) => setMatches(event.matches)
    setMatches(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])

  return matches
}

export function useWindowSize(throttleMs = 100) {
  const [size, setSize] = useState(() => ({
    width: isBrowser ? window.innerWidth : 0,
    height: isBrowser ? window.innerHeight : 0,
  }))

  useEffect(() => {
    if (!isBrowser) return

    const onResize = createRafThrottle(() => {
      setSize({ width: window.innerWidth, height: window.innerHeight })
    }, throttleMs)

    window.addEventListener('resize', onResize, { passive: true })
    onResize()
    return () => window.removeEventListener('resize', onResize)
  }, [throttleMs])

  return size
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() => (isBrowser ? navigator.onLine : true))

  useEffect(() => {
    function goOnline() {
      setIsOnline(true)
    }
    function goOffline() {
      setIsOnline(false)
    }
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

  return isOnline
}

export function useNetwork() {
  const isOnline = useOnlineStatus()
  const [network, setNetwork] = useState(() => ({
    effectiveType: isBrowser ? navigator.connection?.effectiveType : undefined,
    downlink: isBrowser ? navigator.connection?.downlink : undefined,
    rtt: isBrowser ? navigator.connection?.rtt : undefined,
    saveData: isBrowser ? navigator.connection?.saveData : false,
  }))

  useEffect(() => {
    const conn = navigator.connection
    if (!conn) return

    function onChange() {
      setNetwork({
        effectiveType: conn.effectiveType,
        downlink: conn.downlink,
        rtt: conn.rtt,
        saveData: conn.saveData,
      })
    }

    conn.addEventListener('change', onChange)
    return () => conn.removeEventListener('change', onChange)
  }, [])

  return { isOnline, ...network }
}

export function useDocumentTitle(title, options = {}) {
  const { restoreOnUnmount = false } = options
  const defaultTitle = useRef(isBrowser ? document.title : '')

  useEffect(() => {
    if (isBrowser) document.title = title
  }, [title])

  useEffect(() => {
    const prev = defaultTitle.current
    return () => {
      if (restoreOnUnmount && isBrowser) document.title = prev
    }
  }, [])
}

export function useDocumentVisibility() {
  const [visibilityState, setVisibilityState] = useState(() =>
    isBrowser ? document.visibilityState : 'visible'
  )

  useEffect(() => {
    function onChange() {
      setVisibilityState(document.visibilityState)
    }
    document.addEventListener('visibilitychange', onChange)
    return () => document.removeEventListener('visibilitychange', onChange)
  }, [])

  return visibilityState
}

export function useClipboard(resetDelay = 2000) {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState(null)

  const copy = useCallback(
    async (text) => {
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(text)
        } else {
          const el = document.createElement('textarea')
          el.value = text
          el.style.position = 'fixed'
          el.style.opacity = '0'
          document.body.appendChild(el)
          el.select()
          document.execCommand('copy')
          document.body.removeChild(el)
        }
        setCopied(true)
        setError(null)
        setTimeout(() => setCopied(false), resetDelay)
      } catch (err) {
        setError(err)
        setCopied(false)
      }
    },
    [resetDelay]
  )

  return { copy, copied, error }
}

export const useCopy = useClipboard

export function useDarkMode(options = {}) {
  const {
    storageKey = 'theme',
    defaultValue = 'light',
    attribute = 'class',
    darkValue = 'dark',
    lightValue = 'light',
  } = options

  const [theme, setTheme] = useLocalStorage(storageKey, defaultValue)
  const isDark = theme === 'dark'

  useIsomorphicLayoutEffect(() => {
    if (!isBrowser) return
    const root = document.documentElement
    if (attribute === 'class') {
      root.classList.remove(darkValue, lightValue)
      root.classList.add(isDark ? darkValue : lightValue)
    } else {
      root.setAttribute(attribute, isDark ? darkValue : lightValue)
    }
  }, [isDark, attribute, darkValue, lightValue])

  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), [setTheme])
  const enable = useCallback(() => setTheme('dark'), [setTheme])
  const disable = useCallback(() => setTheme('light'), [setTheme])

  return { isDark, theme, setTheme, toggle, enable, disable }
}

export function useTheme(themes = ['light', 'dark'], options = {}) {
  const { storageKey = 'app-theme', defaultTheme = themes[0] } = options
  const [theme, setTheme] = useLocalStorage(storageKey, defaultTheme)

  const cycle = useCallback(() => {
    setTheme((current) => {
      const index = themes.indexOf(current)
      return themes[(index + 1) % themes.length]
    })
  }, [setTheme, themes])

  return { theme, setTheme, cycle, themes }
}

export function useOrientation() {
  const [orientation, setOrientation] = useState(() => ({
    type: isBrowser ? screen.orientation?.type : 'landscape-primary',
    angle: isBrowser ? screen.orientation?.angle ?? 0 : 0,
  }))

  useEffect(() => {
    function onChange() {
      setOrientation({
        type: screen.orientation?.type ?? 'landscape-primary',
        angle: screen.orientation?.angle ?? 0,
      })
    }

    screen.orientation?.addEventListener('change', onChange)
    window.addEventListener('orientationchange', onChange)
    return () => {
      screen.orientation?.removeEventListener('change', onChange)
      window.removeEventListener('orientationchange', onChange)
    }
  }, [])

  const isPortrait = orientation.type?.includes('portrait')
  const isLandscape = orientation.type?.includes('landscape')

  return { ...orientation, isPortrait, isLandscape }
}

export function useFullscreen(targetRef) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  useEffect(() => {
    function onChange() {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  const enter = useCallback(async () => {
    const el = targetRef?.current ?? document.documentElement
    await el.requestFullscreen?.()
  }, [targetRef])

  const exit = useCallback(async () => {
    if (document.fullscreenElement) await document.exitFullscreen?.()
  }, [])

  const toggle = useCallback(async () => {
    if (document.fullscreenElement) await exit()
    else await enter()
  }, [enter, exit])

  return { isFullscreen, enter, exit, toggle }
}

export function useIdle(timeout = 60_000) {
  const [isIdle, setIsIdle] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!isBrowser) return

    function reset() {
      setIsIdle(false)
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setIsIdle(true), timeout)
    }

    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll']
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }))
    reset()

    return () => {
      clearTimeout(timerRef.current)
      events.forEach((e) => window.removeEventListener(e, reset))
    }
  }, [timeout])

  return isIdle
}

export function useGeolocation(options = {}) {
  const { enableHighAccuracy = false, timeout = 10_000, maximumAge = 0 } = options
  const [state, setState] = useState({
    loading: false,
    accuracy: null,
    altitude: null,
    altitudeAccuracy: null,
    heading: null,
    latitude: null,
    longitude: null,
    speed: null,
    timestamp: null,
    error: null,
  })

  const getPosition = useCallback(() => {
    if (!navigator?.geolocation) {
      setState((s) => ({ ...s, error: new Error('Geolocation not supported') }))
      return
    }

    setState((s) => ({ ...s, loading: true, error: null }))

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { coords, timestamp } = pos
        setState({
          loading: false,
          accuracy: coords.accuracy,
          altitude: coords.altitude,
          altitudeAccuracy: coords.altitudeAccuracy,
          heading: coords.heading,
          latitude: coords.latitude,
          longitude: coords.longitude,
          speed: coords.speed,
          timestamp,
          error: null,
        })
      },
      (error) => setState((s) => ({ ...s, loading: false, error })),
      { enableHighAccuracy, timeout, maximumAge }
    )
  }, [enableHighAccuracy, timeout, maximumAge])

  return { ...state, getPosition }
}

// ─── Generic event listener ─────────────────────────────────────────

export function useEventListener(eventName, handler, element, options) {
  const savedHandler = useRef(handler)
  savedHandler.current = handler

  const target = element ?? (isBrowser ? window : null)

  useEffect(() => {
    if (!target?.addEventListener) return

    const listener = (event) => savedHandler.current(event)
    target.addEventListener(eventName, listener, options)
    return () => target.removeEventListener(eventName, listener, options)
  }, [eventName, target, options])
}

// ─── Mouse & Keyboard hooks ────────────────────────────────────────

export function useClickOutside(handler) {
  const ref = useRef(null)

  useEffect(() => {
    function onPointerDown(event) {
      const el = ref.current
      if (!el || el.contains(event.target)) return
      handler(event)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
    }
  }, [handler])

  return ref
}

export function useHover() {
  const [isHovered, setIsHovered] = useState(false)
  const cleanupRef = useRef(null)

  const ref = useCallback((node) => {
    cleanupRef.current?.()
    cleanupRef.current = null

    if (!node) return

    const onEnter = () => setIsHovered(true)
    const onLeave = () => setIsHovered(false)

    node.addEventListener('mouseenter', onEnter)
    node.addEventListener('mouseleave', onLeave)

    cleanupRef.current = () => {
      node.removeEventListener('mouseenter', onEnter)
      node.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  useEffect(() => () => cleanupRef.current?.(), [])

  return [ref, isHovered]
}

export function useMousePosition() {
  const [position, setPosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = createRafThrottle((event) => {
      setPosition({ x: event.clientX, y: event.clientY })
    }, 50)

    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  return position
}

export function useLongPress(callback, options = {}) {
  const { delay = 500, onClick } = options
  const timerRef = useRef(null)
  const isLongPress = useRef(false)

  const start = useCallback(
    (event) => {
      isLongPress.current = false
      timerRef.current = setTimeout(() => {
        isLongPress.current = true
        callback(event)
      }, delay)
    },
    [callback, delay]
  )

  const clear = useCallback(() => {
    clearTimeout(timerRef.current)
  }, [])

  const click = useCallback(
    (event) => {
      if (isLongPress.current) return
      onClick?.(event)
    },
    [onClick]
  )

  return {
    onMouseDown: start,
    onMouseUp: clear,
    onMouseLeave: clear,
    onTouchStart: start,
    onTouchEnd: clear,
    onClick: click,
  }
}

export function useDoubleClick(callback, delay = 300) {
  const clickCount = useRef(0)
  const timerRef = useRef(null)

  return useCallback(
    (event) => {
      clickCount.current += 1
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        if (clickCount.current >= 2) callback(event)
        clickCount.current = 0
      }, delay)
    },
    [callback, delay]
  )
}

export function useKeyPress(targetKey, handler, options = {}) {
  const { event = 'keydown', target } = options

  useEffect(() => {
    const el = target?.current ?? (isBrowser ? window : null)
    if (!el) return

    function onKey(e) {
      const keys = Array.isArray(targetKey) ? targetKey : [targetKey]
      if (keys.includes(e.key)) handler(e)
    }

    el.addEventListener(event, onKey)
    return () => el.removeEventListener(event, onKey)
  }, [targetKey, handler, event, target])
}

export function useHotkeys(hotkeys, handler, options = {}) {
  const { enabled = true, preventDefault = true, target } = options
  const handlerRef = useRef(handler)
  handlerRef.current = handler

  useEffect(() => {
    if (!enabled) return

    const el = target?.current ?? (isBrowser ? window : null)
    if (!el) return

    const bindings = Object.entries(hotkeys).map(([combo, fn]) => ({
      ...parseHotkey(combo),
      fn,
    }))

    function onKeyDown(event) {
      for (const binding of bindings) {
        const keyMatch = event.key.toLowerCase() === binding.key
        const ctrlMatch = binding.ctrl ? event.ctrlKey : !event.ctrlKey
        const shiftMatch = binding.shift ? event.shiftKey : !event.shiftKey
        const altMatch = binding.alt ? event.altKey : !event.altKey
        const metaMatch = binding.meta ? event.metaKey : !event.metaKey

        if (keyMatch && ctrlMatch && shiftMatch && altMatch && metaMatch) {
          if (preventDefault) event.preventDefault()
          binding.fn(event)
          handlerRef.current?.(comboFromBinding(binding), event)
          break
        }
      }
    }

    el.addEventListener('keydown', onKeyDown)
    return () => el.removeEventListener('keydown', onKeyDown)
  }, [enabled, preventDefault, hotkeys, target])
}

function comboFromBinding(binding) {
  const parts = []
  if (binding.ctrl) parts.push('ctrl')
  if (binding.shift) parts.push('shift')
  if (binding.alt) parts.push('alt')
  if (binding.meta) parts.push('meta')
  parts.push(binding.key)
  return parts.join('+')
}

// ─── Scroll hooks ────────────────────────────────────────────────────

export function useScrollPosition(throttleMs = 100) {
  const [position, setPosition] = useState(() => ({
    x: isBrowser ? window.scrollX : 0,
    y: isBrowser ? window.scrollY : 0,
  }))

  useEffect(() => {
    if (!isBrowser) return

    const onScroll = createRafThrottle(() => {
      setPosition({ x: window.scrollX, y: window.scrollY })
    }, throttleMs)

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [throttleMs])

  return position
}

export function useScrollLock(locked = false) {
  useIsomorphicLayoutEffect(() => {
    if (!isBrowser || !locked) return

    const { overflow, paddingRight } = document.body.style
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth

    document.body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`

    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
    }
  }, [locked])
}

export function useResizeObserver(options = {}) {
  const { box = 'content-box' } = options
  const ref = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useEffect(() => {
    const node = ref.current
    if (!node || !isBrowser || !window.ResizeObserver) return

    const observer = new ResizeObserver(([entry]) => {
      const rect = entry.contentRect
      setSize({ width: rect.width, height: rect.height })
    })

    observer.observe(node, { box })
    return () => observer.disconnect()
  }, [box])

  return [ref, size]
}

export function useElementSize() {
  return useResizeObserver()
}

export function useIntersectionObserver(options = {}) {
  const { threshold = 0, root = null, rootMargin = '0px', freezeOnceVisible = false } = options
  const ref = useRef(null)
  const [entry, setEntry] = useState(null)

  useEffect(() => {
    const node = ref.current
    if (!node || !isBrowser || !window.IntersectionObserver) return
    if (freezeOnceVisible && entry?.isIntersecting) return

    const observer = new IntersectionObserver(([observedEntry]) => setEntry(observedEntry), {
      threshold,
      root,
      rootMargin,
    })

    observer.observe(node)
    return () => observer.disconnect()
  }, [threshold, root, rootMargin, freezeOnceVisible])

  return [ref, entry, Boolean(entry?.isIntersecting)]
}

export function useInfiniteScroll(loadMore, options = {}) {
  const { hasMore = true, threshold = 0.5, disabled = false } = options
  const [loaderRef, entry, isVisible] = useIntersectionObserver({ threshold })
  const loadingRef = useRef(false)

  useEffect(() => {
    if (disabled || !hasMore || !isVisible || loadingRef.current) return

    loadingRef.current = true
    Promise.resolve(loadMore()).finally(() => {
      loadingRef.current = false
    })
  }, [isVisible, hasMore, disabled])

  return loaderRef
}

// ─── API hooks ───────────────────────────────────────────────────────

export function useFetch(url, options) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(Boolean(url))

  useEffect(() => {
    if (!url) {
      setLoading(false)
      return
    }

    let active = true
    const controller = new AbortController()

    setLoading(true)
    setError(null)

    fetch(url, { ...options, signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((json) => {
        if (active) setData(json)
      })
      .catch((err) => {
        if (active && err.name !== 'AbortError') setError(err)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [url])

  return { data, error, loading }
}

/**
 * useAxios(axiosInstance, config)
 * Pass your project's configured axios instance in — this hook stays
 * dependency-free so the file has no hard axios import.
 */
export function useAxios(axiosInstance, config, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(Boolean(config))

  useEffect(() => {
    if (!config || !axiosInstance) {
      setLoading(false)
      return
    }

    let active = true
    const controller = new AbortController()

    setLoading(true)
    setError(null)

    axiosInstance({ ...config, signal: controller.signal })
      .then((res) => {
        if (active) setData(res.data)
      })
      .catch((err) => {
        if (active && err.name !== 'CanceledError') setError(err)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, deps)

  return { data, error, loading }
}

export function useAsync(asyncFn, options = {}) {
  const { immediate = false, immediateArgs = [] } = options
  const fnRef = useRef(asyncFn)
  fnRef.current = asyncFn

  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(immediate)

  const execute = useCallback(async (...args) => {
    setLoading(true)
    setError(null)
    try {
      const result = await fnRef.current(...args)
      setData(result)
      return result
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!immediate) return
    execute(...immediateArgs)
  }, [immediate, execute])

  return { data, error, loading, execute, setData }
}

export function useRetry(asyncFn, options = {}) {
  const { retries = 3, delay = 1000, immediate = false, immediateArgs = [] } = options
  const fnRef = useRef(asyncFn)
  fnRef.current = asyncFn

  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const execute = useCallback(
    async (...args) => {
      setLoading(true)
      setError(null)

      for (let i = 0; i <= retries; i++) {
        setAttempt(i + 1)
        try {
          const result = await fnRef.current(...args)
          setData(result)
          setLoading(false)
          return result
        } catch (err) {
          if (i === retries) {
            setError(err)
            setLoading(false)
            throw err
          }
          await sleep(delay * (i + 1))
        }
      }
    },
    [retries, delay]
  )

  useEffect(() => {
    if (!immediate) return
    execute(...immediateArgs)
  }, [immediate, execute])

  return { data, error, loading, attempt, execute, setData }
}

export function useCache(key, fetcher, options = {}) {
  const { ttl = 60_000, enabled = true } = options
  const [data, setData] = useState(() => readCache(key, ttl))
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(enabled && !readCache(key, ttl))

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetcher()
      writeCache(key, result)
      setData(result)
      return result
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [key, fetcher])

  useEffect(() => {
    if (!enabled) return

    const cached = readCache(key, ttl)
    if (cached != null) {
      setData(cached)
      setLoading(false)
      return
    }

    refresh()
  }, [key, ttl, enabled, refresh])

  const invalidate = useCallback(() => {
    invalidateCache(key)
    setData(null)
  }, [key])

  return { data, error, loading, refresh, invalidate }
}

export function useSWR(key, fetcher, options = {}) {
  const { ttl = 60_000, revalidateOnFocus = true, enabled = true } = options
  const cacheKey = typeof key === 'string' ? key : JSON.stringify(key)

  const cached = readCache(cacheKey, ttl)
  const [data, setData] = useState(cached)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(enabled && cached == null)
  const [isValidating, setIsValidating] = useState(false)

  const mutate = useCallback(
    async (nextData, shouldRevalidate = true) => {
      if (typeof nextData !== 'undefined') {
        writeCache(cacheKey, nextData)
        setData(nextData)
      }
      if (shouldRevalidate) return revalidate()
    },
    [cacheKey]
  )

  const revalidate = useCallback(async () => {
    if (!enabled || !fetcher) return
    setIsValidating(true)
    setError(null)
    try {
      const result = await fetcher()
      writeCache(cacheKey, result)
      setData(result)
      return result
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setLoading(false)
      setIsValidating(false)
    }
  }, [cacheKey, enabled, fetcher])

  useEffect(() => {
    if (!enabled) return
    revalidate()
  }, [cacheKey, enabled, revalidate])

  useEffect(() => {
    if (!revalidateOnFocus || !enabled) return

    function onFocus() {
      revalidate()
    }

    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') onFocus()
    })

    return () => {
      window.removeEventListener('focus', onFocus)
    }
  }, [revalidateOnFocus, enabled, revalidate])

  return { data, error, loading, isValidating, mutate, revalidate }
}

export function usePolling(fetcher, interval = 5000, options = {}) {
  const { enabled = true, immediate = true } = options
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(immediate)

  const fetchData = useCallback(async () => {
    try {
      const result = await fetcher()
      setData(result)
      setError(null)
      return result
    } catch (err) {
      setError(err)
      throw err
    } finally {
      setLoading(false)
    }
  }, [fetcher])

  useEffect(() => {
    if (!enabled) return
    if (immediate) fetchData()
    const id = setInterval(fetchData, interval)
    return () => clearInterval(id)
  }, [enabled, immediate, interval, fetchData])

  return { data, error, loading, refresh: fetchData }
}

export function useWebSocket(url, options = {}) {
  const {
    protocols,
    reconnect = true,
    reconnectInterval = 3000,
    onOpen,
    onMessage,
    onClose,
    onError,
  } = options

  const [lastMessage, setLastMessage] = useState(null)
  const [readyState, setReadyState] = useState(WebSocket.CLOSED)
  const wsRef = useRef(null)
  const reconnectRef = useRef(null)

  const send = useCallback((data) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(typeof data === 'string' ? data : JSON.stringify(data))
    }
  }, [])

  const close = useCallback(() => {
    reconnectRef.current = false
    wsRef.current?.close()
  }, [])

  useEffect(() => {
    if (!url || !isBrowser) return

    reconnectRef.current = reconnect

    function connect() {
      const ws = new WebSocket(url, protocols)
      wsRef.current = ws

      ws.onopen = (event) => {
        setReadyState(WebSocket.OPEN)
        onOpen?.(event)
      }

      ws.onmessage = (event) => {
        let parsed = event.data
        try {
          parsed = JSON.parse(event.data)
        } catch {
          // keep raw string
        }
        setLastMessage(parsed)
        onMessage?.(parsed, event)
      }

      ws.onclose = (event) => {
        setReadyState(WebSocket.CLOSED)
        onClose?.(event)
        if (reconnectRef.current) {
          setTimeout(connect, reconnectInterval)
        }
      }

      ws.onerror = (event) => {
        onError?.(event)
        ws.close()
      }

      setReadyState(WebSocket.CONNECTING)
    }

    connect()

    return () => {
      reconnectRef.current = false
      wsRef.current?.close()
    }
  }, [url, protocols, reconnect, reconnectInterval, onOpen, onMessage, onClose, onError])

  return {
    lastMessage,
    readyState,
    send,
    close,
    isOpen: readyState === WebSocket.OPEN,
  }
}

export function usePagination(totalItems, options = {}) {
  const { initialPage = 1, pageSize: initialPageSize = 10 } = options
  const [page, setPage] = useState(initialPage)
  const [pageSize, setPageSize] = useState(initialPageSize)

  const pagination = useMemo(() => {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
    const clampedPage = Math.min(Math.max(page, 1), totalPages)
    const startIndex = (clampedPage - 1) * pageSize
    const endIndex = Math.min(startIndex + pageSize, totalItems)

    return {
      page: clampedPage,
      pageSize,
      totalPages,
      startIndex,
      endIndex,
      hasNext: clampedPage < totalPages,
      hasPrev: clampedPage > 1,
    }
  }, [totalItems, page, pageSize])

  const nextPage = useCallback(
    () => setPage((p) => Math.min(p + 1, pagination.totalPages)),
    [pagination.totalPages]
  )
  const prevPage = useCallback(() => setPage((p) => Math.max(p - 1, 1)), [])
  const goToPage = useCallback(
    (p) => setPage(Math.min(Math.max(p, 1), pagination.totalPages)),
    [pagination.totalPages]
  )

  return {
    ...pagination,
    nextPage,
    prevPage,
    goToPage,
    setPage,
    setPageSize,
  }
}

export function useSearch(items, options = {}) {
  const { keys = [], debounceMs = 300, caseSensitive = false } = options
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, debounceMs)

  const results = useMemo(() => {
    if (!debouncedQuery) return items
    const q = caseSensitive ? debouncedQuery : debouncedQuery.toLowerCase()

    return items.filter((item) => {
      const fields = keys.length ? keys.map((k) => item?.[k]) : [item]
      return fields.some((field) => {
        if (field == null) return false
        const value = caseSensitive ? String(field) : String(field).toLowerCase()
        return value.includes(q)
      })
    })
  }, [items, debouncedQuery, keys, caseSensitive])

  return { query, setQuery, results, isSearching: query !== debouncedQuery }
}

// ─── Form hooks ──────────────────────────────────────────────────────

export function useForm(initialValues = {}, options = {}) {
  const { validate, onSubmit } = options
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const handleChange = useCallback((event) => {
    const { name, value, type, checked } = event.target
    setValues((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }, [])

  const setFieldValue = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }))
  }, [])

  const handleBlur = useCallback((event) => {
    const { name } = event.target
    setTouched((prev) => ({ ...prev, [name]: true }))
  }, [])

  const reset = useCallback(() => {
    setValues(initialValues)
    setErrors({})
    setTouched({})
  }, [])

  const runValidation = useCallback(() => {
    const nextErrors = validate ? validate(values) ?? {} : {}
    setErrors(nextErrors)
    return nextErrors
  }, [validate, values])

  const handleSubmit = useCallback(
    async (event) => {
      event?.preventDefault?.()
      const nextErrors = runValidation()
      if (Object.keys(nextErrors).length > 0) return

      setSubmitting(true)
      try {
        await onSubmit?.(values)
      } finally {
        setSubmitting(false)
      }
    },
    [onSubmit, runValidation, values]
  )

  return {
    values,
    errors,
    touched,
    submitting,
    setValues,
    setFieldValue,
    setErrors,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    validate: runValidation,
  }
}

/**
 * useValidation(values, rules)
 * rules: { fieldName: (value, allValues) => errorMessage | undefined }
 */
export function useValidation(values, rules = {}) {
  const errors = useMemo(() => {
    const next = {}
    Object.keys(rules).forEach((field) => {
      const rule = rules[field]
      const message = typeof rule === 'function' ? rule(values[field], values) : undefined
      if (message) next[field] = message
    })
    return next
  }, [values, rules])

  const isValid = Object.keys(errors).length === 0

  return { errors, isValid }
}

export function useFieldArray(name, form) {
  const fields = form.values[name] ?? []

  const append = useCallback(
    (value) => {
      form.setFieldValue(name, [...fields, value])
    },
    [form, name, fields]
  )

  const prepend = useCallback(
    (value) => {
      form.setFieldValue(name, [value, ...fields])
    },
    [form, name, fields]
  )

  const remove = useCallback(
    (index) => {
      form.setFieldValue(
        name,
        fields.filter((_, i) => i !== index)
      )
    },
    [form, name, fields]
  )

  const update = useCallback(
    (index, value) => {
      form.setFieldValue(
        name,
        fields.map((item, i) => (i === index ? value : item))
      )
    },
    [form, name, fields]
  )

  const insert = useCallback(
    (index, value) => {
      form.setFieldValue(name, [...fields.slice(0, index), value, ...fields.slice(index)])
    },
    [form, name, fields]
  )

  const replace = useCallback(
    (nextFields) => {
      form.setFieldValue(name, nextFields)
    },
    [form, name]
  )

  return { fields, append, prepend, remove, update, insert, replace }
}

// ─── Auth hooks ──────────────────────────────────────────────────────

export function useAuth(options = {}) {
  const {
    tokenKey = 'token',
    userKey = 'user',
    parseUser = (raw) => (raw ? JSON.parse(raw) : null),
    serializeUser = (user) => JSON.stringify(user),
  } = options

  const [token, setTokenState] = useState(() =>
    isBrowser ? localStorage.getItem(tokenKey) : null
  )
  const [user, setUserState] = useState(() => {
    if (!isBrowser) return null
    try {
      return parseUser(localStorage.getItem(userKey))
    } catch {
      return null
    }
  })

  const setToken = useCallback(
    (nextToken) => {
      if (isBrowser) {
        if (nextToken) localStorage.setItem(tokenKey, nextToken)
        else localStorage.removeItem(tokenKey)
      }
      setTokenState(nextToken)
    },
    [tokenKey]
  )

  const setUser = useCallback(
    (nextUser) => {
      if (isBrowser) {
        if (nextUser) localStorage.setItem(userKey, serializeUser(nextUser))
        else localStorage.removeItem(userKey)
      }
      setUserState(nextUser)
    },
    [userKey, serializeUser]
  )

  const login = useCallback(
    ({ token: nextToken, user: nextUser }) => {
      setToken(nextToken)
      setUser(nextUser)
    },
    [setToken, setUser]
  )

  const logout = useCallback(() => {
    setToken(null)
    setUser(null)
  }, [setToken, setUser])

  return {
    token,
    user,
    isAuthenticated: Boolean(token),
    setToken,
    setUser,
    login,
    logout,
  }
}

export function usePermission(user, rolePermissions = {}) {
  const hasRole = useCallback(
    (role) => {
      if (!user) return false
      if (Array.isArray(user.roles)) return user.roles.includes(role)
      return user.role === role
    },
    [user]
  )

  const can = useCallback(
    (permission) => {
      if (!user) return false
      if (Array.isArray(user.permissions)) return user.permissions.includes(permission)

      const roles = Array.isArray(user.roles) ? user.roles : [user.role].filter(Boolean)
      return roles.some((role) => rolePermissions[role]?.includes(permission))
    },
    [user, rolePermissions]
  )

  const canAll = useCallback(
    (permissions) => permissions.every((p) => can(p)),
    [can]
  )

  const canAny = useCallback(
    (permissions) => permissions.some((p) => can(p)),
    [can]
  )

  return { hasRole, can, canAll, canAny }
}

// ─── Utils ───────────────────────────────────────────────────────────

export function useLogger(namespace = 'app', options = {}) {
  const { enabled = import.meta.env?.DEV ?? true } = options

  return useMemo(() => {
    const prefix = `[${namespace}]`
    const log = (...args) => enabled && console.log(prefix, ...args)
    const warn = (...args) => enabled && console.warn(prefix, ...args)
    const error = (...args) => enabled && console.error(prefix, ...args)
    const info = (...args) => enabled && console.info(prefix, ...args)
    return { log, warn, error, info }
  }, [namespace, enabled])
}

// ─── CRUD factory (custom) ──────────────────────────────────────────

function unwrap(response) {
  if (response && typeof response === 'object' && 'data' in response) {
    return response.data
  }
  return response
}

function ok(notify, message) {
  notify?.success?.(message)
}

function fail(notify, message) {
  notify?.error?.(message)
}

function applySearch(items, query, keys, caseSensitive) {
  if (!query) return items
  const q = caseSensitive ? query : query.toLowerCase()
  return items.filter((item) => {
    const fields = keys.length ? keys.map((k) => item?.[k]) : [item]
    return fields.some((field) => {
      if (field == null) return false
      const value = caseSensitive ? String(field) : String(field).toLowerCase()
      return value.includes(q)
    })
  })
}

function applySort(items, sortKey, sortOrder) {
  if (!sortKey) return items
  const sorted = [...items].sort((a, b) => {
    const av = a?.[sortKey]
    const bv = b?.[sortKey]
    if (av == null && bv == null) return 0
    if (av == null) return 1
    if (bv == null) return -1
    if (typeof av === 'number' && typeof bv === 'number') return av - bv
    return String(av).localeCompare(String(bv))
  })
  return sortOrder === 'desc' ? sorted.reverse() : sorted
}

/**
 * createResourceHooks(service, config) → { useList, useItem, useForm }
 * Call from feature folders (hooks/product, hooks/user, …).
 *
 * List upgrades (opt-in via config):
 * - search, sort, filter, pagination
 * - cache, retry, refresh
 * - optimistic delete, bulk delete/update
 */
export function createResourceHooks(service, config = {}) {
  const {
    resourceName = 'Item',
    listPath = '/',
    useNavigate: useNavigateHook,
    notify,
    mapToForm = (data) => data,
    getId = (item) => item?.id,
    messages = {},
    searchKeys = [],
    filterFn,
    defaultSort = { key: null, order: 'asc' },
    pageSize: defaultPageSize = 10,
    enablePagination = false,
    enableOptimistic = false,
    cacheTtl = 0,
    cacheKey,
    retryCount = 0,
    retryDelay = 1000,
  } = config

  const label = resourceName
  const labelLower = resourceName.toLowerCase()
  const resolvedCacheKey = cacheKey ?? `resource:${labelLower}:list`

  const msg = {
    loadError: messages.loadError ?? `Failed to load ${labelLower}s`,
    notFound: messages.notFound ?? `${label} not found`,
    deleted: messages.deleted ?? `${label} deleted`,
    deleteError: messages.deleteError ?? `Failed to delete ${labelLower}`,
    created: messages.created ?? `${label} created`,
    updated: messages.updated ?? `${label} updated`,
    createError: messages.createError ?? `Failed to create ${labelLower}`,
    updateError: messages.updateError ?? `Failed to update ${labelLower}`,
    bulkDeleted: messages.bulkDeleted ?? `${label}s deleted`,
    bulkUpdated: messages.bulkUpdated ?? `${label}s updated`,
    bulkDeleteError: messages.bulkDeleteError ?? `Failed to delete ${labelLower}s`,
    bulkUpdateError: messages.bulkUpdateError ?? `Failed to update ${labelLower}s`,
  }

  function useNoopNav() {
    return undefined
  }

  const useNavHook = useNavigateHook ?? useNoopNav

  function useNav() {
    return useNavHook()
  }

  function useList() {
    const [allItems, setAllItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [bulkLoading, setBulkLoading] = useState(false)
    const [selected, setSelected] = useState(null)
    const [deleteOpen, setDeleteOpen] = useState(false)
    const [selectedIds, setSelectedIds] = useState([])

    const [searchQuery, setSearchQuery] = useState('')
    const debouncedSearch = useDebounce(searchQuery, 300)
    const [sort, setSort] = useState(defaultSort)
    const [filters, setFilters] = useState({})

    const fetchList = useCallback(
      async (options = {}) => {
        const { silent = false } = options

        if (cacheTtl > 0) {
          const cached = readCache(resolvedCacheKey, cacheTtl)
          if (cached) {
            setAllItems(cached)
            setLoading(false)
            if (!silent) return cached
          }
        }

        if (silent) setRefreshing(true)
        else setLoading(true)

        let lastError = null

        for (let attempt = 0; attempt <= retryCount; attempt++) {
          try {
            const data = unwrap(await service.all())
            const list = Array.isArray(data) ? data : data?.data ?? []
            setAllItems(list)
            if (cacheTtl > 0) writeCache(resolvedCacheKey, list)
            return list
          } catch (err) {
            lastError = err
            if (attempt < retryCount) await sleep(retryDelay * (attempt + 1))
          } finally {
            if (silent) setRefreshing(false)
            else setLoading(false)
          }
        }

        fail(notify, msg.loadError)
        throw lastError
      },
      []
    )

    const load = useCallback(() => fetchList(), [fetchList])
    const refresh = useCallback(() => {
      invalidateCache(resolvedCacheKey)
      return fetchList({ silent: true })
    }, [fetchList, resolvedCacheKey])

    useEffect(() => {
      load()
    }, [load])

    const processedItems = useMemo(() => {
      let result = allItems
      result = applySearch(result, debouncedSearch, searchKeys, false)
      if (filterFn) result = result.filter((item) => filterFn(item, filters))
      result = applySort(result, sort.key, sort.order)
      return result
    }, [allItems, debouncedSearch, filters, sort])

    const pagination = usePagination(processedItems.length, {
      pageSize: defaultPageSize,
    })

    const items = useMemo(() => {
      if (!enablePagination) return processedItems
      return processedItems.slice(pagination.startIndex, pagination.endIndex)
    }, [processedItems, enablePagination, pagination.startIndex, pagination.endIndex])

    function openDelete(item) {
      setSelected(item)
      setDeleteOpen(true)
    }

    async function confirmDelete() {
      if (!selected) return
      setDeleting(true)

      const previous = allItems
      if (enableOptimistic) {
        setAllItems((list) => list.filter((item) => getId(item) !== getId(selected)))
      }

      try {
        await service.delete(getId(selected))
        ok(notify, msg.deleted)
        setDeleteOpen(false)
        setSelected(null)
        invalidateCache(resolvedCacheKey)
        if (!enableOptimistic) await load()
        else if (cacheTtl > 0) writeCache(resolvedCacheKey, previous.filter((i) => getId(i) !== getId(selected)))
      } catch {
        if (enableOptimistic) setAllItems(previous)
        fail(notify, msg.deleteError)
      } finally {
        setDeleting(false)
      }
    }

    function toggleSelect(id) {
      setSelectedIds((ids) =>
        ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
      )
    }

    function selectAll() {
      setSelectedIds(items.map(getId))
    }

    function clearSelection() {
      setSelectedIds([])
    }

    async function bulkDelete(ids = selectedIds) {
      if (!ids.length) return
      setBulkLoading(true)

      const previous = allItems
      if (enableOptimistic) {
        setAllItems((list) => list.filter((item) => !ids.includes(getId(item))))
      }

      try {
        await Promise.all(ids.map((id) => service.delete(id)))
        ok(notify, msg.bulkDeleted)
        clearSelection()
        invalidateCache(resolvedCacheKey)
        if (!enableOptimistic) await load()
      } catch {
        if (enableOptimistic) setAllItems(previous)
        fail(notify, msg.bulkDeleteError)
      } finally {
        setBulkLoading(false)
      }
    }

    async function bulkUpdate(patch, ids = selectedIds) {
      if (!ids.length) return
      setBulkLoading(true)

      const previous = allItems
      if (enableOptimistic) {
        setAllItems((list) =>
          list.map((item) => (ids.includes(getId(item)) ? { ...item, ...patch } : item))
        )
      }

      try {
        await Promise.all(ids.map((id) => service.update(id, patch)))
        ok(notify, msg.bulkUpdated)
        clearSelection()
        invalidateCache(resolvedCacheKey)
        if (!enableOptimistic) await load()
      } catch {
        if (enableOptimistic) setAllItems(previous)
        fail(notify, msg.bulkUpdateError)
      } finally {
        setBulkLoading(false)
      }
    }

    return {
      // backward compatible
      items,
      loading,
      deleting,
      selected,
      deleteOpen,
      setDeleteOpen,
      openDelete,
      confirmDelete,
      reload: load,
      // upgraded list features
      allItems,
      processedItems,
      refreshing,
      refresh,
      searchQuery,
      setSearchQuery,
      sort,
      setSort,
      filters,
      setFilters,
      pagination: enablePagination ? pagination : null,
      selectedIds,
      toggleSelect,
      selectAll,
      clearSelection,
      bulkDelete,
      bulkUpdate,
      bulkLoading,
    }
  }

  function useItem(id) {
    const navigate = useNav()
    const [item, setItem] = useState(null)
    const [loading, setLoading] = useState(Boolean(id))
    const [deleting, setDeleting] = useState(false)
    const [deleteOpen, setDeleteOpen] = useState(false)

    const fetchItem = useCallback(
      async (itemId, options = {}) => {
        const { silent = false } = options
        const key = `${resolvedCacheKey}:item:${itemId}`

        if (cacheTtl > 0) {
          const cached = readCache(key, cacheTtl)
          if (cached) {
            setItem(cached)
            setLoading(false)
            return cached
          }
        }

        if (!silent) setLoading(true)

        let lastError = null
        for (let attempt = 0; attempt <= retryCount; attempt++) {
          try {
            const data = unwrap(await service.find(itemId))
            setItem(data)
            if (cacheTtl > 0) writeCache(key, data)
            return data
          } catch (err) {
            lastError = err
            if (attempt < retryCount) await sleep(retryDelay * (attempt + 1))
          } finally {
            if (!silent) setLoading(false)
          }
        }

        fail(notify, msg.notFound)
        navigate?.(listPath)
        throw lastError
      },
      [id, navigate]
    )

    useEffect(() => {
      if (!id) return
      let active = true

      ;(async () => {
        try {
          await fetchItem(id)
        } catch {
          if (active) setItem(null)
        }
      })()

      return () => {
        active = false
      }
    }, [id, fetchItem])

    const refresh = useCallback(() => {
      if (!id) return Promise.resolve()
      invalidateCache(`${resolvedCacheKey}:item:${id}`)
      return fetchItem(id, { silent: true })
    }, [id, fetchItem, resolvedCacheKey])

    async function confirmDelete() {
      setDeleting(true)
      try {
        await service.delete(id)
        ok(notify, msg.deleted)
        invalidateCache(resolvedCacheKey)
        invalidateCache(`${resolvedCacheKey}:item:${id}`)
        navigate?.(listPath)
      } catch {
        fail(notify, msg.deleteError)
      } finally {
        setDeleting(false)
      }
    }

    return {
      item,
      loading,
      deleting,
      deleteOpen,
      setDeleteOpen,
      confirmDelete,
      refresh,
    }
  }

  function useForm(id) {
    const navigate = useNav()
    const isEdit = Boolean(id)
    const [initialValues, setInitialValues] = useState(null)
    const [loading, setLoading] = useState(isEdit)
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
      if (!isEdit) return

      let active = true
      const key = `${resolvedCacheKey}:item:${id}`

      ;(async () => {
        setLoading(true)
        try {
          let data = cacheTtl > 0 ? readCache(key, cacheTtl) : null
          if (!data) {
            data = unwrap(await service.find(id))
            if (cacheTtl > 0) writeCache(key, data)
          }
          if (!active) return
          setInitialValues(mapToForm(data))
        } catch {
          fail(notify, msg.notFound)
          navigate?.(listPath)
        } finally {
          if (active) setLoading(false)
        }
      })()

      return () => {
        active = false
      }
    }, [id, isEdit, navigate])

    async function submit(values) {
      setSubmitting(true)
      try {
        if (isEdit) {
          await service.update(id, values)
          ok(notify, msg.updated)
        } else {
          await service.create(values)
          ok(notify, msg.created)
        }
        invalidateCache(resolvedCacheKey)
        if (isEdit) invalidateCache(`${resolvedCacheKey}:item:${id}`)
        navigate?.(listPath)
      } catch {
        fail(notify, isEdit ? msg.updateError : msg.createError)
      } finally {
        setSubmitting(false)
      }
    }

    function cancel() {
      navigate?.(listPath)
    }

    return {
      isEdit,
      initialValues,
      loading,
      submitting,
      submit,
      cancel,
    }
  }

  return { useList, useItem, useForm }
}
