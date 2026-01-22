import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { Bell, Camera, DollarSign, FileText, ImagePlus, Plus, Search, Video } from 'lucide-react'
import { useAuthStore } from '@domains/auth/stores/useAuthStore'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@shared/components/ui/dropdown-menu'

const navLinks = [
  { href: '/discover', label: 'Discover' },
  { href: '/editorial', label: 'Editorial' },
  { href: '/pricing', label: 'Pricing' },
]

type SiteHeaderProps = {
  variant?: 'default' | 'landing'
}

export const SiteHeader = ({ variant = 'default' }: SiteHeaderProps) => {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const desktopInputRef = useRef<HTMLInputElement>(null)
  const mobileInputRef = useRef<HTMLInputElement>(null)
  const sidebarPrefixes = [
    '/homepage',
    '/messages',
    '/portfolio',
    '/custom-website',
    '/events',
    '/inventory',
    '/artist-management',
    '/contact-management',
    '/marketing-email',
    '/private-views',
    '/promotions',
    '/refer-and-earn',
    '/manage-plan',
    '/sales/records',
    '/sales/transactions',
    '/profile',
  ]

  // Check if current route is a moment detail page
  const isMomentDetailPage = router.pathname === '/profile/[username]/moments/[id]'
  const authRoutes = ['/login', '/sign-up', '/forgot-password', '/reset-password']
  const marketingRoutes = ['/', '/discover', '/editorial', '/pricing']
  const isAuthRoute = authRoutes.includes(router.pathname) || router.pathname.startsWith('/auth')
  const isMarketingRoute = marketingRoutes.includes(router.pathname)
  const borderedHeaderRoutes = ['/discover']
  const shouldForceHeaderBorder = borderedHeaderRoutes.includes(router.pathname)
  const isEditorialPage = router.pathname === '/editorial'
  const isPricingPage = router.pathname === '/pricing'
  const isTransparentHeaderPage = isEditorialPage || isPricingPage
  const shouldShowSearch = sidebarPrefixes.some(
    (prefix) => router.asPath === prefix || router.asPath.startsWith(`${prefix}/`),
  )
  const isSearchVisible = shouldShowSearch && isSearchOpen
  const isLandingVariant = variant === 'landing'

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    if (!isSearchOpen) {
      return
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSearchOpen])

  useEffect(() => {
    if (!isSearchOpen) {
      return
    }

    const isMobile = window.matchMedia('(max-width: 767px)').matches
    const targetInput = isMobile ? mobileInputRef.current : desktopInputRef.current
    targetInput?.focus()
  }, [isSearchOpen])

  // Transparent header pages (Editorial & Pricing) - transparent at top, white when scrolled
  const getTransparentHeaderClasses = () => {
    if (!isTransparentHeaderPage) return ''
    if (isScrolled) {
      return 'bg-white border-b border-slate-200 shadow-sm backdrop-blur-none'
    }
    // Completely transparent at top
    return 'bg-transparent! border-transparent shadow-none backdrop-blur-none'
  }

  // Marketing header class for non-landing, non-editorial, non-auth routes
  const marketingHeaderClass =
    isScrolled || isMomentDetailPage
      ? 'bg-white border-b border-slate-200 shadow-sm'
      : isMarketingRoute
        ? shouldForceHeaderBorder
          ? 'bg-white border-b border-slate-200 shadow-[0_4px_12px_rgba(15,23,42,0.08)]'
          : 'bg-transparent border-b border-transparent'
        : 'bg-white/70 border-b border-white/40 shadow-[0_6px_20px_rgba(15,23,42,0.06)]'

  const headerClasses = [
    'sticky top-0 z-50 transition-all duration-300',
    isLandingVariant
      ? isScrolled
        ? 'bg-black border-b border-white/10 text-white shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
        : 'bg-transparent border-b border-transparent text-white'
      : isAuthRoute
        ? 'bg-transparent border-b border-transparent shadow-none backdrop-blur-none'
        : 'backdrop-blur-2xl backdrop-saturate-150',
    !isLandingVariant &&
      !isAuthRoute &&
      (isTransparentHeaderPage ? getTransparentHeaderClasses() : marketingHeaderClass),
  ]
    .filter(Boolean)
    .join(' ')

  const desktopSearchClasses = [
    'hidden md:flex items-center overflow-hidden transition-all duration-300',
    isSearchVisible ? 'ml-3 w-[360px] opacity-100' : 'ml-0 w-0 opacity-0 pointer-events-none',
  ].join(' ')

  const mobileSearchClasses = [
    'md:hidden overflow-hidden transition-all duration-300',
    isSearchVisible ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0 pointer-events-none',
  ].join(' ')
  const profileHandle = user?.username ?? user?.email ?? 'profile'
  const profileLabel = user?.username ?? user?.email ?? 'user'
  const avatarUrl = user?.avatarUrl ?? '/images/logo-dark-mode.png'
  const useWhiteNav = isLandingVariant || isAuthRoute || (isTransparentHeaderPage && !isScrolled)
  const logoSrc = useWhiteNav
    ? '/images/logo/logo-and-text-dark-mode.png'
    : '/images/logo/logo-and-text-light-mode.png'
  const createMenuItems = [
    {
      title: 'Upload inventory',
      description: 'Supports GIF, PNG, JPG, JPEG, HEIC',
      href: '/artworks/upload',
      icon: ImagePlus,
    },
    {
      title: 'Post a Moment',
      description:
        "Videos of your thoughts, comments, or anything you'd like to share. These will appear in your profile and the feed",
      href: `/profile/${profileHandle}/moments`,
      icon: Video,
    },
    {
      title: 'Create an Invoice',
      description: 'Easily create and send invoices for your artwork sales',
      href: '/sales/records',
      icon: FileText,
    },
  ]

  return (
    <header
      className={headerClasses}
      style={{
        fontFamily: '"ABC Monument Grotesk", "Segoe UI", Tahoma, sans-serif',
      }}
    >
      <div className="mx-auto flex min-h-20 w-full flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-4 lg:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-6">
          <Link href="/" className="flex items-center">
            <Image
              src={logoSrc}
              alt="Artium"
              width={140}
              height={36}
              className="h-7 w-auto sm:h-8"
              priority
            />
          </Link>
          <nav className="flex flex-wrap items-center gap-6 text-[14px]! font-semibold tracking-[0.2em] uppercase sm:gap-8 sm:text-xs">
            {navLinks.map((link) => {
              const isActive = router.pathname === link.href
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-4 py-2 transition-colors ${
                    useWhiteNav
                      ? isActive
                        ? 'text-white'
                        : 'text-white/70 hover:bg-white/20 hover:text-white'
                      : isActive
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
          {shouldShowSearch ? (
            <>
              {!isSearchVisible ? (
                <button
                  type="button"
                  aria-label="Toggle search"
                  aria-expanded={isSearchVisible}
                  onClick={() => setIsSearchOpen(true)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white/80 text-slate-700 shadow-sm transition hover:border-slate-300 hover:text-slate-900"
                >
                  <Search className="h-4 w-4" />
                </button>
              ) : null}
              <div className={desktopSearchClasses}>
                <div className="flex h-11 w-full items-center gap-3 rounded-full border border-slate-200 bg-white/90 px-4 text-sm text-slate-900 shadow-sm focus-within:border-slate-300 focus-within:ring-2 focus-within:ring-slate-200">
                  <button
                    type="button"
                    aria-label="Close search"
                    onClick={() => setIsSearchOpen(false)}
                    className="text-slate-500 transition hover:text-slate-700"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                  <input
                    ref={desktopInputRef}
                    type="text"
                    placeholder='Try "Dreamy" artworks'
                    inputMode="search"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    className="h-full flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Visual search"
                    className="text-slate-500 transition hover:text-slate-700"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          ) : null}
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-[16px] font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                <DollarSign className="h-4 w-4" />
                Quick Sell
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Create"
                    className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border shadow-sm transition ${
                      isLandingVariant
                        ? 'border-white/20 bg-transparent text-white hover:border-white/30 hover:bg-white/10'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="center"
                  sideOffset={12}
                  className="w-[320px] max-w-[calc(100vw-2rem)] rounded-3xl! border border-slate-200 bg-white p-3 shadow-[0_24px_60px_rgba(15,23,42,0.12)] sm:w-[360px]"
                >
                  <div className="flex flex-col gap-3">
                    {createMenuItems.map((item) => {
                      const Icon = item.icon
                      return (
                        <DropdownMenuItem
                          key={item.title}
                          onSelect={() => router.push(item.href)}
                          className="flex w-full cursor-pointer items-start gap-4 rounded-2xl! border border-slate-200/80 bg-white px-4 py-3 text-left text-slate-900 shadow-sm transition hover:border-slate-300 hover:bg-slate-50/60 hover:shadow-md focus:bg-white"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="flex flex-col gap-1">
                            <span className="text-base leading-tight font-semibold text-slate-900">
                              {item.title}
                            </span>
                            <span className="text-sm leading-snug text-slate-500">
                              {item.description}
                            </span>
                          </span>
                        </DropdownMenuItem>
                      )
                    })}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
              <button
                type="button"
                aria-label="Notifications"
                className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border shadow-sm transition ${
                  isLandingVariant
                    ? 'border-white/20 bg-transparent text-white hover:border-white/30 hover:bg-white/10'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <Bell className="h-4 w-4" />
              </button>
              <Link
                href={`/profile/${profileHandle}`}
                className={`hidden cursor-pointer items-center gap-2 text-base font-semibold sm:inline-flex ${
                  isLandingVariant ? 'text-white' : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <span>@{profileLabel}</span>
                <Image
                  src={avatarUrl}
                  alt={profileLabel}
                  width={40}
                  height={40}
                  className={`h-10 w-10 rounded-full object-cover ${
                    isLandingVariant ? 'border border-white/30' : 'border border-slate-200'
                  }`}
                />
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  router.push('/login')
                }}
                className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition ${
                  isLandingVariant
                    ? 'border border-white/20 bg-transparent text-white hover:border-white/30 hover:bg-white/10'
                    : 'border border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  router.push('/')
                }}
                className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm transition ${
                  isLandingVariant
                    ? 'bg-white text-black hover:bg-white/90'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </div>
      {shouldShowSearch ? (
        <div className={mobileSearchClasses}>
          <div className="px-6 pb-4 sm:px-8 lg:px-12">
            <div className="flex h-11 w-full items-center gap-3 rounded-full border border-slate-200 bg-white/90 px-4 text-sm text-slate-900 shadow-sm focus-within:border-slate-300 focus-within:ring-2 focus-within:ring-slate-200">
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setIsSearchOpen(false)}
                className="text-slate-500 transition hover:text-slate-700"
              >
                <Search className="h-4 w-4" />
              </button>
              <input
                ref={mobileInputRef}
                type="text"
                placeholder='Try "Dreamy" artworks'
                inputMode="search"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                className="h-full flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                aria-label="Visual search"
                className="text-slate-500 transition hover:text-slate-700"
              >
                <Camera className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}
