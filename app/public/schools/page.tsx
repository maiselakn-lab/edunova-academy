"use client";

import { useState } from "react";
import { Building2, CheckCircle2, Loader2 } from "lucide-react";

export default function SchoolEnquiryPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
    }, 1500);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
        <div className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full text-center border-t-8 border-[#0B132B]">
          <CheckCircle2 size={64} className="text-[#0B132B] mx-auto mb-6" />
          <h1 className="text-3xl font-serif font-bold text-[#0B132B] mb-2">Enquiry Prepared!</h1>
          <p className="text-gray-600 mb-6">Thank you for your interest in EduNova for your school. Our institutional team will review your requirements and contact you shortly.</p>
          <a href="/" className="inline-block bg-[#0B132B] text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors">Return to Home</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] py-16 px-4 font-sans">
      <div className="max-w-4xl mx-auto">
        
        <div className="mb-10">
          <p className="text-teal-600 font-bold tracking-wider text-sm mb-2 uppercase">For the whole classroom</p>
          <h1 className="text-4xl font-serif font-bold text-[#0B132B] mb-4">Your Pupil for Schools</h1>
          <p className="text-gray-500 text-lg max-w-2xl">Tell us what your school needs. Let's discuss resources for your grades, subjects and classrooms.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Left Info Panel */}
          <div>
            <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm mb-6">
              <Building2 size={40} className="text-teal-600 mb-4" />
              <h2 className="text-xl font-bold text-[#0B132B] mb-3">A conversation about your school</h2>
              <p className="text-gray-600 mb-4 leading-relaxed">Share your learner numbers, curriculum and resource needs. School pricing and permission to share materials across classes are agreed in writing.</p>
              <p className="text-sm text-gray-400">Preparing this enquiry does not place an order or create a licence.</p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">School name</label>
                  <input required type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Your name</label>
                  <input required type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
                  <input required type="email" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Phone / WhatsApp</label>
                  <input required type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Grades</label>
                  <input required type="text" placeholder="e.g., Grade 4 - 7" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Approximate learner count</label>
                  <input required type="text" placeholder="e.g., 350" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Curriculum</label>
                <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none bg-white">
                  <option>CAPS</option>
                  <option>IEB</option>
                  <option>Cambridge</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">What materials do you need?</label>
                <textarea required className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none h-24"></textarea>
              </div>

              <button disabled={isSubmitting} type="submit" className="w-full bg-[#0B132B] text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-900 transition-colors flex justify-center items-center gap-2 mt-4 shadow-lg">
                {isSubmitting ? <><Loader2 className="animate-spin" /> Preparing...</> : "Prepare school enquiry"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}