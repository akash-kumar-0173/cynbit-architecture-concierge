import { Navbar } from "@/components/Navbar";
import { ArchitectureConcierge } from "@/components/ArchitectureConcierge";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#f7faf9]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-3xl">
          <span className="inline-block rounded-full bg-[#eef6f5] px-3.5 py-1 text-xs font-semibold text-[#0d5c63]">
            Cynbit Interactive Discovery
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0f2426] sm:text-4xl">
            Scope your architecture &amp; estimate delivery in 60 seconds.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[#526769]">
            Instead of a static contact form, configure your target stack, toggle integrations, and
            chat with our Architecture Concierge to generate a realistic timeline and blueprint.
          </p>
        </div>

        <ArchitectureConcierge />
      </main>

      <footer className="mt-16 border-t border-[#d9e6e5] bg-white py-8 text-center text-xs text-[#526769]">
        <div className="mx-auto max-w-7xl px-4">
          Prototype built for Cynbit Technologies &middot; 32/115 Pratap Nagar, Jaipur
        </div>
      </footer>
    </div>
  );
}
