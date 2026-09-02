'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Profile, ROLE_LABELS } from '@/types'
import Icon from '@/components/ui/Icon'

interface NavItem {
  label: string
  href: string
  icon: string
  roles?: string[]
}

const NAV_ITEMS: NavItem[] = [
  { label: 'My Manuscripts', href: '/dashboard/author', icon: 'description', roles: ['author'] },
  { label: 'Submit New', href: '/dashboard/author/submit', icon: 'upload_file', roles: ['author'] },
  { label: 'Review Queue', href: '/dashboard/reviewer', icon: 'rate_review', roles: ['reviewer'] },
  { label: 'Manuscripts', href: '/dashboard/editor', icon: 'folder_open', roles: ['editor_in_chief', 'associate_editor', 'section_editor', 'deputy_editor_in_chief', 'editorial_assistant', 'system_admin'] },
  { label: 'Reviewer Management', href: '/dashboard/editor/reviewers', icon: 'group', roles: ['editor_in_chief', 'deputy_editor_in_chief', 'associate_editor', 'section_editor', 'system_admin'] },
  { label: 'Publications', href: '/dashboard/editor/publications', icon: 'auto_stories', roles: ['editor_in_chief', 'deputy_editor_in_chief', 'editorial_assistant', 'system_admin'] },
  { label: 'User Management', href: '/dashboard/admin/users', icon: 'manage_accounts', roles: ['editor_in_chief', 'deputy_editor_in_chief', 'system_admin'] },
  { label: 'Payments', href: '/dashboard/admin/payments', icon: 'payments', roles: ['editor_in_chief', 'deputy_editor_in_chief', 'system_admin'] },
  { label: 'Site Settings', href: '/dashboard/admin/site-settings', icon: 'settings', roles: ['editor_in_chief', 'deputy_editor_in_chief', 'editorial_assistant', 'system_admin'] },
  { label: 'Editorial Board', href: '/dashboard/admin/editorial-board', icon: 'groups', roles: ['editor_in_chief', 'deputy_editor_in_chief', 'editorial_assistant', 'system_admin'] },
  { label: 'My Profile', href: '/dashboard/profile', icon: 'manage_accounts' },
]

export default function DashboardShell({
  profile,
  children,
}: {
  profile: Profile | null
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const role = profile?.role ?? 'author'
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(role)
  )

  function isActive(href: string) {
    // Exact match for most pages; prefix match only for routes that have children
    if (href === '/dashboard/editor') {
      return pathname === href
    }
    return pathname === href || pathname.startsWith(href + '/')
  }

  const avatarUrl = profile?.avatar_url ?? null
  const initials = profile?.full_name ? profile.full_name.charAt(0).toUpperCase() : '?'

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 bg-white border-r border-slate-200 flex flex-col transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {/* Sidebar header */}
        <div className={`py-4 border-b border-slate-200 flex items-center ${collapsed ? 'justify-center px-3' : 'justify-between px-5'}`}>
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/ku8-logo.webp"
                alt="KU8+ Logo"
                width={32}
                height={32}
                className="rounded-lg object-contain"
              />
              <span className="text-sm font-bold text-[#196842]">Portal</span>
            </Link>
          )}
          {collapsed && (
            <Link href="/">
              <Image
                src="/ku8-logo.webp"
                alt="KU8+ Logo"
                width={28}
                height={28}
                className="rounded-lg object-contain"
              />
            </Link>
          )}
          <div className={`flex items-center gap-1 ${collapsed ? 'mt-0' : ''}`}>
            {/* Collapse toggle — desktop only */}
            <button
              onClick={() => setCollapsed((c) => !c)}
              className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              <Icon name={collapsed ? 'chevron_right' : 'chevron_left'} size={18} />
            </button>
            {/* Mobile close */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-slate-400 hover:text-slate-600"
              aria-label="Close sidebar"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>

        {/* User info */}
        {profile && !collapsed && (
          <div className="px-5 py-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full overflow-hidden bg-[#e8f2ec] flex items-center justify-center shrink-0 border border-slate-200">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={profile.full_name ?? 'Avatar'}
                    width={36}
                    height={36}
                    className="w-full h-full object-cover"
                    unoptimized
                  />
                ) : (
                  <span className="text-sm font-bold text-[#196842]">{initials}</span>
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{profile.full_name || 'User'}</p>
                <p className="text-[10px] text-slate-500 capitalize">{ROLE_LABELS[role as keyof typeof ROLE_LABELS] ?? role.replace(/_/g, ' ')}</p>
              </div>
            </div>
          </div>
        )}
        {/* Collapsed avatar */}
        {profile && collapsed && (
          <div className="flex justify-center py-3 border-b border-slate-200">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-[#e8f2ec] flex items-center justify-center border border-slate-200">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={profile.full_name ?? 'Avatar'}
                  width={32}
                  height={32}
                  className="w-full h-full object-cover"
                  unoptimized
                />
              ) : (
                <span className="text-xs font-bold text-[#196842]">{initials}</span>
              )}
            </div>
          </div>
        )}

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <div className="space-y-1">
            {visibleItems.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    collapsed ? 'justify-center' : ''
                  } ${
                    active
                      ? 'bg-[#196842] text-white'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-[#196842]'
                  }`}
                >
                  <Icon name={item.icon} size={18} className="shrink-0" />
                  {!collapsed && item.label}
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Sign out */}
        <div className="px-3 py-4 border-t border-slate-200">
          {!collapsed && (
            <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
              <Icon name="home" size={18} />
              Public Site
            </Link>
          )}
          {collapsed && (
            <Link href="/" title="Public Site" className="flex justify-center px-3 py-2.5 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors mb-1">
              <Icon name="home" size={18} />
            </Link>
          )}
          <button
            onClick={handleSignOut}
            title={collapsed ? 'Sign Out' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors ${collapsed ? 'justify-center' : ''}`}
          >
            <Icon name="logout" size={18} />
            {!collapsed && 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-slate-50"
            aria-label="Open sidebar"
          >
            <Icon name="menu" size={20} />
          </button>
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-900 capitalize">{ROLE_LABELS[role as keyof typeof ROLE_LABELS] ?? role.replace(/_/g, ' ')} Dashboard</p>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
