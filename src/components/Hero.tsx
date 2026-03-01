"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, 
  MapPin, 
  Briefcase, 
  DollarSign, 
  Clock, 
  TrendingUp,
  Building2,
  Users,
  Filter,
  X,
  ChevronDown,
  Sparkles,
  Code,
  Palette,
  GraduationCap,
  Stethoscope,
  Calculator,
  Car,
  Plane,
  Zap,
  Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import LocationSelector from "@/components/LocationSelector";
import { categoriesApi, Category } from "@/lib/api/categories";
import { searchApi } from "@/lib/api/search";

interface SelectedLocation {
  provinceCode: string;
  provinceName: string;
  districtCode?: string;
  districtName?: string;
}

interface FilterState {
  locations: SelectedLocation[];
  jobType: string;
  experience: string;
  salary: string;
  companySize: string;
}

const jobTypes = [
  "Tất cả loại hình",
  "Full-time",
  "Part-time",
  "Contract",
  "Freelance",
  "Internship",
  "Remote",
];

const experienceLevels = [
  "Tất cả kinh nghiệm",
  "Chưa có kinh nghiệm",
  "Dưới 1 năm",
  "1-3 năm",
  "3-5 năm",
  "5-10 năm",
  "Trên 10 năm",
];

const salaryRanges = [
  "Tất cả mức lương",
  "Dưới 5 triệu",
  "5-10 triệu",
  "10-15 triệu",
  "15-20 triệu",
  "20-30 triệu",
  "30-50 triệu",
  "Trên 50 triệu",
];

const companySizes = [
  "Tất cả quy mô",
  "1-10 nhân viên",
  "11-50 nhân viên",
  "51-200 nhân viên",
  "201-500 nhân viên",
  "501-1000 nhân viên",
  "Trên 1000 nhân viên",
];

// Icon mapping for categories
const getIconComponent = (iconName?: string) => {
  const iconMap: { [key: string]: any } = {
    Code, Briefcase, Palette, GraduationCap, Stethoscope, 
    Calculator, Car, Plane, Building2, Users, TrendingUp
  };
  return iconMap[iconName || ""] || Code;
};

const getCategoryGradient = (index: number) => {
  const gradients = [
    { gradient: "from-blue-500 to-cyan-500", bgGradient: "from-blue-50 to-cyan-50", iconBg: "bg-gradient-to-br from-blue-500 to-cyan-500" },
    { gradient: "from-indigo-500 to-purple-500", bgGradient: "from-indigo-50 to-purple-50", iconBg: "bg-gradient-to-br from-indigo-500 to-purple-500" },
    { gradient: "from-pink-500 to-rose-500", bgGradient: "from-pink-50 to-rose-50", iconBg: "bg-gradient-to-br from-pink-500 to-rose-500" },
    { gradient: "from-purple-500 to-violet-500", bgGradient: "from-purple-50 to-violet-50", iconBg: "bg-gradient-to-br from-purple-500 to-violet-500" },
    { gradient: "from-red-500 to-orange-500", bgGradient: "from-red-50 to-orange-50", iconBg: "bg-gradient-to-br from-red-500 to-orange-500" },
    { gradient: "from-green-500 to-emerald-500", bgGradient: "from-green-50 to-emerald-50", iconBg: "bg-gradient-to-br from-green-500 to-emerald-500" },
    { gradient: "from-cyan-500 to-blue-500", bgGradient: "from-cyan-50 to-blue-50", iconBg: "bg-gradient-to-br from-cyan-500 to-blue-500" },
    { gradient: "from-sky-500 to-blue-500", bgGradient: "from-sky-50 to-blue-50", iconBg: "bg-gradient-to-br from-sky-500 to-blue-500" },
  ];
  return gradients[index % gradients.length];
};

const quickFilters = [
  { label: "Lương cao", icon: DollarSign, count: "5.2K", gradient: "from-yellow-400 to-orange-500" },
  { label: "Làm việc từ xa", icon: Zap, count: "8.1K", gradient: "from-blue-400 to-indigo-500" },
  { label: "Startup", icon: TrendingUp, count: "3.4K", gradient: "from-green-400 to-emerald-500" },
  { label: "Công ty lớn", icon: Building2, count: "12K", gradient: "from-purple-400 to-pink-500" },
];

