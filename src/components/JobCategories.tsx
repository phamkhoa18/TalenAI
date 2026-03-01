"use client";

import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { categoriesApi, Category } from "@/lib/api/categories";
import { Loader2, Folder } from "lucide-react";

// Icon color mapping for colorful icons - matching admin page style
const getIconColor = (iconName?: string) => {
  const colorMap: { [key: string]: string } = {
    Code: "bg-blue-100 text-blue-600",
    Briefcase: "bg-green-100 text-green-600",
    GraduationCap: "bg-purple-100 text-purple-600",
    Stethoscope: "bg-red-100 text-red-600",
    Building2: "bg-orange-100 text-orange-600",
    Palette: "bg-pink-100 text-pink-600",
    Calculator: "bg-yellow-100 text-yellow-600",
    Car: "bg-indigo-100 text-indigo-600",
    UtensilsCrossed: "bg-amber-100 text-amber-600",
    Plane: "bg-cyan-100 text-cyan-600",
    TrendingUp: "bg-emerald-100 text-emerald-600",
    FileText: "bg-violet-100 text-violet-600",
    Users: "bg-teal-100 text-teal-600",
    HelpCircle: "bg-rose-100 text-rose-600",
    Factory: "bg-slate-100 text-slate-600",
    Hammer: "bg-stone-100 text-stone-600",
    Scale: "bg-zinc-100 text-zinc-600",
    Sprout: "bg-lime-100 text-lime-600",
    Megaphone: "bg-fuchsia-100 text-fuchsia-600",
  };
  return colorMap[iconName || ""] || "bg-blue-100 text-blue-600";
};

export default function JobCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        setLoading(true);
        // Get only parent categories (root categories)
        const response = await categoriesApi.getCategories({
          parent_id: null, // Get root categories only
          include_job_count: true,
        });

        console.log("Categories API response:", response);

        if (response.success && response.data) {
          const cats = response.data.categories || [];
          console.log("Loaded categories:", cats.length);
          setCategories(cats);
        } else {
          console.error("Failed to load categories:", response.message || "Unknown error");
          // Set empty array on error to show empty state
          setCategories([]);
        }
      } catch (error: any) {
        console.error("Error loading categories:", error);
        console.error("Error details:", {
          message: error?.message,
          stack: error?.stack,
        });
        // Set empty array on error to show empty state
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  const getIconComponent = (iconName?: string) => {
    if (!iconName) return Folder;
    try {
      const IconComponent = (Icons as any)[iconName];
      if (IconComponent) {
        return IconComponent;
      }
    } catch (e) {
      // Icon not found
    }
    return Folder;
  };

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Ngành nghề phổ biến
          </h2>
          <p className="text-lg text-gray-600">
            Khám phá các cơ hội việc làm theo ngành nghề
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Chưa có ngành nghề nào
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {categories.map((category) => {
                const Icon = getIconComponent(category.icon);
                const colorClass = getIconColor(category.icon);

                return (
                  <Link
                    key={category.id}
                    href={`/nganh-nghe/${category.slug}`}
                  >
                    <Card className="hover:shadow-lg transition-all duration-200 cursor-pointer border-gray-200 hover:border-blue-300 h-full">
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          {/* Icon box - matching admin style */}
                          <div className={`${colorClass} w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform hover:scale-110`}>
                            <Icon className="h-6 w-6" />
                          </div>
                          
                          {/* Content */}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-gray-900 mb-1 text-base line-clamp-2 hover:text-blue-600 transition-colors">
                              {category.name}
                            </h3>
                            {category.description && (
                              <p className="text-sm text-gray-500 mb-2 line-clamp-2">
                                {category.description}
                              </p>
                            )}
                            {category.job_count !== undefined && (
                              <Badge variant="outline" className="text-xs mt-2">
                                {category.job_count.toLocaleString("vi-VN")} việc làm
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>

            <div className="text-center mt-8">
              <Link href="/nganh-nghe">
                <button className="text-blue-600 hover:text-blue-700 font-semibold transition-colors">
                  Xem tất cả ngành nghề →
                </button>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
