"use client";
import Link from "next/link";
import { ArrowLeft, Award, Star, Target, Heart, Shield } from "lucide-react";

export default function RewardsPage() {
  return (
    <div className="p-8 max-w-5xl mx-auto">
      <Link href="/portal/learner" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0B132B] font-bold mb-6">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
      
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[#0B132B]">My Rewards</h1>
        <p className="text-gray-500 mt-1">Earn points for attendance and academic excellence.</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-[#0B132B] to-blue-900 p-8 rounded-2xl shadow-lg text-white text-center">
          <Star size={40} className="mx-auto text-[#D4AF37] mb-4" />
          <p className="text-4xl font-bold mb-1">450</p>
          <p className="text-blue-200 font-medium">Reward Points</p>
        </div>
        <div className="bg-white border border-gray-100 p-8 rounded-2xl shadow-sm text-center">
          <Target size={40} className="mx-auto text-green-500 mb-4" />
          <p className="text-4xl font-bold text-[#0B132B] mb-1">12</p>
          <p className="text-gray-500 font-medium">Day Streak</p>
        </div>
        <div className="bg-white border border-gray-100 p-8 rounded-2xl shadow-sm text-center">
          <Award size={40} className="mx-auto text-[#D4AF37] mb-4" />
          <p className="text-4xl font-bold text-[#0B132B] mb-1">3</p>
          <p className="text-gray-500 font-medium">Badges Earned</p>
        </div>
      </div>

      {/* Badges Grid */}
      <h2 className="text-xl font-bold text-[#0B132B] mb-4">Recent Badges</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center hover:-translate-y-1 transition-transform">
          <div className="w-20 h-20 mx-auto bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mb-4"><Shield size={36} /></div>
          <h3 className="font-bold text-[#0B132B] mb-1">Perfect Attendance</h3>
          <p className="text-sm text-gray-500">Attended 10 classes in a row.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center hover:-translate-y-1 transition-transform">
          <div className="w-20 h-20 mx-auto bg-yellow-50 text-yellow-500 rounded-full flex items-center justify-center mb-4"><Star size={36} /></div>
          <h3 className="font-bold text-[#0B132B] mb-1">Maths Master</h3>
          <p className="text-sm text-gray-500">Scored 90%+ on a Maths test.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center hover:-translate-y-1 transition-transform">
          <div className="w-20 h-20 mx-auto bg-green-50 text-green-500 rounded-full flex items-center justify-center mb-4"><Heart size={36} /></div>
          <h3 className="font-bold text-[#0B132B] mb-1">Helping Hand</h3>
          <p className="text-sm text-gray-500">Answered 5 questions in the community forum.</p>
        </div>
      </div>
    </div>
  );
}