"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { applicationsApi, ApplicationRequest } from "@/lib/api";
import { cvApi, CV } from "@/lib/api/cv";
import { uploadApi } from "@/lib/api/upload";
import { uploadFile } from "@/lib/api/config";
import { useToast } from "@/components/providers/ToastProvider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Upload, FileText, User, Mail, Phone, MapPin, Calendar, Briefcase, Loader2, X, FileCheck, Check } from "lucide-react";
import Link from "next/link";

interface ApplicationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobId: number;
  jobTitle: string;
  onSuccess?: () => void;
}

export default function ApplicationDialog({
  open,
  onOpenChange,
  jobId,
  jobTitle,
  onSuccess,
}: ApplicationDialogProps) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [uploadingCV, setUploadingCV] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvUrl, setCvUrl] = useState<string>("");
  const [userCvs, setUserCvs] = useState<CV[]>([]);
  const [selectedCvId, setSelectedCvId] = useState<number | null>(null);
  const [cvSource, setCvSource] = useState<"upload" | "existing">("upload");
  const [loadingCvs, setLoadingCvs] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    province: "",
    date_of_birth: "",
    gender: "",
    current_position: "",
    years_of_experience: "",
    cover_letter: "",
  });

  useEffect(() => {
    if (open && isAuthenticated) {
      // Load user data
      setFormData({
        full_name: user?.full_name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        address: "",
        city: "",
        province: "",
        date_of_birth: "",
        gender: "",
        current_position: "",
        years_of_experience: "",
        cover_letter: "",
      });

      // Load user's CVs from CVBuilder
      const loadUserCvs = async () => {
        setLoadingCvs(true);
        try {
          const response = await cvApi.getCVs();
          if (response.success && response.data?.cvs) {
            setUserCvs(response.data.cvs);
            // Auto-select default CV if available
            const defaultCv = response.data.cvs.find(cv => cv.is_default);
            if (defaultCv) {
              setSelectedCvId(defaultCv.id);
              setCvSource("existing");
            }
          }
        } catch (error) {
          console.error("Error loading user CVs:", error);
        } finally {
          setLoadingCvs(false);
        }
      };
      loadUserCvs();
    }
  }, [open, isAuthenticated, user]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (file.type !== "application/pdf" && !file.type.startsWith("image/")) {
      showToast.error("Chỉ chấp nhận file PDF hoặc hình ảnh");
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast.error("File không được vượt quá 5MB");
      return;
    }

    setCvFile(file);
    setUploadingCV(true);

    try {
      const response = await uploadFile('/upload/general', file, { type: 'cv' });
      if (response.success && response.data?.url) {
        setCvUrl(response.data.url);
        showToast.success("Upload CV thành công");
      } else {
        showToast.error(response.message || "Lỗi upload CV");
        setCvFile(null);
      }
    } catch (error) {
      console.error("Error uploading CV:", error);
      showToast.error("Lỗi upload CV");
      setCvFile(null);
    } finally {
      setUploadingCV(false);
    }
  };

  const handleRemoveCV = () => {
    setCvFile(null);
    setCvUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      showToast.error("Vui lòng đăng nhập để ứng tuyển");
      return;
    }

    // Validate required fields
    if (!formData.full_name.trim()) {
      showToast.error("Vui lòng nhập họ tên");
      return;
    }

    if (!formData.email.trim()) {
      showToast.error("Vui lòng nhập email");
      return;
    }

    if (!formData.phone.trim()) {
      showToast.error("Vui lòng nhập số điện thoại");
      return;
    }

    if (cvSource === "upload" && !cvUrl && !cvFile) {
      showToast.error("Vui lòng upload CV hoặc chọn CV đã tạo");
      return;
    }

    if (cvSource === "existing" && !selectedCvId) {
      showToast.error("Vui lòng chọn CV đã tạo hoặc upload CV mới");
      return;
    }

    setLoading(true);

    try {
      // Determine CV source
      let finalCvId: number | undefined = undefined;
      let finalCvUrl: string | undefined = undefined;

      if (cvSource === "existing" && selectedCvId) {
        // Use CV from CVBuilder
        finalCvId = selectedCvId;
      } else if (cvSource === "upload") {
        // Use uploaded CV file
        if (cvFile && !cvUrl) {
          // Upload CV file if not yet uploaded
          const uploadResponse = await uploadFile('/upload/general', cvFile, { type: 'cv' });
          if (uploadResponse.success && uploadResponse.data?.url) {
            finalCvUrl = uploadResponse.data.url;
          } else {
            showToast.error("Lỗi upload CV");
            setLoading(false);
            return;
          }
        } else if (cvUrl) {
          // CV already uploaded
          finalCvUrl = cvUrl;
        } else {
          showToast.error("Vui lòng upload CV");
          setLoading(false);
          return;
        }
      }

      // Submit application
      const applicationData: ApplicationRequest = {
        job_id: jobId,
        cv_id: finalCvId,
        cv_url: finalCvUrl,
        cover_letter: formData.cover_letter || '',
      };

      const response = await applicationsApi.apply(applicationData);

      if (response.success) {
        showToast.success("Ứng tuyển thành công!");
        onOpenChange(false);
        if (onSuccess) {
          onSuccess();
        }
        // Reset form
        setFormData({
          full_name: user?.full_name || "",
          email: user?.email || "",
          phone: user?.phone || "",
          address: "",
          city: "",
          province: "",
          date_of_birth: "",
          gender: "",
          current_position: "",
          years_of_experience: "",
          cover_letter: "",
        });
        setCvFile(null);
        setCvUrl("");
        setSelectedCvId(null);
        setCvSource("upload");
      } else {
        showToast.error(response.message || "Lỗi ứng tuyển");
      }
    } catch (error: any) {
      console.error("Error submitting application:", error);
      showToast.error(error.message || "Lỗi ứng tuyển");
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Đăng nhập để ứng tuyển</DialogTitle>
            <DialogDescription>
              Bạn cần đăng nhập hoặc đăng ký tài khoản để ứng tuyển việc làm này.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="w-full sm:w-auto"
            >
              Hủy
            </Button>
            <div className="flex gap-2 w-full sm:w-auto">
              <Link href="/dang-nhap" className="flex-1">
                <Button variant="outline" className="w-full">
                  Đăng nhập
                </Button>
              </Link>
              <Link href="/dang-ky" className="flex-1">
                <Button className="w-full">
                  Đăng ký
                </Button>
              </Link>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ứng tuyển: {jobTitle}</DialogTitle>
          <DialogDescription>
            Vui lòng điền đầy đủ thông tin và upload CV để hoàn tất đơn ứng tuyển.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-gray-900 flex items-center">
              <User className="h-4 w-4 mr-2" />
              Thông tin cá nhân
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="full_name">
                  Họ và tên <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="full_name"
                  value={formData.full_name}
                  onChange={(e) =>
                    setFormData({ ...formData, full_name: e.target.value })
                  }
                  required
                  placeholder="Nhập họ và tên"
                />
              </div>
              <div>
                <Label htmlFor="email">
                  Email <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                  placeholder="Nhập email"
                />
              </div>
              <div>
                <Label htmlFor="phone">
                  Số điện thoại <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  required
                  placeholder="Nhập số điện thoại"
                />
              </div>
              <div>
                <Label htmlFor="date_of_birth">Ngày sinh</Label>
                <Input
                  id="date_of_birth"
                  type="date"
                  value={formData.date_of_birth}
                  onChange={(e) =>
                    setFormData({ ...formData, date_of_birth: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="gender">Giới tính</Label>
                <select
                  id="gender"
                  value={formData.gender}
                  onChange={(e) =>
                    setFormData({ ...formData, gender: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Chọn giới tính</option>
                  <option value="nam">Nam</option>
                  <option value="nu">Nữ</option>
                  <option value="khac">Khác</option>
                </select>
              </div>
              <div>
                <Label htmlFor="address">Địa chỉ</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder="Nhập địa chỉ"
                />
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-gray-900 flex items-center">
              <Briefcase className="h-4 w-4 mr-2" />
              Thông tin nghề nghiệp
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="current_position">Vị trí hiện tại</Label>
                <Input
                  id="current_position"
                  value={formData.current_position}
                  onChange={(e) =>
                    setFormData({ ...formData, current_position: e.target.value })
                  }
                  placeholder="Nhập vị trí hiện tại"
                />
              </div>
              <div>
                <Label htmlFor="years_of_experience">Kinh nghiệm</Label>
                <Input
                  id="years_of_experience"
                  value={formData.years_of_experience}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      years_of_experience: e.target.value,
                    })
                  }
                  placeholder="VD: 3-5 năm"
                />
              </div>
            </div>
          </div>

          {/* CV Selection */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-gray-900 flex items-center">
              <FileText className="h-4 w-4 mr-2" />
              CV / Hồ sơ <span className="text-red-500">*</span>
            </h3>

            {/* CV Source Selection */}
            <div className="flex gap-4 mb-4">
              <button
                type="button"
                onClick={() => {
                  setCvSource("existing");
                  setCvFile(null);
                  setCvUrl("");
                }}
                className={`flex-1 px-4 py-2 rounded-lg border-2 transition-all ${
                  cvSource === "existing"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FileCheck className="h-4 w-4" />
                  <span className="font-medium">Chọn CV đã tạo</span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCvSource("upload");
                  setSelectedCvId(null);
                }}
                className={`flex-1 px-4 py-2 rounded-lg border-2 transition-all ${
                  cvSource === "upload"
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <Upload className="h-4 w-4" />
                  <span className="font-medium">Upload CV mới</span>
                </div>
              </button>
            </div>

            {/* Existing CV Selection */}
            {cvSource === "existing" && (
              <div className="space-y-3">
                {loadingCvs ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-5 w-5 animate-spin text-blue-600 mr-2" />
                    <span className="text-sm text-gray-600">Đang tải danh sách CV...</span>
                  </div>
                ) : userCvs.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {userCvs.map((cv) => {
                      // Check if CV is uploaded file or from CVBuilder
                      const isUploaded = cv.template === 'uploaded' || cv.cv_data?.file_url;
                      const cvType = isUploaded ? 'CV đã tải lên' : 'CV từ CV Builder';
                      
                      return (
                        <button
                          key={cv.id}
                          type="button"
                          onClick={() => setSelectedCvId(cv.id)}
                          className={`w-full p-3 rounded-lg border-2 text-left transition-all ${
                            selectedCvId === cv.id
                              ? "border-blue-600 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300 bg-white"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <FileText className={`h-5 w-5 ${selectedCvId === cv.id ? "text-blue-600" : "text-gray-400"}`} />
                              <div>
                                <p className="font-medium text-gray-900">{cv.title}</p>
                                <p className="text-xs text-gray-500">
                                  {cv.is_default && <span className="text-blue-600">Mặc định • </span>}
                                  {cvType} • Cập nhật: {new Date(cv.updated_at).toLocaleDateString('vi-VN')}
                                </p>
                              </div>
                            </div>
                            {selectedCvId === cv.id && (
                              <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                                <Check className="h-3 w-3 text-white" />
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-600 mb-2">Bạn chưa có CV nào</p>
                    <div className="flex gap-2 justify-center">
                      <Link href="/tao-cv">
                        <Button type="button" variant="outline" size="sm">
                          Tạo CV ngay
                        </Button>
                      </Link>
                      <Link href="/tai-khoan?tab=cv">
                        <Button type="button" variant="outline" size="sm">
                          Tải CV lên
                        </Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CV Upload */}
            {cvSource === "upload" && (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              {cvFile || cvUrl ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {cvFile?.name || "CV đã upload"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {cvFile?.size
                          ? `${(cvFile.size / 1024).toFixed(2)} KB`
                          : "Đã upload"}
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveCV}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <Label
                    htmlFor="cv-upload"
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    <Upload className="h-4 w-4" />
                    Upload CV (PDF hoặc hình ảnh)
                  </Label>
                  <Input
                    id="cv-upload"
                    type="file"
                    accept=".pdf,image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Tối đa 5MB. Định dạng: PDF, JPG, PNG
                  </p>
                </div>
              )}
              {uploadingCV && (
                <div className="flex items-center justify-center mt-4">
                  <Loader2 className="h-5 w-5 animate-spin text-blue-600 mr-2" />
                  <span className="text-sm text-gray-600">Đang upload...</span>
                </div>
              )}
            </div>
            )}
          </div>

          {/* Cover Letter */}
          <div className="space-y-4">
            <h3 className="text-base font-semibold text-gray-900 flex items-center">
              <FileText className="h-4 w-4 mr-2" />
              Thư xin việc (Tùy chọn)
            </h3>
            <Textarea
              value={formData.cover_letter}
              onChange={(e) =>
                setFormData({ ...formData, cover_letter: e.target.value })
              }
              placeholder="Giới thiệu về bản thân và lý do ứng tuyển..."
              rows={6}
              className="resize-none"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={loading || uploadingCV}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Đang gửi...
                </>
              ) : (
                "Gửi đơn ứng tuyển"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

