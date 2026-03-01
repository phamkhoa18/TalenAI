import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CategoryJobsPage from "@/components/CategoryJobsPage";

export default async function CategoryJobsRoute({ 
  params 
}: { 
  params: Promise<{ slug: string }> | { slug: string } 
}) {
  // Handle both Promise and direct params (Next.js 15+ vs older versions)
  const resolvedParams = params instanceof Promise ? await params : params;
  const slug = resolvedParams?.slug;
  
  if (!slug || slug === 'undefined') {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600">Slug không hợp lệ</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <CategoryJobsPage categorySlug={slug} />
      </main>
      <Footer />
    </div>
  );
}

