import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import Footer from '@/components/Footer'
import { interpolate } from '@/lib/i18n/interpolate'
import { messages } from '@/lib/i18n/messages'
import { I18nContext } from '@/lib/i18n/useI18n'

const noop = () => {}

function render(locale: 'vi' | 'en') {
  const dict = messages[locale]
  return renderToStaticMarkup(
    <I18nContext.Provider
      value={{
        locale,
        messages: dict,
        setLocale: noop,
        t: (key, values) => interpolate(dict[key], values)
      }}>
      <Footer />
    </I18nContext.Provider>
  )
}

describe('Footer branding', () => {
  test('shows the family name without upstream credits in both locales', () => {
    for (const locale of ['vi', 'en'] as const) {
      const html = render(locale)

      expect(html).toContain('Gia phả dòng họ Trần')
      expect(html).not.toContain('Gia Phả OS')
      expect(html).not.toContain('HomieLab')
    }
  })
})
