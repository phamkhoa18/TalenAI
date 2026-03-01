"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { adminApi } from "@/lib/api";
import { ArrowLeft, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import RichTextEditor from "@/components/RichTextEditor";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface JobFormData {
  title: string;
  description: string;
  full_description: string;
  job_type: string;
  experience_level: string;
  experience_years: string;
  salary_min: string;
  salary_max: string;
  salary_type: string;
  salary_display: string;
  location: string;
  city: string;
  province: string;
  is_remote: boolean;
  requirements: string[];
  responsibilities: string[];
  benefits: string[];
  status: string;
  is_urgent: boolean;
  is_featured: boolean;
}

export default function EditJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params?.id ? parseInt(params.id as string) : null;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<JobFormData>({
    title: "",
    description: "",
    full_description: "",
    job_type: "full-time",
    experience_level: "",
    experience_years: "",
    salary_min: "",
    salary_max: "",
    salary_type: "monthly",
    salary_display: "",
    location: "",
    city: "",
    province: "",
    is_remote: false,
    requirements: [],
    responsibilities: [],
    benefits: [],
    status: "draft",
    is_urgent: false,
    is_featured: false,
  });

  const [requirementInput, setRequirementInput] = useState("");
  const [responsibilityInput, setResponsibilityInput] = useState("");
  const [benefitInput, setBenefitInput] = useState("");

  useEffect(() => {
    if (jobId) {
      loadJob();
    }
  }, [jobId]);

  const loadJob = async () => {
    setLoading(true);
    try {
      const response = await adminApi.getJobs({});
      if (response.success && response.data?.data) {
        const jobs = response.data.data.jobs || [];
        const job = jobs.find((j: any) => j.id === jobId);
        if (job) {
          setFormData({
            title: job.title || "",
            description: job.description || "",
            full_description: job.full_description || "",
            job_type: job.job_type || "full-time",
            experience_level: job.experience_level || "",
            experience_years: job.experience_years || "",
            salary_min: job.salary_min?.toString() || "",
            salary_max: job.salary_max?.toString() || "",
            salary_type: job.salary_type || "monthly",
            salary_display: job.salary_display || "",
            location: job.location || "",
            city: job.city || "",
            province: job.province || "",
            is_remote: job.is_remote || false,
            requirements: job.requirements || [],
            responsibilities: job.responsibilities || [],
            benefits: job.benefits || [],
            status: job.status || "draft",
            is_urgent: job.is_urgent || false,
            is_featured: job.is_featured || false,
          });
        }
      }
    } catch (error) {
      console.error("Error loading job:", error);
      alert("Lỗi khi tải thông tin việc làm");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Note: You'll need to add updateJob method to adminApi
      // For now, this is a placeholder
      alert("Tính năng cập nhật job sẽ được thêm vào API");
      router.push("/admin/jobs");
    } catch (error) {
      console.error("Error saving job:", error);
      alert("Lỗi khi lưu việc làm");
    } finally {
      setSaving(false);
    }
  };

  const addRequirement = () => {
    if (requirementInput.trim()) {
      setFormData({
        ...formData,
        requirements: [...formData.requirements, requirementInput.trim()],
      });
      setRequirementInput("");
    }
  };

  const removeRequirement = (index: number) => {
    setFormData({
      ...formData,
      requirements: formData.requirements.filter((_, i) => i !== index),
    });
  };

  const addResponsibility = () => {
    if (responsibilityInput.trim()) {
      setFormData({
        ...formData,
        responsibilities: [...formData.responsibilities, responsibilityInput.trim()],
      });
      setResponsibilityInput("");
    }
  };

  const removeResponsibility = (index: number) => {
    setFormData({
      ...formData,
      responsibilities: formData.responsibilities.filter((_, i) => i !== index),
    });
  };

  const addBenefit = () => {
    if (benefitInput.trim()) {
      setFormData({
        ...formData,
        benefits: [...formData.benefits, benefitInput.trim()],
      });
      setBenefitInput("");
    }
  };

  const removeBenefit = (index: number) => {
    setFormData({
      ...formData,
      benefits: formData.benefits.filter((_, i) => i !== index),
    });
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Button
            variant="ghost"
            onClick={() => router.push("/admin/jobs")}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">Chỉnh sửa Việc làm</h1>
          <p className="text-gray-600 mt-1">Cập nhật thông tin việc làm</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin cơ bản</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Tiêu đề việc làm *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Ví dụ: Senior Frontend Developer"
                />
              </div>
              <div>
                <Label>Mô tả ngắn *</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Mô tả ngắn gọn về vị trí..."
                  rows={4}
                />
              </div>
              <div>
                <Label>Mô tả đầy đủ</Label>
                <RichTextEditor
                  value={formData.full_description}
                  onChange={(value) => setFormData({ ...formData, full_description: value })}
                  placeholder="Nhập mô tả chi tiết về công việc..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader>
              <CardTitle>Yêu cầu</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={requirementInput}
                  onChange={(e) => setRequirementInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addRequirement())}
                  placeholder="Thêm yêu cầu..."
                />
                <Button onClick={addRequirement}>Thêm</Button>
              </div>
              <div className="space-y-2">
                {formData.requirements.map((req, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span>{req}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeRequirement(index)}
                    >
                      Xóa
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Responsibilities */}
          <Card>
            <CardHeader>
              <CardTitle>Trách nhiệm</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={responsibilityInput}
                  onChange={(e) => setResponsibilityInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addResponsibility())}
                  placeholder="Thêm trách nhiệm..."
                />
                <Button onClick={addResponsibility}>Thêm</Button>
              </div>
              <div className="space-y-2">
                {formData.responsibilities.map((resp, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span>{resp}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeResponsibility(index)}
                    >
                      Xóa
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Benefits */}
          <Card>
            <CardHeader>
              <CardTitle>Phúc lợi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={benefitInput}
                  onChange={(e) => setBenefitInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addBenefit())}
                  placeholder="Thêm phúc lợi..."
                />
                <Button onClick={addBenefit}>Thêm</Button>
              </div>
              <div className="space-y-2">
                {formData.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span>{benefit}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeBenefit(index)}
                    >
                      Xóa
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Job Details */}
          <Card>
            <CardHeader>
              <CardTitle>Chi tiết</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Loại việc làm</Label>
                <Select
                  value={formData.job_type}
                  onValueChange={(value) => setFormData({ ...formData, job_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="freelance">Freelance</SelectItem>
                    <SelectItem value="internship">Internship</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Trình độ</Label>
                <Select
                  value={formData.experience_level}
                  onValueChange={(value) => setFormData({ ...formData, experience_level: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn trình độ" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="entry">Entry Level</SelectItem>
                    <SelectItem value="mid">Mid Level</SelectItem>
                    <SelectItem value="senior">Senior Level</SelectItem>
                    <SelectItem value="executive">Executive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Kinh nghiệm</Label>
                <Select
                  value={formData.experience_years}
                  onValueChange={(value) => setFormData({ ...formData, experience_years: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn kinh nghiệm" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0-1">0-1 năm</SelectItem>
                    <SelectItem value="1-3">1-3 năm</SelectItem>
                    <SelectItem value="3-5">3-5 năm</SelectItem>
                    <SelectItem value="5+">5+ năm</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Trạng thái</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Salary */}
          <Card>
            <CardHeader>
              <CardTitle>Lương</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>Lương tối thiểu</Label>
                  <Input
                    type="number"
                    value={formData.salary_min}
                    onChange={(e) => setFormData({ ...formData, salary_min: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label>Lương tối đa</Label>
                  <Input
                    type="number"
                    value={formData.salary_max}
                    onChange={(e) => setFormData({ ...formData, salary_max: e.target.value })}
                    placeholder="0"
                  />
                </div>
              </div>
              <div>
                <Label>Loại lương</Label>
                <Select
                  value={formData.salary_type}
                  onValueChange={(value) => setFormData({ ...formData, salary_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Tháng</SelectItem>
                    <SelectItem value="yearly">Năm</SelectItem>
                    <SelectItem value="hourly">Giờ</SelectItem>
                    <SelectItem value="negotiable">Thỏa thuận</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Hiển thị lương</Label>
                <Input
                  value={formData.salary_display}
                  onChange={(e) => setFormData({ ...formData, salary_display: e.target.value })}
                  placeholder="Ví dụ: 20-30 triệu"
                />
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <CardTitle>Địa điểm</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Thành phố</Label>
                <Input
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  placeholder="Hà Nội"
                />
              </div>
              <div>
                <Label>Tỉnh/Thành phố</Label>
                <Input
                  value={formData.province}
                  onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                  placeholder="Hà Nội"
                />
              </div>
              <div>
                <Label>Địa chỉ</Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Địa chỉ chi tiết"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_remote"
                  checked={formData.is_remote}
                  onChange={(e) => setFormData({ ...formData, is_remote: e.target.checked })}
                  className="w-4 h-4"
                />
                <Label htmlFor="is_remote">Làm việc từ xa</Label>
              </div>
            </CardContent>
          </Card>

          {/* Options */}
          <Card>
            <CardHeader>
              <CardTitle>Tùy chọn</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_urgent"
                  checked={formData.is_urgent}
                  onChange={(e) => setFormData({ ...formData, is_urgent: e.target.checked })}
                  className="w-4 h-4"
                />
                <Label htmlFor="is_urgent">Việc làm gấp</Label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_featured"
                  checked={formData.is_featured}
                  onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                  className="w-4 h-4"
                />
                <Label htmlFor="is_featured">Nổi bật</Label>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}


