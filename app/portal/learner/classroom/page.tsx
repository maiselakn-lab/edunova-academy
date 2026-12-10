"use client";
import Link from "next/link";
import { ArrowLeft, Video, Clock, ShieldCheck } from "lucide-react";

export default function ClassroomPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <Link href="/portal/learner" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0B132B] font-bold mb-6">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
      
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden min-h-[500px] flex items-center justify-center relative">
        
        {/* Background decoration */}
        <div className="absolute top-0 w-full h-32 bg-[#0B132B]"></div>

        <div className="relative z-10 text-center max-w-md w-full px-6">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl border-4 border-gray-50 text-[#0B132B]">
            <Video size={48} />
          </div>
          
          <h1 className="text-3xl font-serif font-bold text-[#0B132B] mb-2">Virtual Classroom</h1>
          <p className="text-gray-500 mb-8">You have no active lessons right now. Your next class starts soon.</p>

          <div className="bg-gray-50 rounded-2xl p-6 mb-8 border border-gray-100">
            <h3 className="font-bold text-[#0B132B] text-lg mb-1">English Literature</h3>
            <p className="text-sm text-gray-500 mb-3 flex items-center justify-center gap-1"><Clock size={14}/> Starts at 14:00</p>
            <div className="inline-flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
              <ShieldCheck size={14} /> Safeguarding Enabled
            </div>
          </div>

          <button disabled className="w-full bg-gray-200 text-gray-400 py-4 rounded-xl font-bold text-lg cursor-not-allowed">
            Waiting for Tutor to Start...
          </button>
        </div>
      </div>
    </div>
  );
}