"use client";

import { useState, useEffect } from "react";
import { companiesApi, Company } from "@/lib/api";
import {
  MapPin,
  Globe,
  Mail,
  Phone,
  Building2,
  Users,
  Calendar,
  TrendingUp,
  Star,
  Award,
  Briefcase,
  Heart,
  Share2,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Linkedin,
  Facebook,
  Twitter,
  Instagram,
  Eye,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import JobCard from "@/components/JobCard";
import { motion } from "framer-motion";
import Breadcrumb from "@/components/Breadcrumb";
import { getFileUrl } from "@/lib/api/config";

// Mock data - In real app, fetch from API
const companyData: Record<string, any> = {
  "cong-ty-co-phan-cong-nghe-abc": {
    id: 1,
    name: "Công ty Cổ phần Công nghệ ABC",
    logo: "ABC",
    tagline: "Đổi mới công nghệ, Kiến tạo tương lai",
    description: "Công ty Cổ phần Công nghệ ABC là một trong những công ty công nghệ hàng đầu tại Việt Nam, chuyên phát triển các sản phẩm công nghệ hiện đại và giải pháp số cho doanh nghiệp. Với đội ngũ hơn 150 nhân viên tài năng, chúng tôi đang không ngừng đổi mới và phát triển.",
    fullDescription: `
      <p class="text-gray-700 mb-4 leading-relaxed">Công ty Cổ phần Công nghệ ABC được thành lập năm 2015 với sứ mệnh mang đến những giải pháp công nghệ tiên tiến cho các doanh nghiệp Việt Nam. Chúng tôi chuyên về phát triển phần mềm, ứng dụng di động, và các giải pháp số hóa doanh nghiệp.</p>
      
      <p class="text-gray-700 mb-4 leading-relaxed">Với hơn 8 năm kinh nghiệm trong ngành, ABC đã phục vụ hơn 500 khách hàng lớn nhỏ, từ các startup đến các tập đoàn đa quốc gia. Chúng tôi tự hào về đội ngũ kỹ sư tài năng và môi trường làm việc sáng tạo, nơi mỗi nhân viên đều có cơ hội phát triển và đóng góp vào sự thành công của công ty.</p>
      
      <h3 class="font-semibold text-gray-900 mb-3 mt-6 text-base">Giá trị cốt lõi</h3>
      <ul class="list-none space-y-2 text-gray-700 mb-4">
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span><strong>Đổi mới:</strong> Luôn tìm kiếm và áp dụng công nghệ mới nhất</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span><strong>Chất lượng:</strong> Cam kết mang đến sản phẩm và dịch vụ tốt nhất</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span><strong>Đồng đội:</strong> Xây dựng môi trường làm việc hợp tác và hỗ trợ</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span><strong>Phát triển:</strong> Đầu tư vào phát triển nhân tài và kỹ năng</span></li>
      </ul>
    `,
    industry: "Công nghệ thông tin",
    size: "51-200 nhân viên",
    founded: 2015,
    location: "Hà Nội",
    address: "Tầng 5, Tòa nhà ABC, 123 Đường ABC, Quận Cầu Giấy, Hà Nội",
    website: "https://abc.com",
    email: "hr@abc.com",
    phone: "024 1234 5678",
    rating: 4.8,
    reviews: 156,
    views: 12450,
    jobsCount: 12,
    benefits: [
      "Lương thưởng cạnh tranh",
      "Bảo hiểm đầy đủ (BHXH, BHYT, BHTN)",
      "Làm việc từ xa linh hoạt",
      "Đào tạo và phát triển kỹ năng",
      "Môi trường làm việc trẻ trung, năng động",
      "Thưởng hiệu suất và cổ phần",
      "Du lịch team building hàng năm",
      "Phụ cấp ăn trưa và gửi xe",
      "Phòng gym và khu vực giải trí",
      "Chế độ nghỉ phép linh hoạt",
    ],
    culture: [
      "Môi trường làm việc cởi mở và minh bạch",
      "Khuyến khích đổi mới và sáng tạo",
      "Cân bằng công việc và cuộc sống",
      "Cơ hội thăng tiến rõ ràng",
      "Đội ngũ đa dạng và hòa nhập",
    ],
    socialLinks: {
      linkedin: "https://linkedin.com/company/abc",
      facebook: "https://facebook.com/abc",
      twitter: "https://twitter.com/abc",
    },
    stats: {
      employees: 150,
      projects: 500,
      clients: 450,
      countries: 3,
    },
  },
  "tech-solutions-vietnam": {
    id: 2,
    name: "Tech Solutions Vietnam",
    logo: "TSV",
    tagline: "Giải pháp công nghệ cho tương lai",
    description: "Tech Solutions Vietnam là công ty công nghệ hàng đầu chuyên cung cấp giải pháp phần mềm cho doanh nghiệp.",
    fullDescription: `
      <p class="text-gray-700 mb-4 leading-relaxed">Tech Solutions Vietnam được thành lập năm 2018, chuyên cung cấp các giải pháp phần mềm và dịch vụ công nghệ cho doanh nghiệp.</p>
    `,
    industry: "Công nghệ thông tin",
    size: "201-500 nhân viên",
    founded: 2018,
    location: "Hồ Chí Minh",
    address: "Tầng 10, Tòa nhà TSV, 456 Đường XYZ, Quận 1, Hồ Chí Minh",
    website: "https://tsv.com",
    email: "hr@tsv.com",
    phone: "028 9876 5432",
    rating: 4.6,
    reviews: 89,
    views: 8920,
    jobsCount: 8,
    benefits: [
      "Lương cao",
      "Bảo hiểm",
      "Làm việc từ xa",
      "Đào tạo",
      "Môi trường tốt",
    ],
    culture: [],
    socialLinks: {},
    stats: {
      employees: 350,
      projects: 800,
      clients: 600,
      countries: 5,
    },
  },
};

const companyJobs = [
  {
    id: 1,
    title: "Senior Frontend Developer",
    company: "Công ty Cổ phần Công nghệ ABC",
    companyLogo: "ABC",
    location: "Hà Nội",
    salary: "20-30 triệu",
    type: "Full-time",
    posted: "2 giờ trước",
    urgent: true,
    skills: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
    experience: "3-5 năm",
    description: "Chúng tôi đang tìm kiếm một Senior Frontend Developer có kinh nghiệm với React và TypeScript để tham gia vào đội ngũ phát triển sản phẩm của chúng tôi.",
    views: 1245,
  },
  {
    id: 2,
    title: "Backend Developer (Node.js)",
    company: "Công ty Cổ phần Công nghệ ABC",
    companyLogo: "ABC",
    location: "Hà Nội",
    salary: "25-35 triệu",
    type: "Full-time",
    posted: "1 ngày trước",
    urgent: false,
    skills: ["Node.js", "MongoDB", "Express", "Redis"],
    experience: "2-4 năm",
    description: "Tìm kiếm Backend Developer có kinh nghiệm với Node.js và MongoDB để phát triển hệ thống backend.",
    views: 892,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
};

export default function CompanyDetail({ companySlug }: { companySlug: string }) {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("about");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadCompany();
  }, [companySlug]);

  const loadCompany = async () => {
    if (!companySlug || companySlug === 'undefined') {
      console.error('[CompanyDetail] Invalid slug:', companySlug);
      setError('Slug không hợp lệ');
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      console.log('[CompanyDetail] Loading company with slug:', companySlug);
      const response = await companiesApi.getCompanyBySlug(companySlug);
      console.log('[CompanyDetail] Full API Response:', JSON.stringify(response, null, 2));
      
      if (!response) {
        console.error('[CompanyDetail] No response from API');
        setError('Không thể tải thông tin công ty');
        return;
      }
      
      if (response.success) {
        if (response.data) {
          console.log('[CompanyDetail] ✅ Company Data received:', response.data);
          setCompany(response.data);
        } else {
          console.error('[CompanyDetail] ❌ Response success but no data:', response);
          setError('Không tìm thấy thông tin công ty');
        }
      } else {
        const errorMsg = response.message || 'Không thể tải thông tin công ty';
        console.error('[CompanyDetail] ❌ API Error:', errorMsg);
        console.error('[CompanyDetail] Full error response:', response);
        setError(errorMsg);
      }
    } catch (error) {
      console.error('[CompanyDetail] ❌ Exception loading company:', error);
      if (error instanceof Error) {
        console.error('[CompanyDetail] Error message:', error.message);
        console.error('[CompanyDetail] Error stack:', error.stack);
        setError(error.message || 'Lỗi kết nối đến server');
      } else {
        setError('Lỗi không xác định');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
          <p className="text-gray-600">Đang tải thông tin công ty...</p>
        </div>
      </div>
    );
  }

  if (!company || error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <p className="text-gray-600 mb-2 text-lg font-medium">
            {error || 'Không tìm thấy công ty'}
          </p>
          {error && (
            <p className="text-gray-500 mb-4 text-sm">
              Slug: {companySlug}
            </p>
          )}
          <Link href="/cong-ty">
            <Button>Quay lại danh sách</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Get jobs from company data (from API response)
  const companyJobs = (company as any)?.jobs || [];

  const breadcrumbItems = [
    { label: "Công ty", href: "/cong-ty" },
    { label: company.name },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-40">
        <div className="container mx-auto px-4 max-w-7xl py-3">
          <div className="flex items-center justify-between">
            <Breadcrumb items={breadcrumbItems} />
            <Link href="/cong-ty">
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 max-w-7xl py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6">
              <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-2 border-gray-100 shadow-md flex-shrink-0 mx-auto sm:mx-0">
                {company.logo ? (
                  <img src={getFileUrl(company.logo)} alt={company.name} className="w-full h-full object-cover" onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                    (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                  }} />
                ) : null}
                <AvatarFallback className="bg-gray-50 text-gray-700 font-bold text-xl sm:text-2xl">
                  {company.name?.substring(0, 2).toUpperCase() || 'CO'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 w-full">
                <div className="flex flex-col sm:flex-row items-start justify-between mb-3 gap-3">
                  <div className="flex-1 w-full">
                    <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-2">{company.name}</h1>
                    {company.description && (
                      <p className="text-base sm:text-lg text-gray-600 mb-4 line-clamp-2">{company.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm text-gray-600">
                      <div className="flex items-center">
                        <Star className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 fill-yellow-400 text-yellow-400" />
                        <span className="font-semibold text-gray-900">{company.rating || 0}</span>
                        <span className="text-gray-400 ml-1">({company.total_reviews || 0})</span>
                      </div>
                      <div className="flex items-center">
                        <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 text-gray-400" />
                        <span>{company.total_jobs || 0} việc làm</span>
                      </div>
                      <div className="flex items-center">
                        <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 text-gray-400" />
                        <span>{(company.total_views || 0).toLocaleString('vi-VN')} lượt xem</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-9 flex-1 sm:flex-initial"
                    >
                      <Heart className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Theo dõi</span>
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" className="h-9 w-9">
                          <Share2 className="h-4 w-4 text-gray-400" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem>Chia sẻ qua email</DropdownMenuItem>
                        <DropdownMenuItem>Copy link</DropdownMenuItem>
                        <DropdownMenuItem>Chia sẻ Facebook</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs */}
            <motion.div variants={itemVariants}>
              <div className="w-full">
                <div className="grid grid-cols-2 sm:grid-cols-4 bg-white border border-gray-200 rounded-lg p-1 mb-6 gap-1">
                  <button
                    onClick={() => setActiveTab("about")}
                    className={`px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-all ${
                      activeTab === "about"
                        ? "bg-gray-900 text-white"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    Giới thiệu
                  </button>
                  <button
                    onClick={() => setActiveTab("jobs")}
                    className={`px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-all ${
                      activeTab === "jobs"
                        ? "bg-gray-900 text-white"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    Việc làm <span className="hidden sm:inline">({company.total_jobs || 0})</span>
                  </button>
                  <button
                    onClick={() => setActiveTab("benefits")}
                    className={`px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-all ${
                      activeTab === "benefits"
                        ? "bg-gray-900 text-white"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    Quyền lợi
                  </button>
                  <button
                    onClick={() => setActiveTab("reviews")}
                    className={`px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-all ${
                      activeTab === "reviews"
                        ? "bg-gray-900 text-white"
                        : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                    }`}
                  >
                    Đánh giá
                  </button>
                </div>

                {/* About Tab */}
                {activeTab === "about" && (
                  <div className="mt-0">
                  <Card className="border border-gray-200 bg-white shadow-sm">
                    <CardContent className="p-6">
                      <h2 className="text-lg font-semibold text-gray-900 mb-4">Về công ty</h2>
                      <div
                        className="prose prose-sm max-w-none text-gray-700 leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: company.about || company.description || '' }}
                      />
                    </CardContent>
                  </Card>

                  {/* Company Stats */}
                  <Card className="border border-gray-200 bg-white shadow-sm mt-6">
                    <CardContent className="p-6">
                      <h2 className="text-lg font-semibold text-gray-900 mb-5">Thống kê</h2>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                        <div className="text-center p-3 sm:p-4 bg-gray-50 rounded-lg">
                          <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{company.total_jobs || 0}</div>
                          <div className="text-xs sm:text-sm text-gray-600">Việc làm</div>
                        </div>
                        <div className="text-center p-3 sm:p-4 bg-gray-50 rounded-lg">
                          <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{(company.total_views || 0).toLocaleString('vi-VN')}</div>
                          <div className="text-xs sm:text-sm text-gray-600">Lượt xem</div>
                        </div>
                        <div className="text-center p-3 sm:p-4 bg-gray-50 rounded-lg">
                          <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{company.total_reviews || 0}</div>
                          <div className="text-xs sm:text-sm text-gray-600">Đánh giá</div>
                        </div>
                        <div className="text-center p-3 sm:p-4 bg-gray-50 rounded-lg">
                          <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-1">{company.rating ? company.rating.toFixed(1) : '0.0'}</div>
                          <div className="text-xs sm:text-sm text-gray-600">Điểm đánh giá</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  </div>
                )}

                {/* Jobs Tab */}
                {activeTab === "jobs" && (
                  <div className="mt-0">
                    <div className="space-y-4">
                      {companyJobs.length > 0 ? (
                        <>
                          {companyJobs
                            .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                            .map((job: any) => {
                              // Format salary function (same as /viec-lam page)
                              const formatSalary = (job: any): string => {
                                if (job.salary_display) return job.salary_display;
                                if (job.salary_type === 'negotiable' || job.salary_type === 'thỏa thuận') {
                                  return 'Thỏa thuận';
                                }
                                if (job.salary_min && job.salary_max) {
                                  if (job.salary_min >= 1000000 && job.salary_max >= 1000000) {
                                    const min = (job.salary_min / 1000000).toFixed(0);
                                    const max = (job.salary_max / 1000000).toFixed(0);
                                    return `${min} - ${max} triệu VND`;
                                  } else {
                                    const min = job.salary_min.toLocaleString('vi-VN');
                                    const max = job.salary_max.toLocaleString('vi-VN');
                                    return `${min} - ${max} VND`;
                                  }
                                }
                                if (job.salary_min) {
                                  if (job.salary_min >= 1000000) {
                                    const min = (job.salary_min / 1000000).toFixed(0);
                                    return `Từ ${min} triệu VND`;
                                  } else {
                                    return `Từ ${job.salary_min.toLocaleString('vi-VN')} VND`;
                                  }
                                }
                                if (job.salary_max) {
                                  if (job.salary_max >= 1000000) {
                                    const max = (job.salary_max / 1000000).toFixed(0);
                                    return `Đến ${max} triệu VND`;
                                  } else {
                                    return `Đến ${job.salary_max.toLocaleString('vi-VN')} VND`;
                                  }
                                }
                                return "Thỏa thuận";
                              };

                              // Format experience (add "năm" if not present)
                              const formatExperience = (exp: string | undefined) => {
                                if (!exp) return '';
                                if (exp.includes('năm')) return exp;
                                return `${exp} năm`;
                              };

                              // Format posted date
                              const formatPosted = () => {
                                if (job.posted_at) {
                                  return new Date(job.posted_at).toLocaleDateString('vi-VN', { 
                                    day: 'numeric', 
                                    month: 'numeric',
                                    year: 'numeric'
                                  });
                                }
                                return '';
                              };

                              return (
                                <JobCard
                                  key={job.id}
                                  id={job.id}
                                  slug={job.slug}
                                  title={job.title}
                                  company={job.company?.name || company?.name || "Công ty"}
                                  companyLogo={job.company?.logo || company?.logo || ""}
                                  location={job.location || job.city || job.province || "Chưa cập nhật"}
                                  salary={formatSalary(job)}
                                  type={job.job_type || "Full-time"}
                                  posted={formatPosted()}
                                  urgent={job.is_urgent || false}
                                  skills={job.requirements || job.resume_tags || []}
                                  experience={formatExperience(job.experience_years || job.experience_level)}
                                  description=""
                                  views={job.views_count || 0}
                                  is_saved={job.is_saved || false}
                                />
                              );
                            })}
                          
                          {/* Pagination */}
                          {companyJobs.length > itemsPerPage && (
                            <div className="flex items-center justify-center gap-2 mt-6">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                disabled={currentPage === 1}
                              >
                                Trước
                              </Button>
                              <div className="flex items-center gap-1">
                                {Array.from({ length: Math.ceil(companyJobs.length / itemsPerPage) }, (_, i) => i + 1).map((page) => (
                                  <Button
                                    key={page}
                                    variant={currentPage === page ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setCurrentPage(page)}
                                    className="min-w-[40px]"
                                  >
                                    {page}
                                  </Button>
                                ))}
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(prev => Math.min(Math.ceil(companyJobs.length / itemsPerPage), prev + 1))}
                                disabled={currentPage >= Math.ceil(companyJobs.length / itemsPerPage)}
                              >
                                Sau
                              </Button>
                            </div>
                          )}
                        </>
                      ) : (
                        <p className="text-gray-600 text-center py-8">Chưa có việc làm nào được đăng.</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Benefits Tab */}
                {activeTab === "benefits" && (
                  <div className="mt-0">
                    <Card className="border border-gray-200 bg-white shadow-sm">
                      <CardContent className="p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-5">Quyền lợi & Phúc lợi</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {(company.benefits || []).map((benefit: string, index: number) => (
                            <div key={index} className="flex items-center text-sm text-gray-700">
                              <div className="p-1.5 bg-green-50 rounded-lg mr-3">
                                <CheckCircle2 className="h-4 w-4 text-green-600" />
                              </div>
                              <span className="font-medium">{benefit}</span>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* Reviews Tab */}
                {activeTab === "reviews" && (
                  <div className="mt-0">
                    <Card className="border border-gray-200 bg-white shadow-sm">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-5">
                          <h2 className="text-lg font-semibold text-gray-900">Đánh giá từ nhân viên</h2>
                          <div className="flex items-center gap-2">
                            <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                            <span className="text-2xl font-bold text-gray-900">{company.rating}</span>
                            <span className="text-gray-500">/ 5.0</span>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3 mb-2">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback className="bg-blue-100 text-blue-700">NV</AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium text-gray-900">Nguyễn Văn A</div>
                                <div className="text-xs text-gray-500">Frontend Developer • 2 năm</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 mb-2">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                            <p className="text-sm text-gray-700">
                              Môi trường làm việc rất tốt, đồng nghiệp thân thiện và hỗ trợ nhiệt tình. 
                              Công ty có nhiều cơ hội phát triển và đào tạo kỹ năng.
                            </p>
                          </div>
                          <div className="p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3 mb-2">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback className="bg-green-100 text-green-700">TT</AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium text-gray-900">Trần Thị B</div>
                                <div className="text-xs text-gray-500">Backend Developer • 1 năm</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 mb-2">
                              {[...Array(5)].map((_, i) => (
                                <Star key={i} className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                              ))}
                            </div>
                            <p className="text-sm text-gray-700">
                              Lương thưởng cạnh tranh, làm việc từ xa linh hoạt. 
                              Quản lý rất quan tâm đến nhân viên và tạo điều kiện phát triển.
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4 sm:space-y-6 sticky top-20 self-start">
            {/* Company Info */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 text-base">Thông tin công ty</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-start">
                      <Building2 className="h-4 w-4 mr-2.5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-gray-500 mb-0.5">Ngành nghề</div>
                        <div className="font-medium text-gray-900">{company.industry}</div>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Users className="h-4 w-4 mr-2.5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-gray-500 mb-0.5">Quy mô</div>
                        <div className="font-medium text-gray-900">{company.company_size || 'Chưa cập nhật'}</div>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Calendar className="h-4 w-4 mr-2.5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-gray-500 mb-0.5">Thành lập</div>
                        <div className="font-medium text-gray-900">
                          {company.created_at ? new Date(company.created_at).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <MapPin className="h-4 w-4 mr-2.5 text-gray-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <div className="text-gray-500 mb-0.5">Địa chỉ</div>
                        <div className="font-medium text-gray-900">{company.address}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Contact */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 text-base">Liên hệ</h3>
                  <div className="space-y-3">
                    <a href={company.website} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" className="w-full justify-start text-sm h-10">
                        <Globe className="h-4 w-4 mr-2" />
                        Website
                        <ExternalLink className="h-3 w-3 ml-auto" />
                      </Button>
                    </a>
                    <a href={`mailto:${company.email}`}>
                      <Button variant="outline" className="w-full justify-start text-sm h-10">
                        <Mail className="h-4 w-4 mr-2" />
                        Email
                      </Button>
                    </a>
                    <a href={`tel:${company.phone}`}>
                      <Button variant="outline" className="w-full justify-start text-sm h-10">
                        <Phone className="h-4 w-4 mr-2" />
                        {company.phone}
                      </Button>
                    </a>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Social Links */}
            {company.socialLinks && Object.keys(company.socialLinks).length > 0 && (
              <motion.div variants={itemVariants}>
                <Card className="border border-gray-200 bg-white shadow-sm">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-gray-900 mb-4 text-base">Mạng xã hội</h3>
                    <div className="flex gap-2">
                      {company.socialLinks.linkedin && (
                        <a href={company.socialLinks.linkedin} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="icon" className="h-10 w-10">
                            <Linkedin className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                      {company.socialLinks.facebook && (
                        <a href={company.socialLinks.facebook} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="icon" className="h-10 w-10">
                            <Facebook className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                      {company.socialLinks.twitter && (
                        <a href={company.socialLinks.twitter} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="icon" className="h-10 w-10">
                            <Twitter className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Quick Actions */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 text-base">Thao tác nhanh</h3>
                  <div className="space-y-2.5">
                    <Link href={`/viec-lam?company=${company.name}`}>
                      <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white h-10">
                        <Briefcase className="h-4 w-4 mr-2" />
                        Xem tất cả việc làm
                      </Button>
                    </Link>
                    <Button variant="outline" className="w-full text-sm h-10">
                      <Heart className="h-4 w-4 mr-2" />
                      Theo dõi công ty
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
