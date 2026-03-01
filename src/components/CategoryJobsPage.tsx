"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Filter, X, MapPin, DollarSign, Briefcase, Clock, Building2, Sparkles, Loader2, SlidersHorizontal, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import JobCard from "@/components/JobCard";
import { jobsApi, Job, JobFilters } from "@/lib/api/jobs";
import { categoriesApi, Category } from "@/lib/api/categories";
import { useToast } from "@/components/providers/ToastProvider";
import LocationSelector, { SelectedLocation } from "@/components/LocationSelector";
import Breadcrumb from "@/components/Breadcrumb";
import Link from "next/link";

const JOB_TYPES = [
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Hợp đồng" },
  { value: "freelance", label: "Freelance" },
  { value: "internship", label: "Thực tập" },
  { value: "remote", label: "Làm việc từ xa" },
];

const EXPERIENCE_LEVELS = [
  { value: "intern", label: "Chưa có kinh nghiệm" },
  { value: "junior", label: "Dưới 1 năm" },
  { value: "mid", label: "1-3 năm" },
  { value: "senior", label: "3-5 năm" },
  { value: "expert", label: "Trên 5 năm" },
];

const SALARY_RANGES = [
  { min: 0, max: 5, label: "Dưới 5 triệu" },
  { min: 5, max: 10, label: "5-10 triệu" },
  { min: 10, max: 15, label: "10-15 triệu" },
  { min: 15, max: 20, label: "15-20 triệu" },
  { min: 20, max: 30, label: "20-30 triệu" },
  { min: 30, max: 50, label: "30-50 triệu" },
  { min: 50, max: null, label: "Trên 50 triệu" },
];

const SORT_OPTIONS = [
  { value: "posted_at", order: "desc", label: "Mới nhất" },
  { value: "salary", order: "desc", label: "Lương cao nhất" },
  { value: "salary", order: "asc", label: "Lương thấp nhất" },
  { value: "views", order: "desc", label: "Xem nhiều nhất" },
];

// Function to format salary with currency
function formatSalary(job: Job): string {
  if (job.salary_display) {
    return job.salary_display;
  }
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
  return 'Thỏa thuận';
}

