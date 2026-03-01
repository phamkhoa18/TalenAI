"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import {
  Building2,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Briefcase,
  Users,
  TrendingUp,
  Shield,
  Check,
  Phone,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { authApi } from "@/lib/api";

interface FormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreeToTerms: boolean;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  agreeToTerms?: string;
  general?: string;
}

export default function EmployerRegisterPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const validateEmail = (email: string) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePassword = (password: string) => {
    if (password.length < 6 || password.length > 25) {
      return false;
    }
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    return hasUpperCase && hasLowerCase && hasNumber;
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Vui lòng nhập họ và tên";
    } else if (formData.fullName.trim().length < 2) {
      newErrors.fullName = "Họ và tên phải có ít nhất 2 ký tự";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Vui lòng nhập email";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Email không hợp lệ";
    }

    if (!formData.password) {
      newErrors.password = "Vui lòng nhập mật khẩu";
    } else if (!validatePassword(formData.password)) {
      newErrors.password = "Mật khẩu từ 6 đến 25 ký tự, bao gồm chữ hoa, chữ thường và số";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = "Vui lòng đồng ý với điều khoản";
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
    setErrors({});

    try {
      const response = await authApi.register({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        agreeToTerms: formData.agreeToTerms,
        role: 'recruiter', // Set role as recruiter for employer registration
      });
      
      if (response.success && response.data) {
        // Update user in context
        if (response.data.user) {
          await refreshUser();
        }
        setIsSuccess(true);
        setTimeout(() => {
          // Redirect to employer setup page
          router.push("/employer/setup");
        }, 1500);
      } else {
        // Handle backend validation errors
        // Backend returns errors at top level: { success: false, errors: {...}, message: "..." }
        if (response.errors) {
          setErrors(response.errors);
        } else {
          setErrors({ general: response.message || "Đăng ký thất bại" });
        }
      }
    } catch (error: any) {
      console.error("Register error:", error);
      // Handle network errors or other exceptions
      // apiRequest wraps errors, so check error object structure
      if (error?.errors) {
        setErrors(error.errors);
      } else {
        setErrors({ general: error?.message || "Có lỗi xảy ra. Vui lòng thử lại." });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: keyof FormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  if (isSuccess) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 p-4"
      >
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border-2 border-green-200 p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
          >
            <CheckCircle2 className="h-12 w-12 text-green-600" />
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Đăng ký thành công!
          </h2>
          <p className="text-gray-600 mb-6">
            Tài khoản nhà tuyển dụng của bạn đã được tạo. Vui lòng hoàn thiện thông tin công ty để bắt đầu đăng tin tuyển dụng.
          </p>
          <Link href="/employer/setup">
            <Button className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
              Hoàn thiện thông tin
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <div className="min-h-screen flex">
        {/* Left Side - Form */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-lg"
          >
            {/* Logo & Header */}
            <div className="mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring" }}
                className="inline-flex items-center gap-3 mb-6"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Building2 className="h-6 w-6 text-white" />
                </div>
                <span className="text-2xl font-bold text-gray-900">TalentAI</span>
              </motion.div>
              
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
                Đăng ký Nhà Tuyển Dụng
              </h1>
              <p className="text-lg text-gray-600">
                Tìm kiếm nhân tài phù hợp cho công ty của bạn
              </p>
            </div>

            {/* General Error */}
            <AnimatePresence>
              {errors.general && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2"
                >
                  <AlertCircle className="h-4 w-4" />
                  {errors.general}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Full Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Họ và tên người đại diện *
                </label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => handleChange("fullName", e.target.value)}
                    placeholder="Nhập họ tên"
                    className={`pl-10 pr-4 h-11 text-sm border border-gray-300 rounded-md bg-white transition-all ${
                      errors.fullName 
                        ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/20" 
                        : "focus-visible:border-green-500 focus-visible:ring-green-500/20 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:shadow-sm"
                    }`}
                  />
                </div>
                <AnimatePresence>
                  {errors.fullName && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-2 text-sm text-red-500 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" />
                      {errors.fullName}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email công ty *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="email@congty.com"
                    className={`pl-10 pr-4 h-11 text-sm border border-gray-300 rounded-md bg-white transition-all ${
                      errors.email 
                        ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/20" 
                        : "focus-visible:border-green-500 focus-visible:ring-green-500/20 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:shadow-sm"
                    }`}
                  />
                </div>
                <AnimatePresence>
                  {errors.email && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-2 text-sm text-red-500 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" />
                      {errors.email}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mật khẩu *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    placeholder="Nhập mật khẩu"
                    className={`pl-10 pr-10 h-11 text-sm border border-gray-300 rounded-md bg-white transition-all ${
                      errors.password 
                        ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/20" 
                        : "focus-visible:border-green-500 focus-visible:ring-green-500/20 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:shadow-sm"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <div className="mt-2 text-xs text-gray-500 space-y-1">
                  <p>• Mật khẩu từ 6 đến 25 ký tự</p>
                  <p>• Bao gồm chữ hoa, chữ thường và ký tự số</p>
                </div>
                <AnimatePresence>
                  {errors.password && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-2 text-sm text-red-500 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" />
                      {errors.password}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Xác nhận mật khẩu *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) => handleChange("confirmPassword", e.target.value)}
                    placeholder="Nhập lại mật khẩu"
                    className={`pl-10 pr-10 h-11 text-sm border border-gray-300 rounded-md bg-white transition-all ${
                      errors.confirmPassword 
                        ? "border-red-400 focus-visible:border-red-500 focus-visible:ring-red-500/20" 
                        : "focus-visible:border-green-500 focus-visible:ring-green-500/20 focus-visible:ring-2 focus-visible:ring-offset-0 focus-visible:shadow-sm"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                <AnimatePresence>
                  {errors.confirmPassword && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-2 text-sm text-red-500 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" />
                      {errors.confirmPassword}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Terms & Conditions */}
              <div>
                <label className="flex items-start gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={formData.agreeToTerms}
                    onChange={(e) => handleChange("agreeToTerms", e.target.checked)}
                    className="mt-1 h-5 w-5 text-green-600 border-gray-300 rounded focus:ring-green-500 focus:ring-2 transition-all"
                  />
                  <span className="text-sm text-gray-700 group-hover:text-gray-900 transition-colors leading-relaxed">
                    Tôi đã đọc và đồng ý với{" "}
                    <Link href="/dieu-khoan" className="text-green-600 hover:underline font-semibold">
                      Điều khoản dịch vụ
                    </Link>{" "}
                    và{" "}
                    <Link href="/chinh-sach" className="text-green-600 hover:underline font-semibold">
                      Chính sách bảo mật
                    </Link>{" "}
                    của TalentAI
                  </span>
                </label>
                <AnimatePresence>
                  {errors.agreeToTerms && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-2 text-sm text-red-500 flex items-center gap-1"
                    >
                      <AlertCircle className="h-4 w-4" />
                      {errors.agreeToTerms}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold text-base shadow-md hover:shadow-lg transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"
                    />
                    Đang xử lý...
                  </>
                ) : (
                  "Đăng ký tài khoản nhà tuyển dụng"
                )}
              </Button>
            </form>

            {/* Login Link */}
            <p className="text-center text-sm text-gray-600 mt-8">
              Bạn đã có tài khoản?{" "}
              <Link href="/dang-nhap" className="text-green-600 hover:underline font-semibold">
                Đăng nhập ngay
              </Link>
            </p>

            {/* Register as User Link */}
            <p className="text-center text-sm text-gray-600 mt-4">
              Bạn là ứng viên?{" "}
              <Link href="/dang-ky" className="text-green-600 hover:underline font-semibold">
                Đăng ký tìm việc
              </Link>
            </p>
          </motion.div>
        </div>

        {/* Right Side - Benefits/Info */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 p-12 flex-col justify-center text-white relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
              backgroundSize: '40px 40px'
            }}></div>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="relative z-10"
          >
            <div className="mb-12">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.4, type: "spring" }}
                className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl mb-6 shadow-2xl"
              >
                <Building2 className="h-10 w-10 text-white" />
              </motion.div>
              <h2 className="text-4xl font-bold mb-4">
                Tại sao chọn TalentAI?
              </h2>
              <p className="text-xl text-white/90">
                Nền tảng tuyển dụng hàng đầu với công nghệ AI tiên tiến
              </p>
            </div>

            <div className="space-y-6">
              {[
                {
                  icon: Users,
                  title: "Tìm kiếm nhân tài",
                  description: "Tiếp cận với hơn 2 triệu ứng viên chất lượng cao",
                },
                {
                  icon: TrendingUp,
                  title: "Tăng hiệu quả tuyển dụng",
                  description: "Công nghệ AI giúp tìm ứng viên phù hợp nhanh chóng",
                },
                {
                  icon: Briefcase,
                  title: "Quản lý đơn giản",
                  description: "Quản lý tin tuyển dụng và ứng viên dễ dàng",
                },
                {
                  icon: Shield,
                  title: "Bảo mật tuyệt đối",
                  description: "Thông tin công ty được bảo vệ an toàn",
                },
                {
                  icon: FileText,
                  title: "Hỗ trợ 24/7",
                  description: "Đội ngũ tư vấn chuyên nghiệp luôn sẵn sàng hỗ trợ",
                },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="flex items-start gap-4"
                >
                  <div className="flex-shrink-0 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{item.title}</h3>
                    <p className="text-white/80 text-sm">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="absolute bottom-8 left-12 right-12 text-white/60 text-sm"
          >
            <p>© {new Date().getFullYear()}. All Rights Reserved. TalentAI Vietnam JSC.</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

