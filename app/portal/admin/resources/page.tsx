"use client";

import { useState } from "react";
import { BookMarked, Upload, Loader2, CheckCircle2, ArrowLeft } from "lucide-react";
import Link from "next/link"; // Added Link

export default function AdminResourcesPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    subject: "Mathematics",
    grade: "Grade 11",
    category: "Study Notes",
    file_url: ""
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setSuccess(false);

    try {
      // FIXED: Using the correct token key from your auth system
      const token = localStorage.getItem("edunova_token"); 
      const response = await fetch("https://edunova-academy-qkk5.onrender.com/api/admin/resources", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setSuccess(true);
        setFormData({ ...formData, title: "", description: "", file_url: "" }); // reset
      } else {
        alert("Failed to upload resource. Check your permissions.");
      }
    } catch (error) {
      console.error(error);
      alert("Network error.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      
      {/* BACK BUTTON ADDED */}
      <Link href="/portal/admin" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0B132B] transition-colors mb-6 text-sm font-bold">
        <ArrowLeft size={16} /> Back to Command Center
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#0B132B] flex items-center gap-3">
          <BookMarked className="text-[#D4AF37]" /> Admin Resource Uploader
        </h1>
        <p className="text-gray-500 mt-2">Publish study notes, past papers, videos, and workbooks to the Learner Portal.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-700 rounded-xl flex items-center gap-2">
            <CheckCircle2 size={20} /> Resource successfully published to learners!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Title</label>
              <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B132B] outline-none" placeholder="e.g., Calculus Masterclass" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Subject</label>
              <input required type="text" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B132B] outline-none" placeholder="e.g., Mathematics" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Grade</label>
              <input required type="text" value={formData.grade} onChange={e => setFormData({...formData, grade: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B132B] outline-none" placeholder="e.g., Grade 11" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
              <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B132B] outline-none bg-white">
                <option>Study Notes</option>
                <option>Past Papers</option>
                <option>Question Papers</option>
                <option>Workbooks</option>
                <option>Video Lessons</option> {/* ADDED VIDEO LESSONS */}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
            <textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B132B] outline-none h-24" placeholder="Brief description of what is inside..." />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">File or Video URL</label>
            <input required type="url" value={formData.file_url} onChange={e => setFormData({...formData, file_url: e.target.value})} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B132B] outline-none" placeholder="https://example.com/notes.pdf or YouTube Link" />
            <p className="text-xs text-gray-400 mt-1">Paste a Google Drive link, Dropbox link, direct PDF URL, or a YouTube video link.</p>
          </div>

          <button disabled={isLoading} type="submit" className="w-full bg-[#0B132B] text-white py-4 rounded-xl font-bold hover:bg-blue-900 transition-colors flex justify-center items-center gap-2 shadow-md">
            {isLoading ? <><Loader2 className="animate-spin" /> Publishing...</> : <><Upload size={20} /> Publish Resource</>}
          </button>
        </form>
      </div>
    </div>
  );
}