"use client";

import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-[#d9e6e5] bg-[#f7faf9]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#0f2426] transition-opacity hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0d5c63] text-white">
            <Layers className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight">Cynbit</span>
            <span className="block text-[11px] font-medium text-[#526769]">
              Architecture Hub
            </span>
          </div>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 text-sm font-medium text-[#526769] md:flex">
          <a href="#estimator" className="transition-colors hover:text-[#0d5c63]">
            Scope Estimator
          </a>
          <a href="#concierge" className="transition-colors hover:text-[#0d5c63]">
            AI Concierge
          </a>
          <a
            href="https://cynbit.in/case-studies"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[#0d5c63]"
          >
            Case Studies
          </a>
          <a
            href="https://cynbit.in/careers"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-[#0d5c63]"
          >
            Careers
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#brief-form"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0d5c63] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#09464b]"
          >
            Book Discovery
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
