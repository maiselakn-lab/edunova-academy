"use client";
import Link from "next/link";
import { ArrowLeft, BookOpen, ChevronRight, BarChart } from "lucide-react";

export default function SubjectsPage() {
  // Mock data based on your backend response
  const subjects = [
    { id: 1, name: "Mathematics", code: "MATH-11", teacher: "Mr. T. Nkosi", progress: 85, color: "bg-blue-600" },
    { id: 2, name: "English Home Language", code: "ENG-11", teacher: "Mrs. K. Zulu", progress: 90, color: "bg-green-500" },
    { id: 3, name: "Physical Sciences", code: "PHYS-11", teacher: "Dr. A. Smith", progress: 72, color: "bg-yellow-500" },
    { id: 4, name: "Life Sciences", code: "LIFE-11", teacher: "Ms. N. Dlamini", progress: 78, color: "bg-purple-500" },
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <Link href="/portal/learner" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0B132B] font-bold mb-6">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
      
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[#0B132B]">My Subjects</h1>
        <p className="text-gray-500 mt-1">Track your progress across all enrolled courses.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((sub) => (
          <div key={sub.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-lg transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-gray-50 p-3 rounded-xl text-[#0B132B]"><BookOpen size={24} /></div>
              <span className="text-xs font-bold bg-gray-100 text-gray-500 px-2 py-1 rounded">{sub.code}</span>
            </div>
            
            <h3 className="text-xl font-bold text-[#0B132B] mb-1">{sub.name}</h3>
            <p className="text-sm text-gray-500 mb-6">{sub.teacher}</p>

            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2 font-bold text-gray-700">
                <span>Overall Progress</span>
                <span>{sub.progress}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2.5">
                <div className={`${sub.color} h-2.5 rounded-full`} style={{ width: `${sub.progress}%` }}></div>
              </div>
            </div>

            <button className="w-full flex items-center justify-between bg-[#0B132B] text-white px-4 py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors">
              Open Subject <ChevronRight size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}