"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Grid, List, ArrowUpDown, X, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import JobCard from "@/components/JobCard";
import FilterSidebar from "@/components/FilterSidebar";
import { motion, AnimatePresence } from "framer-motion";
import Breadcrumb from "@/components/Breadcrumb";
import { jobsApi, Job } from "@/lib/api";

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
    skills: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
    experience: "3-5 năm",
    description: "Chúng tôi đang tìm kiếm một Senior Frontend Developer có kinh nghiệm với React và TypeScript để tham gia vào đội ngũ phát triển sản phẩm của chúng tôi.",
    views: 245,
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
    skills: ["Node.js", "MongoDB", "Express", "Redis"],
    experience: "2-4 năm",
    description: "Tìm kiếm Backend Developer có kinh nghiệm với Node.js và MongoDB để phát triển hệ thống backend cho các ứng dụng web và mobile.",
    views: 189,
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
    skills: ["Product Strategy", "Agile", "Analytics", "Roadmap"],
    experience: "5-7 năm",
    description: "Cần tuyển Product Manager có kinh nghiệm quản lý sản phẩm, xây dựng chiến lược và làm việc với các team đa chức năng.",
    views: 278,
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
    skills: ["Python", "Machine Learning", "TensorFlow", "Data Analysis"],
    experience: "3-5 năm",
    description: "Tìm kiếm Data Scientist có kinh nghiệm với Machine Learning và Deep Learning để phát triển các mô hình AI cho sản phẩm.",
    views: 201,
  },
  {
    id: 7,
    title: "Full Stack Developer",
    company: "Digital Agency",
    companyLogo: "DA",
    location: "Hồ Chí Minh",
    salary: "22-32 triệu",
    type: "Full-time",
    posted: "3 ngày trước",
    urgent: false,
    skills: ["React", "Node.js", "PostgreSQL", "GraphQL"],
    experience: "2-4 năm",
    description: "Tuyển dụng Full Stack Developer có khả năng làm việc với cả frontend và backend để phát triển ứng dụng web hoàn chỉnh.",
    views: 167,
  },
  {
    id: 8,
    title: "Mobile Developer (React Native)",
    company: "Mobile First Co.",
    companyLogo: "MF",
    location: "Hà Nội",
    salary: "18-28 triệu",
    type: "Full-time",
    posted: "3 ngày trước",
    urgent: false,
    skills: ["React Native", "iOS", "Android", "Redux"],
    experience: "2-3 năm",
    description: "Cần tuyển Mobile Developer có kinh nghiệm với React Native để phát triển ứng dụng mobile cho iOS và Android.",
    views: 134,
  },
  {
    id: 9,
    title: "QA Engineer",
    company: "Quality Assurance Inc.",
    companyLogo: "QA",
    location: "Đà Nẵng",
    salary: "12-20 triệu",
    type: "Full-time",
    posted: "4 ngày trước",
    urgent: false,
    skills: ["Selenium", "Jest", "Test Automation", "API Testing"],
    experience: "1-3 năm",
    description: "Tìm kiếm QA Engineer có kinh nghiệm với test automation và manual testing để đảm bảo chất lượng sản phẩm.",
    views: 98,
  },
  {
    id: 10,
    title: "Marketing Manager",
    company: "Growth Marketing",
    companyLogo: "GM",
    location: "Hồ Chí Minh",
    salary: "25-35 triệu",
    type: "Full-time",
    posted: "4 ngày trước",
    urgent: false,
    skills: ["Digital Marketing", "SEO", "Content Strategy", "Analytics"],
    experience: "3-5 năm",
    description: "Cần tuyển Marketing Manager có kinh nghiệm trong digital marketing và content strategy để phát triển thương hiệu.",
    views: 145,
  },
];

