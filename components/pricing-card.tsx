import { pricing } from '@/lib/portfolio'
import type { SiteAnnouncement, SiteCopy } from '@/lib/site-content'
import { getDiscountForSection } from '@/lib/promotions'

const paymentMethods = [
  {
    name: 'PayPal',
    image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-LCqAGyoEDs0XB2Ch68ef99hzKXlBcW.png',
    imageClass: 'winter-payment-icon h-5 w-6 brightness-0 invert',
  },
  {
    name: 'Robux',
    image: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-mqV8vWu7dzpp4iLXJq1AbcVhPVA83H.png',
    imageClass: 'winter-payment-icon size-5 grayscale brightness-0 invert',
  },
]

function discountedRobux(price: string, percent: number) {
  const amounts = price.match(/\d[\d,]*/g)
  if (!amounts?.length) return price
  return amounts.map((amount) => Math.round(Number(amount.replaceAll(',', '')) * (1 - percent / 100)).toLocaleString('en-US')).join('–')
}

export function PricingCard({ pricingItems = pricing, announcements = [], copy }: { pricingItems?: typeof pricing; announcements?: SiteAnnouncement[]; copy?: SiteCopy }) {
  return (
    <aside
      aria-labelledby="pricing-heading"
      data-glow-card
      className="pointer-glow relative isolate w-full min-w-0 overflow-hidden rounded-3xl border border-[var(--site-outline)] bg-[var(--site-panel)] p-5 backdrop-blur-xl sm:p-6"
    >
      <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-7">
        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-5 lg:shrink-0 lg:flex-col lg:justify-center lg:gap-0 lg:self-stretch lg:border-b-0 lg:border-r lg:border-white/10 lg:pb-0 lg:pr-7">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">Simple &amp; transparent</p>
            <h3 id="pricing-heading" className="mt-2 text-2xl font-semibold tracking-tight text-white">Pricing</h3>
          </div>
          <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] uppercase tracking-wider text-white/45 lg:mt-3 lg:w-fit">USD / Robux</span>
        </div>

        <div className="min-w-0 flex-1">
          <ul className="grid grid-cols-2 gap-2 lg:flex lg:gap-0 lg:divide-x lg:divide-white/10">
            {pricingItems.map((item) => {
              const discount = getDiscountForSection(announcements, item.name)
              const percent = discount?.discountPercent
              const saleUsd = percent ? item.usd * (1 - percent / 100) : item.usd
              const formatUsd = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value)

              return (
                <li key={item.name} className="group min-w-0 rounded-xl px-2 py-2 transition-colors duration-300 hover:bg-white/[0.035] lg:flex-1 lg:px-5 lg:py-1.5 lg:first:pl-1 lg:last:pr-1">
                  <div className="flex flex-col gap-1 lg:gap-1.5">
                    <span className="text-sm font-medium text-white/80">{item.name}</span>
                    {percent ? (
                      <span className="flex flex-col items-start">
                        <span className="text-xs tabular-nums text-white/45 line-through">{formatUsd(item.usd)}</span>
                        <span className="text-2xl font-semibold tracking-tight text-[var(--site-accent)] tabular-nums">{formatUsd(saleUsd)}</span>
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--site-accent)]">{percent}% off</span>
                      </span>
                    ) : (
                      <span className="text-2xl font-semibold tracking-tight text-white tabular-nums">{formatUsd(item.usd)}</span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-white/45 lg:mt-1.5">
                    <span>or</span>
                    {percent ? (
                      <span className="tabular-nums"><span className="line-through">{item.robux}</span><span className="mx-1.5 text-white/30">→</span><span className="text-[var(--site-accent)]">{discountedRobux(item.robux, percent)} Robux</span></span>
                    ) : (
                      <span className="tabular-nums">{item.robux} Robux</span>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>

          <p className="mt-4 border-t border-white/10 px-2 pt-4 text-xs leading-relaxed text-white/45">
            {copy?.pricingScopeNote ?? 'Additional costs may apply depending on project scope.'}
          </p>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.025] px-4 py-3 lg:w-56 lg:shrink-0 lg:flex-col lg:items-start lg:gap-3">
          <div>
            <p className="text-xs font-medium text-white/80">{copy?.paymentMethodsLabel ?? 'Payment options'}</p>
            <p className="mt-1 text-[10px] text-white/40">{copy?.taxNote ?? '30% Roblox tax included'}</p>
          </div>
          <ul aria-label="Accepted payment methods" className="flex gap-2">
            {paymentMethods.map((method) => (
              <li key={method.name} className="flex size-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.035]" title={method.name}>
                <img src={method.image} alt={method.name} className={`${method.imageClass} object-contain`} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </aside>
  )
}
