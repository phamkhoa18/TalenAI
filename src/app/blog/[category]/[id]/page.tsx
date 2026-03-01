import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogDetail from "@/components/BlogDetail";

export default function BlogDetailPage({ params }: { params: { category: string; id: string } }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <BlogDetail postId={params.id} />
      </main>
      <Footer />
    </div>
  );
}
