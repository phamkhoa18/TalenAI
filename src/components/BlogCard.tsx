"use client";

import { useState } from "react";
import { Calendar, Clock, Eye, Bookmark, Share2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { motion } from "framer-motion";

interface BlogCardProps {
  id: number;
  title: string;
  excerpt: string;
  author: string;
  authorAvatar?: string;
  category: string;
  categorySlug: string;
  image?: string;
  publishedAt: string;
  readTime: string;
  views?: number;
  featured?: boolean;
  tags?: string[];
}

export default function BlogCard({
  id,
  title,
  excerpt,
  author,
  authorAvatar,
  category,
  categorySlug,
  image,
  publishedAt,
  readTime,
  views = 0,
  featured = false,
  tags = [],
}: BlogCardProps) {
  const [isSaved, setIsSaved] = useState(false);

  return (
    <motion.article
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="group"
    >
      <Card className="border border-gray-200 bg-white hover:shadow-md transition-all duration-200 rounded-lg overflow-hidden">
        <Link href={`/blog/${categorySlug}/${id}`} className="block">
          <div className={`flex flex-col ${featured ? 'md:flex-row' : ''}`}>
            {/* Image */}
            <div className={`relative ${featured ? 'md:w-80 md:flex-shrink-0' : 'w-full'} h-48 md:h-56 bg-gray-100 overflow-hidden`}>
              {image ? (
                <img
                  src={image}
                  alt={title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
                  <div className="text-5xl font-light text-gray-300">
                    {title.charAt(0)}
                  </div>
                </div>
              )}
            </div>

            {/* Content */}
            <CardContent className={`flex-1 p-5 md:p-6 ${featured ? 'md:p-8' : ''}`}>
              <div className="flex-1">
                <div className="mb-3">
                  <Badge 
                    variant="secondary" 
                    className="text-xs font-medium bg-blue-50 text-blue-600 border-0"
                  >
                    {category}
                  </Badge>
                </div>
                
                <h3 className="text-xl md:text-2xl font-semibold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors leading-tight">
                  {title}
                </h3>
                
                <p className="text-gray-600 text-sm md:text-base leading-relaxed mb-4 line-clamp-2">
                  {excerpt}
                </p>

                {/* Tags */}
                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {tags.slice(0, 2).map((tag, index) => (
                      <span
                        key={index}
                        className="text-xs text-gray-500"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8 border border-gray-200">
                    <AvatarFallback className="bg-gray-100 text-gray-700 text-xs font-semibold">
                      {authorAvatar || author.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span>{author}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {publishedAt}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {readTime}
                    </span>
                    {views > 0 && (
                      <>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Eye className="h-3 w-3" />
                          {views.toLocaleString()}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-400 hover:text-gray-600"
                    onClick={(e) => {
                      e.preventDefault();
                      setIsSaved(!isSaved);
                    }}
                  >
                    <Bookmark className={`h-4 w-4 ${isSaved ? "fill-blue-600 text-blue-600" : ""}`} />
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-gray-400 hover:text-gray-600"
                        onClick={(e) => e.preventDefault()}
                      >
                        <Share2 className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40">
                      <DropdownMenuItem>Facebook</DropdownMenuItem>
                      <DropdownMenuItem>Twitter</DropdownMenuItem>
                      <DropdownMenuItem>Copy link</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </div>
        </Link>
      </Card>
    </motion.article>
  );
}
