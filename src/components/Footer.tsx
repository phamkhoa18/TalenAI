"use client";

import Link from "next/link";
import { Briefcase, Facebook, Youtube, Linkedin, Instagram, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <Briefcase className="h-6 w-6 text-blue-400" />
              <span className="text-xl font-bold text-white">TalentAI</span>
            </div>
            <p className="text-sm mb-4">
              Nền tảng tuyển dụng hàng đầu Việt Nam, kết nối ứng viên với các cơ hội việc làm tốt nhất.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="hover:text-blue-400 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-blue-400 transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-blue-400 transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
              <a href="#" className="hover:text-blue-400 transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* For Job Seekers */}
          <div>
            <h3 className="text-white font-semibold mb-4">Dành cho ứng viên</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/viec-lam" className="hover:text-blue-400 transition-colors">
                  Tìm việc làm
                </Link>
              </li>
              <li>
                <Link href="/tao-cv" className="hover:text-blue-400 transition-colors">
                  Tạo CV online
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-blue-400 transition-colors">
                  Blog nghề nghiệp
                </Link>
              </li>
              <li>
                <Link href="/huong-dan" className="hover:text-blue-400 transition-colors">
                  Hướng dẫn tìm việc
                </Link>
              </li>
              <li>
                <Link href="/mau-cv" className="hover:text-blue-400 transition-colors">
                  Mẫu CV đẹp
                </Link>
              </li>
            </ul>
          </div>

          {/* For Employers */}
          <div>
            <h3 className="text-white font-semibold mb-4">Dành cho nhà tuyển dụng</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/dang-ky-nha-tuyen-dung" className="hover:text-blue-400 transition-colors">
                  Đăng ký tài khoản
                </Link>
              </li>
              <li>
                <Link href="/dang-tin" className="hover:text-blue-400 transition-colors">
                  Đăng tin tuyển dụng
                </Link>
              </li>
              <li>
                <Link href="/tim-ung-vien" className="hover:text-blue-400 transition-colors">
                  Tìm ứng viên
                </Link>
              </li>
              <li>
                <Link href="/bang-gia" className="hover:text-blue-400 transition-colors">
                  Bảng giá
                </Link>
              </li>
              <li>
                <Link href="/tai-khoan-doanh-nghiep" className="hover:text-blue-400 transition-colors">
                  Tài khoản doanh nghiệp
                </Link>
              </li>
              <li>
                <Link href="/case-study" className="hover:text-blue-400 transition-colors">
                  Case study
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Liên hệ</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start">
                <MapPin className="h-4 w-4 mr-2 mt-1 flex-shrink-0" />
                <span>123 Đường ABC, Quận XYZ, TP. Hồ Chí Minh</span>
              </li>
              <li className="flex items-center">
                <Phone className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>1900 1234</span>
              </li>
              <li className="flex items-center">
                <Mail className="h-4 w-4 mr-2 flex-shrink-0" />
                <span>support@talentai.vn</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm">
              <p>© 2024 TalentAI. Bản quyền thuộc về TalentAI.</p>
            </div>
            <div className="flex space-x-6 text-sm">
              <Link href="/dieu-khoan" className="hover:text-blue-400 transition-colors">
                Điều khoản sử dụng
              </Link>
              <Link href="/chinh-sach" className="hover:text-blue-400 transition-colors">
                Chính sách bảo mật
              </Link>
              <Link href="/quy-dinh" className="hover:text-blue-400 transition-colors">
                Quy định
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
