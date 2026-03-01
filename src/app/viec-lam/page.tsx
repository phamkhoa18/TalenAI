"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Filter, X, MapPin, DollarSign, Briefcase, Clock, Building2, Sparkles, Loader2, SlidersHorizontal, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import JobCard from "@/components/JobCard";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { jobsApi, Job, JobFilters } from "@/lib/api/jobs";
import { categoriesApi, Category } from "@/lib/api/categories";
import { useToast } from "@/components/providers/ToastProvider";
import LocationSelector, { SelectedLocation } from "@/components/LocationSelector";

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
  { min: 50, max: 999999, label: "Trên 50 triệu" },
];

const SORT_OPTIONS = [
  { value: "posted_at", order: "desc", label: "Mới nhất" },
  { value: "salary", order: "desc", label: "Lương cao nhất" },
  { value: "salary", order: "asc", label: "Lương thấp nhất" },
  { value: "views", order: "desc", label: "Xem nhiều nhất" },
];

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

export default function JobsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { showToast } = useToast();
  
  // State
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [totalJobs, setTotalJobs] = useState(0);
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page') || '1'));
  const [totalPages, setTotalPages] = useState(1);
  const [perPage, setPerPage] = useState(parseInt(searchParams.get('per_page') || '20'));
  const [jumpToPage, setJumpToPage] = useState('');
  
  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategories, setSelectedCategories] = useState<number[]>([]);
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string>('');
  const [salaryRange, setSalaryRange] = useState<{ min?: number; max?: number }>({});
  const [selectedLocations, setSelectedLocations] = useState<SelectedLocation[]>([]);
  const [isRemote, setIsRemote] = useState<boolean | undefined>(undefined);
  const [isUrgent, setIsUrgent] = useState<boolean | undefined>(undefined);
  const [sortBy, setSortBy] = useState(SORT_OPTIONS[0]);

  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await categoriesApi.getCategories({ parent_id: null });
        if (response.success && response.data) {
          setCategories(response.data.categories || []);
        }
      } catch (error) {
        console.error('Error loading categories:', error);
      }
    };
    loadCategories();
  }, []);

  // Load jobs
  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const filters: JobFilters = {
        page: currentPage,
        per_page: perPage,
        search: searchQuery || undefined,
        category_id: selectedCategories.length > 0 ? selectedCategories[0] : undefined,
        job_type: selectedJobTypes.length > 0 ? selectedJobTypes[0] : undefined,
        experience: selectedExperience || undefined,
        salary_min: salaryRange.min,
        salary_max: salaryRange.max,
        location: selectedLocations.length > 0 ? selectedLocations[0].provinceName : undefined,
        is_remote: isRemote,
        is_urgent: isUrgent,
        sort_by: sortBy.value,
        order: sortBy.order as 'asc' | 'desc',
      };

      const response = await jobsApi.getJobs(filters);
      if (response.success && response.data) {
        setJobs(response.data.jobs || []);
        setTotalJobs(response.data.pagination?.total || 0);
        setTotalPages(response.data.pagination?.pages || 1);
        // Don't update currentPage from response to avoid loop
      } else {
        showToast.error(response.message || "Không thể tải danh sách việc làm");
      }
    } catch (error: any) {
      console.error('Error loading jobs:', error);
      showToast.error("Lỗi khi tải danh sách việc làm");
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery, selectedCategories, selectedJobTypes, selectedExperience, salaryRange, selectedLocations, isRemote, isUrgent, sortBy, showToast]);

  // Load jobs when filters change
  useEffect(() => {
    loadJobs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentPage, 
    perPage,
    searchQuery, 
    selectedCategories.length, 
    selectedJobTypes.length, 
    selectedExperience, 
    salaryRange.min, 
    salaryRange.max, 
    selectedLocations.length, 
    isRemote, 
    isUrgent, 
    sortBy.value, 
    sortBy.order
  ]);

  // Update URL params (debounced to avoid too many updates)
  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (searchQuery) params.set('search', searchQuery);
      if (selectedCategories.length > 0) params.set('category', selectedCategories.join(','));
      if (selectedJobTypes.length > 0) params.set('job_type', selectedJobTypes.join(','));
      if (selectedExperience) params.set('experience', selectedExperience);
      if (salaryRange.min) params.set('salary_min', salaryRange.min.toString());
      if (salaryRange.max) params.set('salary_max', salaryRange.max.toString());
      if (isRemote !== undefined) params.set('remote', isRemote.toString());
      if (isUrgent !== undefined) params.set('urgent', isUrgent.toString());
      if (currentPage > 1) params.set('page', currentPage.toString());
      if (perPage !== 20) params.set('per_page', perPage.toString());
      
      router.replace(`/viec-lam?${params.toString()}`, { scroll: false });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategories, selectedJobTypes, selectedExperience, salaryRange, isRemote, isUrgent, currentPage, perPage, sortBy, router]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    // loadJobs will be called automatically by useEffect when currentPage changes
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setSelectedJobTypes([]);
    setSelectedExperience('');
    setSalaryRange({});
    setSelectedLocations([]);
    setIsRemote(undefined);
    setIsUrgent(undefined);
    setCurrentPage(1);
  };

  const activeFiltersCount = [
    selectedCategories.length,
    selectedJobTypes.length,
    selectedExperience ? 1 : 0,
    salaryRange.min || salaryRange.max ? 1 : 0,
    selectedLocations.length,
    isRemote !== undefined ? 1 : 0,
    isUrgent !== undefined ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      
      {/* Hero Search Section */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl md:text-4xl font-bold mb-2 text-center">
              Tìm việc làm phù hợp với bạn
            </h1>
            <p className="text-blue-100 text-center mb-6">
              Hàng nghìn cơ hội việc làm đang chờ đón bạn
            </p>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="bg-white rounded-lg shadow-xl p-4 md:p-6">
              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm kiếm việc làm, công ty, kỹ năng..."
                    className="pl-10 pr-4 h-12 text-base border-gray-300 focus-visible:ring-2 focus-visible:ring-blue-500"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                >
                  <Search className="h-5 w-5 mr-2" />
                  Tìm kiếm
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <main className="flex-1 py-6 md:py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Filters Sidebar */}
            <aside className={`lg:w-72 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}>
              <Card className="sticky top-4 border border-gray-200 shadow-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg font-semibold flex items-center gap-2">
                      <SlidersHorizontal className="h-5 w-5" />
                      Bộ lọc
                    </CardTitle>
                    {activeFiltersCount > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearFilters}
                        className="text-xs text-blue-600 hover:text-blue-700"
                      >
                        Xóa tất cả
                      </Button>
                    )}
                  </div>
                  {activeFiltersCount > 0 && (
                    <Badge variant="secondary" className="w-fit mt-2">
                      {activeFiltersCount} bộ lọc đang áp dụng
                    </Badge>
                  )}
                </CardHeader>
                <CardContent className="space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
                  {/* Location Filter */}
                  <div>
                    <Label className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      Địa điểm
                    </Label>
                    <LocationSelector
                      selectedLocations={selectedLocations}
                      onChange={setSelectedLocations}
                    />
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="remote"
                          checked={isRemote === true}
                          onCheckedChange={(checked) => setIsRemote(checked ? true : undefined)}
                        />
                        <Label htmlFor="remote" className="text-sm font-normal cursor-pointer">
                          Làm việc từ xa
                        </Label>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Category Filter */}
                  <div>
                    <Label className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Ngành nghề
                    </Label>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {categories.slice(0, 10).map((category) => (
                        <div key={category.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`category-${category.id}`}
                            checked={selectedCategories.includes(category.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedCategories([category.id]);
                              } else {
                                setSelectedCategories([]);
                              }
                            }}
                          />
                          <Label 
                            htmlFor={`category-${category.id}`} 
                            className="text-sm font-normal cursor-pointer flex-1"
                          >
                            {category.name}
                            {category.job_count !== undefined && (
                              <span className="text-gray-500 ml-1">({category.job_count})</span>
                            )}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Job Type Filter */}
                  <div>
                    <Label className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Loại hình
                    </Label>
                    <div className="space-y-2">
                      {JOB_TYPES.map((type) => (
                        <div key={type.value} className="flex items-center space-x-2">
                          <Checkbox
                            id={`type-${type.value}`}
                            checked={selectedJobTypes.includes(type.value)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSelectedJobTypes([type.value]);
                              } else {
                                setSelectedJobTypes([]);
                              }
                            }}
                          />
                          <Label 
                            htmlFor={`type-${type.value}`} 
                            className="text-sm font-normal cursor-pointer"
                          >
                            {type.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Experience Filter */}
                  <div>
                    <Label className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <Briefcase className="h-4 w-4" />
                      Kinh nghiệm
                    </Label>
                    <div className="space-y-2">
                      {EXPERIENCE_LEVELS.map((level) => (
                        <div key={level.value} className="flex items-center space-x-2">
                          <Checkbox
                            id={`exp-${level.value}`}
                            checked={selectedExperience === level.value}
                            onCheckedChange={(checked) => {
                              setSelectedExperience(checked ? level.value : '');
                            }}
                          />
                          <Label 
                            htmlFor={`exp-${level.value}`} 
                            className="text-sm font-normal cursor-pointer"
                          >
                            {level.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Salary Filter */}
                  <div>
                    <Label className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Mức lương
                    </Label>
                    <div className="space-y-2">
                      {SALARY_RANGES.map((range, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <Checkbox
                            id={`salary-${index}`}
                            checked={salaryRange.min === range.min && salaryRange.max === range.max}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setSalaryRange({ min: range.min, max: range.max });
                              } else {
                                setSalaryRange({});
                              }
                            }}
                          />
                          <Label 
                            htmlFor={`salary-${index}`} 
                            className="text-sm font-normal cursor-pointer"
                          >
                            {range.label}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Urgent Filter */}
                  <div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="urgent"
                        checked={isUrgent === true}
                        onCheckedChange={(checked) => setIsUrgent(checked ? true : undefined)}
                      />
                      <Label htmlFor="urgent" className="text-sm font-normal cursor-pointer flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-orange-500" />
                        Việc làm gấp
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </aside>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
              {/* Header with Sort and Filter Toggle */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {totalJobs > 0 ? (
                        <>
                          Tìm thấy <span className="text-blue-600">{totalJobs.toLocaleString('vi-VN')}</span> việc làm
                          {searchQuery && (
                            <> cho &quot;<span className="font-medium">{searchQuery}</span>&quot;</>
                          )}
                        </>
                      ) : (
                        "Không tìm thấy việc làm"
                      )}
                    </h2>
                    {totalJobs > 0 && (
                      <p className="text-sm text-gray-600 mt-1">
                        Hiển thị {((currentPage - 1) * perPage + 1).toLocaleString('vi-VN')} - {Math.min(currentPage * perPage, totalJobs).toLocaleString('vi-VN')} của {totalJobs.toLocaleString('vi-VN')} kết quả
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  {/* Mobile Filter Toggle */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="lg:hidden"
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Bộ lọc
                    {activeFiltersCount > 0 && (
                      <Badge variant="secondary" className="ml-2 h-5 min-w-5 px-1.5">
                        {activeFiltersCount}
                      </Badge>
                    )}
                  </Button>

                  {/* Sort Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" className="gap-2">
                        <span className="hidden sm:inline">Sắp xếp:</span>
                        {sortBy.label}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      {SORT_OPTIONS.map((option) => (
                        <DropdownMenuItem
                          key={`${option.value}-${option.order}`}
                          onClick={() => setSortBy(option)}
                          className={sortBy.value === option.value && sortBy.order === option.order ? 'bg-gray-100' : ''}
                        >
                          {option.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Job List */}
              {loading ? (
                <Card className="border border-gray-200">
                  <CardContent className="py-12 text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
                    <p className="text-gray-600">Đang tải việc làm...</p>
                  </CardContent>
                </Card>
              ) : jobs.length === 0 ? (
                <Card className="border border-gray-200">
                  <CardContent className="py-12 text-center">
                    <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Không tìm thấy việc làm phù hợp
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc của bạn
                    </p>
                    <Button variant="outline" onClick={clearFilters}>
                      Xóa tất cả bộ lọc
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <>
                  <div className="space-y-4">
                    {jobs.map((job) => (
                      <JobCard
                        key={job.id}
                        id={job.id}
                        slug={job.slug}
                        title={job.title}
                        company={job.company?.name || 'N/A'}
                        companyLogo={job.company?.logo || ''}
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

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="mt-8 space-y-4">
                      {/* Pagination Info and Per Page Selector */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-600">
                            Hiển thị
                          </span>
                          <Select value={perPage.toString()} onValueChange={(v) => { setPerPage(parseInt(v)); setCurrentPage(1); }}>
                            <SelectTrigger className="w-20">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="10">10</SelectItem>
                              <SelectItem value="20">20</SelectItem>
                              <SelectItem value="50">50</SelectItem>
                              <SelectItem value="100">100</SelectItem>
                            </SelectContent>
                          </Select>
                          <span className="text-sm text-gray-600">
                            kết quả mỗi trang
                          </span>
                        </div>
                        
                        {/* Jump to Page */}
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-gray-600">Đi đến trang:</span>
                          <Input
                            type="number"
                            min="1"
                            max={totalPages}
                            value={jumpToPage}
                            onChange={(e) => setJumpToPage(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                const page = parseInt(jumpToPage);
                                if (page >= 1 && page <= totalPages) {
                                  setCurrentPage(page);
                                  setJumpToPage('');
                                }
                              }
                            }}
                            className="w-20 h-8"
                            placeholder={currentPage.toString()}
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const page = parseInt(jumpToPage);
                              if (page >= 1 && page <= totalPages) {
                                setCurrentPage(page);
                                setJumpToPage('');
                              }
                            }}
                          >
                            Đi
                          </Button>
                        </div>
                      </div>

                      {/* Pagination Buttons */}
                      <div className="flex items-center justify-center gap-1 flex-wrap">
                        {/* First Page */}
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(1)}
                          className="h-9 w-9 p-0"
                          title="Trang đầu"
                        >
                          <ChevronsLeft className="h-4 w-4" />
                        </Button>
                        
                        {/* Previous Page */}
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={currentPage === 1}
                          onClick={() => setCurrentPage(currentPage - 1)}
                          className="h-9 px-3"
                        >
                          <ChevronLeft className="h-4 w-4 mr-1" />
                          Trước
                        </Button>

                        {/* Page Numbers */}
                        {(() => {
                          const pages: (number | string)[] = [];
                          const maxPages = 6;
                          
                          if (totalPages <= maxPages) {
                            // Show all pages if total is small
                            for (let i = 1; i <= totalPages; i++) {
                              pages.push(i);
                            }
                          } else {
                            // Always show first page
                            pages.push(1);
                            
                            if (currentPage <= 3) {
                              // Near the beginning
                              for (let i = 2; i <= 4; i++) {
                                pages.push(i);
                              }
                              pages.push('...');
                              pages.push(totalPages);
                            } else if (currentPage >= totalPages - 2) {
                              // Near the end
                              pages.push('...');
                              for (let i = totalPages - 3; i <= totalPages; i++) {
                                pages.push(i);
                              }
                            } else {
                              // In the middle
                              pages.push('...');
                              for (let i = currentPage - 1; i <= currentPage + 1; i++) {
                                pages.push(i);
                              }
                              pages.push('...');
                              pages.push(totalPages);
                            }
                          }
                          
                          return pages.map((page, index) => {
                            if (page === '...') {
                              return (
                                <span key={`ellipsis-${index}`} className="px-2 text-gray-500">
                                  ...
                                </span>
                              );
                            }
                            
                            const pageNum = page as number;
                            return (
                              <Button
                                key={pageNum}
                                variant={currentPage === pageNum ? "default" : "outline"}
                                size="sm"
                                className={`h-9 min-w-9 ${
                                  currentPage === pageNum 
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                                    : ''
                                }`}
                                onClick={() => setCurrentPage(pageNum)}
                              >
                                {pageNum}
                              </Button>
                            );
                          });
                        })()}

                        {/* Next Page */}
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage(currentPage + 1)}
                          className="h-9 px-3"
                        >
                          Sau
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                        
                        {/* Last Page */}
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={currentPage === totalPages}
                          onClick={() => setCurrentPage(totalPages)}
                          className="h-9 w-9 p-0"
                          title="Trang cuối"
                        >
                          <ChevronsRight className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Page Info */}
                      <div className="text-center text-sm text-gray-600">
                        Trang {currentPage} / {totalPages}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
