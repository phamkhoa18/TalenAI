"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { companiesApi } from "@/lib/api";
import { showToast } from "@/lib/toast";
import toast from "react-hot-toast";
import { uploadFile, getFileUrl } from "@/lib/api/config";
import LocationSelector, { SelectedLocation } from "@/components/LocationSelector";
import { ArrowLeft, Save, Upload, FileText, Building2, CheckCircle2, XCircle, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import ImageUpload from "@/components/ImageUpload";

const COMPANY_SIZES = [
  "1-10 nhân viên",
  "11-50 nhân viên",
  "51-200 nhân viên",
  "201-500 nhân viên",
  "501-1000 nhân viên",
  "Trên 1000 nhân viên",
];

export default function CompanyManagementPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedLocations, setSelectedLocations] = useState<SelectedLocation[]>([]);
  const [uploadingLicense, setUploadingLicense] = useState(false);
  const [checkingTaxCode, setCheckingTaxCode] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    tax_code: "",
    logo: "",
    cover_image: "",
    industry: "",
    company_size: "",
    website: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    province: "",
    district: "",
    description: "",
    about: "",
    business_license: "",
  });

  const [company, setCompany] = useState<any>(null);

  useEffect(() => {
    loadCompany();
  }, []);

  const loadCompany = async () => {
    try {
      setLoading(true);
      const response = await companiesApi.getMyCompany();
      if (response.success && response.data?.company) {
        const comp = response.data.company;
        setCompany(comp);
        setFormData({
          name: comp.name || "",
          tax_code: comp.tax_code || "",
          logo: comp.logo || "",
          cover_image: comp.cover_image || "",
          industry: comp.industry || "",
          company_size: comp.company_size || "",
          website: comp.website || "",
          email: comp.email || "",
          phone: comp.phone || "",
          address: comp.address || "",
          city: comp.city || "",
          province: comp.province || "",
          district: comp.district || "",
          description: comp.description || "",
          about: comp.about || "",
          business_license: comp.business_license || "",
        });
        
        // Load locations if available
        if (comp.city && comp.province) {
          setSelectedLocations([{
            provinceCode: "",
            provinceName: comp.province,
            districtCode: "",
            districtName: comp.district || "",
          }]);
        }
      } else if (response.message?.includes("Chưa có thông tin công ty")) {
        // Company doesn't exist yet, show create form
        setCompany(null);
      }
    } catch (error) {
      console.error("Error loading company:", error);
      showToast.error("Lỗi khi tải thông tin công ty");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadLicense = async (file: File) => {
    try {
      setUploadingLicense(true);
      const response = await uploadFile("/upload/general", file, { type: 'general' });
      if (response.success && response.data?.url) {
        setFormData({ ...formData, business_license: response.data.url });
        showToast.success("Upload giấy phép kinh doanh thành công!");
      } else {
        showToast.error(response.message || "Upload thất bại");
      }
    } catch (error) {
      console.error("Error uploading license:", error);
      showToast.error("Lỗi khi upload giấy phép kinh doanh");
    } finally {
      setUploadingLicense(false);
    }
  };

  const handleTaxCodeChange = async (value: string) => {
    // Remove non-numeric characters
    const cleanedValue = value.replace(/\D/g, '');
    setFormData({ ...formData, tax_code: cleanedValue });

    // Check tax code when it has 10 or 13 digits
    if (cleanedValue.length === 10 || cleanedValue.length === 13) {
      await checkTaxCode(cleanedValue);
    }
  };

  const handleTaxCodeBlur = async () => {
    const taxCode = formData.tax_code.trim();
    if (taxCode && (taxCode.length === 10 || taxCode.length === 13)) {
      await checkTaxCode(taxCode);
    }
  };

  const checkTaxCode = async (taxCode: string) => {
    try {
      setCheckingTaxCode(true);
      const response = await companiesApi.checkTaxCode(taxCode);
      
      if (response.success && response.data) {
        const data = response.data;
        
        // Auto-fill ALL available information
        setFormData(prev => {
          const updates: any = {};
          
          // Tên công ty - chỉ điền nếu chưa có
          if (data.company_name && !prev.name.trim()) {
            updates.name = data.company_name;
          }
          
          // Địa chỉ - chỉ điền nếu chưa có
          if (data.address && !prev.address.trim()) {
            updates.address = data.address;
            
            // Parse địa chỉ để tìm tỉnh/thành phố
            // Format thường: "...Phường/Xã..., Quận/Huyện..., Tỉnh/Thành phố..."
            const addressParts = data.address.split(',');
            if (addressParts.length > 0) {
              // Tìm tỉnh/thành phố (thường ở cuối)
              const provincePart = addressParts[addressParts.length - 1]?.trim();
              if (provincePart && !prev.province) {
                // Loại bỏ "Việt Nam" nếu có
                const province = provincePart.replace(/Việt Nam/gi, '').trim();
                if (province) {
                  updates.province = province;
                  updates.city = province;
                  
                  // Cập nhật location selector nếu có
                  if (!selectedLocations.length) {
                    setSelectedLocations([{
                      provinceCode: "",
                      provinceName: province,
                      districtCode: "",
                      districtName: "",
                    }]);
                  }
                }
              }
              
              // Tìm quận/huyện (thường ở vị trí thứ 2 từ cuối)
              if (addressParts.length > 1) {
                const districtPart = addressParts[addressParts.length - 2]?.trim();
                if (districtPart && !prev.district) {
                  updates.district = districtPart;
                  
                  // Cập nhật location selector
                  if (selectedLocations.length > 0) {
                    setSelectedLocations([{
                      ...selectedLocations[0],
                      districtName: districtPart,
                    }]);
                  }
                }
              }
            }
          }
          
          // Tên viết tắt - chỉ điền nếu chưa có
          if (data.short_name && !prev.name.includes(data.short_name)) {
            // Có thể dùng short_name làm gợi ý cho industry hoặc description
          }
          
          // Tên quốc tế - có thể dùng cho description
          if (data.company_name_en) {
            // Có thể thêm vào description nếu cần
          }
          
          // Chỉ cập nhật nếu có thay đổi
          if (Object.keys(updates).length > 0) {
            return { ...prev, ...updates };
          }
          
          return prev;
        });
        
        // Show success message
        const filledFields = [];
        if (data.company_name) filledFields.push("tên công ty");
        if (data.address) filledFields.push("địa chỉ");
        
        if (filledFields.length > 0) {
          showToast.success(`Đã tự động điền ${filledFields.join(", ")} từ mã số thuế!`);
        }
      } else {
        // Don't show error if tax code is not found - user might be entering a new company
        // Only show error if it's a format error
        if (response.message?.includes("10 hoặc 13 chữ số")) {
          showToast.error(response.message);
        } else if (response.message?.includes("không chính xác") || response.message?.includes("Tax invalid")) {
          showToast.error("Mã số thuế không chính xác hoặc không tồn tại");
        }
      }
    } catch (error) {
      console.error("Error checking tax code:", error);
      // Don't show error - silent fail
    } finally {
      setCheckingTaxCode(false);
    }
  };

  const handleSave = async () => {
    // Validate required fields
    if (!formData.name?.trim()) {
      showToast.error("Vui lòng nhập tên công ty");
      return;
    }
    if (!formData.tax_code?.trim()) {
      showToast.error("Vui lòng nhập mã số thuế");
      return;
    }
    if (!formData.address?.trim()) {
      showToast.error("Vui lòng nhập địa chỉ");
      return;
    }
    if (!formData.phone?.trim()) {
      showToast.error("Vui lòng nhập số điện thoại");
      return;
    }
    if (!formData.email?.trim()) {
      showToast.error("Vui lòng nhập email");
      return;
    }
    if (!formData.business_license?.trim()) {
      showToast.error("Vui lòng upload giấy phép kinh doanh");
      return;
    }
    if (!selectedLocations || selectedLocations.length === 0) {
      showToast.error("Vui lòng chọn địa điểm");
      return;
    }

    setSaving(true);
    const toastId = showToast.loading("Đang lưu thông tin công ty...");

    try {
      // Format locations
      const locationStrings = selectedLocations.map(loc => {
        if (loc.wardName) {
          return `${loc.wardName}, ${loc.districtName}, ${loc.provinceName}`;
        } else if (loc.districtName) {
          return `${loc.districtName}, ${loc.provinceName}`;
        }
        return loc.provinceName;
      });

      const dataToSend = {
        ...formData,
        city: selectedLocations[0]?.provinceName || "",
        province: selectedLocations[0]?.provinceName || "",
        district: selectedLocations[0]?.districtName || "",
      };

      let response;
      if (company) {
        // Update existing company
        response = await companiesApi.updateMyCompany(dataToSend);
      } else {
        // Create new company
        response = await companiesApi.createCompany(dataToSend);
      }

      if (toastId) {
        toast.dismiss(toastId);
      }

      if (response.success) {
        showToast.success(company ? "Cập nhật thành công!" : "Tạo công ty thành công!");
        setTimeout(() => {
          loadCompany();
        }, 1000);
      } else {
        if (response.errors) {
          const errorMessages = Object.values(response.errors).join(", ");
          showToast.error(errorMessages || response.message || "Có lỗi xảy ra");
        } else {
          showToast.error(response.message || "Có lỗi xảy ra");
        }
      }
    } catch (error: any) {
      if (toastId) {
        toast.dismiss(toastId);
      }
      showToast.error(error?.message || "Lỗi khi lưu thông tin công ty");
    } finally {
      setSaving(false);
    }
  };

  const getVerificationBadge = () => {
    if (!company) return null;
    
    if (company.is_verified) {
      return (
        <Badge className="bg-green-600 text-white">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Đã xác minh
        </Badge>
      );
    }
    
    if (company.verification_status === 'pending') {
      return (
        <Badge className="bg-yellow-600 text-white">
          <Clock className="h-3 w-3 mr-1" />
          Đang chờ duyệt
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
      <Badge className="bg-gray-600 text-white">
        <Clock className="h-3 w-3 mr-1" />
        Chưa xác minh
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/60 sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.push("/employer")}
                className="hover:bg-gray-100/80"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại
              </Button>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Quản lý Công ty
                </h1>
                <p className="text-sm text-gray-600 mt-0.5">
                  {company ? "Cập nhật thông tin công ty" : "Tạo thông tin công ty mới"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              {company && getVerificationBadge()}
              <Button 
                onClick={handleSave} 
                disabled={saving}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Đang lưu..." : company ? "Cập nhật" : "Tạo công ty"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Thông báo */}
          {company && !company.is_verified && (
            <Card className="border-0 shadow-lg bg-gradient-to-r from-yellow-50/80 via-amber-50/60 to-yellow-50/80">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold mb-1 text-gray-900">
                      {company.verification_status === 'pending' 
                        ? "Đang chờ admin duyệt" 
                        : "Công ty chưa được xác minh"}
                    </p>
                    <p className="text-gray-700">
                      {company.verification_status === 'pending'
                        ? "Thông tin công ty của bạn đang được admin xem xét. Sau khi được duyệt, bạn có thể đăng tuyển việc làm."
                        : "Vui lòng hoàn thiện thông tin công ty và upload giấy phép kinh doanh để được xác minh."}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Thông tin cơ bản */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold text-gray-900">Thông tin cơ bản</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <Label>
                    Tên công ty <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Nhập tên công ty"
                  />
                </div>

                <div>
                  <Label>
                    Mã số thuế <span className="text-red-500">*</span>
                    {checkingTaxCode && (
                      <span className="ml-2 text-xs text-blue-600">
                        <span className="inline-block w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-1"></span>
                        Đang kiểm tra...
                      </span>
                    )}
                  </Label>
                  <Input
                    value={formData.tax_code}
                    onChange={(e) => handleTaxCodeChange(e.target.value)}
                    onBlur={handleTaxCodeBlur}
                    placeholder="Nhập mã số thuế (10 hoặc 13 chữ số)"
                    maxLength={13}
                    disabled={checkingTaxCode}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    {checkingTaxCode 
                      ? "Đang kiểm tra mã số thuế..." 
                      : "Mã số thuế sẽ được kiểm tra tự động và điền tên công ty"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <Label>Ngành nghề</Label>
                  <Input
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    placeholder="Ví dụ: Công nghệ thông tin"
                  />
                </div>

                <div>
                  <Label>Quy mô công ty</Label>
                  <Select
                    value={formData.company_size}
                    onValueChange={(value) => setFormData({ ...formData, company_size: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn quy mô" />
                    </SelectTrigger>
                    <SelectContent>
                      {COMPANY_SIZES.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Website</Label>
                <Input
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://example.com"
                  type="url"
                />
              </div>
            </CardContent>
          </Card>

          {/* Thông tin liên hệ */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold text-gray-900">Thông tin liên hệ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <Label>
                    Email <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@company.com"
                  />
                </div>

                <div>
                  <Label>
                    Số điện thoại <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="0912345678"
                  />
                </div>
              </div>

              <div>
                <Label>
                  Địa điểm <span className="text-red-500">*</span>
                </Label>
                <LocationSelector
                  selectedLocations={selectedLocations}
                  onChange={setSelectedLocations}
                />
              </div>

              <div>
                <Label>
                  Địa chỉ chi tiết <span className="text-red-500">*</span>
                </Label>
                <Input
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Số nhà, tên đường, phường/xã..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Giấy phép kinh doanh */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold text-gray-900">
                Giấy phép kinh doanh <span className="text-red-500">*</span>
              </CardTitle>
              <p className="text-sm text-gray-600 mt-2">
                Upload giấy phép kinh doanh của công ty. File sẽ được admin xem xét để xác minh công ty.
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {formData.business_license ? (
                  <div className="border-2 border-green-200 rounded-lg p-4 bg-green-50/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="h-8 w-8 text-green-600" />
                        <div>
                          <p className="font-medium text-gray-900">Đã upload giấy phép kinh doanh</p>
                          <a
                            href={getFileUrl(formData.business_license)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-600 hover:underline"
                          >
                            Xem file
                          </a>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setFormData({ ...formData, business_license: "" })}
                        className="hover:bg-red-50 hover:text-red-600"
                      >
                        Xóa
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-sm text-gray-600 mb-4">
                      Upload giấy phép kinh doanh (PDF, JPG, PNG)
                    </p>
                    <ImageUpload
                      onUpload={handleUploadLicense}
                      disabled={uploadingLicense}
                      accept=".pdf,.jpg,.jpeg,.png"
                    />
                    {uploadingLicense && (
                      <p className="text-sm text-gray-500 mt-2">Đang upload...</p>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Mô tả */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold text-gray-900">Mô tả công ty</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <Label>Mô tả ngắn</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả ngắn về công ty..."
                  rows={3}
                />
              </div>

              <div>
                <Label>Giới thiệu về công ty</Label>
                <Textarea
                  value={formData.about}
                  onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                  placeholder="Giới thiệu chi tiết về công ty, văn hóa, môi trường làm việc..."
                  rows={6}
                />
              </div>
            </CardContent>
          </Card>

          {/* Logo và Cover */}
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-semibold text-gray-900">Hình ảnh</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                  <Label>Logo công ty</Label>
                  <ImageUpload
                    onUpload={async (file) => {
                      const additionalData: Record<string, any> = {};
                      // Send company_id if company exists (for update)
                      if (company?.id) {
                        additionalData.company_id = company.id;
                      }
                      const response = await uploadFile("/upload/company-logo", file, additionalData);
                      if (response.success && response.data?.url) {
                        setFormData({ ...formData, logo: response.data.url });
                        showToast.success("Upload logo thành công!");
                      } else {
                        showToast.error(response.message || "Upload thất bại");
                      }
                    }}
                  />
                  {formData.logo && (
                    <img src={getFileUrl(formData.logo)} alt="Logo" className="mt-2 h-20 w-20 object-cover rounded border border-gray-200" />
                  )}
                </div>

                <div>
                  <Label>Ảnh bìa</Label>
                  <ImageUpload
                    onUpload={async (file) => {
                      const additionalData: Record<string, any> = {};
                      // Send company_id if company exists (for update)
                      if (company?.id) {
                        additionalData.company_id = company.id;
                      }
                      const response = await uploadFile("/upload/company-cover", file, additionalData);
                      if (response.success && response.data?.url) {
                        setFormData({ ...formData, cover_image: response.data.url });
                        showToast.success("Upload ảnh bìa thành công!");
                      } else {
                        showToast.error(response.message || "Upload thất bại");
                      }
                    }}
                  />
                  {formData.cover_image && (
                    <img src={getFileUrl(formData.cover_image)} alt="Cover" className="mt-2 h-32 w-full object-cover rounded border border-gray-200" />
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-2.5 py-6">
            <Button variant="outline" onClick={() => router.push("/employer")}>
              HỦY
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={saving}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Đang lưu..." : company ? "Cập nhật" : "Tạo công ty"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

