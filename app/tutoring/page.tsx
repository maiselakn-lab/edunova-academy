"use client";

import { useState } from "react";
import Link from "next/link";
import PublicNavbar from '@/components/layout/PublicNavbar';
import { 
  Plus, Trash2, CheckCircle2, Loader2, ArrowRight, 
  PlusCircle, GraduationCap, Check, ShieldCheck, Star, FileText, Sparkles
} from "lucide-react";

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

// --- NEW DATA FOR THE REPLICATED SECTIONS ---
const pricingPlans = [
  { name: "Starter", price: "R 199,99", features: ["1 lesson", "1 subject", "1 Hour Long", "1-on-1 via Teams"], popular: false, value: false },
  { name: "Standard", price: "R 549,99", features: ["3 lessons", "3 subjects", "1 Hour Long", "1-on-1 via Teams"], popular: true, value: false },
  { name: "Value", price: "R 899,99", features: ["5 lessons", "5 subjects", "1 Hour Long", "1-on-1 via Teams"], popular: false, value: false },
  { name: "Ultimate", price: "R 1 749,99", features: ["10 lessons", "10 subjects", "1 Hour Long", "1-on-1 via Teams"], popular: false, value: true },
];

const tutors = [
  { name: "Nthatọ Matseke", uni: "First Year University", subjects: ["English", "Life Sciences", "History"], bio: "Passionate tutor that learns alongside my students" },
  { name: "Haneefah Kenny", uni: "Honours", subjects: ["Mathematics"], bio: "Aiming to help you understand and have fun while learning." },
  { name: "Pia Govender", uni: "3rd Year", subjects: ["Business Accounting (BAC) 300", "Financial Management (FBS) 320", "Internal Auditing (IAU) 200"], bio: "UP BCom Student | Peer Tutor" },
  { name: "Maseeha Haffejee", uni: "2nd Year", subjects: ["Mathematics", "Afrikaans FAL", "Physical Sciences"], bio: "University student with a passion to help others achieve their goals" },
];

const steps = [
  { num: "01", title: "Chat with an Expert", desc: "Tell us your subject, goals and curriculum." },
  { num: "02", title: "Get matched", desc: "We pair you with the right tutor for you." },
  { num: "03", title: "Book your lessons", desc: "Pick times that suit you and start learning." },
];

const features = [
  { icon: <GraduationCap size={28} />, title: "Tutors who just aced these exams", desc: "Every tutor is a current university student who recently excelled in the exact curriculum you're studying — and is vetted before going live." },
  { icon: <span className="font-bold text-2xl">ZA</span>, title: "Built for South Africa", desc: "Full support for DBE/NSC, IEB and Cambridge across every grade and major subject." },
  { icon: <Star size={28} />, title: "Affordable, flexible plans", desc: "Transparent pricing in ZAR, discounted trial lessons, and plans that scale to how much support you need." },
  { icon: <FileText size={28} />, title: "Exam-focused", desc: "Sessions built around past papers and the topics that carry the most marks, so your time turns into results." },
];

