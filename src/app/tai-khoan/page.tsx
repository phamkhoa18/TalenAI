"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { usersApi, uploadApi, authApi } from "@/lib/api";
import { cvApi, CV } from "@/lib/api/cv";
import { useToast } from "@/components/providers/ToastProvider";
import { getFileUrl, apiRequest } from "@/lib/api/config";
import {
  User,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Briefcase,
  Save,
  Upload,
  Camera,
  Lock,
  Globe,
  Linkedin,
  Github,
  FileText,
  Building2,
  DollarSign,
  Award,
  Loader2,
  CheckCircle2,
  Edit2,
  Eye,
  Trash2,
  X,
  Download,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import LocationSelector, { SelectedLocation } from "@/components/LocationSelector";

export default function UserProfilePage() {
  const { user: authUser, isAuthenticated, isLoading, refreshUser } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [selectedLocations, setSelectedLocations] = useState<SelectedLocation[]>([]);
  const [avatarKey, setAvatarKey] = useState(0); // Force re-render avatar
  const [cvs, setCvs] = useState<CV[]>([]);
  const [loadingCVs, setLoadingCVs] = useState(false);
  const [uploadingCV, setUploadingCV] = useState(false);
  const [selectedCV, setSelectedCV] = useState<CV | null>(null);
  const [showCVPreview, setShowCVPreview] = useState(false);
  
  // Use authUser as fallback if user data not loaded yet
  const displayUser = user || authUser;

  // Update formData when user data changes (fallback to authUser)
  useEffect(() => {
    if (authUser && !user && !loading) {
      // If user data not loaded yet, use authUser for basic info
      setFormData(prev => ({
        ...prev,
        full_name: prev.full_name || authUser.full_name || "",
        phone: prev.phone || authUser.phone || "",
        email: prev.email || authUser.email || "",
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUser, loading]);
  
  const [formData, setFormData] = useState({
    full_name: "",
    phone: "",
    email: "",
    date_of_birth: "",
    gender: "",
    address: "",
    city: "",
    province: "",
    current_position: "",
    current_company: "",
    years_of_experience: "",
    expected_salary: "",
    job_type_preference: "",
    bio: "",
    linkedin_url: "",
    github_url: "",
    portfolio_url: "",
  });

  const [passwordData, setPasswordData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/dang-nhap');
        return;
      }
      // Load profile when component mounts or auth state changes
      if (isAuthenticated) {
        loadProfile();
        loadCVs(); // Load CVs when component mounts
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, isLoading]);

  // Load CVs when switching to CV tab
  useEffect(() => {
    if (activeTab === 'cv' && isAuthenticated && !loadingCVs) {
      loadCVs();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isAuthenticated]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await usersApi.getProfile();
      console.log('Profile response:', response);
      
      // Use response data or fallback to authUser
      const userData = response.success && response.data?.user 
        ? response.data.user 
        : authUser;
      
      if (userData) {
        console.log('User data loaded:', userData);
        setUser(userData);
        
        // Parse date_of_birth for input
        let dateOfBirth = "";
        if (userData.profile?.date_of_birth) {
          try {
            const date = new Date(userData.profile.date_of_birth);
            if (!isNaN(date.getTime())) {
              dateOfBirth = date.toISOString().split('T')[0];
            }
          } catch (e) {
            console.error('Error parsing date_of_birth:', e);
          }
        }

        // Set form data with all available information
        setFormData({
          full_name: userData.full_name || authUser?.full_name || "",
          phone: userData.phone || authUser?.phone || "",
          email: userData.email || authUser?.email || "",
          date_of_birth: dateOfBirth,
          gender: userData.profile?.gender || "",
          address: userData.profile?.address || "",
          city: userData.profile?.city || "",
          province: userData.profile?.province || "",
          current_position: userData.profile?.current_position || "",
          current_company: userData.profile?.current_company || "",
          years_of_experience: userData.profile?.years_of_experience?.toString() || "",
          expected_salary: userData.profile?.expected_salary || "",
          job_type_preference: userData.profile?.job_type_preference || "",
          bio: userData.profile?.bio || "",
          linkedin_url: userData.profile?.linkedin_url || "",
          github_url: userData.profile?.github_url || "",
          portfolio_url: userData.profile?.portfolio_url || "",
        });

        // Parse locations - Load đầy đủ thông tin địa chỉ
        if (userData.profile?.province || userData.profile?.city || userData.profile?.address) {
          const addressParts = userData.profile?.address?.split(',') || [];
          setSelectedLocations([{
            provinceCode: "",
            provinceName: userData.profile.province || "",
            districtCode: "",
            districtName: userData.profile.city || "",
            wardCode: "",
            wardName: addressParts.length > 0 ? addressParts[0].trim() : "",
          }]);
        } else {
          setSelectedLocations([]);
        }
      } else {
        // If no user data, use authUser as fallback
        if (authUser) {
          setFormData({
            full_name: authUser.full_name || "",
            phone: authUser.phone || "",
            email: authUser.email || "",
            date_of_birth: "",
            gender: "",
            address: "",
            city: "",
            province: "",
            current_position: "",
            current_company: "",
            years_of_experience: "",
            expected_salary: "",
            job_type_preference: "",
            bio: "",
            linkedin_url: "",
            github_url: "",
            portfolio_url: "",
          });
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      showToast.error("Không thể tải thông tin tài khoản");
      
      // Fallback to authUser data if API fails
      if (authUser) {
        setFormData({
          full_name: authUser.full_name || "",
          phone: authUser.phone || "",
          email: authUser.email || "",
          date_of_birth: "",
          gender: "",
          address: "",
          city: "",
          province: "",
          current_position: "",
          current_company: "",
          years_of_experience: "",
          expected_salary: "",
          job_type_preference: "",
          bio: "",
          linkedin_url: "",
          github_url: "",
          portfolio_url: "",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      showToast.error("Chỉ chấp nhận file hình ảnh");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast.error("File không được vượt quá 5MB");
      return;
    }

    setUploading(true);
    try {
      const response = await uploadApi.uploadAvatar(file);
      if (response.success && (response.data?.avatar || response.data?.url)) {
        const avatarUrl = response.data?.avatar || response.data?.url;
        
        // Update user avatar on server first
        await usersApi.updateProfile({ avatar: avatarUrl });
        
        // Update user avatar immediately in local state
        setUser((prevUser: any) => ({
          ...prevUser,
          avatar: avatarUrl,
        }));
        
        // Force avatar re-render
        setAvatarKey((prev) => prev + 1);
        
        showToast.success("Cập nhật avatar thành công!");
        
        // Reload profile and refresh user context to sync with backend
        await loadProfile();
        await refreshUser();
        
        // Small delay to ensure state updates
        setTimeout(() => {
          setAvatarKey((prev) => prev + 1);
        }, 100);
      } else {
        showToast.error(response.message || "Lỗi upload avatar");
      }
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      showToast.error(error.message || "Lỗi upload avatar");
    } finally {
      setUploading(false);
    }
  };

  const handleLocationChange = (locations: SelectedLocation[]) => {
    setSelectedLocations(locations);
    if (locations.length > 0) {
      const loc = locations[0];
      setFormData({
        ...formData,
        province: loc.provinceName || "",
        city: loc.districtName || "",
        address: loc.wardName ? `${loc.wardName}, ${loc.districtName}, ${loc.provinceName}` : loc.districtName ? `${loc.districtName}, ${loc.provinceName}` : loc.provinceName,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const updateData: any = {
        full_name: formData.full_name,
        phone: formData.phone,
        date_of_birth: formData.date_of_birth || undefined,
        gender: formData.gender || undefined,
        address: formData.address || undefined,
        city: formData.city || undefined,
        province: formData.province || undefined,
        current_position: formData.current_position || undefined,
        current_company: formData.current_company || undefined,
        years_of_experience: formData.years_of_experience ? parseInt(formData.years_of_experience) : undefined,
        expected_salary: formData.expected_salary || undefined,
        job_type_preference: formData.job_type_preference || undefined,
        bio: formData.bio || undefined,
        linkedin_url: formData.linkedin_url || undefined,
        github_url: formData.github_url || undefined,
        portfolio_url: formData.portfolio_url || undefined,
      };

      const response = await usersApi.updateProfile(updateData);
      if (response.success) {
        showToast.success("Cập nhật thông tin thành công!");
        await loadProfile();
        await refreshUser();
      } else {
        showToast.error(response.message || "Lỗi cập nhật thông tin");
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      showToast.error(error.message || "Lỗi cập nhật thông tin");
    } finally {
      setSaving(false);
    }
  };

  const loadCVs = async () => {
    try {
      setLoadingCVs(true);
      const response = await cvApi.getCVs();
      if (response.success && response.data?.cvs) {
        // Chỉ hiển thị CV đã tải lên (uploaded), không hiển thị CV từ CVBuilder
        const uploadedCVs = response.data.cvs.filter(cv => 
          cv.template === 'uploaded' || cv.cv_data?.file_url
        );
        setCvs(uploadedCVs);
      }
    } catch (error) {
      console.error('Error loading CVs:', error);
      showToast.error("Không thể tải danh sách CV");
    } finally {
      setLoadingCVs(false);
    }
  };

  const handleCVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      showToast.error("Chỉ chấp nhận file PDF hoặc hình ảnh (PNG, JPG, JPEG, GIF, WEBP)");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      showToast.error("File không được vượt quá 5MB");
      return;
    }

    setUploadingCV(true);
    try {
      // Upload file
      const uploadResponse = await uploadApi.uploadGeneral(file, 'cv');
      if (uploadResponse.success && uploadResponse.data?.url) {
        const fileUrl = uploadResponse.data.url;
        
        // Create CV record with uploaded file
        const cvTitle = file.name.replace(/\.[^/.]+$/, ""); // Remove extension
        const createResponse = await cvApi.createCV({
          title: cvTitle,
          template: 'uploaded',
          cv_data: {
            file_url: fileUrl,
            file_name: file.name,
            file_type: file.type,
            uploaded_at: new Date().toISOString(),
          },
          is_default: cvs.length === 0, // Set as default if no CVs exist
        });

        if (createResponse.success) {
          showToast.success("Tải CV lên thành công!");
          await loadCVs();
        } else {
          showToast.error(createResponse.message || "Lỗi khi lưu CV");
        }
      } else {
        showToast.error(uploadResponse.message || "Lỗi upload CV");
      }
    } catch (error: any) {
      console.error('Error uploading CV:', error);
      showToast.error(error.message || "Lỗi upload CV");
    } finally {
      setUploadingCV(false);
      // Reset input
      if (e.target) {
        e.target.value = '';
      }
    }
  };

  const handleViewCV = async (cv: CV) => {
    setSelectedCV(cv);
    setShowCVPreview(true);
  };

  const handleDeleteCV = async (cvId: number) => {
    if (!confirm('Bạn có chắc chắn muốn xóa CV này?')) {
      return;
    }

    try {
      const response = await cvApi.deleteCV(cvId);
      if (response.success) {
        showToast.success("Xóa CV thành công!");
        await loadCVs();
      } else {
        showToast.error(response.message || "Lỗi khi xóa CV");
      }
    } catch (error: any) {
      console.error('Error deleting CV:', error);
      showToast.error(error.message || "Lỗi khi xóa CV");
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!passwordData.current_password || !passwordData.new_password || !passwordData.confirm_password) {
      showToast.error("Vui lòng điền đầy đủ thông tin");
      return;
    }

    if (passwordData.new_password !== passwordData.confirm_password) {
      showToast.error("Mật khẩu mới không khớp");
      return;
    }

    if (passwordData.new_password.length < 6) {
      showToast.error("Mật khẩu mới phải có ít nhất 6 ký tự");
      return;
    }

    setSaving(true);
    try {
      const response = await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({
          current_password: passwordData.current_password,
          new_password: passwordData.new_password,
          confirm_password: passwordData.confirm_password,
        }),
      });

      if (response.success) {
        showToast.success("Đổi mật khẩu thành công!");
        setPasswordData({
          current_password: "",
          new_password: "",
          confirm_password: "",
        });
      } else {
        showToast.error(response.message || "Lỗi đổi mật khẩu");
      }
    } catch (error: any) {
      console.error('Error changing password:', error);
      showToast.error(error.message || "Lỗi đổi mật khẩu");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Đang tải thông tin...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 py-8">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Tài khoản của tôi</h1>
            <p className="text-gray-600">Quản lý thông tin cá nhân và tài khoản của bạn</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar - Profile Card */}
            <div className="lg:col-span-1">
              <Card className="border border-gray-200 shadow-sm">
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="relative inline-block mb-4">
                      <Avatar key={avatarKey} className="h-24 w-24 border-4 border-white shadow-lg">
                        <AvatarImage 
                          src={displayUser?.avatar ? `${getFileUrl(displayUser.avatar)}?t=${avatarKey}` : undefined} 
                          alt={displayUser?.full_name}
                          className="object-cover"
                        />
                        <AvatarFallback className="text-2xl bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                          {displayUser?.full_name?.substring(0, 2).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <label className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 shadow-lg transition-all hover:scale-110">
                        {uploading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Camera className="h-4 w-4" />
                        )}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                          disabled={uploading}
                        />
                      </label>
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">{displayUser?.full_name || "Người dùng"}</h2>
                    <p className="text-sm text-gray-600 mb-3">{displayUser?.email}</p>
                    {displayUser?.role && (
                      <Badge variant="secondary" className="mb-4">
                        {displayUser.role === 'user' ? 'Ứng viên' : displayUser.role === 'recruiter' ? 'Nhà tuyển dụng' : 'Quản trị viên'}
                      </Badge>
                    )}
                    {displayUser?.is_verified && (
                      <div className="flex items-center justify-center gap-1 text-green-600 text-sm mb-4">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Đã xác minh</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-6">
                  <TabsTrigger value="profile" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Thông tin cá nhân
                  </TabsTrigger>
                  <TabsTrigger value="professional" className="flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    Thông tin nghề nghiệp
                  </TabsTrigger>
                  <TabsTrigger value="cv" className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    CV của tôi
                  </TabsTrigger>
                  <TabsTrigger value="security" className="flex items-center gap-2">
                    <Lock className="h-4 w-4" />
                    Bảo mật
                  </TabsTrigger>
                </TabsList>

                {/* Personal Information Tab */}
                <TabsContent value="profile" className="space-y-6">
                  <Card className="border border-gray-200 shadow-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <User className="h-5 w-5" />
                        Thông tin cá nhân
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <Label htmlFor="full_name">
                              Họ và tên <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="full_name"
                              value={formData.full_name}
                              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                              required
                              placeholder="Nhập họ và tên"
                            />
                          </div>
                          <div>
                            <Label htmlFor="email">Email</Label>
                            <Input
                              id="email"
                              type="email"
                              value={formData.email}
                              disabled
                              className="bg-gray-50"
                            />
                            <p className="text-xs text-gray-500 mt-1">Email không thể thay đổi</p>
                          </div>
                          <div>
                            <Label htmlFor="phone">Số điện thoại</Label>
                            <Input
                              id="phone"
                              type="tel"
                              value={formData.phone}
                              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                              placeholder="Nhập số điện thoại"
                            />
                          </div>
                          <div>
                            <Label htmlFor="date_of_birth">Ngày sinh</Label>
                            <Input
                              id="date_of_birth"
                              type="date"
                              value={formData.date_of_birth}
                              onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                            />
                          </div>
                          <div>
                            <Label htmlFor="gender">Giới tính</Label>
                            <select
                              id="gender"
                              value={formData.gender}
                              onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">Chọn giới tính</option>
                              <option value="nam">Nam</option>
                              <option value="nu">Nữ</option>
                              <option value="khac">Khác</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <Label>Địa chỉ</Label>
                          <LocationSelector
                            selectedLocations={selectedLocations}
                            onChange={handleLocationChange}
                          />
                        </div>

                        <div>
                          <Label htmlFor="bio">Giới thiệu bản thân</Label>
                          <Textarea
                            id="bio"
                            value={formData.bio}
                            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                            placeholder="Giới thiệu về bản thân, kinh nghiệm, kỹ năng..."
                            rows={4}
                            className="resize-none"
                          />
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t">
                          <Button type="submit" disabled={saving} className="min-w-[120px]">
                            {saving ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Đang lưu...
                              </>
                            ) : (
                              <>
                                <Save className="h-4 w-4 mr-2" />
                                Lưu thay đổi
                              </>
                            )}
                          </Button>
                        </div>
                      </form>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Professional Information Tab */}
                <TabsContent value="professional" className="space-y-6">
                  <Card className="border border-gray-200 shadow-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Briefcase className="h-5 w-5" />
                        Thông tin nghề nghiệp
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <Label htmlFor="current_position">Vị trí hiện tại</Label>
                            <Input
                              id="current_position"
                              value={formData.current_position}
                              onChange={(e) => setFormData({ ...formData, current_position: e.target.value })}
                              placeholder="VD: Frontend Developer"
                            />
                          </div>
                          <div>
                            <Label htmlFor="current_company">Công ty hiện tại</Label>
                            <Input
                              id="current_company"
                              value={formData.current_company}
                              onChange={(e) => setFormData({ ...formData, current_company: e.target.value })}
                              placeholder="Tên công ty"
                            />
                          </div>
                          <div>
                            <Label htmlFor="years_of_experience">Kinh nghiệm (năm)</Label>
                            <Input
                              id="years_of_experience"
                              type="number"
                              min="0"
                              value={formData.years_of_experience}
                              onChange={(e) => setFormData({ ...formData, years_of_experience: e.target.value })}
                              placeholder="VD: 3"
                            />
                          </div>
                          <div>
                            <Label htmlFor="expected_salary">Mức lương mong muốn</Label>
                            <Input
                              id="expected_salary"
                              value={formData.expected_salary}
                              onChange={(e) => setFormData({ ...formData, expected_salary: e.target.value })}
                              placeholder="VD: 20-30 triệu"
                            />
                          </div>
                          <div>
                            <Label htmlFor="job_type_preference">Loại công việc mong muốn</Label>
                            <select
                              id="job_type_preference"
                              value={formData.job_type_preference}
                              onChange={(e) => setFormData({ ...formData, job_type_preference: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="">Chọn loại công việc</option>
                              <option value="full-time">Full-time</option>
                              <option value="part-time">Part-time</option>
                              <option value="contract">Hợp đồng</option>
                              <option value="freelance">Freelance</option>
                              <option value="internship">Thực tập</option>
                            </select>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                            <Globe className="h-4 w-4" />
                            Liên kết mạng xã hội
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <Label htmlFor="linkedin_url" className="flex items-center gap-2">
                                <Linkedin className="h-4 w-4 text-blue-600" />
                                LinkedIn
                              </Label>
                              <Input
                                id="linkedin_url"
                                type="url"
                                value={formData.linkedin_url}
                                onChange={(e) => setFormData({ ...formData, linkedin_url: e.target.value })}
                                placeholder="https://linkedin.com/in/..."
                              />
                            </div>
                            <div>
                              <Label htmlFor="github_url" className="flex items-center gap-2">
                                <Github className="h-4 w-4" />
                                GitHub
                              </Label>
                              <Input
                                id="github_url"
                                type="url"
                                value={formData.github_url}
                                onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                                placeholder="https://github.com/..."
                              />
                            </div>
                            <div>
                              <Label htmlFor="portfolio_url" className="flex items-center gap-2">
                                <FileText className="h-4 w-4" />
                                Portfolio
                              </Label>
                              <Input
                                id="portfolio_url"
                                type="url"
                                value={formData.portfolio_url}
                                onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })}
                                placeholder="https://yourportfolio.com"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t">
                          <Button type="submit" disabled={saving} className="min-w-[120px]">
                            {saving ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Đang lưu...
                              </>
                            ) : (
                              <>
                                <Save className="h-4 w-4 mr-2" />
                                Lưu thay đổi
                              </>
                            )}
                          </Button>
                        </div>
                      </form>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* CV Management Tab */}
                <TabsContent value="cv" className="space-y-6">
                  <Card className="border border-gray-200 shadow-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <FileText className="h-5 w-5" />
                        CV của tôi
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {/* Upload CV Section */}
                      <div className="mb-6 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 transition-colors">
                        <label className="flex flex-col items-center justify-center cursor-pointer">
                          <div className="flex flex-col items-center gap-2">
                            {uploadingCV ? (
                              <>
                                <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
                                <span className="text-sm text-gray-600">Đang tải lên...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="h-8 w-8 text-gray-400" />
                                <span className="text-sm font-medium text-gray-700">Tải CV lên</span>
                                <span className="text-xs text-gray-500">PDF, PNG, JPG, JPEG, GIF, WEBP (tối đa 5MB)</span>
                              </>
                            )}
                          </div>
                          <input
                            type="file"
                            accept=".pdf,.png,.jpg,.jpeg,.gif,.webp"
                            onChange={handleCVUpload}
                            className="hidden"
                            disabled={uploadingCV}
                          />
                        </label>
                      </div>

                      {/* CV List */}
                      {loadingCVs ? (
                        <div className="text-center py-8">
                          <Loader2 className="h-6 w-6 animate-spin text-blue-600 mx-auto mb-2" />
                          <p className="text-sm text-gray-600">Đang tải danh sách CV...</p>
                        </div>
                      ) : cvs.length === 0 ? (
                        <div className="text-center py-12">
                          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-600 mb-2">Bạn chưa có CV nào</p>
                          <p className="text-sm text-gray-500">Tải CV lên hoặc tạo CV mới bằng CV Builder</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {cvs.map((cv) => (
                            <Card key={cv.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex-1">
                                    <h3 className="font-semibold text-gray-900 mb-1">{cv.title}</h3>
                                    <div className="flex items-center gap-2 text-xs text-gray-500">
                                      <span>CV đã tải lên</span>
                                      {cv.is_default && (
                                        <Badge variant="secondary" className="text-xs">Mặc định</Badge>
                                      )}
                                    </div>
                                    <p className="text-xs text-gray-400 mt-1">
                                      {new Date(cv.created_at).toLocaleDateString('vi-VN')}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleViewCV(cv)}
                                    className="flex-1"
                                  >
                                    <Eye className="h-4 w-4 mr-2" />
                                    Xem CV
                                  </Button>
                                  {cv.cv_data?.file_url && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => window.open(getFileUrl(cv.cv_data.file_url), '_blank')}
                                      title="Tải CV về"
                                    >
                                      <Download className="h-4 w-4" />
                                    </Button>
                                  )}
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDeleteCV(cv.id)}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                    title="Xóa CV"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Security Tab */}
                <TabsContent value="security" className="space-y-6">
                  <Card className="border border-gray-200 shadow-sm">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lock className="h-5 w-5" />
                        Đổi mật khẩu
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handlePasswordChange} className="space-y-6">
                        <div>
                          <Label htmlFor="current_password">
                            Mật khẩu hiện tại <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="current_password"
                            type="password"
                            value={passwordData.current_password}
                            onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                            required
                            placeholder="Nhập mật khẩu hiện tại"
                          />
                        </div>
                        <div>
                          <Label htmlFor="new_password">
                            Mật khẩu mới <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="new_password"
                            type="password"
                            value={passwordData.new_password}
                            onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                            required
                            placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                            minLength={6}
                          />
                        </div>
                        <div>
                          <Label htmlFor="confirm_password">
                            Xác nhận mật khẩu mới <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="confirm_password"
                            type="password"
                            value={passwordData.confirm_password}
                            onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                            required
                            placeholder="Nhập lại mật khẩu mới"
                            minLength={6}
                          />
                        </div>
                        <div className="flex justify-end gap-3 pt-4 border-t">
                          <Button type="submit" disabled={saving} className="min-w-[120px]">
                            {saving ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Đang lưu...
                              </>
                            ) : (
                              <>
                                <Lock className="h-4 w-4 mr-2" />
                                Đổi mật khẩu
                              </>
                            )}
                          </Button>
                        </div>
                      </form>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* CV Preview Modal */}
      {showCVPreview && selectedCV && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4" onClick={() => setShowCVPreview(false)}>
          <div className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-xl font-bold">CV: {selectedCV.title}</h3>
              <Button variant="ghost" size="icon" onClick={() => setShowCVPreview(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {selectedCV.cv_data?.file_url ? (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <Button
                      variant="outline"
                      onClick={() => window.open(getFileUrl(selectedCV.cv_data.file_url), '_blank')}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Tải CV
                    </Button>
                  </div>
                  {selectedCV.cv_data.file_type === 'application/pdf' ? (
                    <iframe
                      src={getFileUrl(selectedCV.cv_data.file_url)}
                      className="w-full h-[600px] border rounded-lg"
                      title="CV Preview"
                    />
                  ) : (
                    <img
                      src={getFileUrl(selectedCV.cv_data.file_url)}
                      alt={selectedCV.title}
                      className="w-full h-auto rounded-lg border"
                    />
                  )}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p>CV này được tạo từ CV Builder</p>
                  <p className="text-sm mt-2">Vui lòng sử dụng CV Builder để xem và chỉnh sửa</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
