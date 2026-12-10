"use client";
import Link from "next/link";
import { ArrowLeft, FileText, Search } from "lucide-react";

export default function StudentAssessmentsPage() {
  const marks = [
    { id: 1, subject: "Mathematics", assessment: "Term 1 Test", date: "2026-03-16", score: "92%" },
    { id: 2, subject: "English", assessment: "Poetry Essay", date: "2026-03-10", score: "85%" },
    { id: 3, subject: "Physical Sciences", assessment: "Practical Exam", date: "2026-03-05", score: "78%" },
    { id: 4, subject: "Mathematics", assessment: "Algebra Assignment", date: "2026-02-25", score: "88%" },
  ];

  const getScoreColor = (score: string) => {
    const num = parseInt(score);
    if (num >= 80) return "text-green-600 bg-green-50 border-green-200";
    if (num >= 70) return "text-blue-600 bg-blue-50 border-blue-200";
    return "text-orange-600 bg-orange-50 border-orange-200";
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <Link href="/portal/student" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0B132B] font-bold mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
      
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#0B132B]">Academic Record</h1>
          <p className="text-gray-500 mt-1">Review your recent assessment scores.</p>
        </div>
        <div className="bg-white p-2 rounded-lg border border-gray-200 shadow-sm flex items-center gap-2">
          <Search size={18} className="text-gray-400 ml-2"/>
          <input type="text" placeholder="Search assessments..." className="outline-none text-sm w-48" />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm">
              <th className="p-5 font-bold">Subject</th>
              <th className="p-5 font-bold">Assessment</th>
              <th className="p-5 font-bold">Date</th>
              <th className="p-5 font-bold text-right">Score</th>
            </tr>
          </thead>
          <tbody>
            {marks.map((mark) => (
              <tr key={mark.id} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                <td className="p-5 font-bold text-[#0B132B] flex items-center gap-3">
                  <FileText size={18} className="text-gray-400" /> {mark.subject}
                </td>
                <td className="p-5 text-gray-600 font-medium">{mark.assessment}</td>
                <td className="p-5 text-gray-500 text-sm">{mark.date}</td>
                <td className="p-5 text-right">
                  <span className={`inline-block px-4 py-1.5 rounded-lg border font-bold ${getScoreColor(mark.score)}`}>
                    {mark.score}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}