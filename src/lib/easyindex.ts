/* easyIndex conversion.
   The Stripe Payment Link (opened from /offer) sends the buyer back to /login after
   payment, so the purchase is counted on that landing page — never on a button click.
   Stripe must be configured to return to /login?paid=1 (or with session_id); without
   one of those markers nothing is counted, so an ordinary visit to /login never
   registers as a sale. Fire-and-forget: if easyIndex is absent the page is unaffected. */

const KEY = 'treend-v2-ei-purchase'

export function trackStripeReturn() {
  try {
    const q = new URLSearchParams(window.location.search)
    const marker = q.get('session_id') || (q.get('paid') === '1' ? 'paid' : null)
    if (!marker) return
    const seen = localStorage.getItem(KEY)
    if (seen === marker) return // already counted on a reload or a second visit
    localStorage.setItem(KEY, marker)
    window.easyIndex?.convert('purchase')
  } catch {
    /* ignore */
  }
}

declare global {
  interface Window {
    easyIndex?: { convert(event: string): void }
  }
}
