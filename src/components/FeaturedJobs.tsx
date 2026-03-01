"use client";

import { useState, useRef, useEffect } from "react";
import { MapPin, Clock, DollarSign, Bookmark, Building2, Briefcase, Calendar, Sparkles, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { jobsApi, Job } from "@/lib/api";
import { getFileUrl } from "@/lib/api/config";

// Mock data as fallback
const mockJobs = [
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
    skills: ["React", "TypeScript", "Next.js"],
    experience: "3-5 năm",
    description: "Chúng tôi đang tìm kiếm một Senior Frontend Developer có kinh nghiệm với React và TypeScript để tham gia vào đội ngũ phát triển sản phẩm của chúng tôi.",
    benefits: ["Bảo hiểm đầy đủ", "Làm việc từ xa", "Thưởng theo dự án"],
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-50",
  },
  {
    id: 2,
    title: "Backend Developer (Node.js)",
    company: "Tech Solutions Vietnam",
    companyLogo: "TSV",
    location: "Hồ Chí Minh",
    salary: "25-35 triệu",
    type: "Full-time",
    posted: "5 giờ trước",
    urgent: false,
    skills: ["Node.js", "MongoDB", "Express"],
    experience: "2-4 năm",
    description: "Tìm kiếm Backend Developer có kinh nghiệm với Node.js và MongoDB để phát triển hệ thống backend cho các ứng dụng web và mobile.",
    benefits: ["Lương tháng 13", "Đào tạo", "Môi trường trẻ trung"],
    color: "from-purple-500 to-pink-500",
    bgColor: "bg-purple-50",
  },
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
    skills: ["Figma", "Adobe XD", "Prototyping"],
    experience: "1-3 năm",
    description: "Cần tuyển UI/UX Designer có khả năng thiết kế giao diện đẹp và trải nghiệm người dùng tốt cho các sản phẩm digital.",
    benefits: ["Làm việc linh hoạt", "Thiết bị hỗ trợ", "Tham gia workshop"],
    color: "from-pink-500 to-rose-500",
    bgColor: "bg-pink-50",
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
    skills: ["AWS", "Docker", "Kubernetes"],
    experience: "4-6 năm",
    description: "Tìm kiếm DevOps Engineer có kinh nghiệm với AWS, Docker và Kubernetes để quản lý và vận hành hệ thống cloud infrastructure.",
    benefits: ["Chứng chỉ AWS", "Làm việc từ xa", "Thưởng hiệu suất"],
    color: "from-indigo-500 to-blue-500",
    bgColor: "bg-indigo-50",
  },
  {
    id: 5,
    title: "Product Manager",
    company: "Startup XYZ",
    companyLogo: "XYZ",
    location: "Hồ Chí Minh",
    salary: "35-50 triệu",
    type: "Full-time",
    posted: "2 ngày trước",
    urgent: false,
    skills: ["Product Strategy", "Agile", "Analytics"],
    experience: "5-7 năm",
    description: "Cần tuyển Product Manager có kinh nghiệm quản lý sản phẩm, xây dựng chiến lược và làm việc với các team đa chức năng.",
    benefits: ["Cổ phần công ty", "Lương cao", "Môi trường startup"],
    color: "from-green-500 to-emerald-500",
    bgColor: "bg-green-50",
  },
  {
    id: 6,
    title: "Data Scientist",
    company: "AI Research Lab",
    companyLogo: "AI",
    location: "Hà Nội",
    salary: "30-45 triệu",
    type: "Full-time",
    posted: "2 ngày trước",
    urgent: false,
    skills: ["Python", "Machine Learning", "TensorFlow"],
    experience: "3-5 năm",
    description: "Tìm kiếm Data Scientist có kinh nghiệm với Machine Learning và Deep Learning để phát triển các mô hình AI cho sản phẩm.",
    benefits: ["Nghiên cứu độc lập", "Hội thảo quốc tế", "Phát triển chuyên môn"],
    color: "from-orange-500 to-red-500",
    bgColor: "bg-orange-50",
  },
];

