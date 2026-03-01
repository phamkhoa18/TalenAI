import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogList from "@/components/BlogList";

export default function CareerInsightsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <BlogList 
          category="Cẩm năng công việc" 
          categorySlug="cam-nang-cong-viec"
          showCategories={true}
        />
      </main>
      <Footer />
    </div>
  );
}
