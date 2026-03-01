"use client";

import { useState } from "react";
import { Search, Filter, TrendingUp, Clock, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import BlogCard from "@/components/BlogCard";
import Link from "next/link";
import { motion } from "framer-motion";
import Breadcrumb from "@/components/Breadcrumb";

interface BlogListProps {
  category?: string;
  categorySlug?: string;
  showCategories?: boolean;
}

const blogCategories = [
  { slug: "tat-ca", label: "Tất cả", count: 156 },
  { slug: "cam-nang-cong-viec", label: "Cẩm nang công việc", count: 45 },
  { slug: "ky-nang-nghe-nghiep", label: "Kỹ năng nghề nghiệp", count: 32 },
  { slug: "tuyen-dung", label: "Tuyển dụng", count: 28 },
  { slug: "phong-van", label: "Phỏng vấn", count: 21 },
  { slug: "cv-resume", label: "CV & Resume", count: 18 },
  { slug: "cong-ty", label: "Công ty", count: 12 },
];

const blogPosts = [
  {
    id: 1,
    title: "10 Kỹ năng quan trọng nhất trong năm 2024 mà nhà tuyển dụng tìm kiếm",
    excerpt: "Khám phá những kỹ năng đang được các nhà tuyển dụng hàng đầu săn đón trong năm 2024. Từ công nghệ AI đến kỹ năng mềm, bài viết này sẽ giúp bạn định hướng phát triển nghề nghiệp.",
    author: "Nguyễn Văn A",
    category: "Cẩm nang công việc",
    categorySlug: "cam-nang-cong-viec",
    publishedAt: "2 giờ trước",
    readTime: "5 phút",
    views: 1250,
    featured: true,
    tags: ["Kỹ năng", "Nghề nghiệp", "2024"],
  },
  {
    id: 2,
    title: "Cách viết CV chuyên nghiệp thu hút nhà tuyển dụng",
    excerpt: "Hướng dẫn chi tiết cách tạo một CV ấn tượng, từ cấu trúc đến nội dung. Những lỗi thường gặp và cách khắc phục để CV của bạn nổi bật giữa hàng trăm ứng viên.",
    author: "Trần Thị B",
    category: "CV & Resume",
    categorySlug: "cv-resume",
    publishedAt: "5 giờ trước",
    readTime: "7 phút",
    views: 890,
    featured: false,
    tags: ["CV", "Resume", "Tuyển dụng"],
  },
  {
    id: 3,
    title: "Bí quyết phỏng vấn thành công: Từ chuẩn bị đến đàm phán lương",
    excerpt: "Chia sẻ kinh nghiệm thực tế từ các chuyên gia tuyển dụng về cách vượt qua vòng phỏng vấn và đàm phán mức lương phù hợp. Những câu hỏi thường gặp và cách trả lời thông minh.",
    author: "Lê Văn C",
    category: "Phỏng vấn",
    categorySlug: "phong-van",
    publishedAt: "1 ngày trước",
    readTime: "10 phút",
    views: 2100,
    featured: false,
    tags: ["Phỏng vấn", "Lương", "Kỹ năng"],
  },
  {
    id: 4,
    title: "Xu hướng làm việc từ xa: Tương lai của thị trường lao động",
    excerpt: "Phân tích sâu về xu hướng remote work đang thay đổi cách chúng ta làm việc. Những lợi ích, thách thức và kỹ năng cần thiết để thành công trong môi trường làm việc từ xa.",
    author: "Phạm Thị D",
    category: "Cẩm nang công việc",
    categorySlug: "cam-nang-cong-viec",
    publishedAt: "2 ngày trước",
    readTime: "8 phút",
    views: 1650,
    featured: false,
    tags: ["Remote work", "Xu hướng"],
  },
  {
    id: 5,
    title: "Top 10 công ty công nghệ tốt nhất để làm việc tại Việt Nam 2024",
    excerpt: "Danh sách các công ty công nghệ hàng đầu với môi trường làm việc tuyệt vời, chế độ đãi ngộ hấp dẫn và cơ hội phát triển nghề nghiệp rộng mở cho nhân viên.",
    author: "Hoàng Văn E",
    category: "Công ty",
    categorySlug: "cong-ty",
    publishedAt: "3 ngày trước",
    readTime: "12 phút",
    views: 3200,
    featured: false,
    tags: ["Công ty", "Công nghệ"],
  },
  {
    id: 6,
    title: "Kỹ năng giao tiếp trong công việc: Nghệ thuật thuyết phục và đàm phán",
    excerpt: "Học cách giao tiếp hiệu quả trong môi trường công sở, từ thuyết trình đến đàm phán. Những kỹ thuật và mẹo hay giúp bạn tự tin hơn trong mọi tình huống giao tiếp.",
    author: "Vũ Thị F",
    category: "Kỹ năng nghề nghiệp",
    categorySlug: "ky-nang-nghe-nghiep",
    publishedAt: "4 ngày trước",
    readTime: "6 phút",
    views: 980,
    featured: false,
    tags: ["Giao tiếp", "Kỹ năng mềm"],
  },
];

export default function BlogList({ category, categorySlug, showCategories = true }: BlogListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(categorySlug || "tat-ca");
  const [sortBy, setSortBy] = useState<"newest" | "popular" | "trending">("newest");

  const filteredPosts = blogPosts.filter((post) => {
    const matchesCategory = selectedCategory === "tat-ca" || post.categorySlug === selectedCategory;
    const matchesSearch = searchQuery === "" || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (sortBy === "newest") {
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    } else {
      return b.views - a.views;
    }
  });

  const featuredPosts = blogPosts.filter(p => p.featured);
  const regularPosts = sortedPosts.filter(p => !p.featured);

  const breadcrumbItems = category
    ? [{ label: "Blog", href: "/blog" }, { label: category }]
    : [{ label: "Blog" }];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="border-b border-gray-200 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <Breadcrumb items={breadcrumbItems} />
        </div>
      </div>

      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              {category || "Blog"}
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              {category 
                ? "Khám phá các bài viết về chủ đề này"
                : "Cập nhật kiến thức và xu hướng nghề nghiệp mới nhất"
              }
            </p>

            {/* Search */}
            <div className="relative max-w-xl">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm bài viết..."
                className="pl-10 pr-10 h-10 bg-white border-gray-200 rounded-lg focus-visible:ring-blue-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Sidebar */}
          {showCategories && (
            <aside className="lg:w-64 flex-shrink-0">
              <div className="sticky top-24 space-y-6">
                {/* Categories */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">
                    Danh mục
                  </h3>
                  <div className="space-y-1">
                    {blogCategories.map((cat) => (
                      <Link
                        key={cat.slug}
                        href={cat.slug === "tat-ca" ? "/blog" : `/blog/${cat.slug}`}
                        onClick={() => setSelectedCategory(cat.slug)}
                        className={`flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors ${
                          selectedCategory === cat.slug
                            ? "bg-blue-50 text-blue-600 font-medium"
                            : "text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                        }`}
                      >
                        <span>{cat.label}</span>
                        <span className={`text-xs ${selectedCategory === cat.slug ? "text-blue-500" : "text-gray-400"}`}>
                          {cat.count}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">
                    Sắp xếp
                  </h3>
                  <div className="space-y-1">
                    {[
                      { value: "newest", label: "Mới nhất", icon: Clock },
                      { value: "popular", label: "Phổ biến", icon: TrendingUp },
                    ].map((option) => {
                      const Icon = option.icon;
                      return (
                        <button
                          key={option.value}
                          onClick={() => setSortBy(option.value as any)}
                          className={`w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors text-left ${
                            sortBy === option.value
                              ? "bg-blue-50 text-blue-600 font-medium"
                              : "text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </aside>
          )}

          {/* Main Content */}
          <main className="flex-1">
            {/* Featured */}
            {!category && featuredPosts.length > 0 && (
              <section className="mb-12">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">
                  Nổi bật
                </h2>
                <div className="space-y-6">
                  {featuredPosts.map((post) => (
                    <BlogCard key={post.id} {...post} />
                  ))}
                </div>
              </section>
            )}

            {/* All Posts */}
            <section>
              {!category && (
                <h2 className="text-lg font-semibold text-gray-900 mb-6">
                  Tất cả bài viết
                </h2>
              )}
              {regularPosts.length > 0 ? (
                <div className="space-y-6">
                  {regularPosts.map((post) => (
                    <BlogCard key={post.id} {...post} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">Không tìm thấy bài viết nào</p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("tat-ca");
                    }}
                  >
                    Xóa bộ lọc
                  </Button>
                </div>
              )}

              {/* Load More */}
              {regularPosts.length > 0 && (
                <div className="mt-12 text-center">
                  <Button variant="outline">
                    Xem thêm
                  </Button>
                </div>
              )}
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}
