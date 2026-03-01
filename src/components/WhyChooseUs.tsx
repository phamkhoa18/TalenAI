"use client";

import { Shield, Zap, Users, Award, Clock, CheckCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Shield,
    title: "An toàn & Bảo mật",
    description: "Thông tin cá nhân được bảo vệ tuyệt đối với công nghệ mã hóa tiên tiến",
  },
  {
    icon: Zap,
    title: "Tìm việc nhanh chóng",
    description: "Hệ thống AI thông minh gợi ý việc làm phù hợp chỉ trong vài giây",
  },
  {
    icon: Users,
    title: "Cộng đồng lớn",
    description: "Kết nối với hơn 2 triệu ứng viên và 50,000+ công ty hàng đầu",
  },
  {
    icon: Award,
    title: "Chất lượng cao",
    description: "Chỉ những công ty uy tín mới được phép đăng tin tuyển dụng",
  },
  {
    icon: Clock,
    title: "Cập nhật 24/7",
    description: "Việc làm mới được cập nhật liên tục, không bỏ lỡ cơ hội nào",
  },
  {
    icon: CheckCircle,
    title: "Miễn phí 100%",
    description: "Tạo CV, tìm việc, ứng tuyển hoàn toàn miễn phí cho ứng viên",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Tại sao chọn TalentAI?
          </h2>
          <p className="text-lg text-gray-600">
            Nền tảng tuyển dụng số 1 Việt Nam với nhiều tính năng vượt trội
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="border-gray-200 hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="font-bold text-lg text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
