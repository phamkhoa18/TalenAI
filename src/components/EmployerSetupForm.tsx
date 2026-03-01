"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Phone,
  Building2,
  FileText,
  MapPin,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Sparkles,
  Briefcase,
  Mail,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import LocationSelector, { SelectedLocation } from "@/components/LocationSelector";

interface FormData {
  fullName: string;
  gender: string;
  phone: string;
  company: string;
  taxCode: string;
  location: SelectedLocation[];
  consultationNeeds: string[];
}

interface FormErrors {
  fullName?: string;
  gender?: string;
  phone?: string;
  company?: string;
  taxCode?: string;
  location?: string;
}

interface TaxCodeInfo {
  name: string;
  nameEn?: string;
  shortName?: string;
  address?: string;
}

export default function EmployerSetupForm() {
  const [formData, setFormData] = useState<FormData>({
    fullName: "khoa pham",
    gender: "",
    phone: "",
    company: "",
    taxCode: "",
    location: [],
    consultationNeeds: [],
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isCheckingTax, setIsCheckingTax] = useState(false);
  const [taxCodeInfo, setTaxCodeInfo] = useState<TaxCodeInfo | null>(null);
  const [taxCodeError, setTaxCodeError] = useState<string>("");

  const consultationOptions = [
    "Tư vấn quy trình tuyển dụng",
    "Tư vấn xây dựng thương hiệu tuyển dụng",
    "Tư vấn chiến lược nhân sự",
    "Tư vấn đào tạo nhân viên",
    "Tư vấn quản lý ứng viên",
    "Tư vấn khác",
  ];

  // Load saved data
  useEffect(() => {
    const savedData = localStorage.getItem("employer-setup-data");
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setFormData((prev) => ({ ...prev, ...data }));
      } catch (error) {
        console.error("Error loading saved data:", error);
      }
    }
  }, []);

  const validatePhone = (phone: string) => {
    const re = /^(0[3|5|7|8|9])+([0-9]{8})$/;
    return re.test(phone);
  };

  const validateTaxCode = (taxCode: string) => {
    // Mã số thuế Việt Nam: 10 hoặc 13 chữ số
    const re = /^[0-9]{10}$|^[0-9]{13}$/;
    return re.test(taxCode);
  };

  // Check tax code API
  const checkTaxCode = async (taxCode: string) => {
    if (!validateTaxCode(taxCode)) {
      setTaxCodeError("Mã số thuế phải có 10 hoặc 13 chữ số");
      setTaxCodeInfo(null);
      return;
    }

    setIsCheckingTax(true);
    setTaxCodeError("");

    try {
      // Using VietQR.IO API (demo - in production, you'd need API key)
      // For demo, we'll use a mock response
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Mock API response - in real app, use: https://api.vietqr.io/v2/business/{taxCode}
      const mockTaxCodes: Record<string, TaxCodeInfo> = {
        "0100109106": {
          name: "Công ty TNHH Công nghệ TalentAI",
          nameEn: "TalentAI Technology Co., Ltd",
          shortName: "TalentAI",
          address: "123 Đường ABC, Quận 1, TP. Hồ Chí Minh",
        },
        "0101234567": {
          name: "Công ty Cổ phần Phát triển Phần mềm",
          nameEn: "Software Development Joint Stock Company",
          address: "456 Đường XYZ, Quận Cầu Giấy, Hà Nội",
        },
      };

      if (mockTaxCodes[taxCode]) {
        setTaxCodeInfo(mockTaxCodes[taxCode]);
        setTaxCodeError("");
        // Auto-fill company name if empty
        if (!formData.company) {
          setFormData((prev) => ({
            ...prev,
            company: mockTaxCodes[taxCode].name,
          }));
        }
      } else {
        // In real app, make API call:
        // const response = await fetch(`https://api.vietqr.io/v2/business/${taxCode}`);
        // const data = await response.json();
        
        // For demo, show error for unknown tax codes
        setTaxCodeError("Không tìm thấy thông tin công ty với mã số thuế này");
        setTaxCodeInfo(null);
      }
    } catch (error) {
      console.error("Error checking tax code:", error);
      setTaxCodeError("Lỗi khi kiểm tra mã số thuế. Vui lòng thử lại.");
      setTaxCodeInfo(null);
    } finally {
      setIsCheckingTax(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Họ và tên không được để trống";
    }

    if (!formData.gender) {
      newErrors.gender = "Vui lòng chọn giới tính";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Số điện thoại cá nhân không được để trống";
    } else if (!validatePhone(formData.phone)) {
      newErrors.phone = "Số điện thoại không hợp lệ (VD: 0912345678)";
    }

    if (!formData.company.trim()) {
      newErrors.company = "Tên công ty không được để trống";
    }

    if (!formData.taxCode.trim()) {
      newErrors.taxCode = "Mã số thuế không được để trống";
    } else if (!validateTaxCode(formData.taxCode)) {
      newErrors.taxCode = "Mã số thuế phải có 10 hoặc 13 chữ số";
    } else if (taxCodeError) {
      newErrors.taxCode = taxCodeError;
    }

    if (formData.location.length === 0) {
      newErrors.location = "Tỉnh/thành phố không được để trống";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Save to localStorage
    const dataToSave = {
      ...formData,
      role: "employer",
      completedAt: new Date().toISOString(),
    };
    localStorage.setItem("employer-setup-data", JSON.stringify(dataToSave));

    setIsSubmitting(false);
    setIsSuccess(true);

    // Redirect after 2 seconds
    setTimeout(() => {
      window.location.href = "/";
    }, 2000);
  };

  const handleChange = (field: keyof FormData, value: string | string[] | SelectedLocation[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleTaxCodeChange = (value: string) => {
    handleChange("taxCode", value);
    setTaxCodeInfo(null);
    setTaxCodeError("");

    // Auto check when user finishes typing (10 or 13 digits)
    if (validateTaxCode(value)) {
      checkTaxCode(value);
    }
  };

  const toggleConsultationNeed = (need: string) => {
    setFormData((prev) => {
      const current = prev.consultationNeeds;
      const updated = current.includes(need)
        ? current.filter((n) => n !== need)
        : [...current, need];
      return { ...prev, consultationNeeds: updated };
    });
  };

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4"
      >
        <Card className="w-full max-w-md border-2 border-green-200 bg-white shadow-xl">
          <CardContent className="p-8 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
            >
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Thiết lập thành công!
            </h2>
            <p className="text-gray-600 mb-4">
              Thông tin nhà tuyển dụng đã được lưu. Đang chuyển hướng...
            </p>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto"
            />
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Briefcase className="h-7 w-7 text-white" />
            </div>
            <span className="text-3xl font-bold text-gray-900">TalentAI Platform</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            Chào mừng {formData.fullName || "bạn"}
          </h1>
          <p className="text-lg text-gray-600 mb-1">
            Đến với Smart Recruitment Platform
          </p>
          <p className="text-sm text-gray-500">
            Vui lòng điền các thông tin nhà tuyển dụng bên dưới để chúng tôi hỗ trợ bạn tốt hơn:
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <Card className="border-2 border-gray-200 bg-white shadow-xl">
              <CardContent className="p-6 sm:p-8">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-1 flex items-center gap-2">
                    <User className="h-5 w-5 text-blue-600" />
                    Thông tin nhà tuyển dụng
                  </h2>
                  <p className="text-sm text-gray-600">
                    Điền đầy đủ thông tin để chúng tôi có thể hỗ trợ bạn tốt nhất
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Full Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Họ và tên <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => handleChange("fullName", e.target.value)}
                        placeholder="Nhập họ và tên"
                        className={`pl-10 pr-4 h-11 text-sm border border-gray-300 rounded-md bg-white transition-all ${
                          errors.fullName
                            ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                            : "focus-visible:border-blue-500 focus-visible:ring-blue-500/20 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:shadow-sm"
                        }`}
                      />
                    </div>
                    <AnimatePresence>
                      {errors.fullName && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mt-1.5 text-sm text-red-500 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />
                          {errors.fullName}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Gender */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Giới tính <span className="text-red-500">*</span>
                    </label>
                    <div className="flex gap-4">
                      {["Nam", "Nữ"].map((gender) => (
                        <label
                          key={gender}
                          className={`flex items-center gap-2 cursor-pointer group ${
                            formData.gender === gender.toLowerCase()
                              ? "text-blue-600"
                              : "text-gray-700"
                          }`}
                        >
                          <input
                            type="radio"
                            name="gender"
                            value={gender.toLowerCase()}
                            checked={formData.gender === gender.toLowerCase()}
                            onChange={(e) => handleChange("gender", e.target.value)}
                            className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                          />
                          <span className="text-sm font-medium">{gender}</span>
                        </label>
                      ))}
                    </div>
                    <AnimatePresence>
                      {errors.gender && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mt-1.5 text-sm text-red-500 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />
                          {errors.gender}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Số điện thoại cá nhân <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        placeholder="Nhập số điện thoại cá nhân"
                        className={`pl-10 pr-4 h-11 text-sm border border-gray-300 rounded-md bg-white transition-all ${
                          errors.phone
                            ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                            : "focus-visible:border-blue-500 focus-visible:ring-blue-500/20 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:shadow-sm"
                        }`}
                      />
                    </div>
                    <AnimatePresence>
                      {errors.phone && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mt-1.5 text-sm text-red-500 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />
                          {errors.phone}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Company */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Công ty <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="text"
                        value={formData.company}
                        onChange={(e) => handleChange("company", e.target.value)}
                        placeholder="Nhập tên công ty"
                        className={`pl-10 pr-4 h-11 text-sm border border-gray-300 rounded-md bg-white transition-all ${
                          errors.company
                            ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                            : "focus-visible:border-blue-500 focus-visible:ring-blue-500/20 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:shadow-sm"
                        }`}
                      />
                    </div>
                    <AnimatePresence>
                      {errors.company && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mt-1.5 text-sm text-red-500 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />
                          {errors.company}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Tax Code */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Mã số thuế công ty <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        type="text"
                        value={formData.taxCode}
                        onChange={(e) => handleTaxCodeChange(e.target.value)}
                        placeholder="Nhập mã số thuế (10 hoặc 13 chữ số)"
                        maxLength={13}
                        className={`pl-10 pr-10 h-11 text-sm border border-gray-300 rounded-md bg-white transition-all ${
                          errors.taxCode || taxCodeError
                            ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/20"
                            : taxCodeInfo
                            ? "border-green-400 focus-visible:border-green-500"
                            : "focus-visible:border-blue-500 focus-visible:ring-blue-500/20 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:shadow-sm"
                        }`}
                      />
                      {isCheckingTax && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                        </div>
                      )}
                      {taxCodeInfo && !isCheckingTax && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <CheckCircle2 className="h-4 w-4 text-green-500" />
                        </div>
                      )}
                    </div>
                    <AnimatePresence>
                      {taxCodeInfo && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg"
                        >
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-green-900">
                                {taxCodeInfo.name}
                              </p>
                              {taxCodeInfo.address && (
                                <p className="text-xs text-green-700 mt-1">
                                  {taxCodeInfo.address}
                                </p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                      {(errors.taxCode || taxCodeError) && (
                        <motion.p
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          className="mt-1.5 text-sm text-red-500 flex items-center gap-1"
                        >
                          <AlertCircle className="h-4 w-4" />
                          {errors.taxCode || taxCodeError}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Location */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Địa điểm làm việc <span className="text-red-500">*</span>
                      </label>
                      <LocationSelector
                        selectedLocations={formData.location}
                        onChange={(locations) => handleChange("location", locations)}
                        className="w-full"
                      />
                      <AnimatePresence>
                        {errors.location && (
                          <motion.p
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="mt-1.5 text-sm text-red-500 flex items-center gap-1"
                          >
                            <AlertCircle className="h-4 w-4" />
                            {errors.location}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                    
                    {/* Show selected location details */}
                    {formData.location.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 bg-blue-50 border border-blue-200 rounded-lg"
                      >
                        <p className="text-xs font-semibold text-blue-900 mb-1">
                          Địa điểm đã chọn:
                        </p>
                        {formData.location.map((loc, index) => (
                          <p key={index} className="text-sm text-blue-700">
                            {loc.wardName && `${loc.wardName}, `}
                            {loc.districtName && `${loc.districtName}, `}
                            {loc.provinceName}
                          </p>
                        ))}
                      </motion.div>
                    )}
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-11 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold text-base shadow-md hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Đang xử lý...
                      </>
                    ) : (
                      <>
                        Lưu và Tiếp tục
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* Right Side - Consultation Needs */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-1"
          >
            <Card className="border-2 border-blue-100 bg-white shadow-lg sticky top-8">
              <CardContent className="p-6">
                <div className="mb-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                    Nhu cầu tư vấn
                  </h3>
                  <p className="text-xs text-gray-600">
                    Chọn các dịch vụ bạn quan tâm (không bắt buộc)
                  </p>
                </div>

                <div className="space-y-2">
                  {consultationOptions.map((option, index) => (
                    <motion.label
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.05 }}
                      className={`flex items-start gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        formData.consultationNeeds.includes(option)
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.consultationNeeds.includes(option)}
                        onChange={() => toggleConsultationNeed(option)}
                        className="mt-0.5 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                      <span className="text-sm text-gray-700 flex-1">
                        {option}
                      </span>
                      {formData.consultationNeeds.includes(option) && (
                        <Check className="h-4 w-4 text-blue-600 flex-shrink-0" />
                      )}
                    </motion.label>
                  ))}
                </div>

                {formData.consultationNeeds.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200"
                  >
                    <p className="text-xs text-blue-700 font-medium">
                      Đã chọn {formData.consultationNeeds.length} dịch vụ
                    </p>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}













