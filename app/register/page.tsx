import { redirect } from 'next/navigation'

// Gia Pha OS uses one page for both sign-in and sign-up.
// Keep /register links working rather than returning the 404 page.
export default function RegisterRedirect() {
  redirect('/login')
}
