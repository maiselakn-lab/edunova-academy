"use client";

import { useState } from "react";
import PublicNavbar from '@/components/layout/PublicNavbar';
import { Plus, Trash2, CheckCircle2, Loader2, ArrowRight, PlusCircle, MinusCircle } from "lucide-react";

// Dynamic data for the form based on Education Level
const educationLevels = [
  { label: "Primary School", grades: ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7"] },
  { label: "High School", grades: ["Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"] },
  { label: "TVET College", grades: ["NCV L2", "NCV L3", "NCV L4", "N1", "N2", "N3", "N4", "N5", "N6"] },
  { label: "University", grades: ["1st Year", "2nd Year", "3rd Year", "Honours", "Masters", "PhD"] },
];

const subjectsByLevel: Record<string, string[]> = {
  "Primary School": ["Mathematics", "English HL", "Afrikaans FAL", "Natural Sciences", "Social Sciences", "Life Skills"],
  "High School": ["Mathematics", "Maths Literacy", "English HL", "Afrikaans FAL", "Physical Sciences", "Life Sciences", "Accounting", "Business Studies", "Geography", "History"],
  "TVET College": ["Mathematics", "Mathematical Literacy", "Engineering Science", "Industrial Electronics", "Financial Accounting", "Business Practice"],
  "University": ["Statistics", "Calculus", "Economics", "Financial Accounting", "Computer Science", "Research Methodology", "Psychology"]
};

export default function TutoringBookingPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Form State
  const [numLearners, setNumLearners] = useState(1);
  const [learners, setLearners] = useState([
    { name: "", level: "High School", grade: "Grade 8", subjects: ["Mathematics"] }
  ]);

  const handleAddLearner = () => {
    setLearners([...learners, { name: "", level: "High School", grade: "Grade 8", subjects: ["Mathematics"] }]);
    setNumLearners(numLearners + 1);
  };

  const handleRemoveLearner = (index: number) => {
    const newLearners = learners.filter((_, i) => i !== index);
    setLearners(newLearners);
    setNumLearners(newLearners.length);
  };

  const updateLearner = (index: number, field: string, value: any) => {
    const newLearners = [...learners];
    newLearners[index] = { ...newLearners[index], [field]: value };
    // If level changes, reset grade and subjects
    if (field === "level") {
      newLearners[index].grade = educationLevels.find(l => l.label === value)?.grades[0] || "";
      newLearners[index].subjects = [];
    }
    setLearners(newLearners);
  };

  const toggleSubject = (learnerIndex: number, subject: string) => {
    const newLearners = [...learners];
    const currentSubjects = newLearners[learnerIndex].subjects;
    if (currentSubjects.includes(subject)) {
      newLearners[learnerIndex].subjects = currentSubjects.filter(s => s !== subject);
    } else {
      newLearners[learnerIndex].subjects = [...currentSubjects, subject];
    }
    setLearners(newLearners);
  };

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
      <div className="flex flex-col min-h-screen bg-brand-grey">
        <PublicNavbar />
        <div className="flex-grow flex items-center justify-center p-4">
          <div className="bg-white p-12 rounded-2xl shadow-xl max-w-md w-full text-center border-t-8 border-brand-gold">
            <CheckCircle2 size={64} className="text-brand-gold mx-auto mb-6" />
            <h1 className="text-3xl font-serif font-bold text-brand-navy mb-2">Enquiry Sent!</h1>
            <p className="text-gray-600 mb-8">We have received your tutoring request. Our academic team will contact you within 24 hours to arrange the schedule.</p>
            <a href="/" className="inline-block bg-brand-navy text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors">Return to Home</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-brand-grey">
      <PublicNavbar />
      
      {/* Hero */}
      <section className="bg-brand-navy py-16 text-white">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">Online tutoring</h1>
          <p className="text-xl text-gray-200 max-w-2xl">Personal support for learners who want to catch up, keep up or get ahead.</p>
        </div>
      </section>

      {/* Exact Layout Match */}
      <section className="py-12 bg-brand-grey flex-grow">
        <div className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <h3 className="font-bold text-brand-navy text-lg mb-1">Individual lessons</h3>
              <p className="text-gray-600 text-sm">One-on-one sessions focused on your child's needs.</p>
            </div>
            <div className="bg-white p-6 rounded-xl border border-gray-200">
              <h3 className="font-bold text-brand-navy text-lg mb-1">Group lessons</h3>
              <p className="text-gray-600 text-sm">Small-group sessions for shared topics and exam revision.</p>
            </div>
          </div>

          {/* The Yellow Block (Now Deep Navy/Gold themed) */}
          <div className="bg-brand-gold rounded-3xl p-6 md:p-10 shadow-lg">
            
            <h2 className="text-2xl font-bold text-brand-navy mb-4">Book a lesson</h2>
            
            <div className="text-brand-navy font-medium mb-6">
              <p className="mb-2 text-lg">Individual lessons: R100 for 45 minutes or R130 for one hour, per subject</p>
              <p className="text-sm opacity-90 mb-2">A minimum of one lesson per week is required for each subject, plus purchase of at least the corresponding Success Pack for that subject.</p>
              <p className="text-sm opacity-90 mb-4">Two subjects cost R200 per week for 45-minute lessons or R260 per week for one-hour lessons, plus a separate matching Success Pack for each subject. Packs are charged separately.</p>
              
              <button className="bg-brand-navy text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-900 mb-6 shadow-md">
                See available times & book now
              </button>
              
              <p className="font-bold">Or send us an enquiry:</p>
              <p className="text-sm opacity-90">Tell us what your child needs and we'll get back to you to arrange a time.</p>
            </div>

            {/* White Form Container inside the Yellow Block */}
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
              
              {/* Parent Details */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Parent / guardian name</label>
                  <input required type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
                  <input required type="email" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Phone / WhatsApp</label>
                  <input required type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Number of learners</label>
                  <select value={numLearners} onChange={(e) => setNumLearners(Number(e.target.value))} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white">
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </div>
              </div>

              {/* Dynamic Learners Loop */}
              {learners.map((learner, index) => (
                <div key={index} className="border border-gray-200 rounded-2xl p-6 mb-6 relative bg-gray-50/50">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-brand-navy">Learner {index + 1}</h3>
                    {index > 0 && (
                      <button type="button" onClick={() => handleRemoveLearner(index)} className="text-red-500 hover:text-red-700"><Trash2 size={18} /></button>
                    )}
                  </div>
                  
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Learner's name</label>
                      <input required type="text" value={learner.name} onChange={(e) => updateLearner(index, 'name', e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Education Level</label>
                      <select value={learner.level} onChange={(e) => updateLearner(index, 'level', e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white font-medium">
                        {educationLevels.map(level => (
                          <option key={level.label} value={level.label}>{level.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Grade / Year</label>
                      <select value={learner.grade} onChange={(e) => updateLearner(index, 'grade', e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white font-medium">
                        {educationLevels.find(l => l.label === learner.level)?.grades.map(grade => (
                          <option key={grade} value={grade}>{grade}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mb-4">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Subjects (choose one or more)</label>
                    <div className="flex flex-wrap gap-2">
                      {subjectsByLevel[learner.level]?.map((sub) => (
                        <button 
                          type="button" 
                          key={sub} 
                          onClick={() => toggleSubject(index, sub)}
                          className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${learner.subjects.includes(sub) ? 'bg-brand-navy text-white border-brand-navy' : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'}`}
                        >
                          {sub}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                     <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Curriculum</label>
                      <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white">
                        <option>CAPS</option>
                        <option>IEB</option>
                        <option>Cambridge</option>
                        <option>NATED / NCV</option>
                        <option>University Syllabus</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-2">Lesson type</label>
                      <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white">
                        <option>Individual</option>
                        <option>Group</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-gray-200 pt-4">
                    <h4 className="font-bold text-brand-navy mb-2">Weekly hours & preferred times</h4>
                    <p className="text-xs text-gray-500 mb-4">South African time. Preferred times are requests, not confirmed bookings.</p>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                       <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Tutoring hours per week</label>
                        <input type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" placeholder="e.g., 2 hours" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Individual lesson length</label>
                        <select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white">
                          <option>60 minutes — R130 per lesson</option>
                          <option>45 minutes — R100 per lesson</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <button type="button" onClick={handleAddLearner} className="text-sm font-bold text-brand-navy flex items-center gap-1 hover:underline mb-8">
                <PlusCircle size={16} /> Add preferred time
              </button>

              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">Anything else we should know? (optional)</label>
                <textarea className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none h-24"></textarea>
              </div>

              <button disabled={isSubmitting} type="submit" className="w-full md:w-auto bg-brand-navy text-white px-10 py-3 rounded-xl font-bold text-lg hover:bg-blue-900 transition-colors flex justify-center items-center gap-2 shadow-md">
                {isSubmitting ? <><Loader2 className="animate-spin" /> Sending...</> : "Send enquiry"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}