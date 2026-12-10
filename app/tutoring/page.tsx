"use client";

import { useState } from "react";
import { Plus, Trash2, CheckCircle2, Loader2 } from "lucide-react";

export default function TutoringBookingPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [numLearners, setNumLearners] = useState(1);
  
  // We store dynamic learners in an array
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
    
    // In a real scenario, you would extract the parent details from the form
    // and send it to the backend via fetch. For now, we simulate success.
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
    }, 1500);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white p-10 rounded-2xl shadow-xl max-w-md w-full text-center border-t-8 border-green-500">
          <CheckCircle2 size={64} className="text-green-500 mx-auto mb-6" />
          <h1 className="text-3xl font-serif font-bold text-[#0B132B] mb-2">Enquiry Sent!</h1>
          <p className="text-gray-600 mb-6">We have received your tutoring request. Our academic team will contact you within 24 hours to arrange the schedule and payment.</p>
          <a href="/" className="inline-block bg-[#0B132B] text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors">Return to Home</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 font-sans">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="mb-10">
          <p className="text-brand-royal font-bold tracking-wider text-sm mb-2 uppercase">Tutoring</p>
          <h1 className="text-4xl font-serif font-bold text-[#0B132B] mb-2">Online tutoring</h1>
          <p className="text-gray-500 text-lg">Personal support for learners who want to catch up, keep up or get ahead.</p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-[#0B132B] text-lg mb-2">Individual lessons</h3>
            <p className="text-gray-600 text-sm">One-on-one sessions focused on your child's needs.</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
            <h3 className="font-bold text-[#0B132B] text-lg mb-2">Group lessons</h3>
            <p className="text-gray-600 text-sm">Small-group sessions for shared topics and exam revision.</p>
          </div>
        </div>

        {/* Main Yellow Form Area */}
        <div className="bg-[#F5A623] rounded-3xl p-6 md:p-10 shadow-lg">
          <h2 className="text-2xl font-bold text-[#0B132B] mb-4">Book a lesson</h2>
          <div className="text-[#0B132B] font-medium mb-6">
            <p className="mb-2">Individual lessons: R100 for 45 minutes or R130 for one hour, per subject.</p>
            <p className="text-sm opacity-80 mb-4">A minimum of one lesson per week is required for each subject, plus purchase of at least the corresponding Success Pack for that subject.</p>
            <button className="bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-900 mb-4">See available times & book now</button>
            <p>Or send us an enquiry:<br/><span className="text-sm opacity-80">Tell us what your child needs and we'll get back to you to arrange a time.</span></p>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
            
            {/* Parent Details */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Parent / guardian name</label>
                <input required type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
                <input required type="email" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Phone / WhatsApp</label>
                <input required type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Number of learners</label>
                <select value={numLearners} onChange={(e) => setNumLearners(Number(e.target.value))} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none bg-white">
                  <option value={1}>1</option>
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                </select>
              </div>
            </div>

            {/* Dynamic Learners Section */}
            {learners.map((learner, index) => (
              <div key={index} className="border border-gray-200 rounded-2xl p-6 mb-6 relative bg-gray-50">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-[#0B132B]">Learner {index + 1}</h3>
                  {index > 0 && (
                    <button type="button" onClick={() => handleRemoveLearner(index)} className="text-red-500 hover:text-red-700"><Trash2 size={18} /></button>
                  )}
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Learner's name</label>
                    <input required type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Grade</label>
                    <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none bg-white">
                      <option>Grade 8</option>
                      <option>Grade 9</option>
                      <option>Grade 10</option>
                      <option>Grade 11</option>
                      <option>Grade 12</option>
                    </select>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Subjects (choose one or more)</label>
                  <div className="flex flex-wrap gap-2">
                    {["English Home Language", "Mathematics", "Natural Sciences", "Social Sciences", "Economic Management Sciences", "Life Orientation"].map((sub) => (
                      <button type="button" key={sub} className={`px-4 py-2 rounded-full text-sm font-bold border ${learner.subjects.includes(sub) ? 'bg-[#0B132B] text-white border-[#0B132B]' : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'}`}>{sub}</button>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                   <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Curriculum</label>
                    <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none bg-white">
                      <option>CAPS</option>
                      <option>IEB</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Lesson type</label>
                    <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none bg-white">
                      <option>Individual</option>
                      <option>Group</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 border-t border-gray-200 pt-4">
                  <h4 className="font-bold text-[#0B132B] mb-2">Weekly hours & preferred times</h4>
                  <p className="text-xs text-gray-500 mb-4">South African time. Preferred times are requests, not confirmed bookings.</p>
                  
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                     <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Tutoring hours per week</label>
                      <input type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none" placeholder="e.g., 2 hours" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Individual lesson length</label>
                      <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none bg-white">
                        <option>60 minutes — R130 per lesson</option>
                        <option>45 minutes — R100 per lesson</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <button type="button" onClick={handleAddLearner} className="text-sm font-bold text-blue-600 flex items-center gap-1 hover:underline mb-8">
              <Plus size={16} /> Add another learner
            </button>

            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-2">Anything else we should know? (optional)</label>
              <textarea className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none h-24"></textarea>
            </div>

            <button disabled={isSubmitting} type="submit" className="w-full bg-[#0B132B] text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-900 transition-colors flex justify-center items-center gap-2">
              {isSubmitting ? <><Loader2 className="animate-spin" /> Sending...</> : "Send enquiry"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}