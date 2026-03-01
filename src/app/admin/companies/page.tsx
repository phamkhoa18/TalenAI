"use client";

import { useEffect, useState } from "react";
import { adminApi } from "@/lib/api";
import { showToast } from "@/lib/toast";
import { getFileUrl } from "@/lib/api/config";
import { 
  Building2, Search, CheckCircle2, XCircle, Star, MoreVertical, 
  Loader2, Clock, FileText, MapPin, Phone, Mail, Globe, 
  Eye, X, ExternalLink, Calendar, User
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Company {
  id: number;
  name: string;
  tax_code?: string;
  business_license?: string;
  logo?: string;
  cover_image?: string;
  industry?: string;
  company_size?: string;
  website?: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  province?: string;
  district?: string;
  description?: string;
  about?: string;
  is_verified: boolean;
  is_featured: boolean;
  is_active: boolean;
  verification_status?: 'pending' | 'verified' | 'rejected';
  verified_at?: string;
  total_jobs: number;
  total_views: number;
  created_at: string;
  updated_at?: string;
  employer?: {
    id: number;
    full_name: string;
    company_name: string;
    phone: string;
  };
}

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'verified' | 'rejected'>('all');
  const [featuredFilter, setFeaturedFilter] = useState<boolean | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  useEffect(() => {
    loadCompanies();
  }, [page, search, statusFilter, featuredFilter]);

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const response = await adminApi.getCompanies({
        page,
        per_page: 20,
        search: search || undefined,
        is_verified: statusFilter === 'verified' ? true : statusFilter === 'pending' || statusFilter === 'rejected' ? false : undefined,
        is_featured: featuredFilter !== null ? featuredFilter : undefined,
      });
      if (response.success && response.data) {
        // Backend returns: { success: true, data: { companies: [], pagination: {} } }
        const companiesData = response.data.companies || [];
        const pagination = response.data.pagination;
        
        // Debug: Check logo URLs
        console.log('Companies data:', companiesData.map((c: Company) => ({
          name: c.name,
          logo: c.logo,
          logoUrl: getFileUrl(c.logo)
        })));
        
        // Filter by verification_status if needed
        let filtered = companiesData;
        if (statusFilter === 'pending') {
          filtered = companiesData.filter((c: Company) => c.verification_status === 'pending' || (!c.verification_status && !c.is_verified));
        } else if (statusFilter === 'rejected') {
          filtered = companiesData.filter((c: Company) => c.verification_status === 'rejected');
        } else if (statusFilter === 'verified') {
          filtered = companiesData.filter((c: Company) => c.is_verified && c.verification_status === 'verified');
        }
        setCompanies(filtered);
        setTotalPages(pagination?.pages || 1);
      } else {
        console.error('Error loading companies:', response);
        showToast.error(response.message || 'Không thể tải danh sách công ty');
      }
    } catch (error: any) {
      console.error('Error loading companies:', error);
      showToast.error('Lỗi khi tải danh sách công ty: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (companyId: number) => {
    setActionLoading(true);
    try {
      const response = await adminApi.verifyCompany(companyId);
      if (response.success) {
        showToast.success('Đã xác thực công ty thành công');
        await loadCompanies();
        setShowDetailDialog(false);
      } else {
        showToast.error(response.message || 'Lỗi khi xác thực công ty');
      }
    } catch (error: any) {
      console.error('Error verifying company:', error);
      showToast.error('Lỗi khi xác thực công ty: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (companyId: number) => {
    setActionLoading(true);
    try {
      const response = await adminApi.unverifyCompany(companyId);
      if (response.success) {
        showToast.success('Đã từ chối xác thực công ty');
        await loadCompanies();
        setShowDetailDialog(false);
      } else {
        showToast.error(response.message || 'Lỗi khi từ chối xác thực công ty');
      }
    } catch (error: any) {
      console.error('Error rejecting company:', error);
      showToast.error('Lỗi khi từ chối xác thực công ty: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleFeature = async (companyId: number, featured: boolean) => {
    setActionLoading(true);
    try {
      const response = await adminApi.featureCompany(companyId, featured);
      if (response.success) {
        showToast.success(featured ? 'Đã đặt nổi bật thành công' : 'Đã bỏ nổi bật thành công');
        await loadCompanies();
      } else {
        showToast.error(response.message || 'Lỗi khi thay đổi trạng thái nổi bật');
      }
    } catch (error: any) {
      console.error('Error featuring company:', error);
      showToast.error('Lỗi khi thay đổi trạng thái nổi bật: ' + (error.message || 'Unknown error'));
    } finally {
      setActionLoading(false);
    }
  };

  const openDetailDialog = (company: Company) => {
    setSelectedCompany(company);
    setShowDetailDialog(true);
  };

  const getStatusBadge = (company: Company) => {
    if (company.is_verified && company.verification_status === 'verified') {
      return (
        <Badge className="bg-green-600 text-white">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Đã xác minh
        </Badge>
      );
    }
    if (company.verification_status === 'rejected') {
      return (
        <Badge className="bg-red-600 text-white">
          <XCircle className="h-3 w-3 mr-1" />
          Đã từ chối
        </Badge>
      );
    }
    return (
      <Badge className="bg-yellow-600 text-white">
        <Clock className="h-3 w-3 mr-1" />
        Chờ duyệt
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm border-0 shadow-lg rounded-xl p-4 md:p-6">
          <h1 className="text-xl md:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-2 break-words overflow-hidden">
            Quản lý Công ty
          </h1>
          <p className="text-sm md:text-base text-gray-600 break-words overflow-hidden">Duyệt và quản lý tất cả công ty trong hệ thống</p>
        </div>

        {/* Filters */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 min-w-0">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Tìm kiếm công ty, mã số thuế..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 rounded-lg bg-gray-50/80 focus:bg-white w-full"
                  />
                </div>
              </div>
              <div className="flex gap-2 flex-wrap min-w-0">
                <Button
                  variant={statusFilter === 'all' ? "default" : "outline"}
                  onClick={() => setStatusFilter('all')}
                  className="rounded-lg"
                >
                  Tất cả
                </Button>
                <Button
                  variant={statusFilter === 'pending' ? "default" : "outline"}
                  onClick={() => setStatusFilter('pending')}
                  className="rounded-lg"
                >
                  <Clock className="h-4 w-4 mr-1" />
                  Chờ duyệt
                </Button>
                <Button
                  variant={statusFilter === 'verified' ? "default" : "outline"}
                  onClick={() => setStatusFilter('verified')}
                  className="rounded-lg"
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Đã xác minh
                </Button>
                <Button
                  variant={statusFilter === 'rejected' ? "default" : "outline"}
                  onClick={() => setStatusFilter('rejected')}
                  className="rounded-lg"
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Đã từ chối
                </Button>
                <Button
                  variant={featuredFilter === true ? "default" : "outline"}
                  onClick={() => setFeaturedFilter(featuredFilter === true ? null : true)}
                  className="rounded-lg"
                >
                  <Star className="h-4 w-4 mr-1" />
                  Nổi bật
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Companies Grid */}
        {loading ? (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="py-12">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
                <p className="mt-2 text-gray-600">Đang tải...</p>
              </div>
            </CardContent>
          </Card>
        ) : companies.length === 0 ? (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="py-12">
              <div className="text-center text-gray-500">
                <Building2 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p>Không có công ty nào</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companies.map((company) => (
              <Card 
                key={company.id} 
                className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all cursor-pointer"
                onClick={() => openDetailDialog(company)}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-start gap-2">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      {company.logo ? (
                        <img 
                          src={getFileUrl(company.logo)} 
                          alt={company.name}
                          className="w-12 h-12 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const fallback = target.nextElementSibling as HTMLElement;
                            if (fallback) {
                              fallback.style.display = 'flex';
                            }
                          }}
                        />
                      ) : null}
                      <div 
                        className={`w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 ${company.logo ? 'hidden' : ''}`}
                      >
                        <Building2 className="h-6 w-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0 pr-2">
                        <CardTitle className="text-lg font-semibold text-gray-900 break-words leading-tight">
                          {company.name}
                        </CardTitle>
                        {company.tax_code && (
                          <p className="text-xs text-gray-500 mt-0.5 break-words">MST: {company.tax_code}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex-shrink-0 mt-0.5">
                      {getStatusBadge(company)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 flex-wrap text-sm text-gray-600">
                    {company.industry && (
                      <div className="flex items-center gap-1 min-w-0 flex-shrink-0">
                        <Building2 className="h-4 w-4 flex-shrink-0" />
                        <span className="truncate max-w-[120px]">{company.industry}</span>
                      </div>
                    )}
                    {company.total_jobs > 0 && (
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <FileText className="h-4 w-4 flex-shrink-0" />
                        <span className="whitespace-nowrap">{company.total_jobs} việc làm</span>
                      </div>
                    )}
                  </div>
                  
                  {company.address && (
                    <div className="flex items-start gap-2 text-sm text-gray-600 min-w-0">
                      <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <span className="line-clamp-2 break-words">{company.address}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100 gap-2">
                    <div className="flex items-center gap-2 flex-wrap min-w-0 flex-1">
                      {company.is_featured && (
                        <Badge className="bg-purple-100 text-purple-700 text-xs flex-shrink-0">
                          <Star className="h-3 w-3 mr-1" />
                          Nổi bật
                        </Badge>
                      )}
                      <span className="text-xs text-gray-500 whitespace-nowrap">
                        {new Date(company.created_at).toLocaleDateString('vi-VN')}
                      </span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        openDetailDialog(company);
                      }}
                      className="text-blue-600 hover:text-blue-700 flex-shrink-0"
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">Xem</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="flex justify-center items-center gap-2">
                <Button
                  variant="outline"
                  disabled={page === 1}
                  onClick={() => setPage(page - 1)}
                  className="rounded-lg"
                >
                  Trước
                </Button>
                <span className="px-4 text-sm text-gray-600">
                  Trang {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={page === totalPages}
                  onClick={() => setPage(page + 1)}
                  className="rounded-lg"
                >
                  Sau
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Detail Dialog */}
        <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            {selectedCompany && (
              <>
                <DialogHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                      {selectedCompany.logo ? (
                        <img 
                          src={getFileUrl(selectedCompany.logo)} 
                          alt={selectedCompany.name}
                          className="w-12 h-12 md:w-16 md:h-16 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const fallback = target.nextElementSibling as HTMLElement;
                            if (fallback) {
                              fallback.style.display = 'flex';
                            }
                          }}
                        />
                      ) : null}
                      <div 
                        className={`w-12 h-12 md:w-16 md:h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 ${selectedCompany.logo ? 'hidden' : ''}`}
                      >
                        <Building2 className="h-6 w-6 md:h-8 md:w-8 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <DialogTitle className="text-lg md:text-xl lg:text-2xl font-bold text-gray-900 break-words leading-tight">
                          {selectedCompany.name}
                        </DialogTitle>
                        <DialogDescription className="mt-1 flex-shrink-0">
                          {getStatusBadge(selectedCompany)}
                        </DialogDescription>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowDetailDialog(false)}
                      className="flex-shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </DialogHeader>

                <div className="space-y-6 mt-4">
                  {/* Thông tin cơ bản */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedCompany.tax_code && (
                      <div>
                        <label className="text-sm font-semibold text-gray-700">Mã số thuế</label>
                        <p className="text-sm text-gray-900 mt-1">{selectedCompany.tax_code}</p>
                      </div>
                    )}
                    {selectedCompany.industry && (
                      <div>
                        <label className="text-sm font-semibold text-gray-700">Ngành nghề</label>
                        <p className="text-sm text-gray-900 mt-1">{selectedCompany.industry}</p>
                      </div>
                    )}
                    {selectedCompany.company_size && (
                      <div>
                        <label className="text-sm font-semibold text-gray-700">Quy mô</label>
                        <p className="text-sm text-gray-900 mt-1">{selectedCompany.company_size}</p>
                      </div>
                    )}
                    {selectedCompany.total_jobs !== undefined && (
                      <div>
                        <label className="text-sm font-semibold text-gray-700">Số việc làm</label>
                        <p className="text-sm text-gray-900 mt-1">{selectedCompany.total_jobs}</p>
                      </div>
                    )}
                  </div>

                  {/* Thông tin liên hệ */}
                  <div className="border-t pt-4">
                    <h3 className="font-semibold text-gray-900 mb-3">Thông tin liên hệ</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {selectedCompany.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-900">{selectedCompany.email}</span>
                        </div>
                      )}
                      {selectedCompany.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-gray-400" />
                          <span className="text-sm text-gray-900">{selectedCompany.phone}</span>
                        </div>
                      )}
                      {selectedCompany.website && (
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-gray-400" />
                          <a 
                            href={selectedCompany.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                          >
                            {selectedCompany.website}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                      {selectedCompany.address && (
                        <div className="flex items-start gap-2 md:col-span-2">
                          <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                          <span className="text-sm text-gray-900">{selectedCompany.address}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Giấy phép kinh doanh */}
                  {selectedCompany.business_license && (
                    <div className="border-t pt-4">
                      <h3 className="font-semibold text-gray-900 mb-3">Giấy phép kinh doanh</h3>
                      <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <FileText className="h-8 w-8 text-blue-600" />
                            <div>
                              <p className="font-medium text-gray-900">Đã upload giấy phép kinh doanh</p>
                              <p className="text-xs text-gray-500 mt-0.5">Click để xem file</p>
                            </div>
                          </div>
                          <a
                            href={getFileUrl(selectedCompany.business_license)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700"
                          >
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4 mr-2" />
                              Xem file
                            </Button>
                          </a>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Mô tả */}
                  {selectedCompany.description && (
                    <div className="border-t pt-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Mô tả</h3>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{selectedCompany.description}</p>
                    </div>
                  )}

                  {/* Thông tin nhà tuyển dụng */}
                  {selectedCompany.employer && (
                    <div className="border-t pt-4">
                      <h3 className="font-semibold text-gray-900 mb-3">Thông tin nhà tuyển dụng</h3>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{selectedCompany.employer.full_name}</span>
                        {selectedCompany.employer.phone && (
                          <>
                            <span className="text-gray-400">•</span>
                            <span className="text-sm text-gray-600">{selectedCompany.employer.phone}</span>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Thông tin thời gian */}
                  <div className="border-t pt-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <label className="text-gray-500">Ngày tạo</label>
                        <p className="text-gray-900 mt-1">
                          {new Date(selectedCompany.created_at).toLocaleString('vi-VN')}
                        </p>
                      </div>
                      {selectedCompany.verified_at && (
                        <div>
                          <label className="text-gray-500">Ngày xác minh</label>
                          <p className="text-gray-900 mt-1">
                            {new Date(selectedCompany.verified_at).toLocaleString('vi-VN')}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <DialogFooter className="flex gap-2 sm:gap-0">
                  {selectedCompany.verification_status !== 'verified' && (
                    <Button
                      onClick={() => handleVerify(selectedCompany.id)}
                      disabled={actionLoading}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Xác minh công ty
                    </Button>
                  )}
                  {selectedCompany.verification_status !== 'rejected' && !selectedCompany.is_verified && (
                    <Button
                      onClick={() => handleReject(selectedCompany.id)}
                      disabled={actionLoading}
                      variant="destructive"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Từ chối
                    </Button>
                  )}
                  <Button
                    onClick={() => handleFeature(selectedCompany.id, !selectedCompany.is_featured)}
                    disabled={actionLoading}
                    variant="outline"
                  >
                    <Star className={`h-4 w-4 mr-2 ${selectedCompany.is_featured ? 'fill-yellow-400 text-yellow-400' : ''}`} />
                    {selectedCompany.is_featured ? 'Bỏ nổi bật' : 'Đặt nổi bật'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowDetailDialog(false)}
                  >
                    Đóng
                  </Button>
                </DialogFooter>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
