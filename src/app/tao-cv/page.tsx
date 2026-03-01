import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CVBuilder from "@/components/CVBuilder";

export default function CreateCVPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <CVBuilder />
      </main>
      <Footer />
    </div>
  );
}