const faqs = [
  { q: "How much does online tutoring cost?", a: "Plans start from R199.99 for a single lesson and scale up to R1,749.99 for a 10-lesson pack. Discounted trial lessons are also available." },
  { q: "What subjects and grades do you tutor?", a: "We cover all major subjects from Primary School (Grades 1-7) through to University level, across DBE/NSC, IEB, and Cambridge curricula." },
  { q: "Are sessions online or in person?", a: "All sessions are 1-on-1 and conducted online via Microsoft Teams. This allows you to learn from the comfort of your home." },
  { q: "Who are the tutors?", a: "Our tutors are top-performing university students and graduates who have recently excelled in the subjects they teach. They are thoroughly vetted before joining." },
  { q: "Do you support IEB, DBE and Cambridge?", a: "Yes, we provide full support for the DBE/NSC, IEB, and Cambridge curricula." },
  { q: "Can you help with matric and exam preparation?", a: "Absolutely. Our sessions are heavily focused on exam techniques, past paper drilling, and mastering high-mark topics." },
];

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
      <section className="bg-brand-navy py-16 text-white text-center">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">Online Tutoring</h1>
          <p className="text-xl text-gray-200 max-w-2xl mx-auto">Personal support for learners who want to catch up, keep up or get ahead.</p>
        </div>
      </section>

      {/* --- NEW SECTIONS START HERE --- */}

      {/* Pricing */}
      <section className="py-20 bg-white">
        <div className="max-w-[1200px] mx-auto px-6 text-center">
          <p className="text-brand-royal font-bold tracking-wider text-sm mb-2">PRICING</p>
          <h2 className="text-4xl font-bold text-brand-navy mb-4">Choose your plan</h2>
          <p className="text-gray-500 mb-12 max-w-xl mx-auto">Qualified educators · Flexible scheduling · Personalized approach</p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pricingPlans.map((plan) => (
              <div key={plan.name} className={`relative bg-white p-8 rounded-3xl border-2 flex flex-col text-left ${plan.popular ? 'border-green-500' : plan.value ? 'border-purple-500' : 'border-gray-100'}`}>
                {plan.popular && <span className="absolute -top-3 left-8 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">POPULAR</span>}
                {plan.value && <span className="absolute -top-3 left-8 bg-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full">BEST VALUE</span>}
                <h3 className={`font-bold mb-2 ${plan.popular ? 'text-green-600' : plan.value ? 'text-purple-600' : 'text-brand-royal'}`}>{plan.name}</h3>
                <p className="text-3xl font-bold text-brand-navy mb-6">{plan.price}</p>
                <ul className="space-y-3 mb-8 flex-grow">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                      <Check size={16} className="text-green-500 shrink-0"/> {f}
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-3 rounded-xl font-bold text-sm transition-colors ${plan.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-gray-300 text-brand-navy hover:bg-gray-50'}`}>
                  Choose {plan.name}
                </button>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-8">Prices in ZAR. Trial lessons available at discounted rates · Group sessions priced on request.</p>
        </div>
      </section>

      {/* Verified Tutors */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-[1400px] mx-auto px-6 text-center">
          <p className="text-brand-royal font-bold tracking-wider text-sm mb-2">REAL, VERIFIED TUTORS</p>
          <h2 className="text-4xl font-bold text-brand-navy mb-4">The people you'll actually learn from</h2>
          <p className="text-gray-500 mb-12 max-w-2xl mx-auto">Top students and graduates across every curriculum and level — from primary school to university modules.</p>
          
          <div className="flex overflow-x-auto gap-6 pb-8 text-left">
            {tutors.map((tutor) => (
              <div key={tutor.name} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm min-w-[300px] max-w-[350px] shrink-0">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div>
                    <h3 className="font-bold text-brand-navy">{tutor.name}</h3>
                    <p className="text-xs text-brand-royal font-bold flex items-center gap-1"><Check size={12}/> Verified tutor</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-4 h-10 overflow-hidden">{tutor.bio}</p>
                <div className="flex flex-wrap gap-1 mb-4">
                  {tutor.subjects.map(s => <span key={s} className="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-1 rounded">{s}</span>)}
                </div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{tutor.uni}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="py-20 bg-white">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="bg-blue-600 rounded-3xl p-12 text-center text-white">
            <h2 className="text-3xl font-bold mb-2">Why Choose Our Tutoring?</h2>
            <p className="text-blue-100 mb-10">From first chat to first lesson — usually the same day.</p>
            <div className="grid md:grid-cols-3 gap-6 text-left">
              {steps.map(s => (
                <div key={s.num} className="bg-white/10 p-6 rounded-2xl border border-white/20">
                  <p className="text-4xl font-bold text-white/50 mb-2">{s.num}</p>
                  <h3 className="font-bold text-lg mb-1">{s.title}</h3>
                  <p className="text-sm text-blue-100">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-brand-royal font-bold tracking-wider text-sm mb-2">WHY EDUNOVA</p>
            <h2 className="text-4xl font-bold text-brand-navy">Tutoring that turns into results</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {features.map(f => (
              <div key={f.title} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <div className="text-brand-navy mb-4">{f.icon}</div>
                <h3 className="font-bold text-brand-navy mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subjects */}
      <section className="py-20 bg-white">
        <div className="max-w-[1200px] mx-auto px-6 text-center">
          <p className="text-brand-royal font-bold tracking-wider text-sm mb-2">SUBJECTS & LEVELS</p>
          <h2 className="text-4xl font-bold text-brand-navy mb-4">Tutoring for every subject and grade</h2>
          <p className="text-gray-500 mb-12 max-w-2xl mx-auto">From primary school through university — all years — across DBE, IEB and Cambridge.</p>
          <div className="grid md:grid-cols-3 gap-6 text-left mb-12">
            <div className="bg-gray-50 p-6 rounded-2xl">
              <h3 className="font-bold text-brand-navy mb-2">Primary (Grade 1–7)</h3>
              <p className="text-sm text-gray-500">Build strong foundations in maths, reading and core subjects with patient, encouraging tutors.</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-2xl">
              <h3 className="font-bold text-brand-navy mb-2">High School (Grade 8–12)</h3>
              <p className="text-sm text-gray-500">Subject mastery, exam and matric preparation across DBE, IEB and Cambridge — including past-paper drilling.</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-2xl">
              <h3 className="font-bold text-brand-navy mb-2">University (all years)</h3>
              <p className="text-sm text-gray-500">From the school-to-university jump through senior undergraduate modules — matched with a tutor who's excelled in your exact courses.</p>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-2 max-w-3xl mx-auto">
            {["Mathematics", "Mathematical Literacy", "Physical Sciences", "Life Sciences", "Accounting", "Economics", "Business Studies", "English", "Afrikaans", "Geography", "History", "Computer Science & IT"].map(sub => (
              <span key={sub} className="bg-blue-50 text-blue-700 font-bold text-sm px-4 py-2 rounded-full">{sub}</span>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-[800px] mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-brand-royal font-bold tracking-wider text-sm mb-2">FAQ</p>
            <h2 className="text-4xl font-bold text-brand-navy">Online tutoring — FAQ</h2>
          </div>
          <div className="space-y-2">
            {faqs.map((faq, i) => (
              <details key={i} className="group bg-white rounded-xl border border-gray-200 p-4">
                <summary className="font-bold text-brand-navy cursor-pointer flex justify-between items-center list-none">
                  {faq.q}
                  <PlusCircle size={18} className="text-brand-royal group-open:rotate-45 transition-transform" />
                </summary>
                <p className="text-sm text-gray-600 mt-4">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* --- YOUR EXISTING BOOKING FORM CONTINUES HERE --- */}

      {/* Existing Form Section (Kept Exactly As Is) */}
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

          {/* The Yellow Block */}
          <div className="bg-brand-gold rounded-3xl p-6 md:p-10 shadow-lg">
            <h2 className="text-2xl font-bold text-brand-navy mb-4">Book a lesson</h2>
            <div className="text-brand-navy font-medium mb-6">
              <p className="mb-2 text-lg">Individual lessons: R100 for 45 minutes or R130 for one hour, per subject</p>
              <p className="text-sm opacity-90 mb-2">A minimum of one lesson per week is required for each subject, plus purchase of at least the corresponding Success Pack for that subject.</p>
              <p className="text-sm opacity-90 mb-4">Two subjects cost R200 per week for 45-minute lessons or R260 per week for one-hour lessons, plus a separate matching Success Pack for each subject. Packs are charged separately.</p>
              <button className="bg-brand-navy text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-900 mb-6 shadow-md">See available times & book now</button>
              <p className="font-bold">Or send us an enquiry:</p>
              <p className="text-sm opacity-90">Tell us what your child needs and we'll get back to you to arrange a time.</p>
            </div>

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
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
                    <option value={1}>1</option><option value={2}>2</option><option value={3}>3</option>
                  </select>
                </div>
              </div>

              {learners.map((learner, index) => (
                <div key={index} className="border border-gray-200 rounded-2xl p-6 mb-6 relative bg-gray-50/50">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-brand-navy">Learner {index + 1}</h3>
                    {index > 0 && <button type="button" onClick={() => handleRemoveLearner(index)} className="text-red-500 hover:text-red-700"><Trash2 size={18} /></button>}
                  </div>
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div><label className="block text-sm font-bold text-gray-700 mb-2">Learner's name</label><input required type="text" value={learner.name} onChange={(e) => updateLearner(index, 'name', e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" /></div>
                    <div><label className="block text-sm font-bold text-gray-700 mb-2">Education Level</label><select value={learner.level} onChange={(e) => updateLearner(index, 'level', e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white font-medium">{educationLevels.map(level => <option key={level.label} value={level.label}>{level.label}</option>)}</select></div>
                    <div><label className="block text-sm font-bold text-gray-700 mb-2">Grade / Year</label><select value={learner.grade} onChange={(e) => updateLearner(index, 'grade', e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white font-medium">{educationLevels.find(l => l.label === learner.level)?.grades.map(grade => <option key={grade} value={grade}>{grade}</option>)}</select></div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-bold text-gray-700 mb-2">Subjects (choose one or more)</label>
                    <div className="flex flex-wrap gap-2">
                      {subjectsByLevel[learner.level]?.map((sub) => (
                        <button type="button" key={sub} onClick={() => toggleSubject(index, sub)} className={`px-4 py-2 rounded-full text-sm font-bold border transition-colors ${learner.subjects.includes(sub) ? 'bg-brand-navy text-white border-brand-navy' : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'}`}>{sub}</button>
                      ))}
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                     <div><label className="block text-sm font-bold text-gray-700 mb-2">Curriculum</label><select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white"><option>CAPS</option><option>IEB</option><option>Cambridge</option><option>NATED / NCV</option><option>University Syllabus</option></select></div>
                    <div><label className="block text-sm font-bold text-gray-700 mb-2">Lesson type</label><select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white"><option>Individual</option><option>Group</option></select></div>
                  </div>
                  <div className="mt-6 border-t border-gray-200 pt-4">
                    <h4 className="font-bold text-brand-navy mb-2">Weekly hours & preferred times</h4>
                    <p className="text-xs text-gray-500 mb-4">South African time. Preferred times are requests, not confirmed bookings.</p>
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                       <div><label className="block text-sm font-bold text-gray-700 mb-2">Tutoring hours per week</label><input type="text" className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" placeholder="e.g., 2 hours" /></div>
                      <div><label className="block text-sm font-bold text-gray-700 mb-2">Individual lesson length</label><select className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white"><option>60 minutes — R130 per lesson</option><option>45 minutes — R100 per lesson</option></select></div>
                    </div>
                  </div>
                </div>
              ))}
              <button type="button" onClick={handleAddLearner} className="text-sm font-bold text-brand-navy flex items-center gap-1 hover:underline mb-8"><PlusCircle size={16} /> Add preferred time</button>
              <div className="mb-6"><label className="block text-sm font-bold text-gray-700 mb-2">Anything else we should know? (optional)</label><textarea className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none h-24"></textarea></div>
              <button disabled={isSubmitting} type="submit" className="w-full md:w-auto bg-brand-navy text-white px-10 py-3 rounded-xl font-bold text-lg hover:bg-blue-900 transition-colors flex justify-center items-center gap-2 shadow-md">{isSubmitting ? <><Loader2 className="animate-spin" /> Sending...</> : "Send enquiry"}</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}