"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { employerApi, jobsApi, Job } from "@/lib/api";
import { apiRequest } from "@/lib/api/config";
import { showToast } from "@/lib/toast";
import toast from "react-hot-toast";
import MultiCategorySelector from "@/components/MultiCategorySelector";
import { ArrowLeft, Save, Eye, Plus, X, HelpCircle, Youtube } from "lucide-react";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import LocationSelector, { SelectedLocation } from "@/components/LocationSelector";

// Phúc lợi mặc định
const DEFAULT_BENEFITS = [
  "Chế độ bảo hiểm",
  "Du Lịch",
  "Chế độ thưởng",
  "Chăm sóc sức khỏe",
  "Đào tạo",
  "Tăng lương",
  "Laptop",
  "Phụ cấp",
  "Xe đưa đón",
  "Du lịch nước ngoài",
  "Đồng phục",
  "Công tác phí",
  "Phụ cấp thâm niên",
  "Nghỉ phép năm",
  "CLB thể thao",
];

// Tiêu chí matching
const MATCHING_CRITERIA_OPTIONS = [
  { key: "location", label: "Nơi làm việc", default: 20 },
  { key: "title", label: "Tiêu đề công việc", default: 25 },
  { key: "education", label: "Học vấn", default: 10 },
  { key: "salary", label: "Mức lương", default: 10 },
  { key: "experience_years", label: "Số năm kinh nghiệm", default: 5 },
  { key: "skills", label: "Kỹ năng", default: 10 },
  { key: "category", label: "Ngành nghề", default: 5 },
  { key: "related_experience", label: "Kinh nghiệm liên quan", default: 10 },
  { key: "language", label: "Ngôn ngữ", default: 5 },
];

