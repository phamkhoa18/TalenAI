"use client";

import { useState } from "react";
import { X, DollarSign, Clock, Briefcase, Building2, MapPin, SlidersHorizontal, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import LocationSelector, { SelectedLocation } from "@/components/LocationSelector";

interface FilterSidebarProps {
  onFilterChange: (filters: any) => void;
}

export default function FilterSidebar({ onFilterChange }: FilterSidebarProps) {
  const [selectedLocations, setSelectedLocations] = useState<SelectedLocation[]>([]);
  const [selectedJobTypes, setSelectedJobTypes] = useState<string[]>([]);
  const [selectedExperience, setSelectedExperience] = useState<string>("");
  const [selectedSalary, setSelectedSalary] = useState<string>("");
  const [selectedCompanySize, setSelectedCompanySize] = useState<string>("");

  const jobTypes = ["Full-time", "Part-time", "Contract", "Freelance", "Internship", "Remote"];
  const experienceLevels = ["Chưa có kinh nghiệm", "Dưới 1 năm", "1-3 năm", "3-5 năm", "5-10 năm", "Trên 10 năm"];
  const salaryRanges = ["Dưới 5 triệu", "5-10 triệu", "10-15 triệu", "15-20 triệu", "20-30 triệu", "30-50 triệu", "Trên 50 triệu"];
  const companySizes = ["1-10 nhân viên", "11-50 nhân viên", "51-200 nhân viên", "201-500 nhân viên", "501-1000 nhân viên", "Trên 1000 nhân viên"];

  const activeFiltersCount =
    selectedLocations.length +
    selectedJobTypes.length +
    (selectedExperience ? 1 : 0) +
    (selectedSalary ? 1 : 0) +
    (selectedCompanySize ? 1 : 0);

  const toggleJobType = (type: string) => {
    setSelectedJobTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const clearAllFilters = () => {
    setSelectedLocations([]);
    setSelectedJobTypes([]);
    setSelectedExperience("");
    setSelectedSalary("");
    setSelectedCompanySize("");
  };

  return (
    <div className="w-full md:w-72 flex-shrink-0">
      <div className="bg-white rounded-lg border border-gray-200 p-4 sticky top-20">
        {/* Header */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-gray-600" />
            <h3 className="font-semibold text-sm text-gray-900">Bộ lọc</h3>
          </div>
          {activeFiltersCount > 0 && (
            <button
              onClick={clearAllFilters}
              className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 transition-all"
            >
              <X className="h-3 w-3" />
              Xóa
            </button>
          )}
        </div>

        {/* Active Filters Badge */}
        {activeFiltersCount > 0 && (
          <div className="mb-4">
            <Badge className="bg-blue-600 text-white text-xs px-2 py-0.5">
              {activeFiltersCount} bộ lọc
            </Badge>
          </div>
        )}

        <div className="space-y-4">
          {/* Location Filter */}
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1.5 block flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-gray-500" />
              Địa điểm
            </label>
            <LocationSelector
              selectedLocations={selectedLocations}
              onChange={setSelectedLocations}
            />
          </div>

          {/* Job Type Filter */}
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1.5 block flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-gray-500" />
              Loại hình
            </label>
            <div className="space-y-1.5">
              {jobTypes.map((type) => (
                <button
                  key={type}
                  onClick={() => toggleJobType(type)}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-all ${
                    selectedJobTypes.includes(type)
                      ? "bg-blue-50 text-blue-700 border border-blue-200 font-medium"
                      : "bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Experience Filter */}
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1.5 block flex items-center gap-1.5">
              <Briefcase className="h-3.5 w-3.5 text-gray-500" />
              Kinh nghiệm
            </label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between h-9 text-left font-normal border-gray-200 text-xs"
                >
                  <span className={selectedExperience ? "text-gray-900 font-medium" : "text-gray-500"}>
                    {selectedExperience || "Tất cả"}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuItem onClick={() => setSelectedExperience("")} className="text-xs">
                  Tất cả kinh nghiệm
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {experienceLevels.map((level) => (
                  <DropdownMenuItem
                    key={level}
                    onClick={() => setSelectedExperience(level)}
                    className={`text-xs ${selectedExperience === level ? "bg-blue-50 font-medium" : ""}`}
                  >
                    {level}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Salary Filter */}
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1.5 block flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 text-gray-500" />
              Mức lương
            </label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between h-9 text-left font-normal border-gray-200 text-xs"
                >
                  <span className={selectedSalary ? "text-gray-900 font-medium" : "text-gray-500"}>
                    {selectedSalary || "Tất cả"}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuItem onClick={() => setSelectedSalary("")} className="text-xs">
                  Tất cả mức lương
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {salaryRanges.map((range) => (
                  <DropdownMenuItem
                    key={range}
                    onClick={() => setSelectedSalary(range)}
                    className={`text-xs ${selectedSalary === range ? "bg-blue-50 font-medium" : ""}`}
                  >
                    {range}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Company Size Filter */}
          <div>
            <label className="text-xs font-medium text-gray-700 mb-1.5 block flex items-center gap-1.5">
              <Building2 className="h-3.5 w-3.5 text-gray-500" />
              Quy mô công ty
            </label>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between h-9 text-left font-normal border-gray-200 text-xs"
                >
                  <span className={selectedCompanySize ? "text-gray-900 font-medium" : "text-gray-500"}>
                    {selectedCompanySize || "Tất cả"}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                <DropdownMenuItem onClick={() => setSelectedCompanySize("")} className="text-xs">
                  Tất cả quy mô
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {companySizes.map((size) => (
                  <DropdownMenuItem
                    key={size}
                    onClick={() => setSelectedCompanySize(size)}
                    className={`text-xs ${selectedCompanySize === size ? "bg-blue-50 font-medium" : ""}`}
                  >
                    {size}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );
}
