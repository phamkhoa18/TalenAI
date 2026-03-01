"use client";

import { useState, useEffect } from "react";
import { Building2, MapPin, Users, Star, TrendingUp, Briefcase } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import Link from "next/link";
import { companiesApi, Company } from "@/lib/api";
import { getFileUrl } from "@/lib/api/config";

export default function CompanyListings() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    try {
      setLoading(true);
      const response = await companiesApi.getFeaturedCompanies(6);
      if (response.success && response.data?.companies) {
        setCompanies(response.data.companies);
      } else {
        console.error('Failed to load companies:', response.message);
        setCompanies([]);
      }
    } catch (error) {
      console.error('Error loading companies:', error);
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Đang tải công ty...</p>
          </div>
        </div>
      </section>
    );
  }

  if (companies.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Công ty hàng đầu
            </h2>
            <p className="text-lg text-gray-600">
              Khám phá các công ty đang tuyển dụng
            </p>
          </div>
          <Link href="/cong-ty">
            <button className="hidden md:block text-blue-600 hover:text-blue-700 font-semibold">
              Xem tất cả →
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {companies.map((company) => {
            const location = company.province || company.city || company.address || "Chưa cập nhật";
            const totalJobs = company.total_jobs || 0;
            const rating = company.rating || 0;
            const totalReviews = company.total_reviews || 0;
            
            return (
              <Link key={company.id} href={`/cong-ty/${company.slug || company.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer border-gray-200">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <Avatar className="w-16 h-16 border border-gray-200">
                          <AvatarImage
                            src={company.logo ? getFileUrl(company.logo) : undefined}
                            alt={company.name}
                            className="object-cover"
                          />
                          <AvatarFallback className="bg-blue-100 text-blue-600 text-lg font-bold">
                            {company.name?.charAt(0)?.toUpperCase() || 'N'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-bold text-lg text-gray-900 mb-1 line-clamp-2">
                            {company.name}
                          </h3>
                          <div className="flex items-center text-gray-600 text-sm">
                            <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                            <span className="line-clamp-1">{location}</span>
                          </div>
                        </div>
                      </div>
                      {company.is_featured && (
                        <Badge className="bg-yellow-100 text-yellow-800 border-0">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          Nổi bật
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-2 mb-4">
                      {company.industry && (
                        <div className="flex items-center text-gray-600">
                          <Building2 className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0" />
                          <span className="text-sm line-clamp-1">{company.industry}</span>
                        </div>
                      )}
                      <div className="flex items-center text-gray-600">
                        <Users className="h-4 w-4 mr-2 text-gray-400 flex-shrink-0" />
                        <span className="text-sm">{totalJobs} vị trí đang tuyển</span>
                      </div>
                      {rating > 0 && (
                        <div className="flex items-center">
                          <Star className="h-4 w-4 mr-1 text-yellow-400 fill-yellow-400 flex-shrink-0" />
                          <span className="text-sm font-semibold text-gray-900">{rating.toFixed(1)}</span>
                          {totalReviews > 0 && (
                            <span className="text-sm text-gray-500 ml-1">({totalReviews} đánh giá)</span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t">
                      <button className="w-full text-center text-blue-600 hover:text-blue-700 font-semibold text-sm">
                        {totalJobs > 0 ? `Xem ${totalJobs} việc làm →` : "Xem chi tiết →"}
                      </button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <Link href="/cong-ty">
            <button className="text-blue-600 hover:text-blue-700 font-semibold md:hidden">
              Xem tất cả công ty →
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}
