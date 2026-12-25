'use client'

import { useQuery } from '@apollo/client/react'
import { SlidersHorizontal } from 'lucide-react'
import { useCallback, useState } from 'react'
import { hasFilters, parseSort, sortKey, type ListParams } from './list-params'
import { DepartmentsQuery } from './queries'
import { SearchField } from './search-field'
import { Button } from '@/components/ui/button'
import { FIELD_STYLES, LABEL_STYLES } from '@/components/ui/field-styles'
import { SORT_FIELDS } from '@/domain/request-query'
import { REQUEST_STATUSES } from '@/domain/types'
import { useI18n } from '@/i18n/provider'

type UpdateParams = (changes: Partial<ListParams>, history?: 'push' | 'replace') => void

export function RequestFilters({
  params,
  onChange,
}: {
  params: ListParams
  onChange: UpdateParams
}) {
  const { messages } = useI18n()
  const text = messages.requestList
  const { data } = useQuery(DepartmentsQuery)
  const [isOpen, setIsOpen] = useState(false)
  const search = useCallback(
    (value: string) => onChange({ search: value }, 'replace'),
    [onChange],
  )

  return (
    <section
      aria-label={text.filters}
      className="grid items-end gap-4 rounded-lg border border-line bg-surface p-4 sm:grid-cols-2 lg:grid-cols-6"
    >
      <div className="sm:col-span-2">
        <SearchField value={params.search} onSearch={search} />
      </div>
      <Button
        variant="secondary"
        aria-expanded={isOpen}
        aria-controls="more-filters"
        onClick={() => setIsOpen((open) => !open)}
        className="sm:hidden"
      >
        <SlidersHorizontal aria-hidden className="size-4" />
        {text.filters}
      </Button>
      {/* Phones show these after a press, so the results stay in view. */}
      <div id="more-filters" className={isOpen ? 'contents' : 'hidden sm:contents'}>
        <div>
          <label htmlFor="status" className={LABEL_STYLES}>
            {messages.requestFields.status}
          </label>
          <select
            id="status"
            value={params.status}
            onChange={({ target }) =>
              onChange({
                status: REQUEST_STATUSES.find((status) => status === target.value) ?? '',
              })
            }
            className={FIELD_STYLES}
          >
            <option value="">{text.allStatuses}</option>
            {REQUEST_STATUSES.map((status) => (
              <option key={status} value={status}>
                {messages.statuses[status]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="department" className={LABEL_STYLES}>
            {messages.requestFields.department}
          </label>
          <select
            id="department"
            value={params.department}
            onChange={({ target }) => onChange({ department: target.value })}
            className={FIELD_STYLES}
          >
            <option value="">{text.allDepartments}</option>
            {data?.departments.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </select>
        </div>
        <DateField
          id="from"
          label={text.createdFrom}
          value={params.from}
          max={params.to}
          onChange={(from) => onChange({ from })}
        />
        <DateField
          id="to"
          label={text.createdTo}
          value={params.to}
          min={params.from}
          onChange={(to) => onChange({ to })}
        />
        {/* Wide screens sort with the table headers. */}
        <div className="md:hidden">
          <label htmlFor="sort" className={LABEL_STYLES}>
            {text.sortBy}
          </label>
          <select
            id="sort"
            value={sortKey(params.sort)}
            onChange={({ target }) => onChange({ sort: parseSort(target.value) })}
            className={FIELD_STYLES}
          >
            {SORT_FIELDS.flatMap((field) =>
              (['desc', 'asc'] as const).map((direction) => {
                const key = sortKey({ field, direction })
                return (
                  <option key={key} value={key}>
                    {text.sortOptions[key]}
                  </option>
                )
              }),
            )}
          </select>
        </div>
      </div>
      {hasFilters(params) && (
        <Button
          variant="secondary"
          onClick={() =>
            onChange({ search: '', status: '', department: '', from: '', to: '' })
          }
        >
          {text.clear}
        </Button>
      )}
    </section>
  )
}

function DateField({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string
  label: string
  value: string
  min?: string
  max?: string
  onChange: (value: string) => void
}) {
  return (
    <div>
      <label htmlFor={id} className={LABEL_STYLES}>
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        className={FIELD_STYLES}
      />
    </div>
  )
}
