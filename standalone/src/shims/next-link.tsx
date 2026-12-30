import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { toHashHref } from './assets'

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  href: string | { pathname?: string }
  children?: ReactNode
  prefetch?: boolean
  replace?: boolean
  scroll?: boolean
}

export default function Link({ href, prefetch: _p, replace: _r, scroll: _s, children, ...rest }: LinkProps) {
  const raw = typeof href === 'string' ? href : href.pathname ?? '/'
  return <a {...rest} href={toHashHref(raw)}>{children}</a>
}