export default function JobList() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("list");
  const [sortBy, setSortBy] = useState<string>("Mới nhất");
  const [showFilters, setShowFilters] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [savedJobs, setSavedJobs] = useState<number[]>([]);
  const [compareJobs, setCompareJobs] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const sortOptions = ["Mới nhất", "Lương cao nhất", "Lương thấp nhất", "Phù hợp nhất", "Xem nhiều nhất"];

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const sortMap: Record<string, { sort_by: string; order: 'asc' | 'desc' }> = {
        "Mới nhất": { sort_by: "posted_at", order: "desc" },
        "Lương cao nhất": { sort_by: "salary", order: "desc" },
        "Lương thấp nhất": { sort_by: "salary", order: "asc" },
        "Xem nhiều nhất": { sort_by: "views", order: "desc" },
      };
      
      const sortConfig = sortMap[sortBy] || sortMap["Mới nhất"];
      
      const response = await jobsApi.getJobs({
        page,
        per_page: 20,
        search: searchQuery || undefined,
        ...sortConfig,
      });
      
      if (response.success && response.data) {
        setJobs(response.data.jobs || []);
        setTotalPages(response.data.pagination?.pages || 1);
      }
    } catch (error) {
      console.error('Error loading jobs:', error);
      // Fallback to mock data on error
      setJobs(mockJobs.slice(0, 20) as unknown as Job[]);
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, sortBy]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const filteredJobs = jobs;

  const toggleSaveJob = async (jobId: number) => {
    try {
      if (savedJobs.includes(jobId)) {
        await jobsApi.unsaveJob(jobId);
        setSavedJobs((prev) => prev.filter((id) => id !== jobId));
      } else {
        await jobsApi.saveJob(jobId);
        setSavedJobs((prev) => [...prev, jobId]);
      }
    } catch (error) {
      console.error('Error saving job:', error);
    }
  };

  const toggleCompareJob = (jobId: number) => {
    setCompareJobs((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  };

  const breadcrumbItems = [{ label: "Việc làm" }];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 py-3">
          <Breadcrumb items={breadcrumbItems} />
        </div>
      </div>

      <div className="py-4 sm:py-6">
        <div className="container mx-auto px-4 sm:px-6">
          {/* Search Bar */}
          <div className="mb-4 sm:mb-6">
            <div className="relative w-full max-w-2xl">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm việc làm, công ty, kỹ năng..."
                className="pl-10 pr-10 py-2 sm:py-2.5 text-sm border-gray-200 rounded-lg bg-white focus-visible:!border-gray-300 focus-visible:!ring-0"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                >
                  <X className="h-3.5 w-3.5 text-gray-400" />
                </button>
              )}
            </div>
          </div>

        {/* Header */}
        <div className="mb-4 sm:mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-3 sm:gap-0">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-1">
                Tìm việc làm
              </h1>
              <p className="text-xs sm:text-sm text-gray-600">
                Tìm thấy <span className="font-medium text-gray-900">{filteredJobs.length}</span> việc làm
                {searchQuery && (
                  <> cho &quot;{searchQuery}&quot;</>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              {/* Saved Jobs Badge */}
              {savedJobs.length > 0 && (
                <Badge className="bg-blue-600 text-white text-xs px-2 py-1">
                  Đã lưu: {savedJobs.length}
                </Badge>
              )}

              {/* Compare Jobs Badge */}
              {compareJobs.length > 0 && (
                <Badge className="bg-green-600 text-white text-xs px-2 py-1">
                  So sánh: {compareJobs.length}
                </Badge>
              )}

              {/* View Toggle */}
              <div className="hidden md:flex items-center gap-1 bg-white border border-gray-200 rounded-lg p-0.5">
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 rounded transition-all ${
                    viewMode === "list"
                      ? "bg-gray-900 text-white"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded transition-all ${
                    viewMode === "grid"
                      ? "bg-gray-900 text-white"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Grid className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Sort */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2 text-xs h-8 flex-1 sm:flex-initial">
                    <ArrowUpDown className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{sortBy}</span>
                    <span className="sm:hidden">Sắp xếp</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  {sortOptions.map((option) => (
                    <DropdownMenuItem
                      key={option}
                      onClick={() => setSortBy(option)}
                      className={`text-xs ${sortBy === option ? "bg-gray-100 font-medium" : ""}`}
                    >
                      {option}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Mobile Filter Toggle */}
              <Button
                variant="outline"
                size="sm"
                className="md:hidden h-8"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-4 sm:gap-6">
          {/* Filter Sidebar */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="hidden md:block w-full lg:w-72 flex-shrink-0"
              >
                <FilterSidebar onFilterChange={() => {}} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile Filter Overlay */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="md:hidden fixed inset-0 bg-black/50 z-40"
                onClick={() => setShowFilters(false)}
              >
                <motion.div
                  initial={{ x: -300 }}
                  animate={{ x: 0 }}
                  exit={{ x: -300 }}
                  className="absolute left-0 top-0 bottom-0 w-80 bg-white shadow-xl overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900">Bộ lọc</h3>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setShowFilters(false)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <FilterSidebar onFilterChange={() => {}} />
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Job List */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
                <p className="text-gray-600">Đang tải việc làm...</p>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                <p className="text-gray-600 mb-2">Không tìm thấy việc làm phù hợp</p>
                <p className="text-sm text-gray-500">Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc</p>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {filteredJobs.map((job) => (
                    <JobCard 
                      key={job.id} 
                      id={job.id}
                      title={job.title}
                      company={job.company?.name || 'N/A'}
                      companyLogo={job.company?.logo || job.company?.name?.charAt(0) || 'N/A'}
                      location={job.location || job.city || job.province || 'N/A'}
                      salary={
                        job.salary_display || 
                        (job.salary_min && job.salary_max 
                          ? `${job.salary_min.toLocaleString('vi-VN')} - ${job.salary_max.toLocaleString('vi-VN')}` 
                          : 'Thỏa thuận')
                      }
                      type={job.job_type}
                      posted={job.posted_at ? new Date(job.posted_at).toLocaleDateString('vi-VN') : ''}
                      urgent={job.is_urgent}
                      skills={job.requirements?.slice(0, 4) || []}
                      experience={job.experience_years || job.experience_level || ''}
                      description={job.description}
                      views={job.views_count}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-6 sm:mt-8 flex items-center justify-center gap-1 sm:gap-1.5 flex-wrap">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-8 px-2 sm:px-3 text-xs" 
                      disabled={page === 1}
                      onClick={() => setPage(page - 1)}
                    >
                      <span className="hidden sm:inline">Trước</span>
                      <span className="sm:hidden">‹</span>
                    </Button>
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (page <= 3) {
                        pageNum = i + 1;
                      } else if (page >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = page - 2 + i;
                      }
                      return (
                        <Button
                          key={pageNum}
                          variant={page === pageNum ? "default" : "outline"}
                          size="sm"
                          className={`h-8 w-8 p-0 text-xs ${page === pageNum ? 'bg-gray-900 text-white border-gray-900' : ''}`}
                          onClick={() => setPage(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-8 px-2 sm:px-3 text-xs" 
                      disabled={page === totalPages}
                      onClick={() => setPage(page + 1)}
                    >
                      <span className="hidden sm:inline">Sau</span>
                      <span className="sm:hidden">›</span>
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
    </div>
  );
}