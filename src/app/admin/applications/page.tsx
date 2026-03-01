"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { showToast } from "@/lib/toast";
import { 
  FileText, Search, Clock, CheckCircle2, XCircle, User, Briefcase, Eye, Download, File, 
  Filter, Calendar, TrendingUp, Users, FileDown, MoreVertical, CheckSquare, Square
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Loader2 } from "lucide-react";

interface Application {
  id: number;
  job?: {
    id: number;
    title: string;
    slug?: string;
  };
  user?: {
    id: number;
    full_name: string;
    email: string;
    phone?: string;
  };
  status: string;
  cover_letter?: string;
  notes?: string;
  applied_at: string;
  reviewed_at?: string;
  cv_id?: number;
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  
  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [jobFilter, setJobFilter] = useState<number | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState("applied_at");
  const [sortOrder, setSortOrder] = useState("desc");
  
  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  
  // Selection
  const [selectedApplications, setSelectedApplications] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  
  // Actions
  const [actionLoading, setActionLoading] = useState(false);
  const [bulkActionDialogOpen, setBulkActionDialogOpen] = useState(false);
  const [bulkAction, setBulkAction] = useState("");

  useEffect(() => {
    loadApplications();
    loadStats();
  }, [page, statusFilter, jobFilter, searchQuery, dateFrom, dateTo, sortBy, sortOrder]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const response = await adminApi.getApplications({
        page,
        per_page: 20,
        status: statusFilter || undefined,
        job_id: jobFilter,
        search: searchQuery || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        sort_by: sortBy,
        sort_order: sortOrder,
      });
      if (response.success && response.data?.data) {
        setApplications(response.data.data.applications || []);
        setTotalPages(response.data.data.pagination?.pages || 1);
        setTotal(response.data.data.pagination?.total || 0);
      } else {
        showToast.error(response.message || 'Không thể tải danh sách applications');
      }
    } catch (error: any) {
      console.error('Error loading applications:', error);
      showToast.error('Lỗi khi tải danh sách applications: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await adminApi.getDashboardStats();
      if (response.success && response.data?.data) {
        // Calculate stats from applications
        const statsData = response.data.data;
        if (statsData.applications) {
          setStats({
            total: statsData.applications.total || 0,
            pending: statsData.applications.pending || 0,
            reviewing: 0,
            shortlisted: 0,
            rejected: 0,
            accepted: statsData.applications.accepted || 0,
          });
        }
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleUpdateStatus = async (applicationId: number, newStatus: string) => {
    setActionLoading(true);
    try {
      const response = await adminApi.updateApplication(applicationId, { status: newStatus });
      if (response.success) {
        const statusLabels: { [key: string]: string } = {
          pending: 'Đang chờ',
          reviewing: 'Đang xem xét',
          shortlisted: 'Đã chọn',
          accepted: 'Đã chấp nhận',
          rejected: 'Đã từ chối',
        };
        showToast.success(`Đã cập nhật trạng thái thành ${statusLabels[newStatus] || newStatus}`);
        await loadApplications();
        await loadStats();
      } else {
        showToast.error(response.message || 'Lỗi khi cập nhật trạng thái');
      }
    } catch (error: any) {
      console.error('Error updating application status:', error);
      showToast.error('Lỗi khi cập nhật trạng thái: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleBulkAction = async (action: string) => {
    if (selectedApplications.length === 0) {
      showToast.warning("Vui lòng chọn ít nhất một ứng viên");
      return;
    }
    setBulkAction(action);
    setBulkActionDialogOpen(true);
  };

  const confirmBulkAction = async () => {
    setActionLoading(true);
    try {
      // Update each application
      const promises = selectedApplications.map(id => 
        adminApi.updateApplication(id, { status: bulkAction })
      );
      await Promise.all(promises);
      
      const actionLabels: { [key: string]: string } = {
        shortlisted: 'Đã chọn',
        rejected: 'Đã từ chối',
        accepted: 'Đã chấp nhận',
        reviewing: 'Đang xem xét',
        pending: 'Đang chờ',
      };
      showToast.success(`Đã ${actionLabels[bulkAction] || bulkAction} ${selectedApplications.length} ứng viên`);
      setSelectedApplications([]);
      setSelectAll(false);
      setBulkActionDialogOpen(false);
      await loadApplications();
      await loadStats();
    } catch (error: any) {
      showToast.error('Lỗi: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      // Create CSV content
      const headers = ['ID', 'Tên ứng viên', 'Email', 'SĐT', 'Việc làm', 'Trạng thái', 'Ngày ứng tuyển'];
      const rows = applications.map(app => [
        app.id,
        app.user?.full_name || '',
        app.user?.email || '',
        app.user?.phone || '',
        app.job?.title || '',
        app.status,
        new Date(app.applied_at).toLocaleString('vi-VN'),
      ]);
      
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `applications_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      showToast.success('Đã xuất file CSV');
    } catch (error: any) {
      showToast.error('Lỗi khi xuất file: ' + (error.message || 'Unknown error'));
    }
  };

  const toggleSelectApplication = (id: number) => {
    if (selectedApplications.includes(id)) {
      setSelectedApplications(selectedApplications.filter(i => i !== id));
    } else {
      setSelectedApplications([...selectedApplications, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectAll) {
      setSelectedApplications([]);
      setSelectAll(false);
    } else {
      setSelectedApplications(applications.map(a => a.id));
      setSelectAll(true);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: { [key: string]: { label: string; className: string; icon: any } } = {
      pending: {
        label: 'Đang chờ',
        className: 'bg-orange-100 text-orange-700',
        icon: Clock,
      },
      reviewing: {
        label: 'Đang xem xét',
        className: 'bg-blue-100 text-blue-700',
        icon: FileText,
      },
      shortlisted: {
        label: 'Đã chọn',
        className: 'bg-purple-100 text-purple-700',
        icon: CheckCircle2,
      },
      accepted: {
        label: 'Đã chấp nhận',
        className: 'bg-green-100 text-green-700',
        icon: CheckCircle2,
      },
      rejected: {
        label: 'Đã từ chối',
        className: 'bg-red-100 text-red-700',
        icon: XCircle,
      },
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <Badge className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý Applications</h1>
        <p className="text-gray-600">Quản lý tất cả đơn ứng tuyển trong hệ thống ({total} ứng viên)</p>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Tổng số</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Đang chờ</p>
                  <p className="text-2xl font-bold text-orange-600">{stats.pending}</p>
                </div>
                <Clock className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Đang xem xét</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.reviewing || 0}</p>
                </div>
                <Eye className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Đã chọn</p>
                  <p className="text-2xl font-bold text-purple-600">{stats.shortlisted || 0}</p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Đã chấp nhận</p>
                  <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
                </div>
                <CheckCircle2 className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Bộ lọc và tìm kiếm
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Tìm theo tên, email, SĐT..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter || "all"} onValueChange={(v) => { setStatusFilter(v === "all" ? "" : v); setPage(1); }}>
              <SelectTrigger>
                <SelectValue placeholder="Trạng thái" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả trạng thái</SelectItem>
                <SelectItem value="pending">Đang chờ</SelectItem>
                <SelectItem value="reviewing">Đang xem xét</SelectItem>
                <SelectItem value="shortlisted">Đã chọn</SelectItem>
                <SelectItem value="accepted">Đã chấp nhận</SelectItem>
                <SelectItem value="rejected">Đã từ chối</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sắp xếp" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="applied_at">Ngày ứng tuyển</SelectItem>
                <SelectItem value="name">Tên ứng viên</SelectItem>
                <SelectItem value="status">Trạng thái</SelectItem>
                <SelectItem value="job_title">Việc làm</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleExport}>
              <FileDown className="h-4 w-4 mr-2" />
              Xuất CSV
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Từ ngày</label>
              <Input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div>
              <label className="text-sm text-gray-600 mb-1 block">Đến ngày</label>
              <Input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("");
                  setJobFilter(undefined);
                  setDateFrom("");
                  setDateTo("");
                  setSortBy("applied_at");
                  setSortOrder("desc");
                  setPage(1);
                }}
              >
                Xóa bộ lọc
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedApplications.length > 0 && (
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                Đã chọn {selectedApplications.length} ứng viên
              </span>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("shortlisted")}>
                  Đã chọn
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("accepted")}>
                  Chấp nhận
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("rejected")}>
                  Từ chối
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("reviewing")}>
                  Xem xét
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Applications List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Tổng số: {total} applications</CardTitle>
            <div className="flex items-center gap-2">
              <Checkbox
                checked={selectAll}
                onCheckedChange={toggleSelectAll}
              />
              <span className="text-sm text-gray-600">Chọn tất cả</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
              <p className="mt-2 text-gray-600">Đang tải...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Không có đơn ứng tuyển nào
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((application) => (
                <Card key={application.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <Checkbox
                          checked={selectedApplications.includes(application.id)}
                          onCheckedChange={() => toggleSelectApplication(application.id)}
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            {getStatusBadge(application.status)}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                            <div>
                              <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                                <User className="h-4 w-4" />
                                <span className="font-medium">Ứng viên:</span>
                              </div>
                              <div className="text-gray-900 font-medium">
                                {application.user?.full_name || 'N/A'}
                              </div>
                              <div className="text-sm text-gray-500">
                                {application.user?.email || 'N/A'}
                              </div>
                              {application.user?.phone && (
                                <div className="text-sm text-gray-500">
                                  📞 {application.user.phone}
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                                <Briefcase className="h-4 w-4" />
                                <span className="font-medium">Việc làm:</span>
                              </div>
                              {application.job ? (
                                <Link
                                  href={`/viec-lam/${application.job.slug || application.job.id}`}
                                  className="text-blue-600 hover:underline font-medium"
                                >
                                  {application.job.title}
                                </Link>
                              ) : (
                                <span className="text-gray-500">N/A</span>
                              )}
                            </div>
                          </div>
                          {application.cover_letter && (
                            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                              <div className="text-sm text-gray-600 mb-1">Cover Letter:</div>
                              <div className="text-sm text-gray-700 line-clamp-2">
                                {application.cover_letter}
                              </div>
                            </div>
                          )}
                          {application.notes && (
                            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                              <div className="text-sm text-gray-600 mb-1">Ghi chú:</div>
                              <div className="text-sm text-gray-700 line-clamp-2">
                                {application.notes}
                              </div>
                            </div>
                          )}
                          <div className="mt-3 text-sm text-gray-500">
                            Ứng tuyển: {new Date(application.applied_at).toLocaleString('vi-VN')}
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" disabled={actionLoading}>
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {application.status !== 'pending' && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(application.id, 'pending')}>
                                <Clock className="h-4 w-4 mr-2" />
                                Đặt về Đang chờ
                              </DropdownMenuItem>
                            )}
                            {application.status !== 'reviewing' && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(application.id, 'reviewing')}>
                                <FileText className="h-4 w-4 mr-2" />
                                Đặt về Đang xem xét
                              </DropdownMenuItem>
                            )}
                            {application.status !== 'shortlisted' && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(application.id, 'shortlisted')}>
                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                Đặt về Đã chọn
                              </DropdownMenuItem>
                            )}
                            {application.status !== 'accepted' && (
                              <DropdownMenuItem onClick={() => handleUpdateStatus(application.id, 'accepted')}>
                                <CheckCircle2 className="h-4 w-4 mr-2" />
                                Chấp nhận
                              </DropdownMenuItem>
                            )}
                            {application.status !== 'rejected' && (
                              <DropdownMenuItem 
                                onClick={() => handleUpdateStatus(application.id, 'rejected')}
                                className="text-red-600"
                              >
                                <XCircle className="h-4 w-4 mr-2" />
                                Từ chối
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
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

      {/* Bulk Action Dialog */}
      <AlertDialog open={bulkActionDialogOpen} onOpenChange={setBulkActionDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận hành động</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn {bulkAction === 'shortlisted' ? 'chọn' : 
                bulkAction === 'accepted' ? 'chấp nhận' :
                bulkAction === 'rejected' ? 'từ chối' :
                bulkAction === 'reviewing' ? 'xem xét' : 'thực hiện'} {selectedApplications.length} ứng viên đã chọn?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={actionLoading}>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={confirmBulkAction} disabled={actionLoading}>
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Đang xử lý...
                </>
              ) : (
                'Xác nhận'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
