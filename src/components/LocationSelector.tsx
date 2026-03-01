"use client";

import { useState, useEffect, useRef } from "react";
import { MapPin, ChevronDown, X, Check, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

interface Province {
  code: string;
  name: string;
}

interface District {
  code: string;
  name: string;
  province_code: string;
}

interface Ward {
  code: string;
  name: string;
  district_code: string;
}

export interface SelectedLocation {
  provinceCode: string;
  provinceName: string;
  districtCode?: string;
  districtName?: string;
  wardCode?: string;
  wardName?: string;
}

interface LocationSelectorProps {
  selectedLocations: SelectedLocation[];
  onChange: (locations: SelectedLocation[]) => void;
  className?: string;
}

// API Response types from provinces.open-api.vn
interface APIProvince {
  name: string;
  code: number;
  division_type: string;
  codename: string;
  phone_code: number;
  districts?: APIDistrict[];
}

interface APIDistrict {
    name: string;
  code: number;
  codename: string;
  division_type: string;
  province_code: number;
  wards?: APIWard[];
}

interface APIWard {
  name: string;
  code: number;
  codename: string;
  division_type: string;
  district_code: number;
}

export default function LocationSelector({
  selectedLocations,
  onChange,
  className = "",
}: LocationSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [districts, setDistricts] = useState<{ [key: string]: District[] }>({});
  const [wards, setWards] = useState<{ [key: string]: Ward[] }>({});
  const [expandedProvinces, setExpandedProvinces] = useState<Set<string>>(new Set());
  const [expandedDistricts, setExpandedDistricts] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch provinces from API
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        setLoading(true);
        // Sử dụng API miễn phí từ provinces.open-api.vn
        // depth=2 để lấy tỉnh thành và quận huyện (không lấy phường xã để tránh lạm dụng)
        const response = await fetch('https://provinces.open-api.vn/api/v1/?depth=2');
        if (!response.ok) {
          throw new Error('Failed to fetch provinces');
        }
        const data: APIProvince[] = await response.json();
        
        // Map API data to our format
        const provincesList: Province[] = data.map((province) => ({
          code: province.code.toString(),
          name: province.name,
    }));
        
    setProvinces(provincesList);
        
        // Pre-load districts for all provinces
        const districtsMap: { [key: string]: District[] } = {};
        data.forEach((province) => {
          if (province.districts) {
            districtsMap[province.code.toString()] = province.districts.map((district) => ({
              code: district.code.toString(),
              name: district.name,
              province_code: province.code.toString(),
            }));
          }
        });
        setDistricts(districtsMap);
      } catch (error) {
        console.error('Error fetching provinces:', error);
        // Fallback: empty array
        setProvinces([]);
      } finally {
    setLoading(false);
      }
    };

    fetchProvinces();
  }, []);

  // Get districts for a province (from cached data or fetch if needed)
  const getDistricts = async (provinceCode: string): Promise<District[]> => {
    // Check if already loaded
    if (districts[provinceCode] && districts[provinceCode].length > 0) {
      return districts[provinceCode];
    }

    try {
      // Fetch districts for specific province
      const response = await fetch(`https://provinces.open-api.vn/api/v1/p/${provinceCode}?depth=2`);
      if (!response.ok) {
        throw new Error('Failed to fetch districts');
      }
      const provinceData: APIProvince = await response.json();

      if (provinceData.districts) {
        const districtsList: District[] = provinceData.districts.map((district) => ({
          code: district.code.toString(),
          name: district.name,
        province_code: provinceCode,
      }));
        
        // Cache districts
        setDistricts((prev) => ({
          ...prev,
          [provinceCode]: districtsList,
      }));
        
        return districtsList;
      }
    } catch (error) {
      console.error('Error fetching districts:', error);
    }
    
    return [];
  };

  // Get wards for a district
  const getWards = async (provinceCode: string, districtCode: string): Promise<Ward[]> => {
    const wardKey = `${provinceCode}-${districtCode}`;
    
    // Check if already loaded
    if (wards[wardKey] && wards[wardKey].length > 0) {
      return wards[wardKey];
    }

    try {
      // Fetch wards for specific district
      const response = await fetch(`https://provinces.open-api.vn/api/v1/d/${districtCode}?depth=2`);
      if (!response.ok) {
        throw new Error('Failed to fetch wards');
      }
      const districtData: APIDistrict = await response.json();
      
      if (districtData.wards) {
        const wardsList: Ward[] = districtData.wards.map((ward) => ({
          code: ward.code.toString(),
          name: ward.name,
          district_code: districtCode,
        }));
        
        // Cache wards
        setWards((prev) => ({
          ...prev,
          [wardKey]: wardsList,
        }));
        
        return wardsList;
      }
    } catch (error) {
      console.error('Error fetching wards:', error);
    }
    
    return [];
  };

  const toggleProvince = async (provinceCode: string) => {
    if (expandedProvinces.has(provinceCode)) {
      setExpandedProvinces((prev) => {
        const next = new Set(prev);
        next.delete(provinceCode);
        return next;
      });
    } else {
      setExpandedProvinces((prev) => new Set(prev).add(provinceCode));
      // Load districts if not already loaded
      if (!districts[provinceCode] || districts[provinceCode].length === 0) {
        const provinceDistricts = await getDistricts(provinceCode);
      if (provinceDistricts.length > 0) {
        setDistricts((prev) => ({
          ...prev,
          [provinceCode]: provinceDistricts,
        }));
        }
      }
    }
  };

  const toggleDistrict = async (provinceCode: string, districtCode: string) => {
    const districtKey = `${provinceCode}-${districtCode}`;
    if (expandedDistricts.has(districtKey)) {
      setExpandedDistricts((prev) => {
        const next = new Set(prev);
        next.delete(districtKey);
        return next;
      });
    } else {
      setExpandedDistricts((prev) => new Set(prev).add(districtKey));
      // Load wards if not already loaded
      const districtWards = await getWards(provinceCode, districtCode);
      if (districtWards.length > 0) {
      setWards((prev) => ({
        ...prev,
        [districtKey]: districtWards,
      }));
      }
    }
  };

  const toggleLocation = (
    provinceCode: string,
    provinceName: string,
    districtCode?: string,
    districtName?: string,
    wardCode?: string,
    wardName?: string
  ) => {
    const newLocations = [...selectedLocations];
    const existingIndex = newLocations.findIndex(
      (loc) =>
        loc.provinceCode === provinceCode &&
        loc.districtCode === districtCode &&
        loc.wardCode === wardCode
    );

    if (existingIndex >= 0) {
      newLocations.splice(existingIndex, 1);
    } else {
      newLocations.push({
        provinceCode,
        provinceName,
        districtCode,
        districtName,
        wardCode,
        wardName,
      });
    }

    onChange(newLocations);
  };

  const removeLocation = (index: number) => {
    const newLocations = selectedLocations.filter((_, i) => i !== index);
    onChange(newLocations);
  };

  const clearAll = () => {
    onChange([]);
  };

  const isLocationSelected = (
    provinceCode: string,
    districtCode?: string,
    wardCode?: string
  ): boolean => {
    return selectedLocations.some(
      (loc) =>
        loc.provinceCode === provinceCode &&
        loc.districtCode === districtCode &&
        loc.wardCode === wardCode
    );
  };

  const filteredProvinces = provinces.filter((province) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    if (province.name.toLowerCase().includes(query)) return true;

    const provinceDistricts = districts[province.code] || [];
    return provinceDistricts.some((district) => {
      if (district.name.toLowerCase().includes(query)) return true;
      const districtKey = `${province.code}-${district.code}`;
      const districtWards = wards[districtKey] || [];
      return districtWards.some((ward) =>
        ward.name.toLowerCase().includes(query)
      );
    });
  });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const displayText =
    selectedLocations.length === 0
      ? "Tất cả địa điểm"
      : selectedLocations.length === 1
      ? selectedLocations[0].wardName
        ? `${selectedLocations[0].wardName}, ${selectedLocations[0].districtName}, ${selectedLocations[0].provinceName}`
        : selectedLocations[0].districtName
        ? `${selectedLocations[0].districtName}, ${selectedLocations[0].provinceName}`
        : selectedLocations[0].provinceName
      : `${selectedLocations.length} địa điểm đã chọn`;

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between h-11 px-4 text-left font-normal rounded-lg transition-all duration-200 text-sm ${
          selectedLocations.length > 0
            ? "bg-blue-50/80 text-gray-900 shadow-sm"
            : "bg-white text-gray-500 hover:bg-gray-50/80"
        } ${isOpen ? "bg-blue-50/80 shadow-sm" : "shadow-sm border border-gray-200/60 hover:border-gray-300/60"}`}
      >
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <MapPin
            className={`h-4 w-4 flex-shrink-0 transition-colors ${
              selectedLocations.length > 0 ? "text-blue-600" : "text-gray-400"
            }`}
          />
          <span
            className={`truncate ${
              selectedLocations.length > 0
                ? "text-gray-900 font-medium"
                : "text-gray-500"
            }`}
          >
            {displayText}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {selectedLocations.length > 0 && (
            <Badge className="bg-blue-600 text-white text-xs px-2 py-0.5 font-medium shadow-sm">
              {selectedLocations.length}
            </Badge>
          )}
          <ChevronDown
            className={`h-4 w-4 text-gray-400 transition-all duration-200 ${
              isOpen ? "rotate-180 text-blue-600" : ""
            }`}
          />
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-xl shadow-2xl border border-gray-200/60 backdrop-blur-sm z-50 max-h-96 overflow-hidden flex flex-col"
          >
            {/* Search */}
            <div className="p-3 border-b border-gray-100/60">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm tỉnh/thành, quận/huyện, phường/xã..."
                  className="w-full pl-10 pr-3 py-2.5 text-sm border-0 rounded-lg bg-gray-50/80 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-0 focus:bg-white transition-all duration-200"
                />
              </div>
            </div>

            {/* Selected locations */}
            {selectedLocations.length > 0 && (
              <div className="p-3 border-b border-gray-100/60 bg-gradient-to-r from-blue-50/50 to-indigo-50/30">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold text-gray-700">
                    Đã chọn ({selectedLocations.length})
                  </span>
                  <button
                    onClick={clearAll}
                    className="text-xs text-gray-500 hover:text-red-600 flex items-center gap-1.5 px-2 py-1 rounded-md hover:bg-red-50 transition-colors duration-200"
                  >
                    <X className="h-3.5 w-3.5" />
                    Xóa tất cả
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedLocations.map((loc, index) => (
                    <div
                      key={index}
                      className="bg-white/80 backdrop-blur-sm text-blue-700 text-xs px-2.5 py-1.5 rounded-md flex items-center gap-1.5 shadow-sm border border-blue-200/40"
                    >
                      <span className="text-xs font-medium">
                      {loc.wardName
                        ? `${loc.wardName}, ${loc.districtName}, ${loc.provinceName}`
                        : loc.districtName
                        ? `${loc.districtName}, ${loc.provinceName}`
                        : loc.provinceName}
                      </span>
                      <button
                        onClick={() => removeLocation(index)}
                        className="hover:bg-red-100 rounded-full p-0.5 transition-colors duration-150 text-red-500 hover:text-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Provinces List */}
            <div className="overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
              {loading ? (
                <div className="p-8 text-center">
                  <div className="inline-flex items-center gap-2 text-sm text-gray-500">
                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <span>Đang tải dữ liệu...</span>
                  </div>
                </div>
              ) : filteredProvinces.length === 0 ? (
                <div className="p-8 text-center">
                  <div className="text-sm text-gray-500">
                    <MapPin className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                    <p>Không tìm thấy kết quả</p>
                    <p className="text-xs text-gray-400 mt-1">Thử tìm kiếm với từ khóa khác</p>
                  </div>
                </div>
              ) : (
                <div className="p-2">
                  {filteredProvinces.map((province) => {
                    const isProvinceExpanded = expandedProvinces.has(province.code);
                    const provinceDistricts = districts[province.code] || [];
                    const isProvinceSelected = isLocationSelected(province.code);
                    const hasDistricts = provinceDistricts.length > 0;

                    return (
                      <div key={province.code} className="mb-0.5">
                        {/* Province */}
                        <div className="flex items-center gap-2 p-2.5 rounded-lg hover:bg-blue-50/50 group transition-all duration-200 cursor-pointer">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLocation(province.code, province.name);
                            }}
                            className="flex items-center gap-3 flex-1 min-w-0 hover:outline-none focus:outline-none"
                          >
                            <div
                              className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                                isProvinceSelected
                                  ? "bg-blue-600 border-2 border-blue-600 shadow-sm"
                                  : "border-2 border-gray-300 group-hover:border-blue-400"
                              }`}
                            >
                              {isProvinceSelected && (
                                <Check className="h-3.5 w-3.5 text-white" />
                              )}
                            </div>
                            <span className={`text-sm truncate transition-colors duration-200 ${
                              isProvinceSelected 
                                ? "font-semibold text-blue-700" 
                                : "font-medium text-gray-700 group-hover:text-blue-600"
                            }`}>
                              {province.name}
                            </span>
                          </button>

                          {hasDistricts && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleProvince(province.code);
                              }}
                              className="p-1.5 hover:bg-blue-100/50 rounded-md flex-shrink-0 transition-all duration-200 hover:outline-none focus:outline-none"
                            >
                              <ChevronDown
                                className={`h-4 w-4 transition-all duration-200 ${
                                  isProvinceExpanded 
                                    ? "rotate-180 text-blue-600" 
                                    : "text-gray-400 group-hover:text-blue-500"
                                }`}
                              />
                            </button>
                          )}
                        </div>

                        {/* Districts */}
                        <AnimatePresence>
                          {isProvinceExpanded && provinceDistricts.length > 0 && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2, ease: "easeOut" }}
                              className="ml-6 pl-4 border-l-2 border-indigo-100/60"
                            >
                              {provinceDistricts
                                .filter((district) => {
                                  if (!searchQuery) return true;
                                  const query = searchQuery.toLowerCase();
                                  return (
                                    district.name.toLowerCase().includes(query) ||
                                    province.name.toLowerCase().includes(query)
                                  );
                                })
                                .map((district) => {
                                  const districtKey = `${province.code}-${district.code}`;
                                  const isDistrictExpanded = expandedDistricts.has(districtKey);
                                  const districtWards = wards[districtKey] || [];
                                  const hasWards = districtWards.length > 0;
                                  
                                  const isDistrictSelected = isLocationSelected(
                                    province.code,
                                    district.code
                                  );

                                  return (
                                    <div key={district.code} className="mb-0.5">
                                      <div className="flex items-center gap-2 p-2.5 rounded-lg hover:bg-indigo-50/40 group transition-all duration-200 cursor-pointer">
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            toggleLocation(
                                              province.code,
                                              province.name,
                                              district.code,
                                              district.name
                                            );
                                          }}
                                          className="flex items-center gap-3 flex-1 min-w-0 hover:outline-none focus:outline-none"
                                        >
                                          <div
                                            className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                                              isDistrictSelected
                                                ? "bg-indigo-600 border-2 border-indigo-600 shadow-sm"
                                                : "border-2 border-gray-300 group-hover:border-indigo-400"
                                            }`}
                                          >
                                            {isDistrictSelected && (
                                              <Check className="h-3.5 w-3.5 text-white" />
                                            )}
                                          </div>
                                          <span className={`text-sm truncate transition-colors duration-200 ${
                                            isDistrictSelected 
                                              ? "font-semibold text-indigo-700" 
                                              : "text-gray-600 group-hover:text-indigo-600"
                                          }`}>
                                            {district.name}
                                          </span>
                                        </button>

                                          <button
                                            onClick={(e) => {
                                              e.stopPropagation();
                                            toggleDistrict(province.code, district.code);
                                            }}
                                          className="p-1.5 hover:bg-indigo-100/50 rounded-md flex-shrink-0 transition-all duration-200 hover:outline-none focus:outline-none"
                                          title={hasWards ? "Xem phường/xã" : "Tải phường/xã"}
                                          >
                                            <ChevronDown
                                            className={`h-4 w-4 transition-all duration-200 ${
                                              isDistrictExpanded 
                                                ? "rotate-180 text-indigo-600" 
                                                : "text-gray-400 group-hover:text-indigo-500"
                                              }`}
                                            />
                                          </button>
                                      </div>

                                      {/* Wards */}
                                      <AnimatePresence>
                                        {isDistrictExpanded && (
                                          <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.2, ease: "easeOut" }}
                                            className="ml-6 pl-4 border-l-2 border-purple-100/60"
                                          >
                                            {districtWards.length > 0 ? (
                                              districtWards
                                                .filter((ward) => {
                                                  if (!searchQuery) return true;
                                                  const query = searchQuery.toLowerCase();
                                                  return (
                                                    ward.name.toLowerCase().includes(query) ||
                                                    district.name.toLowerCase().includes(query) ||
                                                    province.name.toLowerCase().includes(query)
                                                  );
                                                })
                                                .map((ward) => {
                                                  const isWardSelected = isLocationSelected(
                                                    province.code,
                                                    district.code,
                                                    ward.code
                                                  );
                                                  return (
                                                    <div
                                                      key={ward.code}
                                                      className="flex items-center gap-2 p-2.5 rounded-lg hover:bg-purple-50/40 group transition-all duration-200 cursor-pointer"
                                                    >
                                                      <button
                                                        onClick={(e) => {
                                                          e.stopPropagation();
                                                          toggleLocation(
                                                            province.code,
                                                            province.name,
                                                            district.code,
                                                            district.name,
                                                            ward.code,
                                                            ward.name
                                                          );
                                                        }}
                                                        className="flex items-center gap-3 flex-1 min-w-0 hover:outline-none focus:outline-none"
                                                      >
                                                        <div
                                                          className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                                                            isWardSelected
                                                              ? "bg-purple-600 border-2 border-purple-600 shadow-sm"
                                                              : "border-2 border-gray-300 group-hover:border-purple-400"
                                                          }`}
                                                        >
                                                          {isWardSelected && (
                                                            <Check className="h-3.5 w-3.5 text-white" />
                                                          )}
                                                        </div>
                                                        <span className={`text-sm truncate transition-colors duration-200 ${
                                                          isWardSelected 
                                                            ? "font-semibold text-purple-700" 
                                                            : "text-gray-600 group-hover:text-purple-600"
                                                        }`}>
                                                          {ward.name}
                                                        </span>
                                                      </button>
                                                    </div>
                                                  );
                                                })
                                            ) : (
                                              <div className="p-3 text-center">
                                                <div className="inline-flex items-center gap-2 text-xs text-gray-500">
                                                  <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                                                  <span>Đang tải phường/xã...</span>
                                                </div>
                                              </div>
                                            )}
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    </div>
                                  );
                                })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
