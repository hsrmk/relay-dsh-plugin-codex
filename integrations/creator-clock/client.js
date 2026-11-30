import { createElement, useEffect, useState } from 'react'

export const name = 'dsh-creator-clock'
export const inject = ['slots']

const slot = 'sidebar.footer.action'
const wideTime = new Intl.DateTimeFormat(undefined, {
  hour: 'numeric',
  minute: '2-digit',
})
const narrowTime = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function SidebarClock({ wide }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    let timer
    function update() {
      const current = new Date()
      setNow(current)
      timer = setTimeout(update, 60_000 - (current.getTime() % 60_000))
    }

    update()
    return () => clearTimeout(timer)
  }, [])

  const localTime = wideTime.format(now)
  return createElement('time', {
    dateTime: now.toISOString(),
    title: `Local time · ${localTime}`,
    'aria-label': `Local time ${localTime}`,
    style: {
      display: 'block',
      textAlign: wide ? 'start' : 'center',
      padding: wide ? '4px 8px' : '4px 0',
      fontSize: wide ? '0.75rem' : '0.625rem',
      fontVariantNumeric: 'tabular-nums',
      whiteSpace: 'nowrap',
      opacity: 0.75,
    },
  }, wide ? localTime : narrowTime.format(now))
}

export function apply(ctx) {
  ctx.slots.inject(slot, () => ctx.slots.register({
    name: slot,
    id: name,
  }, SidebarClock))
}
