window.__ModuleLoader__.load({
  id: 'dsh-chat-focus-timer',
  factory(require) {
    const { createElement: h, useEffect, useState } = require('react')
    const duration = 5 * 60 * 1000
    const slot = 'conversation.composer.dock'
    const panel = {
      display: 'inline-flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: '4px 6px',
      padding: '2px 5px 2px 8px',
      border: '1px solid #7089bb',
      borderRadius: '8px',
      background: '#19263f',
      color: '#f1f5ff',
      fontSize: '0.75rem',
      lineHeight: 1.25,
    }
    const button = {
      minHeight: '24px',
      padding: '2px 6px',
      border: '1px solid #8599bf',
      borderRadius: '4px',
      background: '#2c4167',
      color: 'inherit',
      font: 'inherit',
      cursor: 'pointer',
    }

    const storageKey = 'dsh-chat-focus-timer-v1'
    const updateEvent = 'dsh-chat-focus-timer-update'

    function readTimer() {
      try {
        const saved = JSON.parse(window.localStorage.getItem(storageKey) || 'null')
        if (saved && Number.isFinite(saved.remaining) && saved.remaining >= 0 && saved.remaining <= duration &&
            (saved.deadline === null || Number.isFinite(saved.deadline))) return saved
      } catch {}
      return { remaining: duration, deadline: null }
    }

    function saveTimer(next) {
      try { window.localStorage.setItem(storageKey, JSON.stringify(next)) } catch {}
      window.dispatchEvent(new Event(updateEvent))
    }

    function FocusTimer() {
      const [timer, setTimer] = useState(readTimer)
      const [now, setNow] = useState(Date.now)
      const running = timer.deadline !== null
      const remaining = running ? Math.max(0, timer.deadline - now) : timer.remaining

      useEffect(() => {
        function sync(event) {
          if (event.type !== 'storage' || event.key === storageKey || event.key === null) setTimer(readTimer())
        }
        window.addEventListener(updateEvent, sync)
        window.addEventListener('storage', sync)
        return () => {
          window.removeEventListener(updateEvent, sync)
          window.removeEventListener('storage', sync)
        }
      }, [])

      useEffect(() => {
        if (!running) return
        function update() {
          const current = Date.now()
          setNow(current)
          if (current >= timer.deadline) saveTimer({ remaining: 0, deadline: null })
        }
        update()
        const interval = setInterval(update, 200)
        return () => clearInterval(interval)
      }, [timer.deadline])

      function toggle() {
        const current = readTimer()
        const time = Date.now()
        if (current.deadline !== null) {
          saveTimer({ remaining: Math.max(0, current.deadline - time), deadline: null })
        } else {
          const left = current.remaining || duration
          setNow(time)
          saveTimer({ remaining: left, deadline: time + left })
        }
      }

      function reset() {
        saveTimer({ remaining: duration, deadline: null })
      }

      const seconds = Math.ceil(remaining / 1000)
      const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
      const action = running ? 'Pause' : 'Start'
      return h('div', { role: 'group', 'aria-label': 'Focus timer', style: panel },
        h('span', null, 'Focus'),
        h('span', {
          role: 'timer',
          'aria-label': 'Time remaining',
          style: { fontVariantNumeric: 'tabular-nums', minWidth: '4ch' },
        }, time),
        h('button', { type: 'button', onClick: toggle, style: button }, action),
        h('button', { type: 'button', onClick: reset, style: button }, 'Reset'),
        h('span', {
          role: 'status',
          style: {
            position: 'absolute',
            width: '1px',
            height: '1px',
            overflow: 'hidden',
            clipPath: 'inset(50%)',
            whiteSpace: 'nowrap',
          },
        }, remaining === 0 ? 'Focus timer complete' : ''),
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject(slot, () => ctx.slots.register({
          name: slot,
          id: 'chat-focus-timer',
          order: 5,
        }, FocusTimer))
      },
    }
  },
})
