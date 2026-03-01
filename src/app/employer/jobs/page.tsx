"use client";

import { useEffect, useState } from "react";
import { employerApi } from "@/lib/api";
import {
  Briefcase,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  MoreVertical,
  Copy,
  Pause,
  Play,
  Star,
  AlertCircle,
  Filter,
  Download,
  Upload,
  CheckSquare,
  Square,
  TrendingUp,
  Users,
  FileText,
  Calendar,
  MapPin,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { showToast } from "@/lib/toast";
import { Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Job {
  id: number;
  title: string;
  status: string;
  is_featured: boolean;
  is_urgent: boolean;
  views_count: number;
  applications_count: number;
  created_at: string;
  posted_at?: string;
  expires_at?: string;
  location?: string;
  salary_display?: string;
  company?: { name: string };
}

interface Stats {
  total_jobs: number;
  published_jobs: number;
  draft_jobs: number;
  total_views: number;
  total_applications: number;
}

export default function EmployerJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState("");
  const [urgentFilter, setUrgentFilter] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedJobs, setSelectedJobs] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedJobToDelete, setSelectedJobToDelete] = useState<number | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const [bulkActionType, setBulkActionType] = useState<string>("");

  useEffect(() => {
    loadJobs();
    loadStats();
  }, [page, search, statusFilter, featuredFilter, urgentFilter, sortBy, sortOrder]);

  const loadStats = async () => {
    try {
      const response = await employerApi.getDashboardStats();
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  };

  const loadJobs = async () => {
    setLoading(true);
    try {
      const response = await employerApi.getMyJobs({
        page,
        per_page: 20,
        search: search || undefined,
        status: statusFilter || undefined,
        is_featured: featuredFilter || undefined,
        is_urgent: urgentFilter || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      if (response.success && response.data) {
        setJobs(response.data.jobs || []);
        setTotalPages(response.data.pagination?.pages || 1);
        if (response.data.stats) {
          setStats(response.data.stats);
        }
      }
    } catch (error) {
      console.error("Error loading jobs:", error);
      showToast.error("Không thể tải danh sách jobs");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedJobToDelete) return;
    setActionLoading(true);
    try {
      const response = await employerApi.deleteJob(selectedJobToDelete);
      if (response.success) {
        showToast.success("Đã xóa job thành công");
        setDeleteDialogOpen(false);
        setSelectedJobToDelete(null);
        await loadJobs();
        await loadStats();
      } else {
        showToast.error(response.message || "Không thể xóa job");
      }
    } catch (error: any) {
      console.error('Error deleting job:', error);
      showToast.error("Không thể xóa job: " + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const openDeleteDialog = (jobId: number) => {
    setSelectedJobToDelete(jobId);
    setDeleteDialogOpen(true);
  };

  const handleDuplicate = async (jobId: number) => {
    try {
      const response = await employerApi.duplicateJob(jobId);
      if (response.success) {
        showToast.success("Đã sao chép job thành công");
        loadJobs();
      }
    } catch (error) {
      showToast.error("Không thể sao chép job");
    }
  };

  const handlePause = async (jobId: number) => {
    try {
      const response = await employerApi.pauseJob(jobId);
      if (response.success) {
        showToast.success("Đã tạm dừng job");
        loadJobs();
        loadStats();
      }
    } catch (error) {
      showToast.error("Không thể tạm dừng job");
    }
  };

  const handleResume = async (jobId: number) => {
    try {
      const response = await employerApi.resumeJob(jobId);
      if (response.success) {
        showToast.success("Đã đăng lại job");
        loadJobs();
        loadStats();
      }
    } catch (error) {
      showToast.error("Không thể đăng lại job");
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedJobs.length === 0) {
      showToast.warning("Vui lòng chọn ít nhất một job");
      return;
    }

    if (action === "delete") {
      setBulkActionType(action);
      setBulkDeleteDialogOpen(true);
      return;
    }

    try {
      const response = await employerApi.bulkActionJobs(selectedJobs, action);
      if (response.success) {
        showToast.success(response.message || "Đã thực hiện hành động thành công");
        setSelectedJobs([]);
        setSelectAll(false);
        await loadJobs();
        await loadStats();
      } else {
        showToast.error(response.message || "Không thể thực hiện hành động");
      }
    } catch (error: any) {
      console.error('Error performing action:', error);
      showToast.error("Lỗi: " + (error.message || "Không thể thực hiện hành động"));
    }
  };

  const confirmBulkDelete = async () => {
    if (bulkActionType === "delete") {
      await handleBulkAction("delete");
    }
  };

  const toggleSelectJob = (jobId: number) => {
    if (selectedJobs.includes(jobId)) {
      setSelectedJobs(selectedJobs.filter((id) => id !== jobId));
    } else {
      setSelectedJobs([...selectedJobs, jobId]);
    }
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedJobs([]);
      setSelectAll(false);
    } else {
      setSelectedJobs(jobs.map((job) => job.id));
      setSelectAll(true);
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("vi-VN");
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      published: "default",
      draft: "secondary",
      closed: "outline",
    };
    const labels: Record<string, string> = {
      published: "Đã đăng",
      draft: "Bản nháp",
      closed: "Đã đóng",
    };
    return (
      <Badge variant={variants[status] as any} className="text-xs">
        {labels[status] || status}
      </Badge>
    );
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý tin tuyển dụng</h1>
          <p className="text-gray-600">Quản lý tất cả tin tuyển dụng của bạn</p>
        </div>
        <Link href="/employer/jobs/create">
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus className="h-4 w-4 mr-2" />
            Đăng tin mới
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tổng số tin</p>
                  <p className="text-2xl font-bold">{stats.total_jobs}</p>
                </div>
                <Briefcase className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Đã đăng</p>
                  <p className="text-2xl font-bold text-green-600">{stats.published_jobs}</p>
                </div>
                <FileText className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Lượt xem</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.total_views.toLocaleString()}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Ứng tuyển</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.total_applications}</p>
                </div>
                <Users className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Bản nháp</p>
                  <p className="text-2xl font-bold text-gray-600">{stats.draft_jobs}</p>
                </div>
                <Calendar className="h-8 w-8 text-gray-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters and Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Bộ lọc và tìm kiếm
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Quick Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Tìm kiếm theo tiêu đề, mô tả, địa điểm..."
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter || "all"} onValueChange={(value) => { setStatusFilter(value === "all" ? "" : value); setPage(1); }}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="published">Đã đăng</SelectItem>
                  <SelectItem value="draft">Bản nháp</SelectItem>
                  <SelectItem value="closed">Đã đóng</SelectItem>
                </SelectContent>
              </Select>
              <Select value={featuredFilter || "all"} onValueChange={(value) => { setFeaturedFilter(value === "all" ? "" : value); setPage(1); }}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Nổi bật" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="true">Có</SelectItem>
                  <SelectItem value="false">Không</SelectItem>
                </SelectContent>
              </Select>
              <Select value={urgentFilter || "all"} onValueChange={(value) => { setUrgentFilter(value === "all" ? "" : value); setPage(1); }}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Gấp" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả</SelectItem>
                  <SelectItem value="true">Có</SelectItem>
                  <SelectItem value="false">Không</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">Sắp xếp:</span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="created_at">Ngày tạo</SelectItem>
                <SelectItem value="title">Tiêu đề</SelectItem>
                <SelectItem value="views_count">Lượt xem</SelectItem>
                <SelectItem value="applications_count">Ứng tuyển</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
            >
              {sortOrder === "desc" ? "↓" : "↑"}
            </Button>
          </div>

          {/* Bulk Actions */}
          {selectedJobs.length > 0 && (
            <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <span className="text-sm font-medium text-blue-900">
                Đã chọn {selectedJobs.length} tin
              </span>
              <div className="flex gap-2 ml-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction("publish")}
                >
                  Đăng
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction("unpublish")}
                >
                  Gỡ đăng
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleBulkAction("feature")}
                >
                  Nổi bật
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setBulkActionType("delete");
                    setBulkDeleteDialogOpen(true);
                  }}
                  className="text-red-600"
                >
                  Xóa
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Jobs Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Danh sách tin tuyển dụng</CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                {jobs.length} / {stats?.total_jobs || 0} tin
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-green-600 border-r-transparent"></div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12">
              <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Bạn chưa có tin tuyển dụng nào</p>
              <Link href="/employer/jobs/create">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Đăng tin đầu tiên
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 p-3 bg-gray-50 rounded-lg font-medium text-sm text-gray-700">
                <div className="col-span-1">
                  <Checkbox
                    checked={selectAll}
                    onCheckedChange={toggleSelectAll}
                  />
                </div>
                <div className="col-span-4">Tiêu đề</div>
                <div className="col-span-2">Trạng thái</div>
                <div className="col-span-2">Thống kê</div>
                <div className="col-span-2">Ngày tạo</div>
                <div className="col-span-1">Thao tác</div>
              </div>

              {/* Table Rows */}
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="grid grid-cols-12 gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors items-center"
                >
                  <div className="col-span-1">
                    <Checkbox
                      checked={selectedJobs.includes(job.id)}
                      onCheckedChange={() => toggleSelectJob(job.id)}
                    />
                  </div>
                  <div className="col-span-4">
                    <div className="flex items-start gap-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-1">
                          {job.title}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          {job.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {job.location}
                            </span>
                          )}
                          {job.salary_display && (
                            <span>• {job.salary_display}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          {getStatusBadge(job.status)}
                          {job.is_featured && (
                            <Badge className="bg-purple-100 text-purple-700 text-xs">
                              <Star className="h-3 w-3 mr-1" />
                              Nổi bật
                            </Badge>
                          )}
                          {job.is_urgent && (
                            <Badge className="bg-red-100 text-red-700 text-xs">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              Gấp
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2">
                    {getStatusBadge(job.status)}
                  </div>
                  <div className="col-span-2">
                    <div className="text-sm space-y-1">
                      <div className="flex items-center gap-1 text-gray-600">
                        <Eye className="h-3 w-3" />
                        {job.views_count || 0} lượt xem
                      </div>
                      <div className="flex items-center gap-1 text-gray-600">
                        <Users className="h-3 w-3" />
                        {job.applications_count || 0} ứng tuyển
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <div className="text-sm text-gray-600">
                      <div>{formatDate(job.created_at)}</div>
                      {job.posted_at && (
                        <div className="text-xs text-gray-400">
                          Đăng: {formatDate(job.posted_at)}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="col-span-1">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <Link href={`/viec-lam/${job.slug || job.id}`}>
                          <DropdownMenuItem>
                            <Eye className="h-4 w-4 mr-2" />
                            Xem chi tiết
                          </DropdownMenuItem>
                        </Link>
                        <Link href={`/employer/jobs/edit/${job.id}`}>
                          <DropdownMenuItem>
                            <Edit2 className="h-4 w-4 mr-2" />
                            Chỉnh sửa
                          </DropdownMenuItem>
                        </Link>
                        <DropdownMenuItem onClick={() => handleDuplicate(job.id)}>
                          <Copy className="h-4 w-4 mr-2" />
                          Sao chép
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {job.status === "published" ? (
                          <DropdownMenuItem onClick={() => handlePause(job.id)}>
                            <Pause className="h-4 w-4 mr-2" />
                            Tạm dừng
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => handleResume(job.id)}>
                            <Play className="h-4 w-4 mr-2" />
                            Đăng lại
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => openDeleteDialog(job.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Xóa
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-6">
              <Button
                variant="outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Trước
              </Button>
              <span className="flex items-center px-4 text-sm text-gray-600">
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

      {/* Delete Job Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa tin tuyển dụng</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa tin tuyển dụng này? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={actionLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Đang xóa...
                </>
              ) : (
                "Xóa"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Dialog */}
      <AlertDialog open={bulkDeleteDialogOpen} onOpenChange={setBulkDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa nhiều tin tuyển dụng</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa {selectedJobs.length} tin tuyển dụng đã chọn? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmBulkDelete}
              disabled={actionLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Đang xóa...
                </>
              ) : (
                `Xóa ${selectedJobs.length} tin`
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
