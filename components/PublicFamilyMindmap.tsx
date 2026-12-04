'use client'

import { useCallback } from 'react'

import { MemberListProvider } from '@/context/MemberListContext'
import { useMemberListView } from '@/context/useMemberListView'
import MindmapTree from '@/components/MindmapTree'
import { useModalA11y } from '@/hooks/useModalA11y'
import { Person, Relationship } from '@/types'
import { pickDefaultRootId } from '@/utils/treeRoot'

function PublicMemberDialog({
  personsMap,
  locale
}: {
  personsMap: Map<string, Person>
  locale: string
}) {
  const { memberModalId, setMemberModalId } = useMemberListView()
  const close = useCallback(() => setMemberModalId(null), [setMemberModalId])
  const dialogRef = useModalA11y(close)
  const person = memberModalId ? personsMap.get(memberModalId) : undefined

  if (!person) return null

  const english = locale === 'en'
  const date = (year: number | null, month: number | null, day: number | null) => {
    if (!year) return english ? 'Not recorded' : 'Chưa ghi nhận'
    if (!month) return String(year)
    if (!day) return `${month}/${year}`
    return `${day}/${month}/${year}`
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby='public-member-name'
      className='m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl border border-stone-200 bg-white p-0 text-stone-900 backdrop:bg-stone-950/40'>
      <div className='flex items-start justify-between gap-4 border-b border-stone-200 p-6'>
        <div>
          <p className='mb-1 text-sm text-stone-500'>
            {english ? 'Family member' : 'Thành viên gia phả'}
          </p>
          <h3 id='public-member-name' className='font-serif text-2xl font-semibold'>
            {person.full_name}
          </h3>
        </div>
        <button
          type='button'
          data-autofocus
          onClick={close}
          className='rounded-xl border border-stone-200 px-3 py-2 text-sm text-stone-700 hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-amber-600'>
          {english ? 'Close' : 'Đóng'}
        </button>
      </div>
      <dl className='grid grid-cols-1 gap-4 p-6 text-sm sm:grid-cols-2'>
        <div>
          <dt className='text-stone-500'>{english ? 'Gender' : 'Giới tính'}</dt>
          <dd className='mt-1 font-medium text-stone-800'>
            {person.gender === 'male'
              ? english ? 'Male' : 'Nam'
              : person.gender === 'female'
                ? english ? 'Female' : 'Nữ'
                : english ? 'Other' : 'Khác'}
          </dd>
        </div>
        <div>
          <dt className='text-stone-500'>{english ? 'Generation' : 'Thế hệ'}</dt>
          <dd className='mt-1 font-medium text-stone-800'>
            {person.generation
              ? english ? `Generation ${person.generation}` : `Đời thứ ${person.generation}`
              : english ? 'Not recorded' : 'Chưa ghi nhận'}
          </dd>
        </div>
        <div>
          <dt className='text-stone-500'>{english ? 'Born' : 'Ngày sinh'}</dt>
          <dd className='mt-1 font-medium text-stone-800'>
            {date(person.birth_year, person.birth_month, person.birth_day)}
          </dd>
        </div>
        {person.is_deceased && (
          <div>
            <dt className='text-stone-500'>{english ? 'Died' : 'Ngày mất'}</dt>
            <dd className='mt-1 font-medium text-stone-800'>
              {date(person.death_year, person.death_month, person.death_day)}
            </dd>
          </div>
        )}
        {person.other_names && (
          <div className='sm:col-span-2'>
            <dt className='text-stone-500'>{english ? 'Other names' : 'Tên khác'}</dt>
            <dd className='mt-1 font-medium text-stone-800'>{person.other_names}</dd>
          </div>
        )}
        {person.is_in_law && (
          <div className='sm:col-span-2'>
            <dt className='text-stone-500'>{english ? 'Family relation' : 'Quan hệ gia đình'}</dt>
            <dd className='mt-1 font-medium text-stone-800'>
              {english ? 'Joined by marriage' : 'Thành viên thông gia'}
            </dd>
          </div>
        )}
      </dl>
      <p className='border-t border-stone-200 bg-stone-50 px-6 py-4 text-sm text-stone-600'>
        {english
          ? 'Contact information is available only to authorized members.'
          : 'Thông tin liên hệ chỉ hiển thị với thành viên được cấp quyền.'}
      </p>
    </dialog>
  )
}

export default function PublicFamilyMindmap({
  persons,
  relationships,
  locale
}: {
  persons: Person[]
  relationships: Relationship[]
  locale: string
}) {
  const personsMap = new Map(persons.map((person) => [person.id, person]))
  const rootId = pickDefaultRootId(persons, relationships)
  const root = rootId ? personsMap.get(rootId) : undefined

  return (
    <MemberListProvider
      initialView='mindmap'
      initialRootId={rootId ?? null}
      initialShowAvatar={false}>
      <div className='overflow-x-auto'>
        {root ? (
          <MindmapTree
            personsMap={personsMap}
            relationships={relationships}
            roots={[root]}
            canEdit={false}
          />
        ) : (
          <p className='py-12 text-center text-sm text-stone-500'>
            {locale === 'en' ? 'No family members have been added yet.' : 'Chưa có thành viên gia phả.'}
          </p>
        )}
      </div>
      <PublicMemberDialog personsMap={personsMap} locale={locale} />
    </MemberListProvider>
  )
}
