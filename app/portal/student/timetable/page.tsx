"use client";
import Link from "next/link";
import { ArrowLeft, Calendar as CalendarIcon, Clock, AlertCircle, PlayCircle } from "lucide-react";

export default function StudentTimetablePage() {
  const events = [
    { id: 1, date: "Mon, Mar 16", title: "Mathematics Test", time: "10:00 - 11:30", type: "exam" },
    { id: 2, date: "Tue, Mar 17", title: "English Literature Class", time: "14:00 - 15:00", type: "class" },
    { id: 3, date: "Wed, Mar 18", title: "Natural Sciences Homework Due", time: "Before 17:00", type: "homework" },
  ];

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <Link href="/portal/student" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0B132B] font-bold mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
      
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[#0B132B]">My Timetable</h1>
        <p className="text-gray-500 mt-1">Stay on top of your classes, tests, and deadlines.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-xl font-bold text-[#0B132B] mb-6 flex items-center gap-2"><CalendarIcon size={20}/> This Week</h2>
        <div className="space-y-4">
          {events.map((event) => (
            <div key={event.id} className="flex flex-col md:flex-row md:items-center gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-white transition-colors">
              <div className="w-24 shrink-0 font-bold text-[#0B132B]">{event.date}</div>
              <div className="flex-grow border-l-4 border-[#D4AF37] pl-4">
                <h3 className="font-bold text-[#0B132B] text-lg">{event.title}</h3>
                <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><Clock size={14}/> {event.time}</p>
              </div>
              <div className="shrink-0">
                {event.type === 'exam' && <span className="text-xs font-bold px-3 py-1 bg-red-100 text-red-700 rounded-full flex items-center gap-1"><AlertCircle size={12}/> Exam</span>}
                {event.type === 'class' && <span className="text-xs font-bold px-3 py-1 bg-blue-100 text-blue-700 rounded-full flex items-center gap-1"><PlayCircle size={12}/> Live Class</span>}
                {event.type === 'homework' && <span className="text-xs font-bold px-3 py-1 bg-orange-100 text-orange-700 rounded-full">Deadline</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}