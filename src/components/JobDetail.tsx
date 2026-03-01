"use client";

import { useState, useEffect } from "react";
import { jobsApi, applicationsApi, Job } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { getFileUrl } from "@/lib/api/config";
import ApplicationDialog from "@/components/ApplicationDialog";
import {
  MapPin,
  Clock,
  DollarSign,
  Bookmark,
  Building2,
  Calendar,
  Briefcase,
  Star,
  Share2,
  Users,
  Globe,
  Mail,
  Phone,
  CheckCircle2,
  ArrowLeft,
  FileText,
  Award,
  TrendingUp,
  Heart,
  Eye,
  Send,
  Download,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import JobCard from "@/components/JobCard";
import { motion } from "framer-motion";
import Breadcrumb from "@/components/Breadcrumb";

// Function to format deadline with days remaining
function formatDeadline(expiresAt: string | null | undefined): string {
  if (!expiresAt) return 'Không giới hạn';
  
  try {
    const deadline = new Date(expiresAt);
    const now = new Date();
    const diffTime = deadline.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return 'Đã hết hạn';
    } else if (diffDays === 0) {
      return 'Hết hạn hôm nay';
    } else if (diffDays === 1) {
      return 'Còn 1 ngày nữa hết hạn';
    } else {
      return `Còn ${diffDays} ngày nữa hết hạn`;
    }
  } catch (error) {
    return new Date(expiresAt).toLocaleDateString('vi-VN');
  }
}

// Function to format salary with currency
function formatSalary(job: Job): string {
  // If salary_display exists, use it
  if (job.salary_display) {
    return job.salary_display;
  }

  // If salary_type is "negotiable" or similar
  if (job.salary_type === 'negotiable' || job.salary_type === 'thỏa thuận') {
    return 'Thỏa thuận';
  }

  // If we have salary_min and salary_max
  if (job.salary_min && job.salary_max) {
    // Convert to millions if large numbers
    if (job.salary_min >= 1000000 && job.salary_max >= 1000000) {
      const min = (job.salary_min / 1000000).toFixed(0);
      const max = (job.salary_max / 1000000).toFixed(0);
      return `${min} - ${max} triệu VND`;
    } else {
      // Format with thousand separators
      const min = job.salary_min.toLocaleString('vi-VN');
      const max = job.salary_max.toLocaleString('vi-VN');
      return `${min} - ${max} VND`;
    }
  }

  // If only salary_min
  if (job.salary_min) {
    if (job.salary_min >= 1000000) {
      const min = (job.salary_min / 1000000).toFixed(0);
      return `Từ ${min} triệu VND`;
    } else {
      return `Từ ${job.salary_min.toLocaleString('vi-VN')} VND`;
    }
  }

  // If only salary_max
  if (job.salary_max) {
    if (job.salary_max >= 1000000) {
      const max = (job.salary_max / 1000000).toFixed(0);
      return `Đến ${max} triệu VND`;
    } else {
      return `Đến ${job.salary_max.toLocaleString('vi-VN')} VND`;
    }
  }

  // Default
  return 'Thỏa thuận';
}

