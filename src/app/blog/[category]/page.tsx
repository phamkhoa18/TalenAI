import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogList from "@/components/BlogList";

const categoryNames: Record<string, string> = {
  "cam-nang-cong-viec": "Cẩm nang công việc",
  "ky-nang-nghe-nghiep": "Kỹ năng nghề nghiệp",
  "tuyen-dung": "Tuyển dụng",
  "phong-van": "Phỏng vấn",
  "cv-resume": "CV & Resume",
  "cong-ty": "Công ty",
};

export default function BlogCategoryPage({ params }: { params: { category: string } }) {
  const categoryName = categoryNames[params.category] || params.category;
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <BlogList category={categoryName} categorySlug={params.category} />
      </main>
      <Footer />
    </div>
  );
}