export default function Hero() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    locations: [],
    jobType: "Tất cả loại hình",
    experience: "Tất cả kinh nghiệm",
    salary: "Tất cả mức lương",
    companySize: "Tất cả quy mô",
  });
  const [activeQuickFilters, setActiveQuickFilters] = useState<string[]>([]);
  const [popularCategories, setPopularCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [loadingSearches, setLoadingSearches] = useState(true);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load popular categories
        setLoadingCategories(true);
        const categoriesResponse = await categoriesApi.getCategories({
          parent_id: null,
          include_job_count: true,
          per_page: 8,
        });
        if (categoriesResponse.success && categoriesResponse.data?.categories) {
          setPopularCategories(categoriesResponse.data.categories);
        }
        setLoadingCategories(false);

        // Load popular searches
        setLoadingSearches(true);
        const popularResponse = await searchApi.getPopularSearches(8, 30);
        if (popularResponse.success && popularResponse.data?.searches) {
          setPopularSearches(popularResponse.data.searches.map(s => s.query));
        }

        // Load recent searches for current user
        const recentResponse = await searchApi.getRecentSearches(5);
        if (recentResponse.success && recentResponse.data?.searches) {
          setRecentSearches(recentResponse.data.searches);
        }
        setLoadingSearches(false);
      } catch (error) {
        console.error('Error loading data:', error);
        setLoadingCategories(false);
        setLoadingSearches(false);
      }
    };
    loadData();
  }, []);

  // Combine popular and recent searches for suggestions
  const allSuggestions = [...new Set([...popularSearches, ...recentSearches])];
  
  const suggestions = searchQuery
    ? allSuggestions.filter((item) =>
        item.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 8) // Limit to 8 suggestions
    : recentSearches.slice(0, 5); // Show recent searches when no query

  const handleSearch = async () => {
    // Save search history
    if (searchQuery.trim()) {
      try {
        const filtersData = {
          locations: filters.locations.map(loc => loc.provinceName),
          jobType: filters.jobType !== "Tất cả loại hình" ? filters.jobType : null,
          experience: filters.experience !== "Tất cả kinh nghiệm" ? filters.experience : null,
          salary: filters.salary !== "Tất cả mức lương" ? filters.salary : null,
          companySize: filters.companySize !== "Tất cả quy mô" ? filters.companySize : null,
        };
        await searchApi.saveSearchHistory(searchQuery.trim(), filtersData);
      } catch (error) {
        console.error('Error saving search history:', error);
        // Don't block search if history save fails
      }
    }

    const params = new URLSearchParams();
    
    if (searchQuery.trim()) {
      params.append('search', searchQuery.trim());
    }
    
    if (filters.locations.length > 0) {
      const locationNames = filters.locations.map(loc => loc.provinceName).join(',');
      params.append('location', locationNames);
    }
    
    if (filters.jobType !== "Tất cả loại hình") {
      params.append('job_type', filters.jobType);
    }
    
    if (filters.experience !== "Tất cả kinh nghiệm") {
      // Map experience to API format
      const experienceMap: { [key: string]: string } = {
        "Chưa có kinh nghiệm": "0",
        "Dưới 1 năm": "0-1",
        "1-3 năm": "1-3",
        "3-5 năm": "3-5",
        "5-10 năm": "5-10",
        "Trên 10 năm": "10+",
      };
      if (experienceMap[filters.experience]) {
        params.append('experience', experienceMap[filters.experience]);
      }
    }
    
    if (filters.salary !== "Tất cả mức lương") {
      // Map salary to API format
      const salaryMap: { [key: string]: string } = {
        "Dưới 5 triệu": "0-5",
        "5-10 triệu": "5-10",
        "10-15 triệu": "10-15",
        "15-20 triệu": "15-20",
        "20-30 triệu": "20-30",
        "30-50 triệu": "30-50",
        "Trên 50 triệu": "50+",
      };
      if (salaryMap[filters.salary]) {
        params.append('salary', salaryMap[filters.salary]);
      }
    }
    
    router.push(`/viec-lam?${params.toString()}`);
  };

  const activeFiltersCount = 
    filters.locations.length +
    (filters.jobType.includes("Tất cả") ? 0 : 1) +
    (filters.experience.includes("Tất cả") ? 0 : 1) +
    (filters.salary.includes("Tất cả") ? 0 : 1) +
    (filters.companySize.includes("Tất cả") ? 0 : 1) +
    activeQuickFilters.length;

  const handleFilterChange = (key: keyof FilterState, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const toggleQuickFilter = (label: string) => {
    setActiveQuickFilters((prev) =>
      prev.includes(label)
        ? prev.filter((f) => f !== label)
        : [...prev, label]
    );
  };

  const clearAllFilters = () => {
    setFilters({
      locations: [],
      jobType: "Tất cả loại hình",
      experience: "Tất cả kinh nghiệm",
      salary: "Tất cả mức lương",
      companySize: "Tất cả quy mô",
    });
    setActiveQuickFilters([]);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <section className="relative bg-gradient-to-br from-blue-50 via-indigo-50 via-purple-50 to-pink-50 py-12 md:py-24 overflow-hidden">
      {/* Enhanced Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-gradient-to-br from-blue-400/30 to-cyan-400/30 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-purple-400/30 to-pink-400/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-indigo-400/20 to-blue-400/20 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Enhanced Header */}
          <div className="text-center mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Tìm việc làm mơ ước của bạn
              </h1>
              <p className="text-lg md:text-xl text-gray-700 mb-2 font-medium">
                Hơn <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 text-2xl">100,000+</span> cơ hội việc làm từ các công ty hàng đầu
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                <span>Kết nối với nhà tuyển dụng uy tín</span>
                <span>•</span>
                <span>Tìm việc nhanh chóng</span>
                <span>•</span>
                <span>Phát triển sự nghiệp</span>
              </div>
            </motion.div>
          </div>

          {/* Enhanced Main Search Form */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg border border-gray-100 p-5 md:p-6 mb-8"
          >
            {/* Search Input */}
            <div className="relative mb-3" ref={searchRef}>
              <Search className="absolute left-3.5 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                placeholder="Tìm kiếm việc làm, công ty, kỹ năng..."
                className="pl-10 pr-10 py-3 text-sm border border-gray-200 rounded-xl bg-gray-50/50 focus-visible:!border-blue-500 focus-visible:!ring-0 focus-visible:!bg-white focus-visible:!shadow-sm transition-all placeholder:text-gray-400"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setShowSuggestions(false);
                  }}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                >
                  <X className="h-3.5 w-3.5 text-gray-400" />
                </button>
              )}

              {/* Suggestions Dropdown */}
              <AnimatePresence>
                {showSuggestions && (suggestions.length > 0 || (!searchQuery && popularSearches.length > 0)) && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden z-50"
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    {suggestions.length > 0 ? (
                      <>
                        {recentSearches.length > 0 && !searchQuery && (
                          <div className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 border-b">
                            Tìm kiếm gần đây
                          </div>
                        )}
                        {suggestions.map((suggestion, index) => (
                          <button
                            key={index}
                            onClick={() => {
                              setSearchQuery(suggestion);
                              setShowSuggestions(false);
                            }}
                            className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
                          >
                            <Search className="h-3.5 w-3.5 text-gray-400" />
                            <span>{suggestion}</span>
                          </button>
                        ))}
                      </>
                    ) : (
                      !searchQuery && popularSearches.length > 0 && (
                        <>
                          <div className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 border-b">
                            Tìm kiếm phổ biến
                          </div>
                          {popularSearches.slice(0, 5).map((search, index) => (
                            <button
                              key={index}
                              onClick={() => {
                                setSearchQuery(search);
                                setShowSuggestions(false);
                              }}
                              className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2.5 transition-colors"
                            >
                              <TrendingUp className="h-3.5 w-3.5 text-blue-500" />
                              <span>{search}</span>
                            </button>
                          ))}
                        </>
                      )
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Filter Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 mb-3">
              {/* Location */}
              <LocationSelector
                selectedLocations={filters.locations}
                onChange={(locations) => setFilters((prev) => ({ ...prev, locations }))}
              />

              {/* Job Type */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className={`w-full justify-between h-10 text-left font-normal border rounded-lg transition-all text-sm ${
                      !filters.jobType.includes("Tất cả")
                        ? "border-blue-500 bg-blue-50/50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50/50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Clock className={`h-3.5 w-3.5 ${!filters.jobType.includes("Tất cả") ? "text-blue-600" : "text-gray-400"}`} />
                      <span className={filters.jobType.includes("Tất cả") ? "text-gray-500" : "text-gray-900 font-medium"}>
                        {filters.jobType}
                      </span>
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 rounded-lg">
                  <DropdownMenuLabel className="text-xs font-semibold text-gray-500">Loại hình công việc</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {jobTypes.map((type) => (
                    <DropdownMenuItem
                      key={type}
                      onClick={() => handleFilterChange("jobType", type)}
                      className={filters.jobType === type ? "bg-blue-50 font-medium" : ""}
                    >
                      {type}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Experience */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className={`w-full justify-between h-10 text-left font-normal border rounded-lg transition-all text-sm ${
                      !filters.experience.includes("Tất cả")
                        ? "border-blue-500 bg-blue-50/50"
                        : "border-gray-200 hover:border-gray-300 hover:bg-gray-50/50"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Users className={`h-3.5 w-3.5 ${!filters.experience.includes("Tất cả") ? "text-blue-600" : "text-gray-400"}`} />
                      <span className={filters.experience.includes("Tất cả") ? "text-gray-500" : "text-gray-900 font-medium"}>
                        {filters.experience}
                      </span>
                    </div>
                    <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 rounded-lg">
                  <DropdownMenuLabel className="text-xs font-semibold text-gray-500">Kinh nghiệm</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {experienceLevels.map((level) => (
                    <DropdownMenuItem
                      key={level}
                      onClick={() => handleFilterChange("experience", level)}
                      className={filters.experience === level ? "bg-blue-50 font-medium" : ""}
                    >
                      {level}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Search Button */}
              <Button 
                onClick={handleSearch}
                className="bg-blue-600 hover:bg-blue-700 text-white h-10 text-sm font-semibold shadow-sm hover:shadow transition-all rounded-lg"
              >
                <Search className="mr-2 h-4 w-4" />
                Tìm kiếm
              </Button>
            </div>

            {/* Advanced Filters Toggle */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-100">
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className="flex items-center gap-2 text-xs font-medium text-gray-600 hover:text-gray-900 transition-colors"
              >
                <Filter className="h-3.5 w-3.5 text-gray-500" />
                <span>Bộ lọc nâng cao</span>
                {activeFiltersCount > 0 && (
                  <Badge className="ml-1 bg-blue-600 text-white text-xs px-1.5 py-0.5">
                    {activeFiltersCount}
                  </Badge>
                )}
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${showAdvancedFilters ? "rotate-180" : ""}`}
                />
              </button>

              {activeFiltersCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 transition-all"
                >
                  <X className="h-3 w-3" />
                  Xóa tất cả
                </button>
              )}
            </div>

            {/* Advanced Filters */}
            <AnimatePresence>
              {showAdvancedFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 mt-3 border-t border-gray-100">
                    {/* Salary */}
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block flex items-center gap-1.5">
                        <DollarSign className="h-3.5 w-3.5 text-gray-500" />
                        Mức lương
                      </label>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            className={`w-full justify-between h-9 text-left font-normal border rounded-lg transition-all text-sm ${
                              !filters.salary.includes("Tất cả")
                                ? "border-blue-500 bg-blue-50/50"
                                : "border-gray-200"
                            }`}
                          >
                            <span className={filters.salary.includes("Tất cả") ? "text-gray-500" : "text-gray-900 font-medium"}>
                              {filters.salary}
                            </span>
                            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56 rounded-lg">
                          {salaryRanges.map((range) => (
                            <DropdownMenuItem
                              key={range}
                              onClick={() => handleFilterChange("salary", range)}
                              className={filters.salary === range ? "bg-blue-50 font-medium" : ""}
                            >
                              {range}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Company Size */}
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1.5 block flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5 text-gray-500" />
                        Quy mô công ty
                      </label>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            className={`w-full justify-between h-9 text-left font-normal border rounded-lg transition-all text-sm ${
                              !filters.companySize.includes("Tất cả")
                                ? "border-blue-500 bg-blue-50/50"
                                : "border-gray-200"
                            }`}
                          >
                            <span className={filters.companySize.includes("Tất cả") ? "text-gray-500" : "text-gray-900 font-medium"}>
                              {filters.companySize}
                            </span>
                            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56 rounded-lg">
                          {companySizes.map((size) => (
                            <DropdownMenuItem
                              key={size}
                              onClick={() => handleFilterChange("companySize", size)}
                              className={filters.companySize === size ? "bg-blue-50 font-medium" : ""}
                            >
                              {size}
                            </DropdownMenuItem>
                          ))}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Enhanced Quick Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mb-10"
          >
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <span className="text-sm font-semibold text-gray-700">Tìm kiếm nhanh:</span>
              {quickFilters.map((filter) => {
                const Icon = filter.icon;
                const isActive = activeQuickFilters.includes(filter.label);
                return (
                  <motion.button
                    key={filter.label}
                    onClick={() => toggleQuickFilter(filter.label)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all shadow-md ${
                      isActive
                        ? `bg-gradient-to-r ${filter.gradient} text-white shadow-lg`
                        : "bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{filter.label}</span>
                    <Badge
                      className={`text-xs px-2 py-0.5 ${
                        isActive 
                          ? "bg-white/20 text-white border-white/30" 
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {filter.count}
                    </Badge>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Enhanced Popular Categories */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mb-12"
          >
            <h3 className="text-xl font-bold text-gray-900 mb-6 text-center bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Ngành nghề phổ biến
            </h3>
            {loadingCategories ? (
              <div className="flex justify-center py-8">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-r-transparent"></div>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                {popularCategories.map((category, index) => {
                  const Icon = getIconComponent(category.icon);
                  const gradient = getCategoryGradient(index);
                  return (
                    <motion.button
                      key={category.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: 0.6 + index * 0.05 }}
                      whileHover={{ scale: 1.08, y: -5 }}
                      onClick={() => router.push(`/nganh-nghe/${category.slug}`)}
                      className={`flex flex-col items-center gap-3 p-5 bg-gradient-to-br ${gradient.bgGradient} rounded-2xl hover:shadow-xl transition-all border-2 border-white/50 group`}
                    >
                      <div className={`p-4 rounded-xl ${gradient.iconBg} shadow-lg group-hover:scale-110 transition-transform`}>
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div className="text-center">
                        <div className="text-xs font-bold text-gray-900 mb-1 line-clamp-2">{category.name}</div>
                        <div className={`text-xs font-semibold bg-gradient-to-r ${gradient.gradient} bg-clip-text text-transparent`}>
                          {category.job_count ? `${category.job_count.toLocaleString('vi-VN')} việc làm` : '0 việc làm'}
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Enhanced Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {[
              { value: "100K+", label: "Việc làm", icon: Briefcase, gradient: "from-blue-500 to-cyan-500" },
              { value: "50K+", label: "Công ty", icon: Building2, gradient: "from-indigo-500 to-purple-500" },
              { value: "2M+", label: "Ứng viên", icon: Users, gradient: "from-purple-500 to-pink-500" },
              { value: "95%", label: "Hài lòng", icon: Sparkles, gradient: "from-pink-500 to-rose-500" },
            ].map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.8 + index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className={`text-center bg-gradient-to-br ${stat.gradient} rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all border-2 border-white/20`}
                >
                  <div className="flex items-center justify-center mb-3">
                    <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-sm font-semibold text-white/90">{stat.label}</div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