// Mock data - In real app, fetch from API
const jobData: Record<string, any> = {
  "1": {
    id: 1,
    title: "Senior Frontend Developer",
    company: "Công ty Cổ phần Công nghệ ABC",
    companyLogo: "ABC",
    location: "Hà Nội",
    district: "Quận Cầu Giấy",
    address: "Tầng 5, Tòa nhà ABC, 123 Đường ABC, Quận Cầu Giấy",
    salary: "20-30 triệu",
    salaryType: "Thỏa thuận",
    type: "Full-time",
    posted: "2 giờ trước",
    urgent: true,
    skills: ["React", "TypeScript", "Next.js", "Tailwind CSS", "Redux", "GraphQL"],
    experience: "3-5 năm",
    description: "Chúng tôi đang tìm kiếm một Senior Frontend Developer có kinh nghiệm với React và TypeScript để tham gia vào đội ngũ phát triển sản phẩm của chúng tôi.",
    fullDescription: `
      <h3 class="font-semibold text-gray-900 mb-3 text-base">Mô tả công việc</h3>
      <p class="text-gray-700 mb-6 leading-relaxed">Chúng tôi đang tìm kiếm một Senior Frontend Developer có kinh nghiệm với React và TypeScript để tham gia vào đội ngũ phát triển sản phẩm của chúng tôi. Bạn sẽ làm việc trong môi trường năng động, sáng tạo và có cơ hội phát triển nghề nghiệp.</p>
      
      <h3 class="font-semibold text-gray-900 mb-3 mt-8 text-base">Trách nhiệm</h3>
      <ul class="list-none space-y-3 text-gray-700 mb-6">
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Phát triển và bảo trì các ứng dụng web sử dụng React, TypeScript, Next.js</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Thiết kế và triển khai các component UI tái sử dụng</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Làm việc với team Backend để tích hợp API</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Tối ưu hóa hiệu suất và trải nghiệm người dùng</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Code review và mentoring junior developers</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Tham gia vào quá trình thiết kế và đưa ra ý kiến kỹ thuật</span></li>
      </ul>
      
      <h3 class="font-semibold text-gray-900 mb-3 mt-8 text-base">Yêu cầu</h3>
      <ul class="list-none space-y-3 text-gray-700 mb-6">
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Tối thiểu 3-5 năm kinh nghiệm phát triển Frontend</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Thành thạo React, TypeScript, Next.js</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Kinh nghiệm với Redux, GraphQL</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Hiểu biết về Tailwind CSS và responsive design</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Kỹ năng làm việc nhóm và giao tiếp tốt</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Tiếng Anh giao tiếp tốt</span></li>
      </ul>
    `,
    benefits: [
      "Lương thưởng cạnh tranh",
      "Bảo hiểm đầy đủ",
      "Làm việc từ xa linh hoạt",
      "Đào tạo và phát triển kỹ năng",
      "Môi trường làm việc trẻ trung, năng động",
      "Thưởng hiệu suất",
      "Du lịch team building",
    ],
    companyInfo: {
      name: "Công ty Cổ phần Công nghệ ABC",
      logo: "ABC",
      size: "51-200 nhân viên",
      industry: "Công nghệ thông tin",
      website: "https://abc.com",
      email: "hr@abc.com",
      phone: "024 1234 5678",
      description: "Công ty Cổ phần Công nghệ ABC là một trong những công ty công nghệ hàng đầu tại Việt Nam, chuyên phát triển các sản phẩm công nghệ hiện đại và giải pháp số cho doanh nghiệp.",
      rating: 4.8,
      reviews: 156,
      founded: 2015,
      location: "Hà Nội",
    },
    views: 1245,
    applicants: 23,
    deadline: "30/12/2024",
  },
  "2": {
    id: 2,
    title: "Backend Developer (Node.js)",
    company: "Tech Solutions Vietnam",
    companyLogo: "TSV",
    location: "Hồ Chí Minh",
    district: "Quận 1",
    address: "Tầng 10, Tòa nhà TSV, 456 Đường XYZ, Quận 1",
    salary: "25-35 triệu",
    salaryType: "Thỏa thuận",
    type: "Full-time",
    posted: "5 giờ trước",
    urgent: false,
    skills: ["Node.js", "MongoDB", "Express", "Redis", "Docker", "AWS"],
    experience: "2-4 năm",
    description: "Tìm kiếm Backend Developer có kinh nghiệm với Node.js và MongoDB để phát triển hệ thống backend cho các ứng dụng web và mobile.",
    fullDescription: `
      <h3 class="font-semibold text-gray-900 mb-3 text-base">Mô tả công việc</h3>
      <p class="text-gray-700 mb-6 leading-relaxed">Chúng tôi đang tìm kiếm Backend Developer có kinh nghiệm với Node.js và MongoDB để phát triển hệ thống backend cho các ứng dụng web và mobile. Bạn sẽ tham gia vào việc thiết kế và xây dựng các API hiệu suất cao.</p>
      
      <h3 class="font-semibold text-gray-900 mb-3 mt-8 text-base">Trách nhiệm</h3>
      <ul class="list-none space-y-3 text-gray-700 mb-6">
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Phát triển và bảo trì hệ thống backend sử dụng Node.js</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Thiết kế và triển khai RESTful API và GraphQL</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Làm việc với MongoDB và Redis</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Tối ưu hóa hiệu suất và khả năng mở rộng</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Deploy và quản lý ứng dụng trên AWS</span></li>
      </ul>
      
      <h3 class="font-semibold text-gray-900 mb-3 mt-8 text-base">Yêu cầu</h3>
      <ul class="list-none space-y-3 text-gray-700 mb-6">
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>2-4 năm kinh nghiệm phát triển Backend</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Thành thạo Node.js, Express</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Kinh nghiệm với MongoDB, Redis</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Hiểu biết về Docker, AWS</span></li>
        <li class="flex items-start"><span class="text-blue-600 mr-3 mt-1.5">•</span><span>Kỹ năng giải quyết vấn đề tốt</span></li>
      </ul>
    `,
    benefits: [
      "Lương cao",
      "Bảo hiểm",
      "Làm việc từ xa",
      "Đào tạo",
      "Môi trường tốt",
    ],
    companyInfo: {
      name: "Tech Solutions Vietnam",
      logo: "TSV",
      size: "201-500 nhân viên",
      industry: "Công nghệ thông tin",
      website: "https://tsv.com",
      email: "hr@tsv.com",
      phone: "028 9876 5432",
      description: "Tech Solutions Vietnam là công ty công nghệ hàng đầu chuyên cung cấp giải pháp phần mềm cho doanh nghiệp.",
      rating: 4.6,
      reviews: 89,
      founded: 2018,
      location: "Hồ Chí Minh",
    },
    views: 892,
    applicants: 15,
    deadline: "15/01/2025",
  },
};

