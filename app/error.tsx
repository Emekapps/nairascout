'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, RotateCcw } from 'lucide-react';

export default function AppRouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[AppRouteError]', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FBF7F2] dark:bg-[#121614] text-[#1E241E] dark:text-[#F4F2ED] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-[#FFFFFF] dark:bg-[#1A201D] border border-[#E2DDD5] dark:border-[#2E3631] rounded-2xl p-8 text-center space-y-5 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-[#F7F5F0] dark:bg-[#222925] border border-[#E2DDD5] dark:border-[#2E3631] flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6 text-[#C88A2B]" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <p className="font-[family-name:var(--font-brand)] text-2xl font-extrabold text-[#2E5339] dark:text-[#FFFFFF]">
            NairaScout
          </p>
          <h1 className="font-sans text-lg font-bold text-[#1E241E] dark:text-[#F4F2ED]">
            Something went wrong loading this page
          </h1>
          <p className="text-xs leading-relaxed text-[#596059] dark:text-[#B2B8B2]">
            We encountered a temporary issue while preparing your view. Please try reloading or
            return to the marketplace feed.
          </p>
          {error.digest && (
            <p className="text-[11px] font-mono text-[#596059] dark:text-[#B2B8B2]">
              Reference: {error.digest}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#2E5339] hover:bg-[#24422D] dark:bg-[#3A6B49] dark:hover:bg-[#315B3E] text-[#FFFFFF] cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FFFFFF] dark:bg-[#222925] border border-[#E2DDD5] dark:border-[#2E3631] text-[#1E241E] dark:text-[#F4F2ED] hover:bg-[#F7F5F0] dark:hover:bg-[#262E2A] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Marketplace
          </Link>
        </div>
      </div>
    </div>
  );
}
