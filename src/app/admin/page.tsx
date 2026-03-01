"use client";

import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { adminApi, DashboardStats } from "@/lib/api";
import { 
  Users, Building2, Briefcase, FileText, TrendingUp, 
  UserCheck, CheckCircle2, Clock, 
  AlertCircle, ArrowUpRight, ArrowDownRight, Tag
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function AdminDashboard() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated || user?.role !== 'admin') {
        router.push('/');
        return;
      }
      loadStats();
    }
  }, [isAuthenticated, user, isLoading, router]);

  const loadStats = async () => {
    try {
      const response = await adminApi.getDashboardStats();
      if (response.success && response.data) {
        // API returns { success: true, data: { users: {...}, ... } }
        // But our type expects { data: DashboardStats }
        setStats(response.data.data || response.data);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  if (!stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Không thể tải dữ liệu</p>
      </div>
    );
  }

  const StatCard = ({ 
    title, 
    value, 
    change, 
    icon: Icon, 
    color = "blue",
    href 
  }: {
    title: string;
    value: number | string;
    change?: number;
    icon: LucideIcon;
    color?: string;
    href?: string;
  }) => {
    const colorClasses = {
      blue: "bg-blue-50 text-blue-600",
      green: "bg-green-50 text-green-600",
      purple: "bg-purple-50 text-purple-600",
      orange: "bg-orange-50 text-orange-600",
      red: "bg-red-50 text-red-600",
    };

    const content = (
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
          <div className={`p-2 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
            <Icon className="h-4 w-4" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{value.toLocaleString('vi-VN')}</div>
          {change !== undefined && (
            <div className={`text-xs mt-1 flex items-center ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {change >= 0 ? (
                <ArrowUpRight className="h-3 w-3 mr-1" />
              ) : (
                <ArrowDownRight className="h-3 w-3 mr-1" />
              )}
              {Math.abs(change)} tuần này
            </div>
          )}
        </CardContent>
      </Card>
    );

    if (href) {
      return <Link href={href}>{content}</Link>;
    }
    return content;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-1">Quản lý hệ thống TalentAI</p>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="outline">Về trang chủ</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Tổng người dùng"
            value={stats.users.total}
            change={stats.users.new_this_week}
            icon={Users}
            color="blue"
            href="/admin/users"
          />
          <StatCard
            title="Công ty"
            value={stats.companies.total}
            change={stats.companies.new_this_week}
            icon={Building2}
            color="green"
            href="/admin/companies"
          />
          <StatCard
            title="Việc làm"
            value={stats.jobs.total}
            change={stats.jobs.new_this_week}
            icon={Briefcase}
            color="purple"
            href="/admin/jobs"
          />
          <StatCard
            title="Ứng tuyển"
            value={stats.applications.total}
            icon={FileText}
            color="orange"
            href="/admin/applications"
          />
        </div>

        {/* Detailed Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Users Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Thống kê người dùng
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">Đang hoạt động</span>
                  </div>
                  <span className="font-bold text-blue-600">{stats.users.active}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">Đã xác thực</span>
                  </div>
                  <span className="font-bold text-green-600">{stats.users.verified}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium">Nhà tuyển dụng</span>
                  </div>
                  <span className="font-bold text-purple-600">{stats.users.recruiters}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-orange-600" />
                    <span className="text-sm font-medium">Quản trị viên</span>
                  </div>
                  <span className="font-bold text-orange-600">{stats.users.admins}</span>
                </div>
              </div>
              <Link href="/admin/users">
                <Button className="w-full mt-4" variant="outline">
                  Quản lý người dùng
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Companies Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-green-600" />
                Thống kê công ty
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">Đang hoạt động</span>
                  </div>
                  <span className="font-bold text-green-600">{stats.companies.active}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">Đã xác thực</span>
                  </div>
                  <span className="font-bold text-blue-600">{stats.companies.verified}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium">Nổi bật</span>
                  </div>
                  <span className="font-bold text-purple-600">{stats.companies.featured}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <span className="text-sm font-medium">Mới tuần này</span>
                  </div>
                  <span className="font-bold text-orange-600">{stats.companies.new_this_week}</span>
                </div>
              </div>
              <Link href="/admin/companies">
                <Button className="w-full mt-4" variant="outline">
                  Quản lý công ty
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Jobs & Applications Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Jobs Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-purple-600" />
                Thống kê việc làm
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">Đã publish</span>
                  </div>
                  <span className="font-bold text-green-600">{stats.jobs.published}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-gray-600" />
                    <span className="text-sm font-medium">Bản nháp</span>
                  </div>
                  <span className="font-bold text-gray-600">{stats.jobs.draft}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <span className="text-sm font-medium">Hết hạn</span>
                  </div>
                  <span className="font-bold text-red-600">{stats.jobs.expired}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium">Nổi bật</span>
                  </div>
                  <span className="font-bold text-purple-600">{stats.jobs.featured}</span>
                </div>
              </div>
              <Link href="/admin/jobs">
                <Button className="w-full mt-4" variant="outline">
                  Quản lý việc làm
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Applications Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-orange-600" />
                Thống kê ứng tuyển
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <span className="text-sm font-medium">Đang chờ</span>
                  </div>
                  <span className="font-bold text-orange-600">{stats.applications.pending}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">Đã chấp nhận</span>
                  </div>
                  <span className="font-bold text-green-600">{stats.applications.accepted}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">Tổng số</span>
                  </div>
                  <span className="font-bold text-blue-600">{stats.applications.total}</span>
                </div>
              </div>
              <Link href="/admin/applications">
                <Button className="w-full mt-4" variant="outline">
                  Quản lý ứng tuyển
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-blue-600" />
                Hoạt động gần đây (7 ngày)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-medium">Người dùng mới</span>
                  </div>
                  <span className="font-bold text-blue-600">{stats.users.new_this_week}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">Công ty mới</span>
                  </div>
                  <span className="font-bold text-green-600">{stats.companies.new_this_week}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-medium">Việc làm mới</span>
                  </div>
                  <span className="font-bold text-purple-600">{stats.jobs.new_this_week}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Thao tác nhanh</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-3">
                <Link href="/admin/users">
                  <Button variant="outline" className="w-full justify-start">
                    <Users className="h-4 w-4 mr-2" />
                    Quản lý Users
                  </Button>
                </Link>
                <Link href="/admin/companies">
                  <Button variant="outline" className="w-full justify-start">
                    <Building2 className="h-4 w-4 mr-2" />
                    Quản lý Companies
                  </Button>
                </Link>
                <Link href="/admin/jobs">
                  <Button variant="outline" className="w-full justify-start">
                    <Briefcase className="h-4 w-4 mr-2" />
                    Quản lý Jobs
                  </Button>
                </Link>
                <Link href="/admin/applications">
                  <Button variant="outline" className="w-full justify-start">
                    <FileText className="h-4 w-4 mr-2" />
                    Quản lý Applications
                  </Button>
                </Link>
                <Link href="/admin/categories">
                  <Button variant="outline" className="w-full justify-start">
                    <Tag className="h-4 w-4 mr-2" />
                    Categories & Skills
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


