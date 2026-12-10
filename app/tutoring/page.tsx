"use client";

import { useState } from "react";
import PublicNavbar from '@/components/layout/PublicNavbar';
import { Plus, Trash2, CheckCircle2, Loader2, ArrowRight, ArrowLeft } from "lucide-react";

export default function TutoringBookingPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [numLearners, setNumLearners] = useState(1);
  const [learners, setLearners] = useState([{ name: "", grade: "Grade 8", subjects: ["Mathematics"] }]);

  const handleAddLearner = () => {
    setLearners([...learners, { name: "", grade: "Grade 8", subjects: ["Mathematics"] }]);
    setNumLearners(numLearners + 1);
  };

  const handleRemoveLearner = (index: number) => {
    const newLearners = learners.filter((_, i) => i !== index);
    setLearners(newLearners);
    setNumLearners(newLearners.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
    }, 1500);
  };

  return (
    <div className="flex flex-col min-h-screen bg-brand-grey">
      <PublicNavbar />
      
      <section className="bg-brand-navy py-24 text-white relative overflow-hidden">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 relative z-10">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">Online tutoring</h1>
          <p className="text-xl text-gray-200 max-w-2xl">Personal support for learners who want to catch up, keep up or get ahead.</p>
        </div>
      </section>

      <section className="py-16 bg-brand-grey">
        <div className="max-w-[1000px] mx-auto px-6 sm:px-12 lg:px-16">
          
          {success ? (
            <div className="bg-white p-12 rounded-2xl shadow-xl text-center border-t-8 border-brand-navy">
              <CheckCircle2 size={64} className="text-brand-navy mx-auto mb-6" />
              <h1 className="text-3xl font-serif font-bold text-brand-navy mb-4">Enquiry Sent!</h1>
              <p className="text-gray-600 mb-8 text-lg">We have received your tutoring request. Our academic team will contact you within 24 hours to arrange the schedule and payment.</p>
              <a href="/" className="bg-brand-navy text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors shadow-lg inline-flex items-center gap-2">Return to Home <ArrowRight size={18} /></a>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 md:p-12">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-serif font-bold text-brand-navy mb-2">Book a lesson</h2>
                <p className="text-gray-500">Tell us what your child needs and we'll get back to you to arrange a time.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Parent / guardian name</label>
                    <input required type="text" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-navy outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Email</label>
                    <input required type="email" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-navy outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Phone / WhatsApp</label>
                    <input required type="text" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-navy outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Number of learners</label>
                    <select value={numLearners} onChange={(e) => setNumLearners(Number(e.target.value))} className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-navy outline-none bg-white">
                      <option value={1}>1</option>
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                    </select>
                  </div>
                </div>

                {learners.map((learner, index) => (
                  <div key={index} className="border border-gray-200 rounded-xl p-6 relative bg-brand-grey">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-bold text-brand-navy">Learner {index + 1}</h3>
                      {index > 0 && (
                        <button type="button" onClick={() => handleRemoveLearner(index)} className="text-red-500 hover:text-red-700"><Trash2 size={18} /></button>
                      )}
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-brand-navy mb-2">Learner's name</label>
                        <input required type="text" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-navy outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-brand-navy mb-2">Grade</label>
                        <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-navy outline-none bg-white">
                          <option>Grade 8</option>
                          <option>Grade 9</option>
                          <option>Grade 10</option>
                          <option>Grade 11</option>
                          <option>Grade 12</option>
                        </select>
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="block text-sm font-bold text-brand-navy mb-2">Subjects (choose one or more)</label>
                      <div className="flex flex-wrap gap-2">
                        {["English Home Language", "Mathematics", "Natural Sciences", "Social Sciences", "Economic Management Sciences", "Life Orientation"].map((sub) => (
                          <button type="button" key={sub} className={`px-4 py-2 rounded-full text-sm font-bold border ${learner.subjects.includes(sub) ? 'bg-brand-navy text-white border-brand-navy' : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'}`}>{sub}</button>
                        ))}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-brand-navy mb-2">Curriculum</label>
                        <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-navy outline-none bg-white">
                          <option>CAPS</option>
                          <option>IEB</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-brand-navy mb-2">Lesson type</label>
                        <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-navy outline-none bg-white">
                          <option>Individual</option>
                          <option>Group</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}

                <button type="button" onClick={handleAddLearner} className="text-sm font-bold text-brand-navy flex items-center gap-1 hover:underline">
                  <Plus size={16} /> Add another learner
                </button>

                <div>
                  <label className="block text-sm font-bold text-brand-navy mb-2">Anything else we should know? (optional)</label>
                  <textarea className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-navy outline-none h-24"></textarea>
                </div>

                <button disabled={isSubmitting} type="submit" className="w-full bg-brand-navy text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-900 transition-colors flex justify-center items-center gap-2 shadow-lg disabled:opacity-70">
                  {isSubmitting ? <><Loader2 className="animate-spin" /> Sending...</> : "Send enquiry"}
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}