export default function EditJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedLocations, setSelectedLocations] = useState<SelectedLocation[]>([]);
  
  const [formData, setFormData] = useState({
    // Thông tin tuyển dụng
    title: "",
    job_code: "",
    category_ids: [] as number[],
    description: "",
    full_description: "",
    
    // Địa điểm
    location: "",
    city: "",
    province: "",
    district: "",
    address: "",
    multiple_locations: [] as Array<{ province: string; district?: string; ward?: string }>,
    hide_location: false,
    is_remote: false,
    work_from_home: false,
    
    // Video
    video_url: "",
    video_url_2: "",
    
    // Lương
    salary_min: "",
    salary_max: "",
    salary_type: "monthly",
    salary_display: "",
    show_salary: true,
    
    // Hình thức
    job_type: "full-time",
    
    // Hạn chót
    application_deadline: "",
    
    // Yêu cầu thư giới thiệu
    cover_letter_required: "none",
    
    // Ngôn ngữ
    resume_language: "vi",
    notification_language: "vi",
    
    // Resume tags
    resume_tags: [] as string[],
    
    // Phúc lợi
    benefits: [] as string[],
    
    // Yêu cầu chung
    gender_requirement: "all",
    age_min: "",
    age_max: "",
    experience_years: "",
    position_level: "",
    education_level: "",
    
    // Thông tin liên hệ
    hide_company_info: false,
    hide_contact_info: false,
    contact_name: "",
    contact_email_1: "",
    contact_email_2: "",
    
    // Cài đặt thông báo
    receive_email_notifications: true,
    receive_suggested_resumes: false,
    auto_reply_enabled: false,
    
    // Tiêu chí matching
    matching_criteria: {} as Record<string, number>,
    
    // Thông tin khác
    other_info: "",
    
    // Requirements, Responsibilities
    requirements: [] as string[],
    responsibilities: [] as string[],
    
    // Status
    status: "draft",
    is_urgent: false,
  });

  const [requirementInput, setRequirementInput] = useState("");
  const [responsibilityInput, setResponsibilityInput] = useState("");
  const [resumeTagInput, setResumeTagInput] = useState("");

  // Load categories
  useEffect(() => {
    apiRequest<{ categories?: Array<{ id: number; name: string }> }>('/categories').then((res) => {
      if (res.success && res.data) {
        setCategories(Array.isArray(res.data) ? res.data : res.data.categories || []);
      }
    });
  }, []);

  // Initialize matching criteria
  useEffect(() => {
    const criteria: Record<string, number> = {};
    MATCHING_CRITERIA_OPTIONS.forEach((opt) => {
      criteria[opt.key] = opt.default;
    });
    setFormData((prev) => ({ ...prev, matching_criteria: criteria }));
  }, []);

  // Load job data
  useEffect(() => {
    if (jobId) {
      loadJob();
    }
  }, [jobId]);

  const loadJob = async () => {
    setLoading(true);
    try {
      // Try to get by ID first (for backward compatibility)
      const jobIdNum = parseInt(jobId);
      let response;
      if (!isNaN(jobIdNum)) {
        response = await jobsApi.getJobById(jobIdNum);
      } else {
        // If not a number, treat as slug
        response = await jobsApi.getJobBySlug(jobId);
      }

      if (response.success && response.data) {
        // API returns { success: true, data: job_dict } - no wrapper
        const job = response.data as Record<string, unknown>;
        
        console.log('📦 Loaded job data:', job); // Debug log
        console.log('👤 Gender & Age fields (RAW):', {
          gender_requirement: job.gender_requirement,
          age_min: job.age_min,
          age_max: job.age_max,
          experience_years: job.experience_years,
          experience_level: job.experience_level,
          position_level: job.position_level,
          education_level: job.education_level,
        });
        console.log('📅 All date-related fields:', {
          application_deadline: job.application_deadline,
          deadline: (job as Record<string, unknown>).deadline,
          applicationDeadline: (job as Record<string, unknown>).applicationDeadline,
          expires_at: job.expires_at,
          posted_at: job.posted_at,
          created_at: (job as Record<string, unknown>).created_at,
          updated_at: (job as Record<string, unknown>).updated_at,
        });
        
        // Parse locations from location string and match with province codes
        const locationStrings = job.location && typeof job.location === 'string' 
          ? job.location.split(';').map((s: string) => s.trim()).filter(Boolean)
          : [];
        const locations: SelectedLocation[] = [];
        
        // Fetch provinces to match names with codes
        try {
          const provincesResponse = await fetch('https://provinces.open-api.vn/api/v1/?depth=2');
          if (provincesResponse.ok) {
            const provincesData: Array<{
              code: number;
              name: string;
              districts?: Array<{
                code: number;
                name: string;
                wards?: Array<{ code: number; name: string }>;
              }>;
            }> = await provincesResponse.json();
            
            // Try to parse location strings into SelectedLocation format
            locationStrings.forEach((locStr: string) => {
              const parts = locStr.split(',').map((s: string) => s.trim()).filter(Boolean);
              if (parts.length >= 1) {
                const provinceName = parts[parts.length - 1];
                const districtName = parts.length > 2 ? parts[parts.length - 2] : undefined;
                const wardName = parts.length > 3 ? parts[parts.length - 3] : undefined;
                
                // Find province by name
                const province = provincesData.find(
                  (p) => p.name === provinceName || p.name.includes(provinceName) || provinceName.includes(p.name)
                );
                
                if (province) {
                  const location: SelectedLocation = {
                    provinceCode: province.code.toString(),
                    provinceName: province.name,
                  };
                  
                  // Find district if exists
                  if (districtName && province.districts) {
                    const district = province.districts.find(
                      (d) => d.name === districtName || d.name.includes(districtName) || districtName.includes(d.name)
                    );
                    if (district) {
                      location.districtCode = district.code.toString();
                      location.districtName = district.name;
                      
                      // Find ward if exists
                      if (wardName && district.wards) {
                        const ward = district.wards.find(
                          (w) => w.name === wardName || w.name.includes(wardName) || wardName.includes(w.name)
                        );
                        if (ward) {
                          location.wardCode = ward.code.toString();
                          location.wardName = ward.name;
                        }
                      }
                    }
                  }
                  
                  locations.push(location);
                } else {
                  // Fallback: use name without code
                  locations.push({
                    provinceName: provinceName,
                    provinceCode: '',
                    districtName: districtName,
                    districtCode: undefined,
                    wardName: wardName,
                    wardCode: undefined,
                  });
                }
              }
            });
          }
        } catch (error) {
          console.error('Error fetching provinces:', error);
          // Fallback: parse without codes
          locationStrings.forEach((locStr: string) => {
            const parts = locStr.split(',').map((s: string) => s.trim()).filter(Boolean);
            if (parts.length >= 1) {
              locations.push({
                provinceName: parts[parts.length - 1],
                provinceCode: '',
                districtName: parts.length > 2 ? parts[parts.length - 2] : undefined,
                districtCode: undefined,
                wardName: parts.length > 3 ? parts[parts.length - 3] : undefined,
                wardCode: undefined,
              });
            }
          });
        }

        console.log('Parsed locations:', locations);
        setSelectedLocations(locations.length > 0 ? locations : []);
        
        // Parse application_deadline
        let applicationDeadline = "";
        const deadlineValue = job.application_deadline;
        
        if (deadlineValue) {
          try {
            let date: Date;
            if (typeof deadlineValue === 'string') {
              // Handle ISO string - remove timezone and use date part
              const dateStr = deadlineValue.split('T')[0];
              if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
                // Already in YYYY-MM-DD format
                applicationDeadline = dateStr;
              } else {
                date = new Date(dateStr + 'T00:00:00');
                if (!isNaN(date.getTime())) {
                  const year = date.getFullYear();
                  const month = String(date.getMonth() + 1).padStart(2, '0');
                  const day = String(date.getDate()).padStart(2, '0');
                  applicationDeadline = `${year}-${month}-${day}`;
                }
              }
            } else {
              // Try to parse as date
              date = new Date(String(deadlineValue));
              if (!isNaN(date.getTime())) {
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                applicationDeadline = `${year}-${month}-${day}`;
              }
            }
            console.log('✅ Parsed application_deadline:', applicationDeadline, 'from:', deadlineValue);
          } catch (e) {
            console.error('❌ Error parsing application_deadline:', e, 'value:', deadlineValue);
          }
        } else {
          console.log('⚠️ No application_deadline in job data');
        }

        // Get categories - check if job has categories field or need to fetch separately
        let categoryIds: number[] = [];
        if (Array.isArray(job.categories) && job.categories.length > 0) {
          categoryIds = (job.categories as Array<{ id: number }>).map((c) => c.id);
          console.log('Categories from job.categories:', categoryIds);
        } else if (Array.isArray((job as any).category_ids) && (job as any).category_ids.length > 0) {
          categoryIds = (job as any).category_ids;
          console.log('Categories from job.category_ids:', categoryIds);
        } else {
          console.log('No categories found in job data, job.categories:', job.categories, 'job.category_ids:', (job as any).category_ids);
        }

        // Parse JSON fields safely
        const parseJsonField = (field: unknown, defaultValue: any = []) => {
          if (Array.isArray(field)) return field;
          if (typeof field === 'string') {
            try {
              return JSON.parse(field);
            } catch {
              return defaultValue;
            }
          }
          return defaultValue;
        };

        const requirements = parseJsonField(job.requirements, []);
        const responsibilities = parseJsonField(job.responsibilities, []);
        const benefits = parseJsonField(job.benefits, []);
        const resumeTags = parseJsonField(job.resume_tags, []);
        const matchingCriteria = typeof job.matching_criteria === 'object' && job.matching_criteria !== null && !Array.isArray(job.matching_criteria)
          ? (job.matching_criteria as Record<string, number>)
          : {};

        setFormData({
          title: (job.title as string) || "",
          job_code: (job.job_code as string) || "",
          category_ids: categoryIds,
          description: (job.description as string) || "",
          full_description: (job.full_description as string) || "",
          location: (job.location as string) || "",
          city: (job.city as string) || "",
          province: (job.province as string) || "",
          district: (job.district as string) || "",
          address: (job.address as string) || "",
          multiple_locations: [],
          hide_location: Boolean(job.hide_location ?? false),
          is_remote: Boolean(job.is_remote ?? false),
          work_from_home: Boolean(job.work_from_home ?? false),
          video_url: (job.video_url as string) || "",
          video_url_2: (job.video_url_2 as string) || "",
          salary_min: job.salary_min ? String(job.salary_min) : "",
          salary_max: job.salary_max ? String(job.salary_max) : "",
          salary_type: (job.salary_type as string) || "monthly",
          salary_display: (job.salary_display as string) || "",
          show_salary: Boolean(job.show_salary ?? true),
          job_type: (job.job_type as string) || "full-time",
          application_deadline: applicationDeadline,
          cover_letter_required: (job.cover_letter_required as string) || "none",
          resume_language: (job.resume_language as string) || "vi",
          notification_language: (job.notification_language as string) || "vi",
          resume_tags: resumeTags as string[],
          benefits: benefits as string[],
          gender_requirement: (job.gender_requirement as string) || "all",
          age_min: (job.age_min !== null && job.age_min !== undefined && job.age_min !== '' && job.age_min !== 0) ? String(job.age_min) : "",
          age_max: (job.age_max !== null && job.age_max !== undefined && job.age_max !== '' && job.age_max !== 0) ? String(job.age_max) : "",
          experience_years: (job.experience_years as string) || (job.experience_level as string) || "",
          position_level: (job.position_level as string) || "",
          education_level: (job.education_level as string) || "",
          hide_company_info: Boolean(job.hide_company_info ?? false),
          hide_contact_info: Boolean(job.hide_contact_info ?? false),
          contact_name: (job.contact_name as string) || "",
          contact_email_1: (job.contact_email_1 as string) || "",
          contact_email_2: (job.contact_email_2 as string) || "",
          receive_email_notifications: Boolean(job.receive_email_notifications ?? true),
          receive_suggested_resumes: Boolean(job.receive_suggested_resumes ?? false),
          auto_reply_enabled: Boolean(job.auto_reply_enabled ?? false),
          matching_criteria: matchingCriteria,
          other_info: (job.other_info as string) || "",
          requirements: requirements as string[],
          responsibilities: responsibilities as string[],
          status: (job.status as string) || "draft",
          is_urgent: Boolean(job.is_urgent ?? false),
        });
      } else {
        showToast.error("Không thể tải thông tin việc làm");
        router.push("/employer/jobs");
      }
    } catch (error) {
      console.error("Error loading job:", error);
      showToast.error("Không thể tải thông tin việc làm");
      router.push("/employer/jobs");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (publish = false) => {
    // Validate required fields
    if (!formData.title?.trim()) {
      showToast.error("Vui lòng nhập chức danh tuyển dụng");
      return;
    }
    if (!formData.category_ids || formData.category_ids.length === 0) {
      showToast.error("Vui lòng chọn ít nhất một ngành nghề");
      return;
    }
    if (!selectedLocations || selectedLocations.length === 0) {
      showToast.error("Vui lòng chọn ít nhất một địa điểm làm việc");
      return;
    }
    if (!formData.full_description?.trim()) {
      showToast.error("Vui lòng nhập mô tả công việc");
      return;
    }
    if (!formData.requirements || formData.requirements.length === 0) {
      showToast.error("Vui lòng thêm ít nhất một yêu cầu công việc");
      return;
    }
    if (!formData.salary_min || !formData.salary_max) {
      showToast.error("Vui lòng nhập mức lương");
      return;
    }
    if (!formData.application_deadline) {
      showToast.error("Vui lòng chọn hạn chót nhận hồ sơ");
      return;
    }
    if (!formData.experience_years) {
      showToast.error("Vui lòng chọn kinh nghiệm");
      return;
    }
    if (!formData.position_level) {
      showToast.error("Vui lòng chọn cấp bậc");
      return;
    }
    if (!formData.education_level) {
      showToast.error("Vui lòng chọn bằng cấp");
      return;
    }

    setSaving(true);
    const toastId = showToast.loading(publish ? "Đang đăng tuyển..." : "Đang lưu nháp...");

    try {
      // Format locations
      const locationStrings = selectedLocations.map(loc => {
        if (loc.wardName) {
          return `${loc.wardName}, ${loc.districtName}, ${loc.provinceName}`;
        } else if (loc.districtName) {
          return `${loc.districtName}, ${loc.provinceName}`;
        }
        return loc.provinceName;
      });

      const dataToSend = {
        title: formData.title,
        job_code: formData.job_code || null,
        description: formData.full_description.substring(0, 500), // Short description
        full_description: formData.full_description,
        job_type: formData.job_type,
        experience_level: formData.experience_years,
        experience_years: formData.experience_years,
        salary_min: formData.salary_min ? parseFloat(formData.salary_min) : null,
        salary_max: formData.salary_max ? parseFloat(formData.salary_max) : null,
        salary_type: formData.salary_type,
        salary_display: formData.salary_display || null,
        location: locationStrings.join("; "),
        city: selectedLocations[0]?.provinceName || "",
        province: selectedLocations[0]?.provinceName || "",
        district: selectedLocations[0]?.districtName || "",
        address: formData.address || "",
        is_remote: formData.is_remote || false,
        application_deadline: formData.application_deadline
          ? new Date(formData.application_deadline + 'T00:00:00').toISOString()
          : null,
        cover_letter_required: formData.cover_letter_required || "none",
        resume_language: formData.resume_language || "vi",
        resume_tags: formData.resume_tags || [],
        gender_requirement: formData.gender_requirement || "all",
        age_min: formData.age_min && formData.age_min.trim() !== '' ? parseInt(formData.age_min) : null,
        age_max: formData.age_max && formData.age_max.trim() !== '' ? parseInt(formData.age_max) : null,
        education_level: formData.education_level && formData.education_level.trim() !== '' ? formData.education_level : null,
        position_level: formData.position_level && formData.position_level.trim() !== '' ? formData.position_level : null,
        hide_company_info: formData.hide_company_info || false,
        hide_contact_info: formData.hide_contact_info || false,
        contact_name: formData.contact_name || "",
        contact_email_1: formData.contact_email_1 || "",
        contact_email_2: formData.contact_email_2 || "",
        notification_language: formData.notification_language || "vi",
        receive_email_notifications: formData.receive_email_notifications ?? true,
        receive_suggested_resumes: formData.receive_suggested_resumes ?? false,
        auto_reply_enabled: formData.auto_reply_enabled ?? false,
        matching_criteria: formData.matching_criteria || {},
        other_info: formData.other_info || "",
        show_salary: formData.show_salary ?? true,
        hide_location: formData.hide_location || false,
        work_from_home: formData.work_from_home || false,
        video_url: formData.video_url || "",
        video_url_2: formData.video_url_2 || "",
        is_urgent: formData.is_urgent || false,
        status: publish ? "published" : "draft",
        requirements: formData.requirements || [],
        responsibilities: formData.responsibilities || [],
        benefits: formData.benefits || [],
        category_ids: formData.category_ids || [],
      };

      const response = await employerApi.updateJob(parseInt(jobId), dataToSend);
      
      // Dismiss loading toast
      if (toastId) {
        toast.dismiss(toastId);
      }

      if (response.success) {
        showToast.success(publish ? "Cập nhật và đăng tuyển thành công!" : "Cập nhật nháp thành công!");
        setTimeout(() => {
          router.push("/employer/jobs");
        }, 1000);
      } else {
        // Handle redirect to company setup
        if ((response as any).redirect === '/employer/company' || response.message?.includes("tạo thông tin công ty")) {
          showToast.error(response.message || "Vui lòng hoàn thiện thông tin công ty trước");
          setTimeout(() => {
            router.push("/employer/company");
          }, 2000);
          return;
        }
        
        // Handle verification status
        if (response.message?.includes("chưa được xác minh") || (response as any).verification_status) {
          showToast.error(response.message || "Công ty của bạn chưa được xác minh. Vui lòng đợi admin duyệt.");
          if ((response as any).redirect) {
            setTimeout(() => {
              router.push((response as any).redirect);
            }, 2000);
          }
          return;
        }
        
        // Handle specific error status codes
        if (response.message?.includes("405") || response.message?.includes("METHOD NOT ALLOWED")) {
          showToast.error("Phương thức không được phép. Vui lòng kiểm tra lại API endpoint.");
        } else if (response.message?.includes("401") || response.message?.includes("Unauthorized")) {
          showToast.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
          setTimeout(() => {
            router.push("/dang-nhap");
          }, 2000);
        } else if (response.message?.includes("403") || response.message?.includes("Forbidden")) {
          showToast.error("Bạn không có quyền thực hiện thao tác này.");
        } else if (response.message?.includes("500") || response.message?.includes("Internal Server Error")) {
          showToast.error("Lỗi server. Vui lòng thử lại sau.");
        } else {
          // Show validation errors
          if (response.errors && Object.keys(response.errors).length > 0) {
            const errorMessages = Object.values(response.errors).join(", ");
            showToast.error(errorMessages || response.message || "Có lỗi xảy ra khi cập nhật việc làm");
          } else {
            showToast.error(response.message || "Có lỗi xảy ra khi cập nhật việc làm");
          }
        }
      }
    } catch (error: unknown) {
      console.error("Error updating job:", error);
      
      // Dismiss loading toast
      if (toastId) {
        toast.dismiss(toastId);
      }

      // Handle network errors or unexpected errors
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes("fetch") || errorMessage.includes("network")) {
        showToast.error("Lỗi kết nối đến server. Vui lòng kiểm tra kết nối mạng và thử lại.");
      } else {
        showToast.error(errorMessage || "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent mb-4"></div>
          <p className="text-gray-600">Đang tải thông tin việc làm...</p>
        </div>
      </div>
    );
  }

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

  const addResumeTag = () => {
    if (resumeTagInput.trim() && formData.resume_tags.length < 10) {
      setFormData({
        ...formData,
        resume_tags: [...formData.resume_tags, resumeTagInput.trim()],
      });
      setResumeTagInput("");
    }
  };

  const removeResumeTag = (index: number) => {
    setFormData({
      ...formData,
      resume_tags: formData.resume_tags.filter((_, i) => i !== index),
    });
  };

  const toggleBenefit = (benefit: string) => {
    setFormData({
      ...formData,
      benefits: formData.benefits.includes(benefit)
        ? formData.benefits.filter((b) => b !== benefit)
        : [...formData.benefits, benefit],
    });
  };

  const updateMatchingCriteria = (key: string, value: number) => {
    setFormData({
      ...formData,
      matching_criteria: {
        ...formData.matching_criteria,
        [key]: value,
      },
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/60 sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={() => router.push("/employer/jobs")}
                className="hover:bg-gray-100/80"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Quay lại
              </Button>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Chỉnh Sửa Tin Tuyển Dụng
                </h1>
                <p className="text-sm text-gray-600 mt-0.5">Cập nhật thông tin tin tuyển dụng</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                onClick={() => setPreviewMode(!previewMode)}
                className="hover:bg-blue-50 hover:text-blue-700"
              >
                <Eye className="h-4 w-4 mr-2" />
                {previewMode ? "Chỉnh sửa" : "Xem trước"}
              </Button>
              <Button
                variant="outline"
                onClick={() => handleSave(false)}
                disabled={saving}
                className="hover:bg-gray-100"
              >
                Lưu nháp
              </Button>
              <Button 
                onClick={() => handleSave(true)} 
                disabled={saving}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md hover:shadow-lg transition-all"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? "Đang lưu..." : "Lưu & Đăng tuyển"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {previewMode ? (
          <div className="max-w-4xl mx-auto bg-white rounded-lg shadow p-8">
            <h2 className="text-2xl font-bold mb-4">{formData.title || "Tiêu đề việc làm"}</h2>
            <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: formData.full_description }} />
          </div>
        ) : (
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Hướng dẫn */}
            <Card className="bg-gradient-to-r from-blue-50/80 via-indigo-50/60 to-blue-50/80 border-0 shadow-md">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <HelpCircle className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="text-sm">
                    <p className="font-semibold mb-1 text-gray-900">Hướng dẫn</p>
                    <p className="text-gray-700">Điền đầy đủ thông tin để tạo tin tuyển dụng hiệu quả. Các trường có dấu * là bắt buộc.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Thông tin tuyển dụng */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Thông tin tuyển dụng</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Chức danh và Mã công việc - 2 cột */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <Label>
                      Chức danh tuyển dụng <span className="text-red-500">*</span>
                    </Label>
                    <p className="text-xs text-gray-500 mb-2">
                      Lưu ý: Chức danh nên mô tả chính xác vị trí tuyển dụng cần tuyển. Đây là một phần quan trọng thu hút người tìm việc ứng tuyển và hệ thống gợi ý hồ sơ phù hợp.
                    </p>
                    <Input
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Ví dụ: Senior Frontend Developer"
                    />
                  </div>

                  <div>
                    <Label>Mã công việc</Label>
                    <p className="text-xs text-gray-500 mb-2">
                      Mã định danh cho công việc (tùy chọn)
                    </p>
                    <Input
                      value={formData.job_code}
                      onChange={(e) => setFormData({ ...formData, job_code: e.target.value })}
                      placeholder="Mã công việc (tùy chọn)"
                    />
                  </div>
                </div>

                <div>
                  <Label>
                    Ngành nghề <span className="text-red-500">*</span>
                  </Label>
                  <p className="text-xs text-gray-500 mb-2">
                    Lựa chọn ngành nghề liên quan tới vị trí mà bạn tuyển dụng
                  </p>
                  <MultiCategorySelector
                    value={formData.category_ids}
                    onValueChange={(value) => setFormData({ ...formData, category_ids: value })}
                    placeholder="Chọn ngành nghề (có thể chọn nhiều)"
                  />
                </div>

                <div>
                  <Label>
                    Nơi làm việc <span className="text-red-500">*</span>
                  </Label>
                  <p className="text-xs text-gray-500 mb-2">
                    Bổ sung thông tin địa điểm làm việc cho vị trí đăng tuyển. Vị trí đăng tuyển của bạn sẽ được hiển thị trên bản đồ việc làm dành cho ứng viên trên thiết bị di động.
                  </p>
                  <LocationSelector
                    selectedLocations={selectedLocations}
                    onChange={setSelectedLocations}
                  />
                  <div className="mt-2">
                    <Input
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Địa chỉ làm việc chi tiết"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <Checkbox
                      id="hide_location"
                      checked={formData.hide_location}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, hide_location: checked as boolean })
                      }
                    />
                    <Label htmlFor="hide_location" className="text-sm">
                      Bảo mật địa điểm làm việc
                    </Label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Mô tả công việc */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Mô Tả Công Việc</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div>
                  <Label>
                    Mô tả công việc <span className="text-red-500">*</span>
                  </Label>
                  <p className="text-xs text-gray-500 mb-2">Nhỏ hơn 10,000 ký tự</p>
                  <RichTextEditor
                    value={formData.full_description}
                    onChange={(value) => setFormData({ ...formData, full_description: value })}
                    placeholder="Nhập mô tả chi tiết về công việc..."
                  />
                </div>

                <div>
                  <Label>
                    Yêu cầu công việc <span className="text-red-500">*</span>
                  </Label>
                  <p className="text-xs text-gray-500 mb-2">Nhỏ hơn 10,000 ký tự</p>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        value={requirementInput}
                        onChange={(e) => setRequirementInput(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addRequirement())}
                        placeholder="Thêm yêu cầu..."
                      />
                      <Button onClick={addRequirement}>Thêm</Button>
                    </div>
                    <div className="space-y-1">
                      {formData.requirements.map((req, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">{req}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeRequirement(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <Label>Trách nhiệm</Label>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        value={responsibilityInput}
                        onChange={(e) => setResponsibilityInput(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addResponsibility())}
                        placeholder="Thêm trách nhiệm..."
                      />
                      <Button onClick={addResponsibility}>Thêm</Button>
                    </div>
                    <div className="space-y-1">
                      {formData.responsibilities.map((resp, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <span className="text-sm">{resp}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeResponsibility(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <Label>Video Giới Thiệu Công Việc</Label>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Youtube className="h-5 w-5 text-red-600 mt-2" />
                      <div className="flex-1">
                        <Input
                          value={formData.video_url}
                          onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                          placeholder="Link video youtube"
                        />
                        {formData.video_url && (
                          <div className="mt-2 text-xs text-gray-500">
                            <a href={formData.video_url} target="_blank" rel="noopener noreferrer" className="text-blue-600">
                              Xem trước
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Youtube className="h-5 w-5 text-red-600 mt-2" />
                      <div className="flex-1">
                        <Input
                          value={formData.video_url_2}
                          onChange={(e) => setFormData({ ...formData, video_url_2: e.target.value })}
                          placeholder="Link video youtube 2"
                        />
                        {formData.video_url_2 && (
                          <div className="mt-2 text-xs text-gray-500">
                            <a href={formData.video_url_2} target="_blank" rel="noopener noreferrer" className="text-blue-600">
                              Xem trước
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Lương */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Lương</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>
                      Từ <span className="text-red-500">*</span> (Tối Thiểu)
                    </Label>
                    <Input
                      type="number"
                      value={formData.salary_min}
                      onChange={(e) => setFormData({ ...formData, salary_min: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label>
                      Đến <span className="text-red-500">*</span> (Tối Đa)
                    </Label>
                    <Input
                      type="number"
                      value={formData.salary_max}
                      onChange={(e) => setFormData({ ...formData, salary_max: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                </div>
                <div>
                  <Label>Đơn vị</Label>
                  <Select
                    value={formData.salary_type}
                    onValueChange={(value) => setFormData({ ...formData, salary_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monthly">VNĐ/Tháng</SelectItem>
                      <SelectItem value="yearly">VNĐ/Năm</SelectItem>
                      <SelectItem value="hourly">VNĐ/Giờ</SelectItem>
                      <SelectItem value="negotiable">Thỏa thuận</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Hiển thị mức lương trên tin tuyển dụng</Label>
                  <Select
                    value={formData.show_salary ? "show" : "hide"}
                    onValueChange={(value) => setFormData({ ...formData, show_salary: value === "show" })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="show">Hiển thị</SelectItem>
                      <SelectItem value="hide">Không hiển thị</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Hình thức và các yêu cầu khác */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Hình thức và Yêu cầu</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Hình thức và Hạn chót - 2 cột */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <Label>
                      Hình thức <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.job_type}
                      onValueChange={(value) => setFormData({ ...formData, job_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Nhân viên chính thức</SelectItem>
                        <SelectItem value="part-time">Bán thời gian</SelectItem>
                        <SelectItem value="contract">Thời vụ - Nghề tự do</SelectItem>
                        <SelectItem value="internship">Thực tập</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>
                      Hạn chót nhận hồ sơ <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="date"
                      value={formData.application_deadline}
                      onChange={(e) => setFormData({ ...formData, application_deadline: e.target.value })}
                    />
                  </div>
                </div>

                {/* Yêu cầu thư giới thiệu và Ngôn ngữ - 2 cột */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <Label>Yêu cầu thư giới thiệu?</Label>
                    <Select
                      value={formData.cover_letter_required}
                      onValueChange={(value) => setFormData({ ...formData, cover_letter_required: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="required">Bắt buộc</SelectItem>
                        <SelectItem value="optional">Hiển thị nhưng không bắt buộc</SelectItem>
                        <SelectItem value="none">Không hiển thị</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Ngôn Ngữ Trình Bày Hồ Sơ</Label>
                    <Select
                      value={formData.resume_language}
                      onValueChange={(value) => setFormData({ ...formData, resume_language: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vi">Tiếng Việt</SelectItem>
                        <SelectItem value="en">Tiếng Anh</SelectItem>
                        <SelectItem value="fr">Tiếng Pháp</SelectItem>
                        <SelectItem value="zh">Tiếng Trung</SelectItem>
                        <SelectItem value="ja">Tiếng Nhật</SelectItem>
                        <SelectItem value="ko">Tiếng Hàn Quốc</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>Tên resume tag (Tối đa 10)</Label>
                  <p className="text-xs text-gray-500 mb-2">
                    Là các cụm từ xuất hiện trong hồ sơ ứng viên phù hợp cho nhu cầu tuyển dụng. Dựa vào resume tag name hệ thống sẽ tìm và gợi ý những hồ sơ ứng viên phù hợp.
                  </p>
                  <div className="flex gap-2">
                    <Input
                      value={resumeTagInput}
                      onChange={(e) => setResumeTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addResumeTag())}
                      placeholder="Thêm tag..."
                      disabled={formData.resume_tags.length >= 10}
                    />
                    <Button onClick={addResumeTag} disabled={formData.resume_tags.length >= 10}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.resume_tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        {tag}
                        <button
                          onClick={() => removeResumeTag(index)}
                          className="ml-1 hover:text-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Phúc lợi */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Phúc lợi</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {DEFAULT_BENEFITS.map((benefit) => (
                    <div key={benefit} className="flex items-center gap-2">
                      <Checkbox
                        id={`benefit-${benefit}`}
                        checked={formData.benefits.includes(benefit)}
                        onCheckedChange={() => toggleBenefit(benefit)}
                      />
                      <Label htmlFor={`benefit-${benefit}`} className="text-sm cursor-pointer">
                        {benefit}
                      </Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Yêu cầu chung */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Yêu cầu chung</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Giới tính và Tuổi - 2 cột */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <Label>Giới tính</Label>
                    <Select
                      value={formData.gender_requirement}
                      onValueChange={(value) => setFormData({ ...formData, gender_requirement: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Nam/Nữ</SelectItem>
                        <SelectItem value="male">Nam</SelectItem>
                        <SelectItem value="female">Nữ</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Tuổi - Từ</Label>
                      <Input
                        type="number"
                        value={formData.age_min}
                        onChange={(e) => setFormData({ ...formData, age_min: e.target.value })}
                        placeholder="18"
                      />
                    </div>
                    <div>
                      <Label>Tuổi - Đến</Label>
                      <Input
                        type="number"
                        value={formData.age_max}
                        onChange={(e) => setFormData({ ...formData, age_max: e.target.value })}
                        placeholder="35"
                      />
                    </div>
                  </div>
                </div>

                {/* Kinh nghiệm và Cấp bậc - 2 cột */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <Label>
                      Kinh nghiệm <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.experience_years}
                      onValueChange={(value) => setFormData({ ...formData, experience_years: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn kinh nghiệm" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Chưa có kinh nghiệm</SelectItem>
                        <SelectItem value="0-1">Dưới 1 năm</SelectItem>
                        <SelectItem value="1-3">1-3 năm</SelectItem>
                        <SelectItem value="3-5">3-5 năm</SelectItem>
                        <SelectItem value="5-10">5-10 năm</SelectItem>
                        <SelectItem value="10+">Trên 10 năm</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>
                      Cấp bậc <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.position_level}
                      onValueChange={(value) => setFormData({ ...formData, position_level: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn cấp bậc" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="intern">Thực tập sinh</SelectItem>
                        <SelectItem value="entry">Nhân viên</SelectItem>
                        <SelectItem value="mid">Chuyên viên</SelectItem>
                        <SelectItem value="senior">Chuyên viên cao cấp</SelectItem>
                        <SelectItem value="lead">Trưởng nhóm</SelectItem>
                        <SelectItem value="manager">Quản lý</SelectItem>
                        <SelectItem value="director">Giám đốc</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label>
                    Bằng cấp <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.education_level}
                    onValueChange={(value) => setFormData({ ...formData, education_level: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Chọn bằng cấp" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Không yêu cầu bằng cấp</SelectItem>
                      <SelectItem value="high_school">Trung học phổ thông</SelectItem>
                      <SelectItem value="college">Trung cấp</SelectItem>
                      <SelectItem value="bachelor">Đại học</SelectItem>
                      <SelectItem value="master">Thạc sĩ</SelectItem>
                      <SelectItem value="phd">Tiến sĩ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Thông tin liên hệ */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Thông tin liên hệ</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Checkboxes - 2 cột */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="hide_company_info"
                      checked={formData.hide_company_info}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, hide_company_info: checked as boolean })
                      }
                    />
                    <Label htmlFor="hide_company_info" className="text-sm">
                      Ẩn thông tin công ty: địa chỉ công ty và giới thiệu về công ty
                    </Label>
                  </div>

                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="hide_contact_info"
                      checked={formData.hide_contact_info}
                      onCheckedChange={(checked) =>
                        setFormData({ ...formData, hide_contact_info: checked as boolean })
                      }
                    />
                    <Label htmlFor="hide_contact_info" className="text-sm">
                      Ẩn thông tin liên hệ: tên công ty, địa chỉ, người liên hệ
                    </Label>
                  </div>
                </div>

                {/* Tên công ty và Email 1 - 2 cột */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <Label>
                      Tên công ty <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      value={formData.contact_name}
                      onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })}
                      placeholder="Tên công ty"
                    />
                  </div>

                  <div>
                    <Label>
                      Email 1 <span className="text-red-500">*</span> (Email sẽ được bảo mật)
                    </Label>
                    <Input
                      type="email"
                      value={formData.contact_email_1}
                      onChange={(e) => setFormData({ ...formData, contact_email_1: e.target.value })}
                      placeholder="email@example.com"
                    />
                  </div>
                </div>

                {/* Email 2 và Ngôn ngữ - 2 cột */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <Label>Email 2 (Email sẽ được bảo mật)</Label>
                    <Input
                      type="email"
                      value={formData.contact_email_2}
                      onChange={(e) => setFormData({ ...formData, contact_email_2: e.target.value })}
                      placeholder="email2@example.com"
                    />
                  </div>

                  <div>
                    <Label>Ngôn ngữ</Label>
                    <Select
                      value={formData.notification_language}
                      onValueChange={(value) => setFormData({ ...formData, notification_language: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vi">Tiếng Việt</SelectItem>
                        <SelectItem value="en">Tiếng Anh</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cài đặt thông báo */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Cài đặt thông báo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="receive_email_notifications"
                    checked={formData.receive_email_notifications}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, receive_email_notifications: checked as boolean })
                    }
                  />
                  <Label htmlFor="receive_email_notifications">
                    Nhận email thông báo khi có ứng viên nộp đơn trực tuyến
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="receive_suggested_resumes"
                    checked={formData.receive_suggested_resumes}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, receive_suggested_resumes: checked as boolean })
                    }
                  />
                  <Label htmlFor="receive_suggested_resumes">
                    Nhận hồ sơ gợi ý phù hợp với vị trí tuyển dụng
                  </Label>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id="auto_reply_enabled"
                    checked={formData.auto_reply_enabled}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, auto_reply_enabled: checked as boolean })
                    }
                  />
                  <Label htmlFor="auto_reply_enabled">
                    Thiết lập thư trả lời tự động khi có ứng viên nộp đơn ứng tuyển
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* Tiêu chí ưu tiên */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Tiêu chí ưu tiên trong sàng lọc (Thiết Lập Độ Phù Hợp Ứng Viên)</CardTitle>
                <p className="text-sm text-gray-600 mt-2">
                  Hồ sơ của ứng viên sẽ được tự động lựa chọn phù hợp với yêu cầu của bạn. Tất cả các hồ sơ mà bạn nhận sẽ được đánh giá từ 0% đến 100%.
                </p>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {MATCHING_CRITERIA_OPTIONS.map((option) => (
                    <div key={option.key} className="space-y-2">
                      <Label>{option.label}</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="0"
                          max="100"
                          value={formData.matching_criteria[option.key] || option.default}
                          onChange={(e) =>
                            updateMatchingCriteria(option.key, parseInt(e.target.value) || 0)
                          }
                          className="w-20"
                        />
                        <span className="text-sm text-gray-600">%</span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="receive_high_match"
                    checked={formData.receive_suggested_resumes}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, receive_suggested_resumes: checked as boolean })
                    }
                  />
                  <Label htmlFor="receive_high_match">
                    Nhận email thông báo hồ sơ - Độ phù hợp cao nhất (90-100%)
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* Thông tin khác */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Thông tin khác (Không bắt buộc)</CardTitle>
                <p className="text-sm text-gray-600 mt-2">
                  Giới thiệu về môi trường làm việc, thời gian thử việc, cơ hội huấn luyện, đồng nghiệp,....
                </p>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={formData.other_info}
                  onChange={(e) => setFormData({ ...formData, other_info: e.target.value })}
                  placeholder="Nhập thông tin khác..."
                  rows={4}
                />
              </CardContent>
            </Card>

            {/* Work from home */}
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl font-semibold text-gray-900">Work from home</CardTitle>
                <p className="text-sm text-gray-600 mt-2">
                  Tick chọn nếu vị trí tuyển dụng này cho phép ứng viên có thể chọn chế độ làm việc tại nhà trong thời điểm hiện tại (Work from home) mà không nhất thiết phải có mặt tại văn phòng công ty.
                </p>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      id="work_office"
                      name="work_mode"
                      checked={!formData.work_from_home}
                      onChange={() => setFormData({ ...formData, work_from_home: false })}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="work_office">Làm việc tại văn phòng</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      id="work_home"
                      name="work_mode"
                      checked={formData.work_from_home}
                      onChange={() => setFormData({ ...formData, work_from_home: true })}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="work_home">Làm việc tại nhà</Label>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Footer buttons */}
            <div className="flex items-center justify-between py-6">
              <Button variant="outline" onClick={() => router.push("/employer/jobs")}>
                HỦY
              </Button>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={() => handleSave(false)} disabled={saving}>
                  Lưu nháp
                </Button>
                <Button onClick={() => handleSave(true)} disabled={saving}>
                  <Save className="h-4 w-4 mr-2" />
                  {saving ? "Đang lưu..." : "Lưu & Đăng tuyển"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
