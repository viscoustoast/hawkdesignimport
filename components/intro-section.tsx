import Image from 'next/image'
import { Gift, MessageCircle, TreePine } from 'lucide-react'
import { COMMISSIONS_SERVER_URL, type SiteCopy } from '@/lib/site-content'

export function IntroSection({ title = 'Hawk', intro, profileImage = '/images/profile.png', copy }: { title?: string; intro?: string; profileImage?: string; copy?: SiteCopy }) {
  return (
    <section
      id="intro"
      data-reveal
      className="relative flex min-h-[82svh] items-center px-5 pt-28 pb-20 md:px-8"
    >
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-[auto_1fr] md:gap-16">
        <div className="relative mx-auto size-40 sm:size-48 md:size-56">
          <div
            aria-hidden="true"
            className="absolute -inset-3 rounded-full border border-dashed border-[var(--site-outline)] motion-safe:animate-[spin_48s_linear_infinite]"
          />
          <div aria-hidden="true" className="absolute -inset-6 rounded-full border border-white/5" />
          <div className="relative size-full overflow-hidden rounded-full border border-[var(--site-outline-strong)] grayscale-[0.08] transition-[filter,transform] duration-700 hover:scale-[1.02] hover:grayscale-0">
            <Image
              src={profileImage}
              alt={`${title}'s profile picture`}
              fill
              priority
              sizes="256px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="text-center md:text-left">
          <p className="winter-greeting"><TreePine aria-hidden="true" className="size-4" /> Holiday edition <span aria-hidden="true">·</span> Merry Christmas</p>
          <h1 className="mt-4 text-6xl font-bold tracking-[-0.07em] text-white text-balance sm:text-7xl md:text-8xl">
            {title}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-white/70 text-pretty sm:text-lg sm:leading-8 md:mx-0">
            {intro ?? "I'm Hawk, a graphics designer with around ~1 year of experience. You might know me from doing commissions in SCP: Roleplay, working for SCP: Task Force 2 and many many other places/communities."}
          </p>
          <ul aria-label="Design services" className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-medium text-white/55 md:justify-start sm:text-sm">
            <li>Thumbnails & icons</li>
            <li>Logos</li>
            <li>Renders</li>
          </ul>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <a
              href="https://discord.com/users/959335281134297179"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full bg-[var(--site-accent)] px-6 py-3 text-sm font-medium text-[var(--site-accent-foreground)] transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <MessageCircle className="size-[18px]" aria-hidden="true" />
              Message Me
            </a>
            <a
              href={COMMISSIONS_SERVER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full border border-[var(--site-outline-strong)] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[var(--site-panel-strong)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <Image src="/images/discord-mark.png" alt="" aria-hidden="true" width={18} height={18} className="discord-mark size-[18px] object-contain brightness-0 invert" />
              Commissions Server
            </a>
          </div>
        </div>
      </div>
      <div className="winter-hero-gifts" aria-hidden="true">
        <Gift className="winter-gift winter-gift--red" />
        <Gift className="winter-gift winter-gift--green" />
        <TreePine className="winter-gift-tree" />
      </div>
    </section>
  )
}
