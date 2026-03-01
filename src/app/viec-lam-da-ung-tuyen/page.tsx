"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { applicationsApi } from "@/lib/api";
import { Briefcase, Clock, CheckCircle2, XCircle, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";

export default function ApplicationsPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/dang-nhap');
        return;
      }
      loadApplications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, isLoading]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const response = await applicationsApi.getApplications();
      console.log('Applications response:', response);
      if (response.success && response.data) {
        setApplications(response.data.applications || []);
      } else {
        console.error('Failed to load applications:', response.message);
      }
    } catch (error) {
      console.error('Error loading applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { className: string; icon: any; label: string }> = {
      pending: { className: "bg-orange-100 text-orange-700", icon: Clock, label: "Đang chờ" },
      reviewing: { className: "bg-blue-100 text-blue-700", icon: Eye, label: "Đang xem xét" },
      shortlisted: { className: "bg-purple-100 text-purple-700", icon: CheckCircle2, label: "Đã chọn" },
      accepted: { className: "bg-green-100 text-green-700", icon: CheckCircle2, label: "Đã chấp nhận" },
      rejected: { className: "bg-red-100 text-red-700", icon: XCircle, label: "Đã từ chối" },
    };
    const variant = variants[status] || variants.pending;
    const Icon = variant.icon;
    return (
      <Badge className={variant.className}>
        <Icon className="h-3 w-3 mr-1" />
        {variant.label}
      </Badge>
    );
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-6">
            <Briefcase className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Việc làm đã ứng tuyển</h1>
              <p className="text-gray-600">Theo dõi trạng thái ứng tuyển của bạn</p>
            </div>
          </div>

          {applications.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Briefcase className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Bạn chưa ứng tuyển việc làm nào</p>
                <Link href="/viec-lam">
                  <Button>Tìm việc làm</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <Card key={app.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-xl font-bold">{app.job?.title || 'N/A'}</h3>
                          {getStatusBadge(app.status)}
                        </div>
                        <p className="text-gray-600 mb-2">{app.job?.company?.name || 'N/A'}</p>
                        <p className="text-sm text-gray-500">
                          Ứng tuyển ngày: {new Date(app.applied_at).toLocaleDateString('vi-VN')}
                        </p>
                        {app.cover_letter && (
                          <p className="mt-3 text-gray-700 line-clamp-2">{app.cover_letter}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {app.job && (
                          <Link href={`/viec-lam/${app.job.slug || app.job.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-2" />
                              Xem job
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