export default function FeaturedJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredJob, setHoveredJob] = useState<number | null>(null);
  const [popoverPosition, setPopoverPosition] = useState<{ x: number; y: number } | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const cardRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  useEffect(() => {
    loadFeaturedJobs();
  }, []);

  const loadFeaturedJobs = async () => {
    try {
      const response = await jobsApi.getFeaturedJobs(6);
      if (response.success && response.data?.jobs) {
        setJobs(response.data.jobs);
      }
    } catch (error) {
      console.error('Error loading featured jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMouseEnter = (jobId: number) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const cardElement = cardRefs.current[jobId];
    if (!cardElement) return;

    const rect = cardElement.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const popoverWidth = 400; // Increased width
    
    // Calculate position - prefer right side
    let x = rect.right + 20;
    
    // Check if popover would overflow on the right
    if (x + popoverWidth > viewportWidth - 20) {
      // Position to the left instead
      x = rect.left - popoverWidth - 20;
      if (x < 20) {
        x = 20;
      }
    }
    
    // Position popover above or align with top of card
    let y = rect.top - 10; // Move up a bit
    
    // Ensure popover doesn't go off screen on top
    if (y < 20) {
      y = 20;
    }
    
    // Check if popover would overflow bottom - if so, align with card top
    const estimatedHeight = 650;
    if (y + estimatedHeight > viewportHeight - 20) {
      y = Math.max(20, rect.top - 10);
      // If still too tall, position at top of viewport
      if (y + estimatedHeight > viewportHeight - 20) {
        y = 20;
      }
    }
    
    setPopoverPosition({ x, y });
    setHoveredJob(jobId);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setHoveredJob(null);
      setPopoverPosition(null);
    }, 150);
  };

  const handlePopoverEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handlePopoverLeave = () => {
    setHoveredJob(null);
    setPopoverPosition(null);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const hoveredJobData = jobs.find((job) => job.id === hoveredJob);

  if (loading) {
    return (
      <section className="py-12 bg-gradient-to-br from-gray-50 to-blue-50/30">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Đang tải việc làm nổi bật...</p>
          </div>
        </div>
      </section>
    );
  }

  if (jobs.length === 0) {
    return null;
  }

  return (
    <>
      <section className="py-12 bg-gradient-to-br from-gray-50 to-blue-50/30 relative">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-2">
                Việc làm nổi bật
              </h2>
              <p className="text-sm text-gray-600">
                Các cơ hội việc làm hot nhất hiện tại
              </p>
            </div>
            <Link href="/viec-lam">
              <Button variant="outline" size="sm" className="hidden md:flex text-sm">
                Xem tất cả
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map((job) => (
              <div
                key={job.id}
                ref={(el) => (cardRefs.current[job.id] = el)}
                onMouseEnter={() => handleMouseEnter(job.id)}
                onMouseLeave={handleMouseLeave}
                className="relative group"
              >
                <Card className="hover:shadow-xl transition-all duration-200 border-gray-200 cursor-pointer h-full bg-white hover:border-blue-400 hover:-translate-y-1">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm text-gray-900 mb-1.5 line-clamp-2 group-hover:text-blue-600 transition-colors">
                          {job.title}
                        </h3>
                        {job.urgent && (
                          <Badge className="bg-gradient-to-r from-red-500 to-pink-500 text-white text-[10px] px-2 py-0.5 mt-1 shadow-sm">
                            <Sparkles className="h-2.5 w-2.5 mr-1 inline" />
                            Gấp
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center text-gray-700">
                        <div className="p-1.5 bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg shadow-sm">
                          <DollarSign className="h-3.5 w-3.5 text-green-600" />
                        </div>
                        <span className="text-xs font-bold text-green-600 ml-2">
                          {job.salary_display || 
                            (job.salary_min && job.salary_max 
                              ? `${(job.salary_min / 1000000).toFixed(0)} - ${(job.salary_max / 1000000).toFixed(0)} triệu${job.salary_type === 'monthly' ? '/tháng' : job.salary_type === 'yearly' ? '/năm' : ''}`
                              : 'Thỏa thuận')
                          }
                        </span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <div className="p-1.5 bg-blue-50 rounded-lg shadow-sm">
                          <MapPin className="h-3.5 w-3.5 text-blue-600" />
                        </div>
                        <span className="text-xs ml-2 font-medium">{job.location || job.city || job.province}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>

          <div className="text-center mt-6">
            <Link href="/viec-lam">
              <Button variant="outline" size="sm" className="md:hidden text-sm">
                Xem tất cả việc làm
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Hover Popover - Portal outside section */}
      <AnimatePresence>
        {hoveredJob && hoveredJobData && popoverPosition && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed z-[10000] w-[400px] max-h-[90vh] overflow-y-auto pointer-events-auto"
            style={{
              left: `${popoverPosition.x}px`,
              top: `${popoverPosition.y}px`,
            }}
            onMouseEnter={handlePopoverEnter}
            onMouseLeave={handlePopoverLeave}
          >
            <Card className="shadow-2xl border-2 border-gray-200 bg-white overflow-hidden">
                {/* Header with gradient */}
              <div className="bg-gradient-to-br from-blue-500 to-indigo-500 p-5 text-white relative overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20 blur-xl"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16 blur-xl"></div>
                
                <div className="relative z-10">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <Avatar className="h-12 w-12 border-2 border-white/40 shadow-lg ring-2 ring-white/20">
                        <AvatarFallback className={`bg-white/25 text-white font-bold text-sm backdrop-blur-sm`}>
                          {hoveredJobData.company?.name?.substring(0, 2).toUpperCase() || 'CO'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-base text-white line-clamp-2 mb-1 leading-tight">
                          {hoveredJobData.title}
                        </h3>
                        <div className="flex items-center text-white/95">
                          <Building2 className="h-3.5 w-3.5 mr-1.5 flex-shrink-0" />
                          <span className="text-xs truncate font-medium">{hoveredJobData.company?.name || 'Công ty'}</span>
                        </div>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 text-white hover:bg-white/20 flex-shrink-0 rounded-lg"
                    >
                      <Bookmark className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  {hoveredJobData.is_urgent && (
                    <Badge className="bg-white/25 text-white border-white/40 text-xs px-2.5 py-0.5 backdrop-blur-sm shadow-lg">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Gấp
                    </Badge>
                  )}
                </div>
              </div>

              <CardContent className="p-4 bg-white">
                {/* Details Grid */}
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <div className={`${hoveredJobData.bgColor} p-2.5 rounded-lg border border-gray-100`}>
                    <div className="flex items-center gap-1.5 mb-1">
                      <DollarSign className="h-3.5 w-3.5 text-green-600" />
                      <span className="text-[10px] font-semibold text-gray-600">Lương</span>
                    </div>
                    <p className="text-xs font-bold text-green-600">
                      {hoveredJobData.salary_display || 
                        (hoveredJobData.salary_min && hoveredJobData.salary_max 
                          ? `${(hoveredJobData.salary_min / 1000000).toFixed(0)} - ${(hoveredJobData.salary_max / 1000000).toFixed(0)} triệu${hoveredJobData.salary_type === 'monthly' ? '/tháng' : hoveredJobData.salary_type === 'yearly' ? '/năm' : ''}`
                          : 'Thỏa thuận')
                      }
                    </p>
                  </div>
                  <div className="bg-blue-50 p-2.5 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-1.5 mb-1">
                      <MapPin className="h-3.5 w-3.5 text-blue-600" />
                      <span className="text-[10px] font-semibold text-gray-600">Địa điểm</span>
                    </div>
                    <p className="text-xs font-bold text-gray-900">{hoveredJobData.location || hoveredJobData.city || hoveredJobData.province}</p>
                  </div>
                  <div className="bg-purple-50 p-2.5 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Clock className="h-3.5 w-3.5 text-purple-600" />
                      <span className="text-[10px] font-semibold text-gray-600">Loại hình</span>
                    </div>
                    <p className="text-xs font-bold text-gray-900">{hoveredJobData.job_type}</p>
                  </div>
                  <div className="bg-orange-50 p-2.5 rounded-lg border border-gray-100">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Briefcase className="h-3.5 w-3.5 text-orange-600" />
                      <span className="text-[10px] font-semibold text-gray-600">Kinh nghiệm</span>
                    </div>
                    <p className="text-xs font-bold text-gray-900">{hoveredJobData.experience_years || hoveredJobData.experience_level}</p>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
                  <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">
                    {hoveredJobData.description || hoveredJobData.full_description}
                  </p>
                </div>

                {/* Skills - if available */}
                {hoveredJobData.requirements && hoveredJobData.requirements.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-bold text-gray-700 mb-2">Yêu cầu:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {hoveredJobData.requirements.slice(0, 5).map((req, index) => (
                        <Badge 
                          key={index} 
                          className="text-[10px] px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 font-medium"
                        >
                          {req}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Benefits */}
                {hoveredJobData.benefits && hoveredJobData.benefits.length > 0 && (
                  <div className="mb-3 pb-3 border-b border-gray-200">
                    <p className="text-xs font-bold text-gray-700 mb-2">Quyền lợi:</p>
                    <ul className="space-y-1.5">
                      {hoveredJobData.benefits.slice(0, 4).map((benefit, index) => (
                        <li key={index} className="text-xs text-gray-600 flex items-start gap-2">
                          <CheckCircle2 className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-2">
                  <Link href={`/viec-lam/${hoveredJobData.slug || hoveredJobData.id}`} className="flex-1">
                    <Button className={`w-full bg-gradient-to-r ${hoveredJobData.color} hover:opacity-90 text-white text-xs h-9 shadow-lg font-semibold`}>
                      Ứng tuyển ngay
                    </Button>
                  </Link>
                  <Link href={`/viec-lam/${hoveredJobData.slug || hoveredJobData.id}`}>
                    <Button variant="outline" size="sm" className="h-9 border-gray-300 hover:bg-gray-50 px-3 text-xs">
                      Chi tiết
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
