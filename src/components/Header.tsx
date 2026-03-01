"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Search, User, Menu, Bell, Bookmark, Briefcase, FileText, LogOut, Sparkles, Clock, TrendingUp, X } from "lucide-react";
import NotificationBell from "./NotificationBell";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getFileUrl } from "@/lib/api/config";
import MegaMenu from "@/components/MegaMenu";
import { motion, AnimatePresence } from "framer-motion";
import { searchApi } from "@/lib/api/search";
import { useToast } from "@/components/providers/ToastProvider";

export default function Header() {
  const { user, isAuthenticated, logout, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { showToast } = useToast();
  
  const [activeMenu, setActiveMenu] = useState<"viec-lam" | "cong-ty" | "tao-cv" | "blog" | "ho-tro" | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [popularSearches, setPopularSearches] = useState<{ label: string; count: string }[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
  };

  // Load search suggestions from API
  useEffect(() => {
    const loadSuggestions = async () => {
      if (!isSearchFocused) return;
      
      setLoadingSuggestions(true);
      try {
        // Load recent searches
        const recentResponse = await searchApi.getRecentSearches(5);
        if (recentResponse.success && recentResponse.data) {
          setRecentSearches(recentResponse.data.searches || []);
        }

        // Load popular searches
        const popularResponse = await searchApi.getPopularSearches(5, 30);
        if (popularResponse.success && popularResponse.data) {
          const formatted = (popularResponse.data.searches || []).map(item => ({
            label: item.query,
            count: item.count ? (item.count >= 1000 ? `${(item.count / 1000).toFixed(1)}K` : item.count.toString()) : "0"
          }));
          setPopularSearches(formatted);
        }
      } catch (error) {
        console.error("Error loading search suggestions:", error);
      } finally {
        setLoadingSuggestions(false);
      }
    };

    loadSuggestions();
  }, [isSearchFocused]);

  // Load search query from URL if on jobs page
  useEffect(() => {
    if (pathname === '/viec-lam') {
      const params = new URLSearchParams(window.location.search);
      const search = params.get('search');
      if (search) {
        setSearchQuery(search);
      }
    }
  }, [pathname]);

  const filteredSuggestions = searchQuery
    ? popularSearches.filter((item) =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const handleMenuEnter = (menu: "viec-lam" | "cong-ty" | "tao-cv" | "blog" | "ho-tro") => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setActiveMenu(menu);
  };

  const handleMenuLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setActiveMenu(null);
    }, 200);
  };

  const handleMegaMenuEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handleSearchFocus = () => {
    setIsSearchFocused(true);
    setShowSuggestions(true);
  };

  const handleSearchBlur = () => {
    setIsSearchFocused(false);
    // Delay to allow click on suggestions
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setShowSuggestions(true);
  };

  const handleSuggestionClick = async (query: string) => {
    setSearchQuery(query);
    setShowSuggestions(false);
    await performSearch(query);
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setShowSuggestions(false);
    await performSearch(searchQuery.trim());
  };

  const performSearch = async (query: string) => {
    try {
      // Save search history
      if (isAuthenticated) {
        try {
          await searchApi.saveSearchHistory(query);
        } catch (error) {
          console.error("Error saving search history:", error);
        }
      }

      // Navigate to jobs page with search query
      router.push(`/viec-lam?search=${encodeURIComponent(query)}`);
    } catch (error) {
      console.error("Error performing search:", error);
      showToast.error("Lỗi khi tìm kiếm");
    }
  };

  const clearSearch = () => {
    setSearchQuery("");
    if (pathname === '/viec-lam') {
      router.push('/viec-lam');
    }
  };

  // Close suggestions when clicking outside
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

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white shadow-sm">
      <div className="container mx-auto px-4 relative">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2.5 group">
            <Briefcase className="h-7 w-7 text-blue-600 group-hover:scale-110 transition-transform" />
            <span className="text-xl font-bold text-blue-600">
              TalentAI
            </span>
          </Link>

          {/* Search Bar - YouTube Style */}
          <div className="hidden md:flex flex-1 max-w-2xl mx-8">
            <div className="relative w-full" ref={searchRef}>
              <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onFocus={handleSearchFocus}
                  onBlur={handleSearchBlur}
                  placeholder="Tìm kiếm việc làm, công ty, kỹ năng..."
                  className="pl-11 pr-10 py-2.5 w-full border-gray-200 rounded-full bg-gray-50 placeholder:text-gray-400 text-sm focus-visible:!border-gray-200 focus-visible:!ring-0 focus-visible:!shadow-none focus-visible:!bg-gray-50"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors z-10"
                  >
                    <X className="h-3.5 w-3.5 text-gray-500" />
                  </button>
                )}
              </form>

              {/* Search Suggestions Dropdown */}
              <AnimatePresence>
                {showSuggestions && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50"
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    {/* Loading State */}
                    {loadingSuggestions && (
                      <div className="py-8 px-4 text-center">
                        <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-blue-600 border-r-transparent"></div>
                        <p className="mt-2 text-sm text-gray-500">Đang tải gợi ý...</p>
                      </div>
                    )}

                    {/* Recent Searches */}
                    {!loadingSuggestions && !searchQuery && recentSearches.length > 0 && (
                      <div className="py-2">
                        <div className="px-4 py-2 flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          <Clock className="h-3.5 w-3.5" />
                          Tìm kiếm gần đây
                        </div>
                        {recentSearches.map((search, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleSuggestionClick(search)}
                            className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                          >
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span>{search}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Filtered Suggestions */}
                    {!loadingSuggestions && searchQuery && filteredSuggestions.length > 0 && (
                      <div className="py-2">
                        <div className="px-4 py-2 flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          <Search className="h-3.5 w-3.5" />
                          Gợi ý tìm kiếm
                        </div>
                        {filteredSuggestions.map((item, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleSuggestionClick(item.label)}
                            className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-between transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <Search className="h-4 w-4 text-gray-400" />
                              <span>{item.label}</span>
                            </div>
                            <span className="text-xs text-gray-500">{item.count}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Popular Searches */}
                    {!loadingSuggestions && !searchQuery && popularSearches.length > 0 && (
                      <div className="py-2 border-t border-gray-100">
                        <div className="px-4 py-2 flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                          <TrendingUp className="h-3.5 w-3.5" />
                          Tìm kiếm phổ biến
                        </div>
                        {popularSearches.map((item, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleSuggestionClick(item.label)}
                            className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-between transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <TrendingUp className="h-4 w-4 text-blue-500" />
                              <span>{item.label}</span>
                            </div>
                            <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-0.5 rounded">
                              {item.count}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* No Results */}
                    {!loadingSuggestions && searchQuery && filteredSuggestions.length === 0 && (
                      <div className="py-8 px-4 text-center">
                        <p className="text-sm text-gray-500">Không tìm thấy gợi ý</p>
                        <button
                          type="button"
                          onClick={() => handleSuggestionClick(searchQuery)}
                          className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                          Tìm kiếm &quot;{searchQuery}&quot;
                        </button>
                      </div>
                    )}

                    {/* Empty State */}
                    {!loadingSuggestions && !searchQuery && recentSearches.length === 0 && popularSearches.length === 0 && (
                      <div className="py-8 px-4 text-center">
                        <p className="text-sm text-gray-500">Nhập từ khóa để tìm kiếm việc làm</p>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Navigation & Actions */}
          <div className="flex items-center space-x-2">
            {/* Mobile Search Button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden h-9 w-9"
              onClick={() => {
                setIsSearchFocused(true);
                setShowSuggestions(true);
              }}
            >
              <Search className="h-5 w-5 text-gray-600" />
            </Button>

            {/* User Menu - Show when logged in */}
            {isAuthenticated && user && !isLoading && (
              <>
                <NotificationBell />

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="flex items-center space-x-2 h-9 px-2">
                      <Avatar className="h-8 w-8">
                        <AvatarImage 
                          src={user.avatar ? getFileUrl(user.avatar) : undefined}
                          alt={user.full_name}
                          className="object-cover"
                        />
                        <AvatarFallback className="bg-blue-600 text-white text-xs font-semibold">
                          {user.full_name?.substring(0, 2).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <span className="hidden md:block text-sm font-medium text-gray-700">{user.full_name}</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="text-blue-600 font-semibold">Tài khoản của tôi</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <Link href="/tao-cv">
                      <DropdownMenuItem>
                        <FileText className="mr-2 h-4 w-4 text-gray-500" />
                        <span>CV của tôi</span>
                      </DropdownMenuItem>
                    </Link>
                    <Link href="/viec-lam-da-luu">
                      <DropdownMenuItem>
                        <Bookmark className="mr-2 h-4 w-4 text-gray-500" />
                        <span>Việc làm đã lưu</span>
                      </DropdownMenuItem>
                    </Link>
                    <Link href="/viec-lam-da-ung-tuyen">
                      <DropdownMenuItem>
                        <Briefcase className="mr-2 h-4 w-4 text-gray-500" />
                        <span>Việc làm đã ứng tuyển</span>
                      </DropdownMenuItem>
                    </Link>
                    {user.role === 'admin' && (
                      <>
                        <DropdownMenuSeparator />
                        <Link href="/admin">
                          <DropdownMenuItem>
                            <User className="mr-2 h-4 w-4 text-gray-500" />
                            <span>Admin Dashboard</span>
                          </DropdownMenuItem>
                        </Link>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <Link href="/tai-khoan">
                      <DropdownMenuItem>
                        <User className="mr-2 h-4 w-4 text-gray-500" />
                        <span>Cài đặt tài khoản</span>
                      </DropdownMenuItem>
                    </Link>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-600" onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Đăng xuất</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}

            {/* Auth Buttons - Show when not logged in */}
            {!isAuthenticated && !isLoading && (
              <div className="hidden md:flex items-center gap-2">
                <Link href="/dang-nhap">
                  <Button variant="ghost" className="h-9 px-4 text-sm font-medium text-gray-700 hover:text-blue-600">
                    Đăng nhập
                  </Button>
                </Link>
                <Link href="/dang-ky">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white h-9 px-4 text-sm font-medium shadow-sm transition-all">
                    Đăng ký
                  </Button>
                </Link>
              </div>
            )}

            {isAuthenticated && (user?.role === 'recruiter' || user?.role === 'admin') ? (
              <Link href="/employer">
                <Button className="hidden md:flex bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white h-9 px-4 text-sm font-medium shadow-sm transition-all">
                  <Briefcase className="mr-2 h-4 w-4" />
                  Quản lý tuyển dụng
                </Button>
              </Link>
            ) : (
              <Link href={isAuthenticated ? "/employer/setup" : "/dang-ky-nha-tuyen-dung"}>
                <Button className="hidden md:flex bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white h-9 px-4 text-sm font-medium shadow-sm transition-all">
              <Sparkles className="mr-2 h-4 w-4" />
              Đăng tin tuyển dụng
            </Button>
              </Link>
            )}

            <Button variant="ghost" size="icon" className="md:hidden h-9 w-9">
              <Menu className="h-5 w-5 text-gray-600" />
            </Button>
          </div>
        </div>

        {/* Secondary Navigation with Mega Menu Container */}
        <div className="hidden md:block relative">
          <div className="flex items-center space-x-1 h-12 border-t border-gray-100">
            <div
              onMouseEnter={() => handleMenuEnter("viec-lam")}
              onMouseLeave={handleMenuLeave}
              className="relative h-full"
            >
              <Link
                href="/viec-lam"
                className={`text-sm font-medium transition-all duration-200 py-3 px-4 block h-full flex items-center ${
                  activeMenu === "viec-lam"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-700 hover:text-blue-600"
                }`}
              >
                Việc làm
              </Link>
            </div>

            <div
              onMouseEnter={() => handleMenuEnter("cong-ty")}
              onMouseLeave={handleMenuLeave}
              className="relative h-full"
            >
              <Link
                href="/cong-ty"
                className={`text-sm font-medium transition-all duration-200 py-3 px-4 block h-full flex items-center ${
                  activeMenu === "cong-ty"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-700 hover:text-blue-600"
                }`}
              >
                Công ty
              </Link>
            </div>

            <div
              onMouseEnter={() => handleMenuEnter("tao-cv")}
              onMouseLeave={handleMenuLeave}
              className="relative h-full"
            >
              <Link
                href="/tao-cv"
                className={`text-sm font-medium transition-all duration-200 py-3 px-4 block h-full flex items-center ${
                  activeMenu === "tao-cv"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-700 hover:text-blue-600"
                }`}
              >
                Tạo CV
              </Link>
            </div>

            <div
              onMouseEnter={() => handleMenuEnter("blog")}
              onMouseLeave={handleMenuLeave}
              className="relative h-full"
            >
              <Link
                href="/blog"
                className={`text-sm font-medium transition-all duration-200 py-3 px-4 block h-full flex items-center ${
                  activeMenu === "blog"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-700 hover:text-blue-600"
                }`}
              >
                Blog
              </Link>
            </div>

            <div
              onMouseEnter={() => handleMenuEnter("ho-tro")}
              onMouseLeave={handleMenuLeave}
              className="relative h-full"
            >
              <Link
                href="/ho-tro"
                className={`text-sm font-medium transition-all duration-200 py-3 px-4 block h-full flex items-center ${
                  activeMenu === "ho-tro"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-700 hover:text-blue-600"
                }`}
              >
                Hỗ trợ
              </Link>
            </div>
          </div>

          {/* Mega Menu - Positioned absolutely but connected */}
          {activeMenu && (
            <div 
              className="absolute left-0 right-0 top-full z-50"
              onMouseEnter={handleMegaMenuEnter}
              onMouseLeave={handleMenuLeave}
              style={{ marginTop: '0px' }}
            >
              <MegaMenu
                isOpen={activeMenu !== null}
                onClose={handleMenuLeave}
                type={activeMenu}
              />
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search Modal */}
      <AnimatePresence>
        {isSearchFocused && showSuggestions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 md:hidden"
            onClick={() => {
              setShowSuggestions(false);
              setIsSearchFocused(false);
            }}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              className="bg-white rounded-b-xl shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-gray-200">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 z-10" />
                  <Input
                    type="text"
                    value={searchQuery}
                    onChange={handleSearchChange}
                    placeholder="Tìm kiếm việc làm, công ty, kỹ năng..."
                    className="pl-10 pr-10 py-2.5 w-full border-gray-200 rounded-full bg-gray-50 placeholder:text-gray-400 text-sm"
                    autoFocus
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={clearSearch}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors z-10"
                    >
                      <X className="h-3.5 w-3.5 text-gray-500" />
                    </button>
                  )}
                </form>
              </div>
              
              {/* Mobile Suggestions */}
              <div className="max-h-[60vh] overflow-y-auto">
                {loadingSuggestions && (
                  <div className="py-8 px-4 text-center">
                    <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-solid border-blue-600 border-r-transparent"></div>
                    <p className="mt-2 text-sm text-gray-500">Đang tải gợi ý...</p>
                  </div>
                )}

                {!loadingSuggestions && !searchQuery && recentSearches.length > 0 && (
                  <div className="py-2">
                    <div className="px-4 py-2 flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <Clock className="h-3.5 w-3.5" />
                      Tìm kiếm gần đây
                    </div>
                    {recentSearches.map((search, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleSuggestionClick(search)}
                        className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                      >
                        <Clock className="h-4 w-4 text-gray-400" />
                        <span>{search}</span>
                      </button>
                    ))}
                  </div>
                )}

                {!loadingSuggestions && searchQuery && filteredSuggestions.length > 0 && (
                  <div className="py-2">
                    <div className="px-4 py-2 flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <Search className="h-3.5 w-3.5" />
                      Gợi ý tìm kiếm
                    </div>
                    {filteredSuggestions.map((item, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleSuggestionClick(item.label)}
                        className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-between transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <Search className="h-4 w-4 text-gray-400" />
                          <span>{item.label}</span>
                        </div>
                        <span className="text-xs text-gray-500">{item.count}</span>
                      </button>
                    ))}
                  </div>
                )}

                {!loadingSuggestions && !searchQuery && popularSearches.length > 0 && (
                  <div className="py-2 border-t border-gray-100">
                    <div className="px-4 py-2 flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      <TrendingUp className="h-3.5 w-3.5" />
                      Tìm kiếm phổ biến
                    </div>
                    {popularSearches.map((item, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleSuggestionClick(item.label)}
                        className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-between transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <TrendingUp className="h-4 w-4 text-blue-500" />
                          <span>{item.label}</span>
                        </div>
                        <span className="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-0.5 rounded">
                          {item.count}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {!loadingSuggestions && searchQuery && filteredSuggestions.length === 0 && (
                  <div className="py-8 px-4 text-center">
                    <p className="text-sm text-gray-500">Không tìm thấy gợi ý</p>
                    <button
                      type="button"
                      onClick={() => handleSuggestionClick(searchQuery)}
                      className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Tìm kiếm &quot;{searchQuery}&quot;
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
