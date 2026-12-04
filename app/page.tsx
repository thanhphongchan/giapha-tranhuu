import { Suspense } from 'react'
import { cookies } from 'next/headers'

import Footer from '@/components/Footer'
import HomeEventNotice from '@/components/HomeEventNotice'
import JsonLd from '@/components/JsonLd'
import LandingHero from '@/components/LandingHero'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import PublicFamilyMindmap from '@/components/PublicFamilyMindmap'
import { getServerTranslations } from '@/lib/i18n/server'
import { websiteJsonLd } from '@/lib/jsonLd'
import { publicPageMetadata } from '@/lib/metadata'
import { createClient } from '@/utils/supabase/server'
import type { Person, Relationship } from '@/types'

import config from './config'

export async function generateMetadata() {
  const { t, locale } = await getServerTranslations()
  return publicPageMetadata({
    description: t('landingDescription'),
    path: '/',
    locale
  })
}

const PERSON_COLUMNS =
  'id,full_name,gender,birth_year,birth_month,birth_day,death_year,death_month,death_day,death_lunar_year,death_lunar_month,death_lunar_day,is_deceased,is_in_law,birth_order,generation,other_names'
const RELATIONSHIP_COLUMNS = 'id,type,person_a,person_b'
const PAGE_SIZE = 1000

async function fetchPublicFamily() {
  const supabase = createClient(await cookies())
  const persons: Person[] = []

  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('public_family_persons' as any)
      .select(PERSON_COLUMNS)
      .order('full_name')
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw error
    const rows = (data ?? []) as Omit<Person, 'avatar_url' | 'note' | 'created_at' | 'updated_at'>[]
    persons.push(
      ...rows.map((person) => ({
        ...person,
        avatar_url: null,
        note: null,
        created_at: '',
        updated_at: ''
      }))
    )
    if (rows.length < PAGE_SIZE) break
  }

  const relationships: Relationship[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await supabase
      .from('public_family_relationships' as any)
      .select(RELATIONSHIP_COLUMNS)
      .order('id')
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw error
    const rows = (data ?? []) as Pick<Relationship, 'id' | 'type' | 'person_a' | 'person_b'>[]
    relationships.push(
      ...rows.map((relationship) => ({
        ...relationship,
        created_at: '',
        updated_at: ''
      }))
    )
    if (rows.length < PAGE_SIZE) break
  }

  return { persons, relationships }
}

export default async function HomePage() {
  const { t, locale } = await getServerTranslations()
  let family: Awaited<ReturnType<typeof fetchPublicFamily>> | null = null
  try {
    family = await fetchPublicFamily()
  } catch (error) {
    console.error('Unable to load the public family tree:', error)
  }

  return (
    <div className='relative flex min-h-screen flex-col overflow-hidden bg-neutral selection:bg-amber-200 selection:text-amber-900'>
      <JsonLd
        data={websiteJsonLd({ description: t('landingDescription'), locale })}
      />
      <div className='pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-size-[24px_24px]'></div>
      <div className='pointer-events-none absolute inset-0 bg-[radial-gradient(circle_800px_at_50%_-30%,#fef3c7,transparent)]'></div>
      <div className='pointer-events-none absolute inset-x-0 top-0 flex h-screen justify-center overflow-hidden'>
        <div className='absolute top-[-10%] right-[-5%] h-[50vw] max-h-[600px] w-[50vw] max-w-[600px] rounded-full bg-amber-300/20 mix-blend-multiply blur-[100px]' />
        <div className='absolute top-[20%] left-[-10%] h-[60vw] max-h-[800px] w-[60vw] max-w-[800px] rounded-full bg-rose-200/20 mix-blend-multiply blur-[120px]' />
      </div>

      <div className='absolute top-6 right-6 z-20'>
        <LanguageSwitcher />
      </div>

      <main className='relative z-10 flex w-full flex-1 flex-col items-center px-4 py-20 md:py-32'>
        <LandingHero siteName={config.siteName} locale={locale} />
        {family && <HomeEventNotice persons={family.persons} />}
        <section
          id='public-family-mindmap'
          aria-labelledby='public-family-mindmap-title'
          className='mt-16 w-full max-w-7xl scroll-mt-8 rounded-3xl border border-stone-200/70 bg-white/80 p-4 sm:p-6 lg:p-8'>
          <div className='mx-auto mb-6 max-w-4xl text-center'>
            <h2
              id='public-family-mindmap-title'
              className='font-serif text-2xl font-semibold text-stone-900 sm:text-3xl'>
              {locale === 'en' ? 'Trần Hữu family tree' : 'Gia phả dòng họ Trần Hữu'}
            </h2>
            <p className='mt-2 text-sm leading-relaxed text-stone-600'>
              {locale === 'en'
                ? 'Explore the family lineage in an interactive mind map. Visitors can see basic member details; contact information remains private.'
                : 'Khám phá các thế hệ trong gia phả bằng sơ đồ tương tác. Khách truy cập xem được thông tin cơ bản; thông tin liên hệ vẫn được giữ riêng tư.'}
            </p>
          </div>
          {family ? (
            <Suspense
              fallback={
                <div className='flex min-h-64 items-center justify-center text-sm text-stone-500'>
                  {locale === 'en' ? 'Loading family tree…' : 'Đang tải gia phả…'}
                </div>
              }>
              <PublicFamilyMindmap
                persons={family.persons}
                relationships={family.relationships}
                locale={locale}
              />
            </Suspense>
          ) : (
            <p className='rounded-xl bg-stone-50 p-6 text-center text-sm text-stone-600'>
              {locale === 'en'
                ? 'The public family tree is temporarily unavailable. Please try again later.'
                : 'Gia phả công khai hiện chưa tải được. Vui lòng thử lại sau.'}
            </p>
          )}
        </section>
      </main>

      <Footer className='relative z-10 border-none bg-transparent' />
    </div>
  )
}
