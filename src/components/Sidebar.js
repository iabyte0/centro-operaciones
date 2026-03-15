'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Calendar, FolderKanban, Brain, FileText } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Kanban', icon: LayoutDashboard },
  { href: '/calendario', label: 'Calendario', icon: Calendar },
  { href: '/proyectos', label: 'Proyectos', icon: FolderKanban },
  { href: '/memorias', label: 'Memorias', icon: Brain },
  { href: '/documentos', label: 'Documentos', icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>Centro de Operaciones</h1>
        <span>Dashboard Local</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || 
            (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        v1.0 — Centro de Operaciones
      </div>
    </aside>
  );
}
