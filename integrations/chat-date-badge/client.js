window.__ModuleLoader__.load({
  id: 'dsh-chat-date-badge',
  factory(require) {
const { createElement, useEffect, useState } = require('react')

const name = 'dsh-chat-date-badge'
const slot = 'conversation.composer.dock'

const fullDate = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'full',
})

function formatLocalIsoDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function ChatDateBadge() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timer
    function scheduleNext() {
      const current = new Date()
      timer = setTimeout(() => {
        setNow(new Date())
        scheduleNext()
      }, 60_000 - (current.getTime() % 60_000))
    }

    scheduleNext()
    return () => clearTimeout(timer)
  }, [])

  const localDate = fullDate.format(now)
  const label = `Today: ${localDate}`

  return createElement('time', {
    dateTime: formatLocalIsoDate(now),
    title: label,
    'aria-label': label,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      padding: '2px 10px',
      borderRadius: '999px',
      border: '1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.25))',
      backgroundColor: 'var(--dsw-alias-bg-layer-1, transparent)',
      color: 'var(--dsw-alias-label-secondary, inherit)',
      fontSize: '0.75rem',
      lineHeight: 1.4,
      fontWeight: 500,
      whiteSpace: 'nowrap',
      userSelect: 'none',
    },
  }, label)
}

function apply(ctx) {
  ctx.slots.inject(slot, () => ctx.slots.register({
    name: slot,
    id: name,
    order: 2,
  }, ChatDateBadge))
}

return { inject: ['slots'], apply }
  },
})
