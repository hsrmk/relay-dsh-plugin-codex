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

    function FocusTimer() {
      const [remaining, setRemaining] = useState(duration)
      const [deadline, setDeadline] = useState(null)
      const running = deadline !== null

      useEffect(() => {
        if (deadline === null) return

        function update() {
          const left = Math.max(0, deadline - Date.now())
          setRemaining(left)
          if (left === 0) setDeadline(null)
        }

        const interval = setInterval(update, 200)
        update()
        return () => clearInterval(interval)
      }, [deadline])

      function toggle() {
        if (running) {
          setRemaining(Math.max(0, deadline - Date.now()))
          setDeadline(null)
          return
        }

        const left = remaining || duration
        setRemaining(left)
        setDeadline(Date.now() + left)
      }

      function reset() {
        setDeadline(null)
        setRemaining(duration)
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
