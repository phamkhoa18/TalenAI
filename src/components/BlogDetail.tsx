"use client";

import { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Eye,
  Bookmark,
  Share2,
  ArrowLeft,
  Heart,
  MessageCircle,
  Tag,
  Link2,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { motion, useScroll, useSpring } from "framer-motion";
import BlogCard from "@/components/BlogCard";
import Breadcrumb from "@/components/Breadcrumb";

interface BlogDetailProps {
  postId: string;
}

const blogData: Record<string, any> = {
  "1": {
    id: 1,
    title: "10 Kỹ năng quan trọng nhất trong năm 2024 mà nhà tuyển dụng tìm kiếm",
    excerpt: "Khám phá những kỹ năng đang được các nhà tuyển dụng hàng đầu săn đón trong năm 2024.",
    author: "Nguyễn Văn A",
    authorAvatar: "NA",
    authorBio: "Chuyên gia tư vấn nghề nghiệp với hơn 10 năm kinh nghiệm",
    category: "Cẩm nang công việc",
    categorySlug: "cam-nang-cong-viec",
    publishedAt: "2 giờ trước",
    readTime: "5 phút",
    views: 1250,
    likes: 89,
    comments: 23,
    tags: ["Kỹ năng", "Nghề nghiệp", "2024", "Tuyển dụng"],
    content: `
      <div class="prose prose-lg max-w-none">
        <p class="text-lg text-gray-700 leading-relaxed mb-6">
          Năm 2024 đánh dấu một bước ngoặt quan trọng trong thị trường lao động. Với sự phát triển nhanh chóng của công nghệ AI, 
          tự động hóa và các xu hướng làm việc mới, các nhà tuyển dụng đang tìm kiếm những kỹ năng hoàn toàn khác so với trước đây.
        </p>

        <h2 id="skill-1" class="text-2xl font-semibold text-gray-900 mt-12 mb-4">1. Kỹ năng sử dụng AI và Machine Learning</h2>
        <p class="text-gray-700 leading-relaxed mb-4">
          Trong thời đại AI bùng nổ, việc hiểu và sử dụng các công cụ AI đã trở thành yêu cầu bắt buộc. Từ ChatGPT đến các công cụ 
          tự động hóa, nhân viên cần biết cách tận dụng AI để tăng năng suất làm việc.
        </p>
        <p class="text-gray-700 leading-relaxed mb-6">
          Các công ty hàng đầu đang đầu tư mạnh vào đào tạo nhân viên về AI, và những ứng viên có kỹ năng này sẽ có lợi thế cạnh tranh rất lớn.
        </p>

        <h2 id="skill-2" class="text-2xl font-semibold text-gray-900 mt-12 mb-4">2. Kỹ năng giao tiếp và làm việc nhóm</h2>
        <p class="text-gray-700 leading-relaxed mb-4">
          Dù công nghệ phát triển đến đâu, kỹ năng giao tiếp vẫn là yếu tố then chốt. Trong môi trường làm việc từ xa và hybrid, 
          khả năng giao tiếp hiệu quả qua các nền tảng số càng trở nên quan trọng.
        </p>
        <p class="text-gray-700 leading-relaxed mb-6">
          Những người có thể truyền đạt ý tưởng rõ ràng, lắng nghe tích cực và hợp tác tốt với đồng nghiệp sẽ luôn được đánh giá cao.
        </p>

        <h2 id="skill-3" class="text-2xl font-semibold text-gray-900 mt-12 mb-4">3. Tư duy phản biện và giải quyết vấn đề</h2>
        <p class="text-gray-700 leading-relaxed mb-4">
          Trong thế giới đầy biến động, khả năng phân tích tình huống, đưa ra quyết định nhanh chóng và giải quyết vấn đề phức tạp 
          là những kỹ năng không thể thiếu.
        </p>
        <p class="text-gray-700 leading-relaxed mb-6">
          Các nhà tuyển dụng tìm kiếm những người có thể nhìn nhận vấn đề từ nhiều góc độ và đưa ra giải pháp sáng tạo.
        </p>

        <div class="bg-blue-50 border-l-4 border-blue-600 pl-6 py-4 my-8 rounded-lg">
          <p class="text-gray-800 font-medium mb-1">Lời khuyên</p>
          <p class="text-gray-700 text-sm leading-relaxed">
            Đừng chỉ tập trung vào một kỹ năng. Hãy phát triển một bộ kỹ năng đa dạng, kết hợp giữa kỹ năng kỹ thuật và kỹ năng mềm 
            để tạo ra giá trị độc đáo của riêng bạn.
          </p>
        </div>

        <h2 id="conclusion" class="text-2xl font-semibold text-gray-900 mt-12 mb-4">Kết luận</h2>
        <p class="text-gray-700 leading-relaxed mb-4">
          Thị trường lao động năm 2024 đòi hỏi một bộ kỹ năng mới, kết hợp giữa công nghệ và con người. Bằng cách phát triển những 
          kỹ năng này, bạn không chỉ tăng cơ hội tìm được việc làm tốt mà còn chuẩn bị cho tương lai nghề nghiệp dài hạn.
        </p>
      </div>
    `,
    tableOfContents: [
      { id: "skill-1", title: "Kỹ năng sử dụng AI và Machine Learning" },
      { id: "skill-2", title: "Kỹ năng giao tiếp và làm việc nhóm" },
      { id: "skill-3", title: "Tư duy phản biện và giải quyết vấn đề" },
      { id: "conclusion", title: "Kết luận" },
    ],
    relatedPosts: [
      {
        id: 2,
        title: "Cách viết CV chuyên nghiệp thu hút nhà tuyển dụng",
        excerpt: "Hướng dẫn chi tiết cách tạo một CV ấn tượng...",
        author: "Trần Thị B",
        category: "CV & Resume",
        categorySlug: "cv-resume",
        publishedAt: "5 giờ trước",
        readTime: "7 phút",
        views: 890,
        tags: ["CV", "Resume"],
      },
      {
        id: 3,
        title: "Bí quyết phỏng vấn thành công",
        excerpt: "Chia sẻ kinh nghiệm thực tế từ các chuyên gia...",
        author: "Lê Văn C",
        category: "Phỏng vấn",
        categorySlug: "phong-van",
        publishedAt: "1 ngày trước",
        readTime: "10 phút",
        views: 2100,
        tags: ["Phỏng vấn"],
      },
    ],
  },
};

export default function BlogDetail({ postId }: BlogDetailProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [activeHeading, setActiveHeading] = useState("");
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const post = blogData[postId] || blogData["1"];

  useEffect(() => {
    const handleScroll = () => {
      const headings = post.tableOfContents?.map((item: any) => item.id) || [];
      const current = headings.find((id: string) => {
        const element = document.getElementById(id);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 100 && rect.bottom >= 100;
        }
        return false;
      });
      if (current) setActiveHeading(current);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [post.tableOfContents]);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const breadcrumbItems = [
    { label: "Blog", href: "/blog" },
    { label: post.category, href: `/blog/${post.categorySlug}` },
    { label: post.title },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Reading Progress */}
      <motion.div
        className="fixed top-16 left-0 right-0 h-0.5 bg-blue-600 z-50 origin-left"
        style={{ scaleX }}
      />

      {/* Header */}
      <div className="border-b border-gray-200 bg-white sticky top-16 z-40">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            <Breadcrumb items={breadcrumbItems} />
            <Link href="/blog">
              <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="h-4 w-4 mr-1" />
                Quay lại
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Main Content */}
            <div className="lg:col-span-8 space-y-8">
              {/* Article Header */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="bg-white border border-gray-200 rounded-lg p-6 md:p-8"
              >
                <div className="mb-4">
                  <Badge 
                    variant="secondary" 
                    className="text-xs font-medium bg-blue-50 text-blue-600 border-0"
                  >
                    {post.category}
                  </Badge>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
                  {post.title}
                </h1>

                {/* Meta */}
                <div className="flex flex-wrap items-center gap-4 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border border-gray-200">
                      <AvatarFallback className="bg-gray-100 text-gray-700 text-sm font-semibold">
                        {post.authorAvatar || post.author.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{post.author}</div>
                      <div className="text-xs text-gray-500">{post.authorBio}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 ml-auto">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {post.publishedAt}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {post.views.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsLiked(!isLiked)}
                    className={isLiked ? "border-blue-600 text-blue-600" : ""}
                  >
                    <Heart className={`h-4 w-4 mr-1.5 ${isLiked ? "fill-blue-600 text-blue-600" : ""}`} />
                    {post.likes}
                  </Button>
                  <Button variant="outline" size="sm">
                    <MessageCircle className="h-4 w-4 mr-1.5" />
                    {post.comments}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsSaved(!isSaved)}
                    className={isSaved ? "border-blue-600 text-blue-600" : ""}
                  >
                    <Bookmark className={`h-4 w-4 mr-1.5 ${isSaved ? "fill-blue-600 text-blue-600" : ""}`} />
                    Lưu
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm">
                        <Share2 className="h-4 w-4 mr-1.5" />
                        Chia sẻ
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem>Facebook</DropdownMenuItem>
                      <DropdownMenuItem>Twitter</DropdownMenuItem>
                      <DropdownMenuItem onClick={copyLink}>
                        {linkCopied ? (
                          <>
                            <Check className="h-4 w-4 mr-2" />
                            Đã copy
                          </>
                        ) : (
                          <>
                            <Link2 className="h-4 w-4 mr-2" />
                            Copy link
                          </>
                        )}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </motion.div>

              {/* Image */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="w-full h-64 md:h-80 bg-gray-100 rounded-lg overflow-hidden"
              >
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-7xl font-light text-gray-300">
                    {post.title.charAt(0)}
                  </div>
                </div>
              </motion.div>

              {/* Content */}
              <motion.article
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="bg-white border border-gray-200 rounded-lg p-6 md:p-8"
              >
                <div 
                  className="prose prose-lg max-w-none prose-headings:font-semibold prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline"
                  dangerouslySetInnerHTML={{ __html: post.content }} 
                />

                {/* Tags */}
                <div className="mt-12 pt-8 border-t border-gray-200">
                  <div className="flex items-center gap-2 mb-4">
                    <Tag className="h-4 w-4 text-gray-400" />
                    <span className="text-sm font-medium text-gray-700">Tags</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag: string, index: number) => (
                      <Link key={index} href={`/blog?tag=${tag}`}>
                        <Badge
                          variant="secondary"
                          className="text-xs font-medium bg-blue-50 text-blue-600 border-0 hover:bg-blue-100"
                        >
                          {tag}
                        </Badge>
                      </Link>
                    ))}
                  </div>
                </div>
              </motion.article>

              {/* Author */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="bg-white border border-gray-200 rounded-lg p-6"
              >
                <div className="flex items-start gap-4">
                  <Avatar className="h-12 w-12 border border-gray-200">
                    <AvatarFallback className="bg-gray-100 text-gray-700 text-sm font-semibold">
                      {post.authorAvatar || post.author.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{post.author}</h3>
                    <p className="text-sm text-gray-600 mb-3">{post.authorBio}</p>
                    <Button variant="outline" size="sm">
                      Theo dõi
                    </Button>
                  </div>
                </div>
              </motion.div>

              {/* Related */}
              {post.relatedPosts && post.relatedPosts.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.4 }}
                >
                  <h2 className="text-lg font-semibold text-gray-900 mb-6">
                    Bài viết liên quan
                  </h2>
                  <div className="space-y-6">
                    {post.relatedPosts.map((relatedPost: any) => (
                      <BlogCard key={relatedPost.id} {...relatedPost} />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Comments */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.5 }}
                className="bg-white border border-gray-200 rounded-lg p-6 md:p-8"
              >
                <h2 className="text-xl font-semibold text-gray-900 mb-6">
                  Bình luận ({post.comments})
                </h2>
                <div className="flex gap-4">
                  <Avatar className="h-10 w-10 border border-gray-200">
                    <AvatarFallback className="bg-gray-100 text-gray-700">U</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <textarea
                      placeholder="Viết bình luận..."
                      className="w-full p-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                      rows={3}
                    />
                    <div className="flex justify-end mt-2">
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        Gửi
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24">
                {post.tableOfContents && post.tableOfContents.length > 0 && (
                  <Card className="border border-gray-200 rounded-lg">
                    <CardContent className="p-6">
                      <h3 className="text-sm font-semibold text-gray-900 mb-4">
                        Mục lục
                      </h3>
                      <nav className="space-y-1">
                        {post.tableOfContents.map((item: any) => (
                          <a
                            key={item.id}
                            href={`#${item.id}`}
                            className={`block px-2 py-1.5 text-sm rounded-lg transition-colors ${
                              activeHeading === item.id
                                ? "bg-blue-50 text-blue-600 font-medium"
                                : "text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                            }`}
                          >
                            {item.title}
                          </a>
                        ))}
                      </nav>
                    </CardContent>
                  </Card>
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
