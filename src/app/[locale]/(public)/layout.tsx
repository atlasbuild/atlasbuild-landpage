import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import "./landing.css";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="landing">
      <Navbar />
      {children}
      <Footer />
    </div>
  );
}
