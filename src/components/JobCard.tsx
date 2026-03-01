"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { jobsApi } from "@/lib/api/jobs";
import { useToast } from "@/components/providers/ToastProvider";
import { MapPin, Clock, DollarSign, Bookmark, Building2, Calendar, Briefcase, Star, Share2, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getFileUrl } from "@/lib/api/config";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

interface JobCardProps {
  id: number;
  slug?: string;
  title: string;
  company: string;
  companyLogo: string;
  location: string;
  salary: string;
  type: string;
  posted: string;
  urgent: boolean;
  skills: string[];
  experience: string;
  description: string;
  views?: number;
  is_saved?: boolean; // From API
  onSaveChange?: (jobId: number, isSaved: boolean) => void; // Callback when save state changes
}

export default function JobCard({
  id,
  slug,
  title,
  company,
  companyLogo,
  location,
  salary,
  type,
  posted,
  urgent,
  skills,
  experience,
  description,
  views = 0,
  is_saved: initialIsSaved = false,
  onSaveChange,
}: JobCardProps) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [isSaved, setIsSaved] = useState(initialIsSaved);
  const [saving, setSaving] = useState(false);

  // Update isSaved when prop changes
  useEffect(() => {
    setIsSaved(initialIsSaved);
  }, [initialIsSaved]);

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      showToast("Vui lòng đăng nhập để lưu việc làm", "error");
      return;
    }

    setSaving(true);
    try {
      if (isSaved) {
        await jobsApi.unsaveJob(id);
        setIsSaved(false);
        showToast("Đã bỏ lưu việc làm", "success");
        onSaveChange?.(id, false);
      } else {
        await jobsApi.saveJob(id);
        setIsSaved(true);
        showToast("Đã lưu việc làm", "success");
        onSaveChange?.(id, true);
      }
    } catch (error: any) {
      console.error('Error saving job:', error);
      showToast(error.message || "Lỗi khi lưu việc làm", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="hover:shadow-md transition-all duration-200 border border-gray-200 bg-white group overflow-hidden">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start gap-3 sm:gap-4 min-w-0">
          {/* Company Logo */}
          <Avatar className="h-10 w-10 sm:h-12 sm:w-12 border border-gray-200 flex-shrink-0">
            <AvatarImage 
              src={companyLogo ? getFileUrl(companyLogo) : undefined}
              alt={company}
              className="object-cover"
            />
            <AvatarFallback className="bg-gray-100 text-gray-700 font-semibold text-xs sm:text-sm">
              {company?.charAt(0)?.toUpperCase() || 'N'}
            </AvatarFallback>
          </Avatar>

          {/* Job Info */}
          <div className="flex-1 min-w-0 overflow-hidden">
            <div className="flex items-start justify-between mb-2 sm:mb-3 gap-2">
              <div className="flex-1 min-w-0">
                <Link href={slug ? `/viec-lam/${slug}` : `/viec-lam/${id}`}>
                  <h3 className="font-semibold text-sm sm:text-base text-gray-900 mb-1 sm:mb-1.5 group-hover:text-blue-600 transition-colors line-clamp-2 leading-snug break-words">
                    {title}
                  </h3>
                </Link>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2">
                  <div className="flex items-center text-gray-600 min-w-0 flex-1">
                    <Building2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5 text-gray-400 flex-shrink-0" />
                    <span className="text-xs sm:text-sm break-words line-clamp-1">{company}</span>
                  </div>
                  <div className="flex items-center gap-1 text-gray-500 flex-shrink-0">
                    <Star className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-gray-300 text-gray-300" />
                    <span className="text-xs">4.8</span>
                  </div>
                  {views > 0 && (
                    <div className="flex items-center gap-1 text-gray-400 text-xs flex-shrink-0">
                      <Eye className="h-3 w-3" />
                      <span>{views}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  onClick={handleSave}
                  disabled={saving}
                  title={isSaved ? "Bỏ lưu" : "Lưu việc làm"}
                >
                  <Bookmark className={`h-3.5 w-3.5 sm:h-4 sm:w-4 transition-colors ${isSaved ? "fill-blue-600 text-blue-600" : "text-gray-400"}`} />
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-8 sm:w-8">
                      <Share2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-gray-400" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem>Chia sẻ qua email</DropdownMenuItem>
                    <DropdownMenuItem>Copy link</DropdownMenuItem>
                    <DropdownMenuItem>Chia sẻ Facebook</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Job Details - Minimal */}
            <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1.5 sm:gap-y-2 mb-2 sm:mb-3 text-xs sm:text-sm text-gray-600">
              <div className="flex items-center min-w-0">
                <DollarSign className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5 text-gray-400 flex-shrink-0" />
                <span className="font-medium text-gray-900 break-words line-clamp-1">{salary}</span>
              </div>
              <div className="flex items-center min-w-0">
                <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5 text-gray-400 flex-shrink-0" />
                <span className="break-words line-clamp-1">{location}</span>
              </div>
              <div className="flex items-center min-w-0">
                <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5 text-gray-400 flex-shrink-0" />
                <span className="break-words line-clamp-1">{type}</span>
              </div>
              <div className="flex items-center min-w-0">
                <Briefcase className="h-3 w-3 sm:h-3.5 sm:w-3.5 mr-1 sm:mr-1.5 text-gray-400 flex-shrink-0" />
                <span className="break-words line-clamp-1">{experience ? (experience.includes('năm') ? experience : `${experience} năm`) : ''}</span>
              </div>
            </div>

            {/* Skills & Actions */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-2 sm:pt-3 border-t border-gray-100 gap-2 sm:gap-0 min-w-0">
              <div className="flex flex-wrap gap-1.5 flex-1 w-full sm:w-auto min-w-0">
                {skills && Array.isArray(skills) && skills.length > 0 ? (
                  <>
                    {skills.slice(0, 3).map((skill, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-xs px-2 py-0.5 bg-gray-100 text-gray-700 border-0 font-normal break-words max-w-full"
                      >
                        <span className="line-clamp-1">{skill}</span>
                      </Badge>
                    ))}
                    {skills.length > 3 && (
                      <Badge variant="secondary" className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 border-0 flex-shrink-0">
                        +{skills.length - 3}
                      </Badge>
                    )}
                  </>
                ) : null}
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end flex-shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs text-gray-400 flex items-center whitespace-nowrap">
                    <Calendar className="h-3 w-3 mr-1 flex-shrink-0" />
                    <span className="truncate">{posted}</span>
                  </span>
                  {urgent && (
                    <Badge className="bg-red-500 text-white text-xs px-2 py-0.5 border-0 flex-shrink-0">
                      Gấp
                    </Badge>
                  )}
                </div>
                <Link href={slug ? `/viec-lam/${slug}` : `/viec-lam/${id}`} className="flex-shrink-0">
                  <Button className="bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm h-7 sm:h-8 px-3 sm:px-4 shadow-sm whitespace-nowrap">
                    Ứng tuyển
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
