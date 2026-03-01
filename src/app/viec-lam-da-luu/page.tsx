"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { usersApi, jobsApi } from "@/lib/api";
import { Bookmark } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import JobCard from "@/components/JobCard";
import { useToast } from "@/components/providers/ToastProvider";

export default function SavedJobsPage() {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.push('/dang-nhap');
        return;
      }
      loadSavedJobs();
    }
  }, [isAuthenticated, isLoading]);

  const loadSavedJobs = async () => {
    try {
      const response = await usersApi.getSavedJobs();
      if (response.success && response.data?.jobs) {
        setJobs(response.data.jobs);
      }
    } catch (error) {
      console.error('Error loading saved jobs:', error);
      showToast.error('Lỗi khi tải danh sách việc làm đã lưu');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSaveJob = async (jobId: number, isSaved: boolean) => {
    try {
      if (isSaved) {
        await jobsApi.unsaveJob(jobId);
        showToast.success('Đã bỏ lưu việc làm');
      } else {
        await jobsApi.saveJob(jobId);
        showToast.success('Đã lưu việc làm');
      }
      // Reload saved jobs
      await loadSavedJobs();
    } catch (error: any) {
      console.error('Error toggling save job:', error);
      showToast.error(error.message || 'Lỗi khi cập nhật việc làm');
    }
  };

  // Format salary helper
  const formatSalary = (job: any): string => {
    if (job.salary_display) return job.salary_display;
    if (job.salary_type === 'negotiable' || job.salary_type === 'thỏa thuận') return 'Thỏa thuận';
    if (job.salary_min && job.salary_max) {
      if (job.salary_min >= 1000000 && job.salary_max >= 1000000) {
        const min = (job.salary_min / 1000000).toFixed(0);
        const max = (job.salary_max / 1000000).toFixed(0);
        return `${min} - ${max} triệu VND`;
      }
      return `${job.salary_min.toLocaleString('vi-VN')} - ${job.salary_max.toLocaleString('vi-VN')} VND`;
    }
    return 'Thỏa thuận';
  };

  // Format experience helper
  const formatExperience = (experience: string | undefined): string => {
    if (!experience) return '';
    if (experience.includes('năm') || experience.includes('năm')) return experience;
    return `${experience} năm`;
  };

  if (isLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 mb-6">
            <Bookmark className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Việc làm đã lưu</h1>
              <p className="text-gray-600">Danh sách việc làm bạn đã bookmark</p>
            </div>
          </div>

          {jobs.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Bookmark className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Bạn chưa lưu việc làm nào</p>
                <Link href="/viec-lam">
                  <Button>Tìm việc làm</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {jobs.map((job) => {
                // Handle both job structure (from API) and direct job object
                const jobData = job.job || job;
                const companyData = jobData.company || {};
                const companyName = typeof companyData === 'string' 
                  ? companyData 
                  : companyData?.name || 'N/A';
                const companyLogo = typeof companyData === 'object' 
                  ? companyData?.logo 
                  : undefined;

                return (
                  <JobCard
                    key={jobData.id}
                    id={jobData.id}
                    slug={jobData.slug}
                    title={jobData.title || ''}
                    company={companyName}
                    companyLogo={companyLogo}
                    location={jobData.location || jobData.city || jobData.province || 'N/A'}
                    salary={formatSalary(jobData)}
                    type={jobData.job_type || 'Full-time'}
                    posted={jobData.posted_at ? new Date(jobData.posted_at).toLocaleDateString('vi-VN') : ''}
                    urgent={jobData.is_urgent || false}
                    skills={(jobData.requirements || []).slice(0, 3)}
                    experience={formatExperience(jobData.experience_years || jobData.experience_level)}
                    description=""
                    views={jobData.views_count || 0}
                    is_saved={true}
                    onSaveChange={handleToggleSaveJob}
                  />
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}







