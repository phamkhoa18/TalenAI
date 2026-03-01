"use client";

import { Star, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const testimonials = [
  {
    id: 1,
    name: "Nguyễn Thị Lan",
    position: "Frontend Developer",
    company: "Tech Solutions",
    avatar: "NL",
    rating: 5,
    comment: "TalentAI giúp tôi tìm được công việc mơ ước chỉ sau 2 tuần. Giao diện dễ sử dụng và có rất nhiều cơ hội việc làm phù hợp.",
  },
  {
    id: 2,
    name: "Trần Văn Minh",
    position: "Product Manager",
    company: "Startup XYZ",
    avatar: "TM",
    rating: 5,
    comment: "CV builder của TalentAI rất chuyên nghiệp. Tôi đã nhận được nhiều phản hồi tích cực từ nhà tuyển dụng nhờ CV đẹp.",
  },
  {
    id: 3,
    name: "Lê Thị Hương",
    position: "UI/UX Designer",
    company: "Creative Studio",
    avatar: "LH",
    rating: 5,
    comment: "Tìm việc chưa bao giờ dễ dàng đến thế! TalentAI có hệ thống tìm kiếm thông minh và gợi ý việc làm rất phù hợp.",
  },
];

export default function Testimonials() {
  return (
    <section className="py-16 bg-gradient-to-br from-blue-50 to-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Người dùng nói gì về TalentAI
          </h2>
          <p className="text-lg text-gray-600">
            Hơn 2 triệu ứng viên đã tin tưởng và sử dụng TalentAI
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.id} className="border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                
                <Quote className="h-8 w-8 text-blue-200 mb-4" />
                
                <p className="text-gray-700 mb-6 italic">
                  "{testimonial.comment}"
                </p>

                <div className="flex items-center">
                  <Avatar className="h-12 w-12 mr-4">
                    <AvatarFallback className="bg-blue-100 text-blue-600">
                      {testimonial.avatar}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-600">
                      {testimonial.position} tại {testimonial.company}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
