"use client";

import Link from 'next/link';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import PublicNavbar from '@/components/layout/PublicNavbar';

function SuccessContent() {
  const searchParams = useSearchParams();
  const amount = searchParams.get('amount') || "0";

  return (
    <div className="flex flex-col min-h-screen bg-brand-grey">
      <PublicNavbar />
      
      <div className="flex-grow flex items-center justify-center p-4 py-20">
        <div className="bg-white p-10 rounded-3xl shadow-xl max-w-md w-full text-center border-t-8 border-brand-teal">
          <CheckCircle2 size={64} className="text-brand-teal mx-auto mb-6" />
          <h1 className="text-3xl font-serif font-bold text-brand-navy mb-2">Thank You!</h1>
          <p className="text-gray-600 mb-8">
            Your contribution of <span className="font-bold text-brand-navy">R{amount}</span> has been received. 
            You are helping change lives in South Africa.
          </p>
          <Link href="/" className="inline-flex items-center justify-center w-full bg-brand-navy text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors gap-2 shadow-md">
            Return to Homepage <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-brand-grey"><p className="text-brand-navy font-bold">Loading...</p></div>}>
      <SuccessContent />
    </Suspense>
  );
}