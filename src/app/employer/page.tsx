"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { employerApi } from "@/lib/api";
import { 
  Briefcase, FileText, Eye, TrendingUp, 
  CheckCircle2, Clock, XCircle, ArrowUpRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

export default function EmployerDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Check if employer profile exists
      const profileResponse = await employerApi.getProfile();
      if (profileResponse.success) {
        setHasProfile(true);
      }

      // Load stats (if endpoint exists)
      try {
        const statsResponse = await employerApi.getDashboardStats();
        if (statsResponse.success && statsResponse.data?.data) {
          setStats(statsResponse.data.data);
        }
      } catch (error) {
        // Stats endpoint might not exist yet
        console.log('Stats endpoint not available');
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-green-600 border-r-transparent"></div>
        </div>
      </div>
    );
  }

  if (!hasProfile) {
    return (
      <div className="p-8">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Thiết lập hồ sơ nhà tuyển dụng</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-6">
              Bạn cần hoàn thiện thông tin nhà tuyển dụng trước khi sử dụng các tính năng.
            </p>
            <Link href="/employer/setup">
              <Button>
                Bắt đầu thiết lập
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const StatCard = ({ 
    title, 
    value, 
    change, 
    icon: Icon, 
    color = "green",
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
      green: "bg-green-50 text-green-600",
      blue: "bg-blue-50 text-blue-600",
      purple: "bg-purple-50 text-purple-600",
      orange: "bg-orange-50 text-orange-600",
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
              <ArrowUpRight className="h-3 w-3 mr-1" />
              {Math.abs(change)}% so với tháng trước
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
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Tổng quan hoạt động tuyển dụng</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Tổng số Jobs"
          value={stats?.total_jobs || 0}
          icon={Briefcase}
          color="green"
          href="/employer/jobs"
        />
        <StatCard
          title="Ứng tuyển"
          value={stats?.total_applications || 0}
          icon={FileText}
          color="blue"
          href="/employer/applications"
        />
        <StatCard
          title="Đang chờ xem xét"
          value={stats?.pending_applications || 0}
          icon={Clock}
          color="orange"
          href="/employer/applications?status=pending"
        />
        <StatCard
          title="Đã chấp nhận"
          value={stats?.accepted_applications || 0}
          icon={CheckCircle2}
          color="purple"
          href="/employer/applications?status=accepted"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Thao tác nhanh</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Link href="/employer/jobs/create">
                <Button className="w-full justify-start">
                  <Briefcase className="h-4 w-4 mr-2" />
                  Đăng tin tuyển dụng mới
                </Button>
              </Link>
              <Link href="/employer/jobs">
                <Button variant="outline" className="w-full justify-start">
                  <Eye className="h-4 w-4 mr-2" />
                  Xem tất cả jobs
                </Button>
              </Link>
              <Link href="/employer/applications">
                <Button variant="outline" className="w-full justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  Xem ứng tuyển
                </Button>
              </Link>
              <Link href="/employer/company">
                <Button variant="outline" className="w-full justify-start">
                  <Briefcase className="h-4 w-4 mr-2" />
                  Quản lý thông tin công ty
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Thống kê chi tiết</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">Jobs đã publish</span>
                </div>
                <span className="font-bold text-green-600">{stats?.published_jobs || 0}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-gray-600" />
                  <span className="text-sm font-medium">Jobs bản nháp</span>
                </div>
                <span className="font-bold text-gray-600">{stats?.draft_jobs || 0}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">Tổng lượt xem</span>
                </div>
                <span className="font-bold text-blue-600">{stats?.total_views || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


