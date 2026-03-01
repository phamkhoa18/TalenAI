"use client";

import { useState, useEffect } from "react";
import { Sparkles, CheckCircle2, XCircle, Loader2, MessageSquare, Send, X, Users, Briefcase } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/providers/ToastProvider";
import { employerApi } from "@/lib/api/employer";
import { applicationsApi } from "@/lib/api/applications";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface Application {
  id: number;
  job?: {
    id: number;
    title: string;
  };
  user?: {
    id: number;
    full_name: string;
    email: string;
  };
  status: string;
  cv_id?: number;
}

interface Job {
  id: number;
  title: string;
}

export default function AISearchCandidates() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApplications, setSelectedApplications] = useState<number[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [processingOCR, setProcessingOCR] = useState(false);
  const [ocrProgress, setOcrProgress] = useState<{
    total: number;
    completed: number;
    results: any[];
  } | null>(null);
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [chatInput, setChatInput] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    loadJobs();
  }, []);

  useEffect(() => {
    if (selectedJobId) {
      loadApplications(selectedJobId);
    } else {
      setApplications([]);
      setSelectedApplications([]);
    }
  }, [selectedJobId]);

  const loadJobs = async () => {
    setLoadingJobs(true);
    try {
      const response = await employerApi.getMyJobs({ per_page: 100 });
      if (response.success && response.data?.jobs) {
        setJobs(response.data.jobs);
      } else {
        showToast.error(response.message || "Không thể tải danh sách việc làm");
      }
    } catch (error: any) {
      console.error("Error loading jobs:", error);
      showToast.error("Lỗi khi tải danh sách việc làm");
    } finally {
      setLoadingJobs(false);
    }
  };

  const loadApplications = async (jobId: number) => {
    setLoadingApplications(true);
    try {
      const response = await applicationsApi.getApplications({ job_id: jobId, per_page: 100 });
      if (response.success && response.data) {
        const apps = response.data.applications || [];
        setApplications(apps);
        // Auto-select all applications with CV
        const appsWithCV = apps.filter((app: Application) => app.cv_id).map((app: Application) => app.id);
        setSelectedApplications(appsWithCV);
      } else {
        showToast.error(response.message || "Không thể tải danh sách ứng viên");
      }
    } catch (error: any) {
      console.error("Error loading applications:", error);
      showToast.error("Lỗi khi tải danh sách ứng viên");
    } finally {
      setLoadingApplications(false);
    }
  };

  const handleToggleApplication = (applicationId: number) => {
    setSelectedApplications((prev) =>
      prev.includes(applicationId)
        ? prev.filter((id) => id !== applicationId)
        : [...prev, applicationId]
    );
  };

  const handleSelectAll = () => {
    const appsWithCV = applications.filter((app) => app.cv_id).map((app) => app.id);
    setSelectedApplications(appsWithCV);
  };

  const handleDeselectAll = () => {
    setSelectedApplications([]);
  };

  const handleStartOCR = async () => {
    if (selectedApplications.length === 0) {
      showToast.error("Vui lòng chọn ít nhất một ứng viên");
      return;
    }

    setProcessingOCR(true);
    setOcrProgress({
      total: selectedApplications.length,
      completed: 0,
      results: [],
    });

    try {
      const response = await applicationsApi.batchOCR(selectedApplications);
      if (response.success && response.data) {
        setOcrProgress({
          total: response.data.total,
          completed: response.data.success_count,
          results: response.data.results || [],
        });
        showToast.success(
          `Đã xử lý ${response.data.success_count}/${response.data.total} CV thành công`
        );
        // Show chatbot after OCR completes
        if (response.data.success_count > 0) {
          setShowChatbot(true);
          setChatMessages([
            {
              role: "assistant",
              content: `Xin chào! Tôi đã phân tích ${response.data.success_count} CV của các ứng viên bạn đã chọn${selectedJob ? ` cho vị trí "${selectedJob.title}"` : ''}.\n\nTôi có thể giúp bạn:\n\n✅ So sánh các ứng viên với yêu cầu công việc\n✅ Tìm ứng viên phù hợp nhất\n✅ Đánh giá mức độ phù hợp của từng ứng viên\n✅ Phân tích kỹ năng và kinh nghiệm\n✅ Đưa ra đề xuất ứng viên nên phỏng vấn\n\n${selectedJob ? `💡 Tôi đã biết thông tin về vị trí "${selectedJob.title}", tôi sẽ so sánh ứng viên với yêu cầu công việc này.\n\n` : ''}Hãy đặt câu hỏi để bắt đầu! Ví dụ:\n- "Ai là ứng viên phù hợp nhất?"\n- "So sánh các ứng viên về kinh nghiệm"\n- "Ứng viên nào đáp ứng đủ yêu cầu?"`,
            },
          ]);
        }
      } else {
        showToast.error(response.message || "OCR thất bại");
      }
    } catch (error: any) {
      console.error("Error processing OCR:", error);
      showToast.error("Lỗi khi xử lý OCR: " + (error.message || "Unknown error"));
    } finally {
      setProcessingOCR(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || selectedApplications.length === 0) return;

    const userMessage = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setSendingMessage(true);

    try {
      const conversationHistory = chatMessages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const response = await applicationsApi.askChatbotMultiple(
        selectedApplications,
        userMessage,
        conversationHistory,
        selectedJobId || undefined
      );

      if (response.success && response.data) {
        setChatMessages((prev) => [
          ...prev,
          { role: "assistant", content: response.data.answer },
        ]);
      } else {
        showToast.error(response.message || "Không thể nhận phản hồi từ AI");
        setChatMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Xin lỗi, tôi không thể trả lời câu hỏi này." },
        ]);
      }
    } catch (error: any) {
      console.error("Error sending message:", error);
      showToast.error("Lỗi khi gửi tin nhắn: " + (error.message || "Unknown error"));
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Xin lỗi, đã có lỗi xảy ra." },
      ]);
    } finally {
      setSendingMessage(false);
    }
  };

  const selectedJob = jobs.find((j) => j.id === selectedJobId);
  const applicationsWithCV = applications.filter((app) => app.cv_id);
  const applicationsWithoutCV = applications.filter((app) => !app.cv_id);

  return (
    <div className="space-y-6">
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">Tìm kiếm Ứng viên với AI</CardTitle>
              <p className="text-sm text-gray-600 mt-1">
                Chọn việc làm và ứng viên, sau đó để AI phân tích và tìm ứng viên phù hợp nhất
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Job Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Briefcase className="h-4 w-4 inline mr-2" />
              Chọn việc làm
            </label>
            <Select
              value={selectedJobId?.toString() || ""}
              onValueChange={(value) => setSelectedJobId(parseInt(value))}
              disabled={loadingJobs || processingOCR}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn việc làm để xem ứng viên" />
              </SelectTrigger>
              <SelectContent>
                {loadingJobs ? (
                  <SelectItem value="loading" disabled>
                    Đang tải...
                  </SelectItem>
                ) : jobs.length === 0 ? (
                  <SelectItem value="none" disabled>
                    Không có việc làm nào
                  </SelectItem>
                ) : (
                  jobs.map((job) => (
                    <SelectItem key={job.id} value={job.id.toString()}>
                      {job.title}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Applications Selection */}
          {selectedJobId && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-medium text-gray-700">
                  <Users className="h-4 w-4 inline mr-2" />
                  Chọn ứng viên ({selectedApplications.length} đã chọn)
                </label>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSelectAll}
                    disabled={loadingApplications || processingOCR}
                  >
                    Chọn tất cả
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDeselectAll}
                    disabled={loadingApplications || processingOCR}
                  >
                    Bỏ chọn tất cả
                  </Button>
                </div>
              </div>

              {loadingApplications ? (
                <div className="text-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto text-blue-600" />
                  <p className="text-sm text-gray-600 mt-2">Đang tải danh sách ứng viên...</p>
                </div>
              ) : applications.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Không có ứng viên nào cho việc làm này
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto border rounded-lg p-3 bg-white">
                  {applicationsWithCV.length > 0 && (
                    <>
                      {applicationsWithCV.map((app) => (
                        <div
                          key={app.id}
                          className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded"
                        >
                          <Checkbox
                            checked={selectedApplications.includes(app.id)}
                            onCheckedChange={() => handleToggleApplication(app.id)}
                            disabled={processingOCR}
                          />
                          <div className="flex-1">
                            <div className="font-medium text-sm">
                              {app.user?.full_name || "N/A"}
                            </div>
                            <div className="text-xs text-gray-500">{app.user?.email}</div>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            Có CV
                          </Badge>
                        </div>
                      ))}
                    </>
                  )}

                  {applicationsWithoutCV.length > 0 && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-xs text-gray-500 mb-2">Ứng viên chưa có CV:</p>
                      {applicationsWithoutCV.map((app) => (
                        <div
                          key={app.id}
                          className="flex items-center space-x-3 p-2 opacity-50"
                        >
                          <Checkbox disabled checked={false} />
                          <div className="flex-1">
                            <div className="font-medium text-sm">
                              {app.user?.full_name || "N/A"}
                            </div>
                            <div className="text-xs text-gray-500">{app.user?.email}</div>
                          </div>
                          <Badge variant="outline" className="text-xs bg-gray-100">
                            Không có CV
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Start Button */}
          {selectedJobId && selectedApplications.length > 0 && (
            <Button
              onClick={handleStartOCR}
              disabled={processingOCR || selectedApplications.length === 0}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              size="lg"
            >
              {processingOCR ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Đang xử lý OCR...
                </>
              ) : (
                <>
                  <Sparkles className="h-5 w-5 mr-2" />
                  Bắt đầu phân tích với AI
                </>
              )}
            </Button>
          )}

          {/* OCR Progress */}
          {ocrProgress && (
            <div className="mt-4 p-4 bg-white rounded-lg border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Tiến độ OCR</span>
                <span className="text-sm text-gray-600">
                  {ocrProgress.completed}/{ocrProgress.total}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{
                    width: `${(ocrProgress.completed / ocrProgress.total) * 100}%`,
                  }}
                />
              </div>
              {ocrProgress.results.length > 0 && (
                <div className="mt-3 space-y-1 max-h-32 overflow-y-auto">
                  {ocrProgress.results.map((result: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 text-xs"
                    >
                      {result.success ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                      <span className={result.success ? "text-green-700" : "text-red-700"}>
                        Ứng viên #{result.application_id}: {result.message}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Chatbot Interface */}
      {showChatbot && selectedApplications.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-600 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle>Chat với AI về {selectedApplications.length} ứng viên</CardTitle>
                  <p className="text-sm text-gray-600 mt-1">
                    Hỏi AI về các ứng viên đã được phân tích
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowChatbot(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Chat Messages */}
              <div className="border rounded-lg p-4 h-96 overflow-y-auto bg-gray-50 space-y-4">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        msg.role === "user"
                          ? "bg-blue-600 text-white"
                          : "bg-white border text-gray-900"
                      }`}
                    >
                      <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                    </div>
                  </div>
                ))}
                {sendingMessage && (
                  <div className="flex justify-start">
                    <div className="bg-white border rounded-lg p-3">
                      <Loader2 className="h-4 w-4 animate-spin text-gray-600" />
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  placeholder="Hỏi AI về các ứng viên (ví dụ: Ai là ứng viên phù hợp nhất?)"
                  className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={sendingMessage}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={sendingMessage || !chatInput.trim()}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

