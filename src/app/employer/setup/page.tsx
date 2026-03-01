"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { employerApi } from "@/lib/api";
import { Building2, Save, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const VIETNAM_PROVINCES = [
  "Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ",
  "An Giang", "Bà Rịa - Vũng Tàu", "Bắc Giang", "Bắc Kạn", "Bạc Liêu",
  "Bắc Ninh", "Bến Tre", "Bình Định", "Bình Dương", "Bình Phước",
  "Bình Thuận", "Cà Mau", "Cao Bằng", "Đắk Lắk", "Đắk Nông",
  "Điện Biên", "Đồng Nai", "Đồng Tháp", "Gia Lai", "Hà Giang",
  "Hà Nam", "Hà Tĩnh", "Hải Dương", "Hậu Giang", "Hòa Bình",
  "Hưng Yên", "Khánh Hòa", "Kiên Giang", "Kon Tum", "Lai Châu",
  "Lâm Đồng", "Lạng Sơn", "Lào Cai", "Long An", "Nam Định",
  "Nghệ An", "Ninh Bình", "Ninh Thuận", "Phú Thọ", "Phú Yên",
  "Quảng Bình", "Quảng Nam", "Quảng Ngãi", "Quảng Ninh", "Quảng Trị",
  "Sóc Trăng", "Sơn La", "Tây Ninh", "Thái Bình", "Thái Nguyên",
  "Thanh Hóa", "Thừa Thiên Huế", "Tiền Giang", "Trà Vinh", "Tuyên Quang",
  "Vĩnh Long", "Vĩnh Phúc", "Yên Bái"
];

const CONSULTATION_NEEDS = [
  "Tư vấn tuyển dụng",
  "Tư vấn quản lý nhân sự",
  "Tư vấn đào tạo",
  "Tư vấn lương thưởng",
  "Tư vấn pháp lý lao động",
];

export default function EmployerSetupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    fullName: "",
    gender: "" as "nam" | "nu" | "",
    phone: "",
    company: "",
    taxCode: "",
    location: [] as string[],
    consultationNeeds: [] as string[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});

    try {
      const response = await employerApi.setup(formData);
      if (response.success) {
        router.push("/employer");
      } else {
        if (response.data?.errors) {
          setErrors(response.data.errors);
        } else {
          alert(response.message || "Có lỗi xảy ra");
        }
      }
    } catch (error: any) {
      console.error("Error setting up employer:", error);
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        alert("Có lỗi xảy ra khi thiết lập");
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleLocation = (province: string) => {
    setFormData(prev => ({
      ...prev,
      location: prev.location.includes(province)
        ? prev.location.filter(l => l !== province)
        : [...prev.location, province]
    }));
  };

  const toggleConsultationNeed = (need: string) => {
    setFormData(prev => ({
      ...prev,
      consultationNeeds: prev.consultationNeeds.includes(need)
        ? prev.consultationNeeds.filter(n => n !== need)
        : [...prev.consultationNeeds, need]
    }));
  };

  return (
    <div className="p-8">
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Quay lại
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">Thiết lập hồ sơ nhà tuyển dụng</h1>
        <p className="text-gray-600 mt-1">Vui lòng điền đầy đủ thông tin để bắt đầu</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Info */}
            <Card>
              <CardHeader>
                <CardTitle>Thông tin cá nhân</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Họ và tên *</Label>
                  <Input
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Nguyễn Văn A"
                    className={errors.fullName ? "border-red-500" : ""}
                  />
                  {errors.fullName && (
                    <p className="text-sm text-red-500 mt-1">{errors.fullName}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Giới tính *</Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value: "nam" | "nu") => setFormData({ ...formData, gender: value })}
                    >
                      <SelectTrigger className={errors.gender ? "border-red-500" : ""}>
                        <SelectValue placeholder="Chọn giới tính" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nam">Nam</SelectItem>
                        <SelectItem value="nu">Nữ</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.gender && (
                      <p className="text-sm text-red-500 mt-1">{errors.gender}</p>
                    )}
                  </div>
                  <div>
                    <Label>Số điện thoại *</Label>
                    <Input
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="0912345678"
                      className={errors.phone ? "border-red-500" : ""}
                    />
                    {errors.phone && (
                      <p className="text-sm text-red-500 mt-1">{errors.phone}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Company Info */}
            <Card>
              <CardHeader>
                <CardTitle>Thông tin công ty</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Tên công ty *</Label>
                  <Input
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="Công ty ABC"
                    className={errors.company ? "border-red-500" : ""}
                  />
                  {errors.company && (
                    <p className="text-sm text-red-500 mt-1">{errors.company}</p>
                  )}
                </div>
                <div>
                  <Label>Mã số thuế *</Label>
                  <Input
                    value={formData.taxCode}
                    onChange={(e) => setFormData({ ...formData, taxCode: e.target.value })}
                    placeholder="0123456789"
                    className={errors.taxCode ? "border-red-500" : ""}
                  />
                  {errors.taxCode && (
                    <p className="text-sm text-red-500 mt-1">{errors.taxCode}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Location */}
            <Card>
              <CardHeader>
                <CardTitle>Tỉnh/Thành phố hoạt động *</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                  {VIETNAM_PROVINCES.map((province) => (
                    <button
                      key={province}
                      type="button"
                      onClick={() => toggleLocation(province)}
                      className={`p-2 text-sm rounded border text-left transition-colors ${
                        formData.location.includes(province)
                          ? "bg-green-50 border-green-500 text-green-700"
                          : "bg-white border-gray-200 hover:border-green-300"
                      }`}
                    >
                      {province}
                    </button>
                  ))}
                </div>
                {errors.location && (
                  <p className="text-sm text-red-500 mt-2">{errors.location}</p>
                )}
              </CardContent>
            </Card>

            {/* Consultation Needs */}
            <Card>
              <CardHeader>
                <CardTitle>Nhu cầu tư vấn (tùy chọn)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {CONSULTATION_NEEDS.map((need) => (
                    <label
                      key={need}
                      className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formData.consultationNeeds.includes(need)}
                        onChange={() => toggleConsultationNeed(need)}
                        className="w-4 h-4"
                      />
                      <span>{need}</span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div>
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Thông tin</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-sm text-gray-600">
                  <p>
                    Vui lòng điền đầy đủ thông tin để có thể đăng tin tuyển dụng.
                  </p>
                  <p>
                    Thông tin của bạn sẽ được bảo mật và chỉ hiển thị cho ứng viên khi cần thiết.
                  </p>
                </div>
                <Button
                  type="submit"
                  className="w-full mt-6"
                  disabled={loading}
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? "Đang lưu..." : "Lưu thông tin"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}