export default function CategoryJobsPage({ categorySlug }: { categorySlug: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();
  
  // State
  const [category, setCategory] = useState<Category | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryLoading, setCategoryLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [totalJobs, setTotalJobs] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string>('');
  const [salaryRange, setSalaryRange] = useState<{ min?: number; max?: number }>({});
  const [selectedLocations, setSelectedLocations] = useState<SelectedLocation[]>([]);
  const [isRemote, setIsRemote] = useState<boolean | undefined>(undefined);
  const [isUrgent, setIsUrgent] = useState<boolean | undefined>(undefined);
  const [sortBy, setSortBy] = useState(SORT_OPTIONS[0]);

  // Load category
  useEffect(() => {
    const loadCategory = async () => {
      if (!categorySlug || categorySlug === 'undefined') return;
      
      setCategoryLoading(true);
      try {
        const response = await categoriesApi.getCategoryBySlug(categorySlug);
        if (response.success && response.data) {
          setCategory(response.data);
        } else {
          showToast(response.message || 'Không tìm thấy ngành nghề', 'error');
        }
      } catch (error) {
        console.error('Error loading category:', error);
        showToast('Lỗi khi tải thông tin ngành nghề', 'error');
      } finally {
        setCategoryLoading(false);
      }
    };
    loadCategory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categorySlug]);

  // Load jobs
  useEffect(() => {
    if (!category) return;
    
    const loadJobs = async () => {
      setLoading(true);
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
        
        const filters: JobFilters = {
          page: currentPage,
          per_page: 20,
          search: searchQuery || undefined,
          category_id: category.id,
          location: locationStrings.length > 0 ? locationStrings.join('; ') : undefined,
          job_type: selectedJobTypes.length > 0 ? selectedJobTypes[0] : undefined,
          experience: selectedExperience || undefined,
          salary_min: salaryRange.min ? salaryRange.min * 1000000 : undefined,
          salary_max: salaryRange.max ? salaryRange.max * 1000000 : undefined,
          is_remote: isRemote,
          is_urgent: isUrgent,
          sort_by: sortBy.value,
          order: sortBy.order,
        };

        const response = await jobsApi.getJobs(filters);
        
        if (response.success && response.data) {
          setJobs(response.data.jobs || []);
          setTotalJobs(response.data.pagination?.total || 0);
          setTotalPages(response.data.pagination?.pages || 1);
          // Don't set currentPage from response to avoid infinite loop
        } else {
          showToast(response.message || 'Lỗi khi tải danh sách việc làm', 'error');
        }
      } catch (error) {
        console.error('Error loading jobs:', error);
        showToast('Lỗi khi tải danh sách việc làm', 'error');
      } finally {
        setLoading(false);
      }
    };
    
    loadJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category?.id, currentPage, searchQuery, selectedJobTypes.join(','), selectedExperience, salaryRange.min, salaryRange.max, selectedLocations.length, isRemote, isUrgent, sortBy.value, sortBy.order]);

  const breadcrumbItems = [
    { label: "Ngành nghề", href: "/" },
    { label: category?.name || "Đang tải..." },
  ];

  if (categoryLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
          <p className="text-gray-600">Đang tải thông tin ngành nghề...</p>
        </div>
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <p className="text-gray-600 mb-2 text-lg font-medium">Không tìm thấy ngành nghề</p>
          <Link href="/">
            <Button>Quay lại trang chủ</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200 sticky top-16 z-40">
        <div className="container mx-auto px-4 max-w-7xl py-3">
          <div className="flex items-center justify-between">
            <Breadcrumb items={breadcrumbItems} />
            <Link href="/">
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
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">{category.name}</h1>
            {category.description && (
              <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-4">{category.description}</p>
            )}
            <div className="flex items-center justify-center gap-4 text-sm text-gray-600">
              <div className="flex items-center">
                <Briefcase className="h-4 w-4 mr-2 text-gray-400" />
                <span className="font-semibold text-gray-900">{category.job_count || 0}</span>
                <span className="ml-1">việc làm</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className={`lg:col-span-1 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <Card className="border border-gray-200 bg-white shadow-sm sticky top-24">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold text-gray-900">Bộ lọc</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFilters(false)}
                    className="lg:hidden"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Location Filter */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-2 block">Địa điểm</Label>
                  <LocationSelector
                    selectedLocations={selectedLocations}
                    onChange={setSelectedLocations}
                  />
                  <div className="mt-2">
                    <Checkbox
                      id="remote"
                      checked={isRemote === true}
                      onCheckedChange={(checked) => setIsRemote(checked ? true : undefined)}
                    />
                    <Label htmlFor="remote" className="ml-2 text-sm text-gray-600">
                      Làm việc từ xa
                    </Label>
                  </div>
                </div>

                <Separator />

                {/* Job Type Filter */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-3 block">Loại công việc</Label>
                  <div className="space-y-2">
                    {JOB_TYPES.map((type) => (
                      <div key={type.value} className="flex items-center">
                        <Checkbox
                          id={`type-${type.value}`}
                          checked={selectedJobTypes.includes(type.value)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedJobTypes([...selectedJobTypes, type.value]);
                            } else {
                              setSelectedJobTypes(selectedJobTypes.filter(t => t !== type.value));
                            }
                          }}
                        />
                        <Label htmlFor={`type-${type.value}`} className="ml-2 text-sm text-gray-600">
                          {type.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Experience Filter */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-3 block">Kinh nghiệm</Label>
                  <div className="space-y-2">
                    {EXPERIENCE_LEVELS.map((level) => (
                      <div key={level.value} className="flex items-center">
                        <Checkbox
                          id={`exp-${level.value}`}
                          checked={selectedExperience === level.value}
                          onCheckedChange={(checked) => {
                            setSelectedExperience(checked ? level.value : '');
                          }}
                        />
                        <Label htmlFor={`exp-${level.value}`} className="ml-2 text-sm text-gray-600">
                          {level.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Salary Filter */}
                <div>
                  <Label className="text-sm font-medium text-gray-700 mb-3 block">Mức lương (triệu/tháng)</Label>
                  <div className="space-y-2">
                    {SALARY_RANGES.map((range, index) => (
                      <div key={index} className="flex items-center">
                        <Checkbox
                          id={`salary-${index}`}
                          checked={salaryRange.min === range.min && salaryRange.max === range.max}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSalaryRange({ min: range.min, max: range.max || undefined });
                            } else {
                              setSalaryRange({});
                            }
                          }}
                        />
                        <Label htmlFor={`salary-${index}`} className="ml-2 text-sm text-gray-600">
                          {range.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Urgent Filter */}
                <div>
                  <div className="flex items-center">
                    <Checkbox
                      id="urgent"
                      checked={isUrgent === true}
                      onCheckedChange={(checked) => setIsUrgent(checked ? true : undefined)}
                    />
                    <Label htmlFor="urgent" className="ml-2 text-sm text-gray-600">
                      Việc làm gấp
                    </Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Search and Sort */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Tìm kiếm việc làm..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-11"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden"
                >
                  <SlidersHorizontal className="h-4 w-4 mr-2" />
                  Lọc
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="h-11">
                      {sortBy.label}
                      <Clock className="h-4 w-4 ml-2" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {SORT_OPTIONS.map((option) => (
                      <DropdownMenuItem
                        key={`${option.value}-${option.order}`}
                        onClick={() => setSortBy(option)}
                      >
                        {option.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Results Count */}
            <div className="mb-4 text-sm text-gray-600">
              Tìm thấy <span className="font-semibold text-gray-900">{totalJobs}</span> việc làm
            </div>

            {/* Jobs List */}
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
                  <p className="text-gray-600">Đang tải việc làm...</p>
                </div>
              </div>
            ) : jobs.length === 0 ? (
              <Card className="border border-gray-200 bg-white shadow-sm">
                <CardContent className="p-12 text-center">
                  <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 text-lg font-medium mb-2">Không tìm thấy việc làm</p>
                  <p className="text-gray-500 text-sm">Thử điều chỉnh bộ lọc để tìm thêm kết quả</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <JobCard
                    key={job.id}
                    id={job.id}
                    slug={job.slug}
                    title={job.title}
                    company={job.company?.name || "Công ty"}
                    companyLogo={job.company?.logo || ""}
                    location={job.location || job.city || job.province || 'N/A'}
                    salary={formatSalary(job)}
                    type={job.job_type || 'Full-time'}
                    posted={job.posted_at ? new Date(job.posted_at).toLocaleDateString('vi-VN', { 
                      day: 'numeric', 
                      month: 'numeric',
                      year: 'numeric'
                    }) : ''}
                    urgent={job.is_urgent || false}
                    skills={job.requirements?.slice(0, 4) || []}
                    experience={job.experience_years || job.experience_level || ''}
                    description=""
                    views={job.views_count || 0}
                    is_saved={job.is_saved || false}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  Trước
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    let page;
                    if (totalPages <= 5) {
                      page = i + 1;
                    } else if (currentPage <= 3) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      page = totalPages - 4 + i;
                    } else {
                      page = currentPage - 2 + i;
                    }
                    return (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        size="sm"
                        onClick={() => setCurrentPage(page)}
                        className="min-w-[40px]"
                      >
                        {page}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage >= totalPages}
                >
                  Sau
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

