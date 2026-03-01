"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  LayoutDashboard, Briefcase, FileText, Building2, 
  Settings, LogOut, Plus, Menu, X, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function EmployerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/dang-nhap');
        return;
      }
      if (user?.role !== 'recruiter' && user?.role !== 'admin') {
        router.push('/');
        return;
      }
    }
  }, [isAuthenticated, user, isLoading, router]);

  // Auto-close sidebar on mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-green-600 mx-auto" />
          <p className="mt-2 text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || (user?.role !== 'recruiter' && user?.role !== 'admin')) {
    return null;
  }

  const menuItems = [
    { href: '/employer', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/employer/jobs', label: 'Quản lý Jobs', icon: Briefcase },
    { href: '/employer/jobs/create', label: 'Đăng tin tuyển dụng', icon: Plus },
    { href: '/employer/applications', label: 'Ứng tuyển', icon: FileText },
    { href: '/employer/company', label: 'Thông tin công ty', icon: Building2 },
    { href: '/employer/settings', label: 'Cài đặt', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "bg-white border-r border-gray-200 fixed h-screen overflow-y-auto z-50 transition-all duration-300 ease-in-out",
          sidebarOpen ? "w-64 translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-20"
        )}
      >
        <div className="p-4 lg:p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6 lg:mb-8">
            <Link 
              href="/employer" 
              className={cn(
                "flex items-center gap-2 transition-opacity",
                !sidebarOpen && "lg:justify-center"
              )}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Briefcase className="h-6 w-6 text-white" />
              </div>
              {sidebarOpen && (
                <div>
                  <div className="text-lg font-bold text-gray-900 whitespace-nowrap">Nhà Tuyển Dụng</div>
                  {user?.role === 'admin' && (
                    <Badge className="text-xs mt-0.5">Admin</Badge>
                  )}
                </div>
              )}
            </Link>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || 
                (item.href !== '/employer' && pathname?.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors group",
                    isActive
                      ? "bg-green-50 text-green-600 font-medium"
                      : "text-gray-700 hover:bg-gray-50 hover:text-green-600",
                    !sidebarOpen && "lg:justify-center lg:px-2"
                  )}
                  title={!sidebarOpen ? item.label : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {sidebarOpen && (
                    <span className="font-medium whitespace-nowrap text-sm">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer Actions */}
          <div className={cn(
            "mt-8 pt-6 border-t border-gray-200",
            !sidebarOpen && "lg:mt-6"
          )}>
            <Link href="/">
              <Button 
                variant="outline" 
                className={cn(
                  "w-full justify-start",
                  !sidebarOpen && "lg:justify-center lg:px-2"
                )}
                title={!sidebarOpen ? "Về trang chủ" : undefined}
              >
                <Settings className="h-4 w-4 flex-shrink-0" />
                {sidebarOpen && <span className="ml-2">Về trang chủ</span>}
              </Button>
            </Link>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start mt-2 text-red-600 hover:text-red-700 hover:bg-red-50",
                !sidebarOpen && "lg:justify-center lg:px-2"
              )}
              onClick={() => {
                logout();
                router.push('/');
              }}
              title={!sidebarOpen ? "Đăng xuất" : undefined}
            >
              <LogOut className="h-4 w-4 flex-shrink-0" />
              {sidebarOpen && <span className="ml-2">Đăng xuất</span>}
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "flex-1 transition-all duration-300",
        sidebarOpen ? "lg:ml-64" : "lg:ml-20"
      )}>
        {/* Top Bar with Toggle */}
        <div className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 lg:px-6">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu className="h-5 w-5 text-gray-600" />
          </button>
        </div>
        <div className="p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}


