"use client";

import { useEffect, useState } from "react";
import { employerApi } from "@/lib/api";
import { cvApi } from "@/lib/api/cv";
import { getFileUrl } from "@/lib/api/config";
import { useToast } from "@/components/providers/ToastProvider";
import { 
  FileText, Search, Clock, CheckCircle2, XCircle, User, Briefcase, Eye, Download, File, 
  Filter, Calendar, TrendingUp, Users, MessageSquare, FileDown, MoreVertical, Edit2,
  CheckSquare, Square, Send, Bot
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";
import AISearchCandidates from "@/components/AISearchCandidates";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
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
  cv?: {
    id: number;
    title: string;
    cv_data?: any;
  };
}

interface Stats {
  total: number;
  pending: number;
  reviewing: number;
  shortlisted: number;
  rejected: number;
  accepted: number;
}

export default function EmployerApplicationsPage() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  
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
  
  // Modals
  const [selectedCV, setSelectedCV] = useState<{ cv: any; application: Application } | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [notesDialogOpen, setNotesDialogOpen] = useState(false);
  const [notesText, setNotesText] = useState("");
  const [loadingCV, setLoadingCV] = useState(false);
  const [bulkActionDialogOpen, setBulkActionDialogOpen] = useState(false);
  const [bulkAction, setBulkAction] = useState("");

  useEffect(() => {
    loadApplications();
    loadStats();
    loadJobs();
  }, [page, statusFilter, jobFilter, searchQuery, dateFrom, dateTo, sortBy, sortOrder]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const response = await employerApi.getAllApplications({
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
      console.log('Applications response:', response);
      if (response.success && response.data) {
        setApplications(response.data.applications || []);
        setTotalPages(response.data.pagination?.pages || 1);
        setTotal(response.data.pagination?.total || 0);
        if (response.data.stats) {
          setStats(response.data.stats);
        }
        if (response.data.jobs) {
          setJobs(response.data.jobs);
        }
      } else {
        console.error('Failed to load applications:', response.message);
        showToast.error(response.message || 'Lỗi khi tải danh sách ứng tuyển');
      }
    } catch (error) {
      console.error('Error loading applications:', error);
      showToast.error('Lỗi khi tải danh sách ứng tuyển');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await employerApi.getApplicationsStats();
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadJobs = async () => {
    try {
      const response = await employerApi.getMyJobs({ per_page: 100 });
      if (response.success && response.data?.jobs) {
        setJobs(response.data.jobs);
      }
    } catch (error) {
      console.error('Error loading jobs:', error);
    }
  };

  const handleStatusChange = async (applicationId: number, newStatus: string) => {
    try {
      const response = await employerApi.updateApplicationStatus(applicationId, newStatus);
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
      console.error('Error updating status:', error);
      showToast.error('Lỗi khi cập nhật trạng thái: ' + (error.message || 'Unknown error'));
    }
  };

  const handleViewCV = async (application: Application) => {
    if (!application.cv_id) {
      showToast.error('Ứng viên chưa đính kèm CV');
      return;
    }

    setLoadingCV(true);
    try {
      const response = await employerApi.getApplicationCV(application.id);
      if (response.success && response.data) {
        setSelectedCV({ 
          cv: response.data, 
          application 
        });
      } else {
        // Fallback to old method
        const cvResponse = await cvApi.getCV(application.cv_id);
        if (cvResponse.success && cvResponse.data) {
          setSelectedCV({ cv: cvResponse.data, application });
        } else {
          showToast.error(response.message || 'Không thể tải CV');
        }
      }
    } catch (error: any) {
      console.error('Error loading CV:', error);
      showToast.error(error.message || 'Lỗi khi tải CV');
    } finally {
      setLoadingCV(false);
    }
  };

  const handleViewDetail = async (application: Application) => {
    try {
      const response = await employerApi.getApplicationDetail(application.id);
      if (response.success && response.data) {
        setSelectedApplication(response.data.application);
        setNotesText(response.data.application.notes || "");
        setNotesDialogOpen(true);
      }
    } catch (error: any) {
      console.error('Error loading detail:', error);
      showToast.error('Lỗi khi tải chi tiết');
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedApplication) return;
    try {
      const response = await employerApi.updateApplicationNotes(selectedApplication.id, notesText);
      if (response.success) {
        showToast.success('Đã lưu ghi chú');
        setNotesDialogOpen(false);
        await loadApplications();
      } else {
        showToast.error(response.message || 'Lỗi khi lưu ghi chú');
      }
    } catch (error: any) {
      showToast.error('Lỗi khi lưu ghi chú: ' + (error.message || 'Unknown error'));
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
    try {
      const response = await employerApi.bulkActionApplications(selectedApplications, bulkAction);
      if (response.success) {
        const actionLabels: { [key: string]: string } = {
          shortlist: 'Đã chọn',
          reject: 'Đã từ chối',
          accept: 'Đã chấp nhận',
          review: 'Đang xem xét',
          reset: 'Đặt lại',
        };
        showToast.success(response.message || `Đã ${actionLabels[bulkAction] || bulkAction} ${selectedApplications.length} ứng viên`);
        setSelectedApplications([]);
        setSelectAll(false);
        setBulkActionDialogOpen(false);
        await loadApplications();
        await loadStats();
      } else {
        showToast.error(response.message || 'Lỗi khi thực hiện hành động');
      }
    } catch (error: any) {
      showToast.error('Lỗi: ' + (error.message || 'Unknown error'));
    }
  };

  const handleExport = async () => {
    try {
      const blob = await employerApi.exportApplications({
        status: statusFilter || undefined,
        job_id: jobFilter,
      });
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
        icon: Eye,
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Quản lý Ứng tuyển</h1>
        <p className="text-gray-600">Xem và quản lý các đơn ứng tuyển ({total} ứng viên)</p>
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
                  <p className="text-2xl font-bold text-blue-600">{stats.reviewing}</p>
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
                  <p className="text-2xl font-bold text-purple-600">{stats.shortlisted}</p>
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

      {/* AI Search Candidates Component */}
      <div className="mb-8">
        <AISearchCandidates />
      </div>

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
            <Select value={jobFilter?.toString() || "all"} onValueChange={(v) => { setJobFilter(v === "all" ? undefined : parseInt(v)); setPage(1); }}>
              <SelectTrigger>
                <SelectValue placeholder="Việc làm" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả việc làm</SelectItem>
                {jobs.map(job => (
                  <SelectItem key={job.id} value={job.id.toString()}>
                    {job.title} ({job.applications_count || 0})
                  </SelectItem>
                ))}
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
            <div className="flex items-end gap-2">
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
              <Button onClick={handleExport}>
                <FileDown className="h-4 w-4 mr-2" />
                Xuất CSV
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
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("shortlist")}>
                  Đã chọn
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("accept")}>
                  Chấp nhận
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("reject")}>
                  Từ chối
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleBulkAction("review")}>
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
            <CardTitle>Tổng số: {total} ứng tuyển</CardTitle>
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
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-green-600 border-r-transparent"></div>
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Không có ứng tuyển nào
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
                          <div className="mt-3 flex gap-2 flex-wrap">
                            {application.cv_id && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewCV(application)}
                                disabled={loadingCV}
                              >
                                <File className="h-4 w-4 mr-2" />
                                Xem CV
                              </Button>
                            )}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewDetail(application)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              Chi tiết
                            </Button>
                            {application.job && (
                              <Link href={`/viec-lam/${application.job.slug || application.job.id}`}>
                                <Button variant="outline" size="sm">
                                  <Briefcase className="h-4 w-4 mr-2" />
                                  Xem job
                                </Button>
                              </Link>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="ml-4">
                        <Select
                          value={application.status}
                          onValueChange={(value) => handleStatusChange(application.id, value)}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Đang chờ</SelectItem>
                            <SelectItem value="reviewing">Đang xem xét</SelectItem>
                            <SelectItem value="shortlisted">Đã chọn</SelectItem>
                            <SelectItem value="accepted">Đã chấp nhận</SelectItem>
                            <SelectItem value="rejected">Đã từ chối</SelectItem>
                          </SelectContent>
                        </Select>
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

      {/* CV View Dialog */}
      {selectedCV && (
        <Dialog open={!!selectedCV} onOpenChange={() => setSelectedCV(null)}>
          <DialogContent className="max-w-5xl max-h-[90vh]">
            <DialogHeader>
              <DialogTitle>
                CV của {selectedCV.application.user?.full_name || 'Ứng viên'}
              </DialogTitle>
              <DialogDescription>
                Ứng tuyển cho: {selectedCV.application.job?.title || 'N/A'}
              </DialogDescription>
            </DialogHeader>
            <div className="overflow-y-auto max-h-[70vh]">
              {loadingCV ? (
                <div className="text-center py-12">
                  <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                  <p className="mt-4 text-gray-600">Đang tải CV...</p>
                </div>
              ) : (
                (() => {
                  const cvData = selectedCV.cv.cv_data || selectedCV.cv.data?.cv_data;
                  const fileUrl = cvData?.file_url || cvData?.cv_file_url || selectedCV.cv.file_url;
                  
                  if (fileUrl) {
                    return (
                      <div className="space-y-4">
                        <div className="flex justify-end">
                          <Button
                            variant="outline"
                            onClick={() => {
                              const url = getFileUrl(fileUrl);
                              window.open(url, '_blank');
                            }}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Tải CV
                          </Button>
                        </div>
                        <iframe
                          src={getFileUrl(fileUrl)}
                          className="w-full h-[60vh] border rounded-lg"
                          title="CV Preview"
                        />
                      </div>
                    );
                  } else if (cvData) {
                    return (
                      <div className="bg-gray-50 p-6 rounded-lg border">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold">{selectedCV.cv.title || 'CV'}</h3>
                          <Badge variant="outline">CV Builder</Badge>
                        </div>
                        <div className="bg-white p-4 rounded border text-sm text-gray-600">
                          <p className="mb-2">CV này được tạo từ CV Builder.</p>
                          <p>Để xem đầy đủ, vui lòng yêu cầu ứng viên export CV dưới dạng PDF.</p>
                        </div>
                      </div>
                    );
                  } else {
                    return (
                      <div className="text-center py-12 text-gray-500">
                        <File className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                        <p>CV không có dữ liệu</p>
                      </div>
                    );
                  }
                })()
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Notes Dialog */}
      <Dialog open={notesDialogOpen} onOpenChange={setNotesDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chi tiết ứng viên</DialogTitle>
            <DialogDescription>
              {selectedApplication?.user?.full_name || 'N/A'} - {selectedApplication?.job?.title || 'N/A'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Ghi chú</label>
              <Textarea
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="Thêm ghi chú về ứng viên..."
                rows={6}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setNotesDialogOpen(false)}>
                Hủy
              </Button>
              <Button onClick={handleSaveNotes}>
                Lưu
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Action Dialog */}
      <AlertDialog open={bulkActionDialogOpen} onOpenChange={setBulkActionDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận hành động</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn {bulkAction === 'shortlist' ? 'chọn' : 
                bulkAction === 'accept' ? 'chấp nhận' :
                bulkAction === 'reject' ? 'từ chối' :
                bulkAction === 'review' ? 'xem xét' : 'thực hiện'} {selectedApplications.length} ứng viên đã chọn?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={confirmBulkAction}>
              Xác nhận
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
