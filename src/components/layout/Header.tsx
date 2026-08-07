'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Icon from '@/components/ui/Icon'

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  {
    label: 'About',
    children: [
      { label: 'Aims & Scope', href: '/about/aims-and-scope' },
      { label: 'Editorial Board', href: '/about/editorial-board' },
    ],
  },
  {
    label: 'Articles',
    children: [
      { label: 'Current Issue', href: '/articles/current' },
      { label: 'Archive', href: '/articles/archive' },
      { label: 'First Online', href: '/articles/first-online' },
    ],
  },
  {
    label: 'Submissions',
    children: [
      { label: 'Author Guidelines', href: '/submissions/guidelines' },
      { label: 'Submit Manuscript', href: '/dashboard/author' },
    ],
  },
]

interface UserProfile {
  full_name: string | null
  role: string | null
  avatar_url: string | null
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const userDropdownRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()

    async function loadUser() {
      try {
        const { data: { user }, error: userError } = await supabase.auth.getUser()
        if (userError || !user) {
          setAuthLoading(false)
          return
        }

        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name, role, avatar_url')
          .eq('id', user.id)
          .single()

        setUserProfile({
          full_name: profile?.full_name ?? null,
          role: profile?.role ?? null,
          avatar_url: profile?.avatar_url ?? null,
        })
      } finally {
        setAuthLoading(false)
      }
    }

    loadUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUserProfile(null)
      } else {
        loadUser()
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Close user dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    setUserProfile(null)
    setUserDropdownOpen(false)
    router.push('/')
    router.refresh()
  }

  const initials = userProfile?.full_name
    ? userProfile.full_name.charAt(0).toUpperCase()
    : '?'

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200">
      {/* Top bar */}
      <div className="bg-[#196842] px-4 py-1.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <p className="text-[11px] text-slate-300 tracking-wide">
            Peer-Reviewed · Open Access · DOI-Registered
          </p>

          <div className="flex items-center gap-4">
            {authLoading ? (
              <span className="text-[11px] text-slate-400">Loading…</span>
            ) : userProfile ? (
              /* ── Authenticated: avatar + dropdown ── */
              <div className="relative" ref={userDropdownRef}>
                <button
                  onClick={() => setUserDropdownOpen((v) => !v)}
                  className="flex items-center gap-2 focus:outline-none"
                  aria-haspopup="true"
                  aria-expanded={userDropdownOpen}
                >
                  {/* Avatar */}
                  <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center shrink-0 border-2 border-[#FEF54B]">
                    {userProfile.avatar_url ? (
                      <Image
                        src={userProfile.avatar_url}
                        alt={userProfile.full_name ?? 'User avatar'}
                        width={28}
                        height={28}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="w-full h-full bg-[#0f4a2e] text-[#FEF54B] text-[10px] font-bold flex items-center justify-center">
                        {initials}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-200 hidden sm:inline max-w-28 truncate">
                    {userProfile.full_name ?? 'My Account'}
                  </span>
                  <Icon name={userDropdownOpen ? 'expand_less' : 'expand_more'} size={14} className="text-slate-300" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-60">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {userProfile.full_name ?? 'User'}
                      </p>
                      {userProfile.role && (
                        <p className="text-[10px] text-slate-500 capitalize mt-0.5">
                          {userProfile.role.replace(/_/g, ' ')}
                        </p>
                      )}
                    </div>
                    <Link
                      href="/dashboard/author"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-[#196842] transition-colors"
                    >
                      <Icon name="dashboard" size={15} />
                      My Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-xs text-slate-700 hover:bg-slate-50 hover:text-[#196842] transition-colors"
                    >
                      <Icon name="manage_accounts" size={15} />
                      My Profile
                    </Link>
                    <div className="border-t border-slate-100 mt-1">
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Icon name="logout" size={15} />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* ── Guest: sign in / register ── */
              <>
                <a
                  href="/auth/login"
                  className="text-[11px] text-[#FEF54B] hover:text-white transition-colors flex items-center gap-1"
                >
                  <Icon name="login" size={14} />
                  Sign In
                </a>
                <a
                  href="/auth/signup"
                  className="text-[11px] text-slate-300 hover:text-white transition-colors"
                >
                  Register
                </a>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <Image
            src="/ku8-logo.webp"
            alt="KU8+ Journal Logo"
            width={36}
            height={36}
            className="rounded-lg object-contain"
            priority
          />
          <div className="hidden sm:block">
            <p className="text-xs font-bold text-[#196842] leading-tight">KU8+</p>
            <p className="text-[10px] text-slate-500 leading-tight max-w-40">
              International Journal of Multidisciplinary Studies
            </p>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((link) =>
            link.children ? (
              <div
                key={link.label}
                className="relative"
                onMouseEnter={() => {
                  setOpenDropdown(link.label)
                }}
                onMouseLeave={(e) => {
                  // Only close if cursor left the entire nav item+dropdown area
                  const related = e.relatedTarget as Node | null
                  if (!e.currentTarget.contains(related)) {
                    setOpenDropdown(null)
                  }
                }}
              >
                <button className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-slate-700 hover:text-[#196842] hover:bg-slate-50 rounded-lg transition-colors">
                  {link.label}
                  <Icon name="expand_more" size={16} />
                </button>
                {openDropdown === link.label && (
                  <div className="absolute top-full left-0 w-52 bg-white border border-slate-200 rounded-xl shadow-lg py-1 z-50"
                       style={{ paddingTop: '8px', marginTop: '-2px' }}>
                    {/* Invisible bridge fills the gap between button and dropdown */}
                    <div className="absolute -top-2 left-0 right-0 h-2" />
                    {link.children.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#196842] transition-colors"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href!}
                className="px-3 py-2 text-sm font-medium text-slate-700 hover:text-[#196842] hover:bg-slate-50 rounded-lg transition-colors"
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard/author"
            className="hidden lg:inline-flex btn-primary text-xs px-4 py-2"
          >
            <Icon name="upload_file" size={16} />
            Submit
          </Link>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-50"
            aria-label="Toggle menu"
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pb-4">
          {NAV_LINKS.map((link) =>
            link.children ? (
              <div key={link.label} className="pt-3">
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  {link.label}
                </p>
                {link.children.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    onClick={() => setMobileOpen(false)}
                    className="block py-2 text-sm text-slate-700 hover:text-[#196842]"
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href!}
                onClick={() => setMobileOpen(false)}
                className="block pt-3 text-sm font-medium text-slate-700 hover:text-[#196842]"
              >
                {link.label}
              </Link>
            )
          )}

          {/* Mobile auth section */}
          <div className="mt-4 pt-4 border-t border-slate-100">
            {userProfile ? (
              <>
                <Link
                  href="/dashboard/author"
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-sm text-slate-700 hover:text-[#196842]"
                >
                  My Dashboard
                </Link>
                <Link
                  href="/dashboard/profile"
                  onClick={() => setMobileOpen(false)}
                  className="block py-2 text-sm text-slate-700 hover:text-[#196842]"
                >
                  My Profile
                </Link>
                <button
                  onClick={handleSignOut}
                  className="block py-2 text-sm text-red-600 hover:text-red-700 text-left w-full"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <a href="/auth/login" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium text-[#196842]">
                  Sign In
                </a>
                <a href="/auth/signup" onClick={() => setMobileOpen(false)} className="block py-2 text-sm text-slate-700">
                  Register
                </a>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
