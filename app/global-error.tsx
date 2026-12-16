'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[GlobalError]', error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FBF7F2] text-[#1E241E] font-sans antialiased flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#FFFFFF] border border-[#E2DDD5] rounded-2xl p-8 text-center space-y-5 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-[#F7F5F0] border border-[#E2DDD5] flex items-center justify-center mx-auto">
            <AlertTriangle className="w-6 h-6 text-[#C88A2B]" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="text-2xl font-extrabold text-[#2E5339]">NairaScout</p>
            <h1 className="text-lg font-bold text-[#1E241E]">
              Unable to load this view right now
            </h1>
            <p className="text-xs leading-relaxed text-[#596059]">
              A temporary application error occurred. Tap below to reload the page.
            </p>
            {error.digest && (
              <p className="text-[11px] font-mono text-[#596059]">
                Reference: {error.digest}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#2E5339] text-[#FFFFFF] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Try Again
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FFFFFF] border border-[#E2DDD5] text-[#1E241E]"
            >
              Back to Marketplace
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
