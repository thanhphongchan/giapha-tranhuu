import { CalendarDays, Cake, Flower } from 'lucide-react'

import { getServerTranslations } from '@/lib/i18n/server'
import {
  computeEvents,
  filterVisibleEvents,
  type FamilyEvent
} from '@/utils/eventHelpers'
import {
  daysUntilLabel,
  eventTitle,
  formatEventDateLabel
} from '@/utils/eventCardLabels'
import { vnToday } from '@/utils/dateHelpers'
import type { Person } from '@/types'

function EventRows({
  events,
  emptyText,
  t
}: {
  events: FamilyEvent[]
  emptyText: string
  t: Awaited<ReturnType<typeof getServerTranslations>>['t']
}) {
  if (events.length === 0) {
    return <p className='rounded-xl bg-stone-50 px-4 py-5 text-sm text-stone-500'>{emptyText}</p>
  }

  return (
    <ul className='divide-y divide-stone-100'>
      {events.map((event) => {
        const Icon = event.type === 'birthday' ? Cake : event.type === 'death_anniversary' ? Flower : CalendarDays
        return (
          <li key={`${event.type}-${event.personId}-${event.nextOccurrence.toISOString()}`} className='flex items-start gap-3 py-3 first:pt-0 last:pb-0'>
            <span className='mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700'>
              <Icon className='size-4' />
            </span>
            <div className='min-w-0 flex-1'>
              <p className='text-sm font-medium text-stone-800'>{eventTitle(event, t)}</p>
              <p className='mt-1 text-sm text-stone-500'>{formatEventDateLabel(event, t)}</p>
            </div>
            <span className='shrink-0 rounded-lg bg-stone-100 px-2 py-1 text-sm text-stone-600'>
              {daysUntilLabel(event.daysUntil, t)}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

export default async function HomeEventNotice({ persons }: { persons: Person[] }) {
  const { t, locale } = await getServerTranslations()
  const allEvents = filterVisibleEvents(
    computeEvents(persons, [], vnToday())
  )
  const recentEvents = allEvents
    .filter((event) => event.daysUntil >= -14 && event.daysUntil <= 0)
    .sort((a, b) => b.daysUntil - a.daysUntil)
  const upcomingEvents = allEvents
    .filter((event) => event.daysUntil >= 1 && event.daysUntil <= 14)
    .sort((a, b) => a.daysUntil - b.daysUntil)

  return (
    <section
      aria-labelledby='home-events-title'
      className='mt-12 w-full max-w-5xl rounded-3xl border border-stone-200 bg-white/90 p-5 sm:p-7'>
      <div className='mb-5 flex items-center gap-3'>
        <span className='flex size-11 items-center justify-center rounded-2xl bg-amber-50 text-amber-700'>
          <CalendarDays className='size-5' />
        </span>
        <div>
          <h2 id='home-events-title' className='font-serif text-xl font-semibold text-stone-900'>
            {locale === 'en' ? 'Family events' : 'Sự kiện dòng họ'}
          </h2>
          <p className='mt-1 text-sm text-stone-500'>
            {locale === 'en' ? 'Birthdays and death anniversaries' : 'Sinh nhật và ngày giỗ'}
          </p>
        </div>
      </div>
      <div className='grid gap-6 md:grid-cols-2'>
        <div>
          <h3 className='mb-3 text-sm font-medium text-stone-700'>
            {locale === 'en' ? 'Past 14 days and today' : 'Đã và đang diễn ra trong 2 tuần qua'}
          </h3>
          <EventRows
            events={recentEvents}
            emptyText={locale === 'en' ? 'No events in this period.' : 'Không có sự kiện trong khoảng thời gian này.'}
            t={t}
          />
        </div>
        <div>
          <h3 className='mb-3 text-sm font-medium text-stone-700'>
            {locale === 'en' ? 'Next 14 days' : 'Sắp diễn ra trong 2 tuần tới'}
          </h3>
          <EventRows
            events={upcomingEvents}
            emptyText={locale === 'en' ? 'No upcoming events in this period.' : 'Chưa có sự kiện sắp tới trong khoảng thời gian này.'}
            t={t}
          />
        </div>
      </div>
    </section>
  )
}
