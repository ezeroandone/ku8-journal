'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Profile } from '@/types'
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
  { label: 'Manuscripts', href: '/dashboard/editor', icon: 'folder_open', roles: ['editor_in_chief', 'associate_editor', 'section_editor', 'editorial_assistant', 'system_admin'] },
  { label: 'Reviewer Management', href: '/dashboard/editor/reviewers', icon: 'group', roles: ['editor_in_chief', 'associate_editor', 'section_editor', 'system_admin'] },
  { label: 'Publications', href: '/dashboard/editor/publications', icon: 'auto_stories', roles: ['editor_in_chief', 'editorial_assistant', 'system_admin'] },
  { label: 'User Management', href: '/dashboard/admin/users', icon: 'manage_accounts', roles: ['editor_in_chief', 'system_admin'] },
  { label: 'Site Settings', href: '/dashboard/admin/site-settings', icon: 'settings', roles: ['editor_in_chief', 'editorial_assistant', 'system_admin'] },
  { label: 'Editorial Board', href: '/dashboard/admin/editorial-board', icon: 'groups', roles: ['editor_in_chief', 'editorial_assistant', 'system_admin'] },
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

  return (
    <div className="flex h-screen bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200`}
      >
        {/* Sidebar header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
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
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-slate-400 hover:text-slate-600"
            aria-label="Close sidebar"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {/* User info */}
        {profile && (
          <div className="px-5 py-4 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#e8f2ec] flex items-center justify-center shrink-0">
                <Icon name="person" size={18} className="text-[#196842]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{profile.full_name || 'User'}</p>
                <p className="text-[10px] text-slate-500 capitalize">{role.replace(/_/g, ' ')}</p>
              </div>
            </div>
          </div>
        )}

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <div className="space-y-1">
            {visibleItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#196842] text-white'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-[#196842]'
                  }`}
                >
                  <Icon name={item.icon} size={18} />
                  {item.label}
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Sign out */}
        <div className="px-3 py-4 border-t border-slate-200">
          <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-50 transition-colors">
            <Icon name="home" size={18} />
            Public Site
          </Link>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <Icon name="logout" size={18} />
            Sign Out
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
            <p className="text-sm font-semibold text-slate-900 capitalize">{role.replace(/_/g, ' ')} Dashboard</p>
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
