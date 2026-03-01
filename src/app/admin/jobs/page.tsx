"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { showToast } from "@/lib/toast";
import { Briefcase, Search, CheckCircle2, XCircle, Star, MoreVertical, Eye, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

interface Job {
  id: number;
  title: string;
  company?: { name: string };
  status: string;
  is_featured: boolean;
  is_urgent: boolean;
  views_count: number;
  applications_count: number;
  created_at: string;
}

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadJobs();
  }, [page, search, statusFilter]);

  const loadJobs = async () => {
    setLoading(true);
    try {
      const response = await adminApi.getJobs({
        page,
        per_page: 20,
        search: search || undefined,
        status: statusFilter || undefined,
      });
      if (response.success && response.data?.data) {
        setJobs(response.data.data.jobs || []);
        setTotalPages(response.data.data.pagination?.pages || 1);
      } else {
        showToast.error(response.message || 'Không thể tải danh sách jobs');
      }
    } catch (error: any) {
      console.error('Error loading jobs:', error);
      showToast.error('Lỗi khi tải danh sách jobs: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async (jobId: number) => {
    setActionLoading(true);
    try {
      const response = await adminApi.publishJob(jobId);
      if (response.success) {
        showToast.success('Đã publish job thành công');
        await loadJobs();
      } else {
        showToast.error(response.message || 'Lỗi khi publish job');
      }
    } catch (error: any) {
      console.error('Error publishing job:', error);
      showToast.error('Lỗi khi publish job: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnpublish = async (jobId: number) => {
    setActionLoading(true);
    try {
      const response = await adminApi.unpublishJob(jobId);
      if (response.success) {
        showToast.success('Đã unpublish job thành công');
        await loadJobs();
      } else {
        showToast.error(response.message || 'Lỗi khi unpublish job');
      }
    } catch (error: any) {
      console.error('Error unpublishing job:', error);
      showToast.error('Lỗi khi unpublish job: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleFeature = async (jobId: number, featured: boolean) => {
    setActionLoading(true);
    try {
      const response = await adminApi.featureJob(jobId, featured);
      if (response.success) {
        showToast.success(featured ? 'Đã đặt featured thành công' : 'Đã bỏ featured thành công');
        await loadJobs();
      } else {
        showToast.error(response.message || 'Lỗi khi thay đổi trạng thái featured');
      }
    } catch (error: any) {
      console.error('Error featuring job:', error);
      showToast.error('Lỗi khi thay đổi trạng thái featured: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý Jobs</h1>
        <p className="text-gray-600">Quản lý tất cả việc làm trong hệ thống</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Tìm kiếm việc làm..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant={statusFilter === "" ? "default" : "outline"}
                onClick={() => setStatusFilter("")}
              >
                Tất cả
              </Button>
              <Button
                variant={statusFilter === "published" ? "default" : "outline"}
                onClick={() => setStatusFilter("published")}
              >
                Published
              </Button>
              <Button
                variant={statusFilter === "draft" ? "default" : "outline"}
                onClick={() => setStatusFilter("draft")}
              >
                Draft
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Jobs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Tổng số: {jobs.length} jobs</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
              <p className="mt-2 text-gray-600">Đang tải...</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Không có job nào
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left p-4 font-semibold text-gray-700">Job</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Company</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Stats</th>
                    <th className="text-left p-4 font-semibold text-gray-700">Ngày tạo</th>
                    <th className="text-right p-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-4">
                        <div className="font-medium text-gray-900">{job.title}</div>
                        <div className="flex gap-2 mt-1">
                          {job.is_featured && (
                            <Badge className="bg-purple-100 text-purple-700 text-xs">
                              <Star className="h-3 w-3 mr-1" />
                              Featured
                            </Badge>
                          )}
                          {job.is_urgent && (
                            <Badge className="bg-red-100 text-red-700 text-xs">
                              Urgent
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-gray-600">{job.company?.name || 'N/A'}</td>
                      <td className="p-4">
                        <Badge
                          variant={
                            job.status === 'published' ? 'default' :
                            job.status === 'draft' ? 'secondary' : 'outline'
                          }
                        >
                          {job.status}
                        </Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            {job.views_count}
                          </div>
                          <div className="flex items-center gap-1">
                            <Briefcase className="h-4 w-4" />
                            {job.applications_count}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-gray-600 text-sm">
                        {new Date(job.created_at).toLocaleDateString('vi-VN')}
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end gap-2">
                          <Link href={`/admin/jobs/edit/${job.id}`}>
                            <Button variant="outline" size="sm">
                              Sửa
                            </Button>
                          </Link>
                          <Link href={`/viec-lam/${job.slug || job.id}`}>
                            <Button variant="ghost" size="sm">
                              Xem
                            </Button>
                          </Link>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {job.status === 'draft' ? (
                                <DropdownMenuItem onClick={() => handlePublish(job.id)} disabled={actionLoading}>
                                  <CheckCircle2 className="h-4 w-4 mr-2" />
                                  Publish
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleUnpublish(job.id)} disabled={actionLoading}>
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Unpublish
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => handleFeature(job.id, !job.is_featured)} disabled={actionLoading}>
                                <Star className="h-4 w-4 mr-2" />
                                {job.is_featured ? 'Bỏ featured' : 'Đặt featured'}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Trước
              </Button>
              <span className="flex items-center px-4">
                Trang {page} / {totalPages}
              </span>
              <Button
                variant="outline"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Sau
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}



