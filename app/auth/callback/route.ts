import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

import { notifyAdminIfPending } from '@/utils/approval-notification'
import { safeNextPath } from '@/utils/safeNextPath'
import { createClient } from '@/utils/supabase/server'

const RAILWAY_APP_ORIGIN = 'https://gia-pha-web-production.up.railway.app'

function getPublicOrigin() {
  try {
    const configuredUrl = new URL(process.env.APP_URL ?? RAILWAY_APP_ORIGIN)
    const expectedHost = new URL(RAILWAY_APP_ORIGIN).hostname

    if (configuredUrl.protocol === 'https:' && configuredUrl.hostname === expectedHost) {
      return configuredUrl.origin
    }
  } catch {
    // Fall back to the known public Railway origin if APP_URL is invalid.
  }

  return RAILWAY_APP_ORIGIN
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url)
  const publicOrigin = getPublicOrigin()
  const code = requestUrl.searchParams.get('code')
  const authError = requestUrl.searchParams.get('error')

  if (authError) {
    return NextResponse.redirect(
      new URL('/login?error=auth_callback_failed', publicOrigin)
    )
  }

  if (code) {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
      return NextResponse.redirect(
        new URL('/login?error=auth_callback_failed', publicOrigin)
      )
    }

    const {
      data: { user }
    } = await supabase.auth.getUser()

    if (user?.email) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, is_active')
        .eq('id', user.id)
        .maybeSingle()

      await notifyAdminIfPending(user, profile)
    }
  }

  // The page a shared link pointed to (?next= set by /login), same-site
  // dashboard pages only; otherwise /dashboard.
  const next = safeNextPath(requestUrl.searchParams.get('next'))
  return NextResponse.redirect(new URL(next, publicOrigin))
}