const relatedJobs = [
  {
    id: 3,
    title: "UI/UX Designer",
    company: "Creative Studio",
    companyLogo: "CS",
    location: "Đà Nẵng",
    salary: "15-25 triệu",
    type: "Full-time",
    posted: "1 ngày trước",
    urgent: false,
    skills: ["Figma", "Adobe XD", "Prototyping", "User Research"],
    experience: "1-3 năm",
    description: "Cần tuyển UI/UX Designer có khả năng thiết kế giao diện đẹp và trải nghiệm người dùng tốt cho các sản phẩm digital.",
    views: 156,
  },
  {
    id: 4,
    title: "DevOps Engineer",
    company: "Cloud Services Co.",
    companyLogo: "CSC",
    location: "Hà Nội",
    salary: "30-40 triệu",
    type: "Full-time",
    posted: "1 ngày trước",
    urgent: true,
    skills: ["AWS", "Docker", "Kubernetes", "CI/CD"],
    experience: "4-6 năm",
    description: "Tìm kiếm DevOps Engineer có kinh nghiệm với AWS, Docker và Kubernetes để quản lý và vận hành hệ thống cloud infrastructure.",
    views: 312,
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

export default function JobDetail({ jobSlug }: { jobSlug: string }) {
  const { isAuthenticated, user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showApplicationDialog, setShowApplicationDialog] = useState(false);
  const [relatedJobs, setRelatedJobs] = useState<Job[]>([]);
  const [hasApplied, setHasApplied] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<string | null>(null);

  useEffect(() => {
    console.log('[JobDetail] useEffect triggered, jobSlug:', jobSlug);
    if (jobSlug) {
      loadJob();
    } else {
      console.error('[JobDetail] jobSlug is missing in useEffect');
      setError('Slug không hợp lệ');
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobSlug]);

  // Check application status when job and auth state change
  useEffect(() => {
    const checkApplicationStatus = async () => {
      if (job && isAuthenticated && user) {
        try {
          const appResponse = await applicationsApi.getApplications({
            job_id: job.id,
          });
          if (appResponse.success && appResponse.data?.applications) {
            const userApplication = appResponse.data.applications.find(
              (app: any) => app.job_id === job.id
            );
            if (userApplication) {
              setHasApplied(true);
              setApplicationStatus(userApplication.status);
            } else {
              setHasApplied(false);
              setApplicationStatus(null);
            }
          }
        } catch (error) {
          console.error('Error checking application status:', error);
        }
      } else {
        setHasApplied(false);
        setApplicationStatus(null);
      }
    };
    checkApplicationStatus();
  }, [job?.id, isAuthenticated, user]);

  const loadJob = async () => {
    if (!jobSlug || jobSlug === 'undefined') {
      console.error('[JobDetail] Invalid slug:', jobSlug);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      console.log('[JobDetail] Loading job with slug:', jobSlug);
      const response = await jobsApi.getJobBySlug(jobSlug);
      console.log('[JobDetail] Full API Response:', JSON.stringify(response, null, 2));
      
      if (!response) {
        console.error('[JobDetail] No response from API');
        return;
      }
      
      if (response.success) {
        if (response.data) {
          console.log('[JobDetail] ✅ Job Data received:', response.data);
          console.log('[JobDetail] Company data:', response.data.company);
          setJob(response.data);
          setIsSaved(response.data.is_saved || false);
          
          // Load related jobs
          if (response.data.related_jobs && response.data.related_jobs.length > 0) {
            console.log('[JobDetail] Using related jobs from response:', response.data.related_jobs);
            setRelatedJobs(response.data.related_jobs);
          } else {
            console.log('[JobDetail] Fetching related jobs separately...');
            const relatedResponse = await jobsApi.getJobs({
              company_id: response.data.company_id,
              per_page: 4,
            });
            if (relatedResponse.success && relatedResponse.data) {
              const filtered = relatedResponse.data.jobs.filter((j: Job) => j.id !== response.data.id).slice(0, 3);
              console.log('[JobDetail] Related jobs fetched:', filtered);
              setRelatedJobs(filtered);
            }
          }
        } else {
          console.error('[JobDetail] ❌ Response success but no data:', response);
        }
      } else {
        const errorMsg = response.message || 'Không thể tải thông tin việc làm';
        console.error('[JobDetail] ❌ API Error:', errorMsg);
        console.error('[JobDetail] Full error response:', response);
        setError(errorMsg);
      }
    } catch (error) {
      console.error('[JobDetail] ❌ Exception loading job:', error);
      if (error instanceof Error) {
        console.error('[JobDetail] Error message:', error.message);
        console.error('[JobDetail] Error stack:', error.stack);
        setError(error.message || 'Lỗi kết nối đến server');
      } else {
        setError('Lỗi không xác định');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!job) return;
    try {
      if (isSaved) {
        await jobsApi.unsaveJob(job.id);
        setIsSaved(false);
      } else {
        await jobsApi.saveJob(job.id);
        setIsSaved(true);
      }
    } catch (error) {
      console.error('Error saving job:', error);
    }
  };

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      setShowApplicationDialog(true);
      return;
    }
    setShowApplicationDialog(true);
  };

  const handleApplicationSuccess = () => {
    // Update application status
    setHasApplied(true);
    setApplicationStatus('pending');
    // Reload job to update applications count
    if (job) {
      loadJob();
    }
  };

  const getApplicationStatusLabel = (status: string): string => {
    const labels: { [key: string]: string } = {
      pending: 'Đang chờ',
      reviewing: 'Đang xem xét',
      shortlisted: 'Đã chọn',
      accepted: 'Đã chấp nhận',
      rejected: 'Đã từ chối',
    };
    return labels[status] || status;
  };

  const getApplicationStatusColor = (status: string): string => {
    const colors: { [key: string]: string } = {
      pending: 'bg-orange-100 text-orange-700',
      reviewing: 'bg-blue-100 text-blue-700',
      shortlisted: 'bg-purple-100 text-purple-700',
      accepted: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
          <p className="text-gray-600">Đang tải thông tin việc làm...</p>
        </div>
      </div>
    );
  }

  if (!job && !loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <p className="text-gray-600 mb-2 text-lg font-medium">
            {error || 'Không tìm thấy việc làm'}
          </p>
          {error && (
            <p className="text-gray-500 mb-4 text-sm">
              Slug: {jobSlug}
            </p>
          )}
          <Link href="/viec-lam">
            <Button>Quay lại danh sách</Button>
          </Link>
        </div>
      </div>
    );
  }

  const breadcrumbItems = [
    { label: "Việc làm", href: "/viec-lam" },
    { label: job.title },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-40">
        <div className="container mx-auto px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between">
            <Breadcrumb items={breadcrumbItems} />
            <Link href="/viec-lam">
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="py-4 sm:py-8">
        <div className="container mx-auto px-4 sm:px-6 max-w-7xl">

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Header */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-5">
                  <div className="flex flex-col sm:flex-row items-start justify-between mb-4 gap-4">
                    <div className="flex items-start gap-3 sm:gap-4 flex-1 w-full">
                      <Avatar className="h-12 w-12 sm:h-14 sm:w-14 border border-gray-200 flex-shrink-0">
                        {job.company?.logo ? (
                          <img 
                            src={getFileUrl(job.company.logo)}
                            alt={job.company.name}
                            className="w-full h-full object-cover rounded-full"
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
                        <AvatarFallback className="bg-gray-50 text-gray-700 font-semibold text-xs sm:text-sm" style={{ display: job.company?.logo ? 'none' : 'flex' }}>
                          {job.company?.name?.substring(0, 2).toUpperCase() || 'CO'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-start gap-2 mb-2">
                          <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 leading-tight">{job.title}</h1>
                          {job.is_urgent && (
                            <Badge className="bg-red-500 text-white text-xs px-2 py-0.5 flex-shrink-0">
                              Gấp
                            </Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600 mb-3">
                          <div className="flex items-center">
                            <Building2 className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                            <span className="font-medium text-gray-900">{job.company?.name || 'N/A'}</span>
                          </div>
                          {job.company && (
                            <div className="flex items-center">
                              <Star className="h-3.5 w-3.5 mr-1 fill-yellow-400 text-yellow-400" />
                              <span className="font-medium">{job.company.rating?.toFixed(1) || '0.0'}</span>
                              <span className="text-gray-400 ml-1">({job.company.total_reviews || 0})</span>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                          <div className="flex items-center text-gray-700 bg-gray-50 px-2 sm:px-2.5 py-1 rounded-md">
                            <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5 text-gray-500" />
                            <span className="truncate max-w-[150px] sm:max-w-none">{job.address || `${job.district || ''}, ${job.location || job.city || job.province || ''}`}</span>
                          </div>
                          <div className="flex items-center text-gray-700 bg-blue-50 px-2 sm:px-2.5 py-1 rounded-md">
                            <DollarSign className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5 text-blue-600" />
                            <span className="font-semibold text-blue-700">{formatSalary(job)}</span>
                          </div>
                          <div className="flex items-center text-gray-700 bg-gray-50 px-2 sm:px-2.5 py-1 rounded-md">
                            <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5 text-gray-500" />
                            <span>{job.job_type}</span>
                          </div>
                          <div className="flex items-center text-gray-700 bg-gray-50 px-2 sm:px-2.5 py-1 rounded-md">
                            <Briefcase className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5 text-gray-500" />
                            <span>
                              {(() => {
                                const exp = job.experience_years || job.experience_level || '';
                                if (!exp || exp === 'N/A') return 'N/A';
                                return exp.includes('năm') ? exp : `${exp} năm`;
                              })()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 hover:bg-gray-100"
                        onClick={handleSave}
                      >
                        <Bookmark className={`h-4 w-4 transition-colors ${isSaved ? "fill-blue-600 text-blue-600" : "text-gray-400"}`} />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-9 w-9 hover:bg-gray-100">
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

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-4 border-t border-gray-100 gap-2 sm:gap-0">
                    <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="h-3.5 w-3.5 mr-1.5" />
                        <span>Đăng {job.posted_at ? new Date(job.posted_at).toLocaleDateString('vi-VN') : 'N/A'}</span>
                      </div>
                      <div className="flex items-center">
                        <Eye className="h-3.5 w-3.5 mr-1.5" />
                        <span>{job.views_count?.toLocaleString('vi-VN') || 0} lượt xem</span>
                      </div>
                      <div className="flex items-center">
                        <Users className="h-3.5 w-3.5 mr-1.5" />
                        <span>{job.applications_count || 0} ứng viên</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Job Description */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-5">Mô tả công việc</h2>
                  <div
                    className="prose prose-sm max-w-none text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: job.full_description || job.description || '' }}
                  />
                </CardContent>
              </Card>
            </motion.div>

            {/* Skills Required */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Kỹ năng yêu cầu</h2>
                  <div className="flex flex-wrap gap-2.5">
                    {(job.requirements || []).slice(0, 10).map((skill: string, index: number) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-sm px-4 py-1.5 bg-gray-100 text-gray-700 border-0 font-medium hover:bg-gray-200 transition-colors"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Benefits */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Quyền lợi</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(job.benefits || []).map((benefit: string, index: number) => (
                      <div key={index} className="flex items-center text-sm text-gray-700 group">
                        <div className="p-1.5 bg-green-50 rounded-lg mr-3 group-hover:bg-green-100 transition-colors">
                          <CheckCircle2 className="h-4 w-4 text-green-600" />
                        </div>
                        <span className="font-medium">{benefit}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Application Form */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-5">Ứng tuyển</h2>
                  <div className="pt-4 border-t border-gray-100">
                    {hasApplied ? (
                      <div className="space-y-2">
                        <Button 
                          className="w-full bg-gray-400 text-white h-11 text-base font-medium cursor-not-allowed"
                          disabled
                        >
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Đã ứng tuyển
                        </Button>
                        {applicationStatus && (
                          <Badge className={`w-full justify-center py-2 ${getApplicationStatusColor(applicationStatus)}`}>
                            {getApplicationStatusLabel(applicationStatus)}
                          </Badge>
                        )}
                      </div>
                    ) : (
                      <Button 
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white h-11 text-base font-medium shadow-sm hover:shadow-md transition-all"
                        onClick={handleApplyClick}
                      >
                        <Send className="h-4 w-4 mr-2" />
                        Ứng tuyển ngay
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 pt-4 mt-4 border-t border-gray-100">
                    <span className="font-semibold text-gray-700">{formatDeadline(job.expires_at)}</span>
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Related Jobs */}
            <motion.div variants={itemVariants}>
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Việc làm liên quan</h2>
                <div className="space-y-4">
                  {relatedJobs.map((relatedJob) => (
                    <JobCard 
                      key={relatedJob.id}
                      id={relatedJob.id}
                      title={relatedJob.title}
                      company={relatedJob.company?.name || 'N/A'}
                      location={relatedJob.location || relatedJob.city || relatedJob.province || 'N/A'}
                      salary={formatSalary(relatedJob)}
                      type={relatedJob.job_type}
                      posted={relatedJob.posted_at ? new Date(relatedJob.posted_at).toLocaleDateString('vi-VN') : ''}
                      urgent={relatedJob.is_urgent}
                      skills={relatedJob.requirements?.slice(0, 4) || []}
                      experience={
                        (() => {
                          const exp = relatedJob.experience_years || relatedJob.experience_level || '';
                          return exp.includes('năm') ? exp : (exp ? `${exp} năm` : '');
                        })()
                      }
                      description=""
                      views={relatedJob.views_count}
                      is_saved={relatedJob.is_saved || false}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4 sm:space-y-6 sticky top-20 self-start">
            {/* Company Info */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-5">
                    <Avatar className="h-16 w-16 border-2 border-gray-100 shadow-sm">
                      <AvatarImage 
                        src={job.company?.logo ? getFileUrl(job.company.logo) : undefined}
                        alt={job.company?.name}
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-gray-50 text-gray-700 font-semibold text-base">
                        {job.company?.name?.substring(0, 2).toUpperCase() || 'CO'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1.5 text-base">{job.company?.name || 'N/A'}</h3>
                      {job.company && (
                        <div className="flex items-center gap-1.5 text-sm">
                          <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold">{job.company.rating?.toFixed(1) || '0.0'}</span>
                          <span className="text-gray-400">({job.company.total_reviews || 0} đánh giá)</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mb-5 leading-relaxed line-clamp-3">
                    {job.company?.description || job.company?.about || 'N/A'}
                  </p>
                  {job.company && (
                    <div className="space-y-2.5 mb-5 text-sm text-gray-600">
                      {job.company.company_size && (
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-2.5 text-gray-400" />
                          <span>{job.company.company_size}</span>
                        </div>
                      )}
                      {job.company.industry && (
                        <div className="flex items-center">
                          <Building2 className="h-4 w-4 mr-2.5 text-gray-400" />
                          <span>{job.company.industry}</span>
                        </div>
                      )}
                      {(job.company.city || job.company.province) && (
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2.5 text-gray-400" />
                          <span>{job.company.city || job.company.province}</span>
                        </div>
                      )}
                    </div>
                  )}
                  {job.company && (
                    <div className="flex flex-col gap-2.5 pt-5 border-t border-gray-100">
                      <Link href={`/cong-ty/${job.company?.slug || job.company?.id || ''}`}>
                        <Button variant="outline" className="w-full text-sm h-10">
                          Xem trang công ty
                        </Button>
                      </Link>
                      <div className="flex gap-2">
                        {job.company.website && (
                          <a href={job.company.website} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="sm" className="flex-1 text-xs w-full h-9">
                              <Globe className="h-3.5 w-3.5 mr-1.5" />
                              Website
                            </Button>
                          </a>
                        )}
                        {job.company.email && (
                          <a href={`mailto:${job.company.email}`}>
                            <Button variant="outline" size="sm" className="flex-1 text-xs w-full h-9">
                              <Mail className="h-3.5 w-3.5 mr-1.5" />
                              Email
                            </Button>
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Quick Apply */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 text-base">Ứng tuyển nhanh</h3>
                  {hasApplied ? (
                    <div className="space-y-2 mb-3">
                      <Button 
                        className="w-full bg-gray-400 text-white h-11 text-base font-medium cursor-not-allowed"
                        disabled
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Đã ứng tuyển
                      </Button>
                      {applicationStatus && (
                        <Badge className={`w-full justify-center py-2 ${getApplicationStatusColor(applicationStatus)}`}>
                          {getApplicationStatusLabel(applicationStatus)}
                        </Badge>
                      )}
                    </div>
                  ) : (
                    <Button 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-3 h-11 text-base font-medium shadow-sm hover:shadow-md transition-all"
                      onClick={handleApplyClick}
                    >
                      <Send className="h-4 w-4 mr-2" />
                      Ứng tuyển ngay
                    </Button>
                  )}
                  <Button variant="outline" className="w-full text-sm h-10">
                    <FileText className="h-4 w-4 mr-2" />
                    Tải CV mẫu
                  </Button>
                  <div className="mt-5 pt-5 border-t border-gray-100 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Hạn nộp:</span>
                      <span className="font-semibold text-gray-900">{formatDeadline(job.expires_at)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-500">Ứng viên:</span>
                      <span className="font-semibold text-gray-900">{job.applications_count || 0} người</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Job Stats */}
            <motion.div variants={itemVariants}>
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-4 text-base">Thống kê</h3>
                  <div className="space-y-3.5 text-sm">
                    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                      <span className="text-gray-600">Lượt xem</span>
                      <span className="font-semibold text-gray-900">{(job.views_count || 0).toLocaleString('vi-VN')}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                      <span className="text-gray-600">Ứng viên</span>
                      <span className="font-semibold text-gray-900">{job.applications_count || 0}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                      <span className="text-gray-600">Đăng tải</span>
                      <span className="font-semibold text-gray-900">{job.posted_at ? new Date(job.posted_at).toLocaleDateString('vi-VN') : 'Chưa đăng'}</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-gray-600">Hạn nộp</span>
                      <span className="font-semibold text-gray-900">{formatDeadline(job.expires_at)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </motion.div>
        </div>
      </div>

      {/* Application Dialog */}
      {job && (
        <ApplicationDialog
          open={showApplicationDialog}
          onOpenChange={setShowApplicationDialog}
          jobId={job.id}
          jobTitle={job.title}
          onSuccess={handleApplicationSuccess}
        />
      )}
    </div>
  );
}
