import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CompanyDetail from "@/components/CompanyDetail";

export default async function CompanyDetailPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> | { slug: string } 
}) {
  // Handle both Promise and direct params (Next.js 15+ vs older versions)
  const resolvedParams = params instanceof Promise ? await params : params;
  const slug = resolvedParams?.slug;
  
  console.log('[CompanyDetailPage] Received params:', resolvedParams);
  console.log('[CompanyDetailPage] Slug:', slug);
  
  if (!slug || slug === 'undefined') {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-600">Slug không hợp lệ</p>
            <p className="text-gray-400 text-sm mt-2">Slug: {slug || 'undefined'}</p>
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
        <CompanyDetail companySlug={slug} />
      </main>
      <Footer />
    </div>
  );
}

