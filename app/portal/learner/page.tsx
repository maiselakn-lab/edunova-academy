"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { PlayCircle, Star, Award, Target, ArrowRight, BookOpen, BookMarked } from 'lucide-react';

export default function LearnerDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('edunova_token');
      const userData = localStorage.getItem('edunova_user');
      if (!token || !userData) { router.replace('/login/learner'); return; }
      setUser(JSON.parse(userData));

      const fetchData = async () => {
        try {
          const response = await fetch('https://edunova-academy-qkk5.onrender.com/api/learner/dashboard', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) {
            setDashboardData(await response.json());
          }
        } catch (err) {
          console.error(err);
        } finally {
          setIsLoading(false);
        }
      };
      fetchData();
    }
  }, [router]);

  if (isLoading || !user) return <div className="p-8 text-center text-gray-500 font-bold">Loading Dashboard...</div>;

  return (
    <div className="p-8">
      
      {/* 1. PREMIUM HERO BANNER */}
      <div className="relative bg-gradient-to-r from-[#0B132B] to-blue-900 rounded-3xl p-8 md:p-10 shadow-xl overflow-hidden mb-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <Star className="absolute top-6 right-8 text-white/10" size={140} />
        
        <div className="relative z-10">
          <h1 className="text-3xl font-serif font-bold text-white mb-2">Ready to learn today, {user.first_name}?</h1>
          <p className="text-blue-100 mb-6 max-w-xl text-lg">You have 1 class today. Don't forget to complete your Natural Sciences homework before 17:00!</p>
          <Link href="/portal/learner/classroom" className="bg-white text-[#0B132B] px-8 py-3 rounded-xl font-bold inline-flex items-center gap-2 hover:bg-gray-100 transition-colors shadow-lg">
            Go to Classroom <ArrowRight size={18} />
          </Link>
        </div>
      </div>

      {/* 2. PARENT LINK CODE BANNER */}
      <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div>
          <h3 className="text-lg font-bold text-[#0B132B] mb-1">Parent Link Code</h3>
          <p className="text-sm text-gray-600">Share this code with your parent so they can monitor your progress.</p>
        </div>
        <div className="bg-[#0B132B] text-[#D4AF37] font-mono text-2xl font-bold px-8 py-3 rounded-xl shadow-md tracking-widest">
          {dashboardData?.link_code || "N/A"}
        </div>
      </div>

      {/* 3. STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center"><Target size={28} /></div>
          <div><p className="text-sm text-gray-500 font-medium">Attendance Streak</p><p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.attendance_streak || 0} Days</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 bg-green-50 text-green-500 rounded-full flex items-center justify-center"><Award size={28} /></div>
          <div><p className="text-sm text-gray-500 font-medium">Reward Points</p><p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.reward_points || 0} pts</p></div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
          <div className="w-14 h-14 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center"><BookOpen size={28} /></div>
          <div><p className="text-sm text-gray-500 font-medium">Homework Due</p><p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.homework_due?.length || 0} Tasks</p></div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h2 className="text-xl font-bold text-[#0B132B] mb-6">Homework Tracker</h2>
            <div className="space-y-4">
              {dashboardData?.homework_due?.map((hw: any, i: number) => (
                <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border-l-4 ${hw.status === 'urgent' ? 'bg-orange-50 border-orange-400' : 'bg-gray-50 border-gray-300'}`}>
                  <div className="flex-grow">
                    <h3 className="font-bold text-[#0B132B]">{hw.subject}: {hw.title}</h3>
                    <p className="text-sm text-gray-500 font-medium mt-1">Due {hw.due}</p>
                  </div>
                  <button className={`px-6 py-2 rounded-lg text-sm font-bold shadow-sm ${hw.status === 'urgent' ? 'bg-[#0B132B] text-white hover:bg-blue-900' : 'border border-gray-300 text-[#0B132B] hover:bg-gray-100'}`}>
                    {hw.status === 'urgent' ? 'Submit' : 'View'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-100 p-6 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-4">
              <div className="bg-[#0B132B] p-3 rounded-xl text-[#D4AF37]">
                <BookMarked size={28} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0B132B]">Resource Library</h3>
                <p className="text-sm text-gray-500">Access study notes, past papers, and workbooks.</p>
              </div>
            </div>
            <Link href="/portal/learner/resources" className="bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors whitespace-nowrap shadow-md">
              Explore Library
            </Link>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
            <h2 className="text-lg font-bold text-[#0B132B] mb-4">Today's Class</h2>
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4"><PlayCircle size={32} /></div>
            <h3 className="font-bold text-[#0B132B] text-xl mb-1">{dashboardData?.today_class?.subject || 'No Class'}</h3>
            <p className="text-sm text-gray-500 mb-6">{dashboardData?.today_class?.time || 'N/A'}</p>
            <Link href="/portal/learner/classroom" className="w-full block bg-blue-600 text-white px-4 py-3 rounded-xl text-sm font-bold hover:bg-blue-700 transition-colors shadow-md">Join Now</Link>
          </div>
        </div>
      </div>
    </div>
  );
}