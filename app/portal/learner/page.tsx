"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Home, BookOpen, Calendar, FileText, Settings, LogOut,
  Bell, Menu, PlayCircle, Star, Award, Target, ArrowRight,
  Users, BookMarked, Upload, CheckCircle2, Copy, Check,
  Sparkles, PenTool, Video, Puzzle, TrendingUp, Layers,
  Eraser, Send, GraduationCap, Clock, ShieldCheck, X, HelpCircle
} from "lucide-react";

const SA_LANGUAGES = ["English","Afrikaans","isiZulu","isiXhosa","Sepedi","Setswana","Sesotho","Xitsonga","siSwati","Tshivenda","isiNdebele"];

const GRADES = [
  { label: "Grade R", phase: "Foundation Phase (Grades R–3)" },
  { label: "Grade 1", phase: "Foundation Phase (Grades R–3)" },
  { label: "Grade 2", phase: "Foundation Phase (Grades R–3)" },
  { label: "Grade 3", phase: "Foundation Phase (Grades R–3)" },
  { label: "Grade 4", phase: "Intermediate Phase (Grades 4–6)" },
  { label: "Grade 5", phase: "Intermediate Phase (Grades 4–6)" },
  { label: "Grade 6", phase: "Intermediate Phase (Grades 4–6)" },
  { label: "Grade 7", phase: "Senior Phase (Grades 7–9)" },
  { label: "Grade 8", phase: "Senior Phase (Grades 7–9)" },
  { label: "Grade 9", phase: "Senior Phase (Grades 7–9)" },
  { label: "Grade 10", phase: "FET Phase (Grades 10–12)" },
  { label: "Grade 11", phase: "FET Phase (Grades 10–12)" },
  { label: "Grade 12", phase: "FET Phase (Grades 10–12)" },
];

const SUBJECTS_BY_PHASE: Record<string, { name: string; modules: string[] }[]> = {
  "Foundation Phase (Grades R–3)": [
    { name: "Mathematics (Numeracy)", modules: ["Counting & Number Sense", "Patterns & Shapes", "Basic Addition & Subtraction", "Measurement & Time"] },
    { name: "Life Skills", modules: ["Beginning Knowledge", "Creative Arts", "Physical Education", "Personal & Social Well-being"] },
  ],
  "Intermediate Phase (Grades 4–6)": [
    { name: "Mathematics", modules: ["Whole Numbers & Fractions", "Patterns & Algebra", "Space & Shape", "Data Handling"] },
    { name: "Natural Sciences & Technology", modules: ["Life & Living", "Matter & Materials", "Energy & Change", "Planet Earth"] },
    { name: "Social Sciences", modules: ["History: Local & SA Heritage", "Geography: Map Skills"] },
    { name: "Life Skills", modules: ["Personal & Social Well-being", "Creative Arts", "Physical Education"] },
  ],
  "Senior Phase (Grades 7–9)": [
    { name: "Mathematics", modules: ["Integers & Exponents", "Algebraic Expressions", "Geometry", "Probability & Statistics"] },
    { name: "Natural Sciences", modules: ["Cells & Systems", "Chemical Reactions", "Forces & Electricity", "Solar System"] },
    { name: "Social Sciences", modules: ["Geography: Maps & Settlement", "History: Industrial Revolution"] },
    { name: "Economic & Management Sciences", modules: ["The Economy", "Financial Literacy", "Entrepreneurship"] },
    { name: "Technology", modules: ["Structures & Mechanical Systems", "Electrical Systems"] },
    { name: "Life Orientation", modules: ["Development of Self", "Constitutional Rights", "World of Work"] },
  ],
  "FET Phase (Grades 10–12)": [
    { name: "Mathematics", modules: ["Algebra & Equations", "Functions & Graphs", "Trigonometry", "Euclidean Geometry", "Calculus", "Analytical Geometry", "Probability & Statistics"] },
    { name: "Mathematical Literacy", modules: ["Finance & Taxation", "Measurement", "Maps & Plans", "Data Handling"] },
    { name: "Physical Sciences", modules: ["Mechanics", "Waves, Sound & Light", "Electricity & Magnetism", "Matter & Materials", "Chemical Change", "Organic Chemistry"] },
    { name: "Life Sciences", modules: ["DNA & Genetics", "Nervous & Endocrine", "Reproduction & Evolution", "Population Ecology"] },
    { name: "Accounting", modules: ["Financial Statements", "Cash Flow & Ratio Analysis", "VAT", "Cost Accounting"] },
    { name: "Business Studies", modules: ["Business Environments", "Ventures & Leadership", "Roles & Ethics", "Operations"] },
    { name: "Economics", modules: ["Macroeconomics", "Microeconomics", "Economic Pursuits"] },
    { name: "Geography", modules: ["Climate & Weather", "Geomorphology", "Settlement", "Economic Geography"] },
    { name: "History", modules: ["Cold War", "Independent Africa", "Civil Society Protests", "Civil Resistance"] },
    { name: "CAT", modules: ["Word Processing", "Databases", "HTML Web Design", "Networks"] },
    { name: "IT", modules: ["Programming", "Database Design & SQL", "Hardware & Networks"] },
    { name: "EGD", modules: ["Civil & Mechanical Drawings", "Isometric & Perspective", "Solid Geometry"] },
    { name: "Life Orientation", modules: ["Careers", "Democracy & Human Rights", "Study Skills"] },
  ],
};

export default function LearnerDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Tab state — new tabs added alongside the existing home view
  const [activeTab, setActiveTab] = useState<
    "home" | "subjects" | "ask" | "tutoring" | "practice" | "resources" | "reports" | "community"
  >("home");

  // Curriculum setup modal
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [curriculum, setCurriculum] = useState<"CAPS" | "IEB">("CAPS");
  const [grade, setGrade] = useState("Grade 11");
  const [homeLang, setHomeLang] = useState("isiZulu");
  const [falLang, setFalLang] = useState("English");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(["Mathematics","Physical Sciences","Life Sciences"]);
  const [weakModules, setWeakModules] = useState<string[]>(["Trigonometry","Mechanics"]);

  // Term & UI
  const [selectedTerm, setSelectedTerm] = useState<1 | 2 | 3 | 4>(1);
  const [copiedCode, setCopiedCode] = useState(false);
  const [planType] = useState<"Free Trial" | "Premium 1-on-1">("Free Trial");

  // Ask & Whiteboard
  const [helpTarget, setHelpTarget] = useState<"AI Assistant" | "Assigned Tutor" | "Academic Admin">("AI Assistant");
  const [helpSubject, setHelpSubject] = useState("Mathematics");
  const [homeworkQuestion, setHomeworkQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [whiteboardOpen, setWhiteboardOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [penColor, setPenColor] = useState("#0B132B");

  // Tutoring
  const [bookingSubject, setBookingSubject] = useState("Mathematics");
  const [bookingModule, setBookingModule] = useState("Trigonometry");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("15:30");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Practice
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Reports & Syllabus
  const [uploadedReports] = useState([
    { term: "Term 1 Report (Baseline)", average: "64%", file: "Term1_School_Report.pdf", date: "14 Apr 2026" },
    { term: "Term 2 Report", average: "72%", file: "Term2_School_Report.pdf", date: "20 Jul 2026" },
  ]);
  const [syllabusFile] = useState<string | null>("Grade11_CAPS_Annual_Teaching_Plan.pdf");

  // Community
  const [communityPosts, setCommunityPosts] = useState([
    { author: "Lerato M. (Grade 11 • CAPS)", subject: "Physical Sciences", question: "Can someone explain how to resolve forces on an inclined plane with friction?", replies: 4, points: "+15 XP" },
    { author: "Sipho K. (Grade 12 • IEB)", subject: "Mathematics", question: "What's the easiest way to remember compound angle identities?", replies: 7, points: "+20 XP" },
  ]);
  const [newPost, setNewPost] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("edunova_token");
      const userData = localStorage.getItem("edunova_user");
      if (!token || !userData) { router.replace("/login/learner"); return; }
      setUser(JSON.parse(userData));

      const fetchData = async () => {
        try {
          const response = await fetch("https://edunova-academy-qkk5.onrender.com/api/learner/dashboard", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (response.ok) setDashboardData(await response.json());
        } catch (err) { console.error(err); } finally { setIsLoading(false); }
      };
      fetchData();
    }
  }, [router]);

  const handleLogout = () => { localStorage.clear(); router.push("/login/learner"); };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(dashboardData?.link_code || "N/A");
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const currentPhase = GRADES.find((g) => g.label === grade)?.phase || "FET Phase (Grades 10–12)";
  const availableSubjects = SUBJECTS_BY_PHASE[currentPhase] || [];

  const toggleSubject = (name: string) =>
    setSelectedSubjects((prev) => prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]);
  const toggleModule = (name: string) =>
    setWeakModules((prev) => prev.includes(name) ? prev.filter((m) => m !== name) : [...prev, name]);

  const startDrawing = (e: React.MouseEvent) => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = penColor; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top); setIsDrawing(true);
  };
  const draw = (e: React.MouseEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d"); if (!ctx) return;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top); ctx.stroke();
  };
  const stopDrawing = () => setIsDrawing(false);
  const clearWhiteboard = () => {
    const canvas = canvasRef.current; if (!canvas) return;
    canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeworkQuestion.trim()) return;
    if (helpTarget === "AI Assistant") {
      setAiResponse(`AI Step-by-Step Guide (${curriculum} ${grade} • ${helpSubject}):\n1. Identify given values and formula.\n2. Substitute carefully with SI units.\n3. Need drawing? Open the Live Whiteboard above.`);
    } else {
      setAiResponse(`Ticket sent to ${helpTarget}. A ${helpSubject} specialist will respond shortly.`);
    }
  };

  if (isLoading || !user) {
    return <div className="flex h-screen items-center justify-center bg-gray-50"><p className="text-[#0B132B] font-bold">Loading...</p></div>;
  }

  const navItems = [
    { id: "home", label: "My Home", icon: Home },
    { id: "subjects", label: "My Subjects (Term 1–4)", icon: BookOpen },
    { id: "ask", label: "Ask & Whiteboard", icon: PenTool },
    { id: "tutoring", label: "1-on-1 & Timetable", icon: Calendar },
    { id: "practice", label: "Quizzes & Puzzles", icon: Puzzle },
    { id: "resources", label: "Free Resource Vault", icon: BookMarked },
    { id: "reports", label: "Reports & Marks", icon: TrendingUp },
    { id: "community", label: "Learner Community", icon: Users },
  ] as const;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">

      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? "w-64" : "w-20"} bg-[#0B132B] text-white flex-col transition-all duration-300 shrink-0 shadow-2xl z-20 hidden md:flex`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/"><img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? "h-12" : "h-8"} w-auto object-contain bg-white rounded p-1 transition-all`} /></Link>
        </div>
        <nav className="flex-grow py-6 space-y-2 px-3 overflow-y-auto">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg font-medium transition-colors text-left ${activeTab === item.id ? "bg-[#D4AF37] text-[#0B132B] font-bold" : "text-gray-300 hover:bg-white/10"}`}>
              <item.icon size={20} className={activeTab === item.id ? "text-[#0B132B]" : "text-gray-400"} />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10 space-y-2">
          <button onClick={() => setShowSetupModal(true)} className="w-full flex items-center gap-3.5 px-4 py-2.5 rounded-lg text-gray-300 hover:bg-white/10 text-left">
            <Settings size={20} />{sidebarOpen && <span>CAPS / IEB Setup</span>}
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-4 px-4 py-3 hover:bg-red-500/20 text-red-400 rounded-lg">
            <LogOut size={20} />{sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* MOBILE DRAWER */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative w-64 h-full bg-[#0B132B] text-white p-4 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold">EduNova R–12</span>
              <button onClick={() => setMobileMenuOpen(false)}><X size={22} /></button>
            </div>
            {navItems.map((item) => (
              <button key={item.id} onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left ${activeTab === item.id ? "bg-[#D4AF37] text-[#0B132B] font-bold" : "text-gray-300"}`}>
                <item.icon size={18} />{item.label}
              </button>
            ))}
            <button onClick={handleLogout} className="w-full mt-6 bg-red-500/20 text-red-400 px-4 py-3 rounded-lg">Logout</button>
          </div>
        </div>
      )}

      {/* MAIN */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setMobileMenuOpen(true)} className="md:hidden text-gray-600"><Menu size={24} /></button>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="hidden md:block text-gray-500"><Menu size={24} /></button>
            <button onClick={() => setShowSetupModal(true)} className="flex items-center gap-2 bg-[#0B132B]/5 hover:bg-[#0B132B]/10 border border-[#0B132B]/15 px-3 py-1.5 rounded-full text-xs font-bold text-[#0B132B]">
              <GraduationCap size={14} /> {curriculum} • {grade}
            </button>
          </div>
          <div className="flex items-center gap-6">
            <button className="relative text-gray-500"><Bell size={22} /><span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span></button>
            <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
              <div className="w-10 h-10 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold">{user.first_name.charAt(0)}</div>
              <div className="hidden md:block">
                <p className="text-sm font-bold text-[#0B132B] leading-tight">{user.first_name} {user.last_name}</p>
                <p className="text-xs text-gray-500 capitalize">{user.role}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-6 md:p-8">

          {/* ============ HOME TAB (your original content, untouched) ============ */}
          {activeTab === "home" && (
            <div className="space-y-8">
              <div className="relative bg-gradient-to-r from-[#0B132B] to-blue-900 rounded-3xl p-8 md:p-10 shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <Star className="absolute top-6 right-8 text-white/10" size={140} />
                <div className="relative z-10">
                  <p className="text-[#D4AF37] text-sm font-bold mb-2">{curriculum} Curriculum • {currentPhase}</p>
                  <h1 className="text-3xl font-serif font-bold text-white mb-2">Ready to learn today, {user.first_name}?</h1>
                  <p className="text-blue-100 mb-6 max-w-xl text-lg">You are enrolled in {selectedSubjects.length + 2} subjects ({homeLang} HL, {falLang} FAL & electives).</p>
                  <div className="flex flex-wrap gap-3">
                    <button onClick={() => setActiveTab("ask")} className="bg-[#D4AF37] text-[#0B132B] px-6 py-3 rounded-xl font-bold inline-flex items-center gap-2 hover:bg-yellow-400 shadow-lg">
                      <PenTool size={18} /> Ask Homework / Whiteboard
                    </button>
                    <button onClick={() => setActiveTab("tutoring")} className="bg-white text-[#0B132B] px-6 py-3 rounded-xl font-bold inline-flex items-center gap-2 hover:bg-gray-100 shadow-lg">
                      <Calendar size={18} /> Book 1-on-1 Tutor
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-[#0B132B] mb-1">Parent Link Code</h3>
                  <p className="text-sm text-gray-600">Share this with your parent to track your progress.</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="bg-[#0B132B] text-[#D4AF37] font-mono text-2xl font-bold px-8 py-3 rounded-xl shadow-md tracking-widest">{dashboardData?.link_code || "N/A"}</div>
                  <button onClick={handleCopyCode} className="bg-white border border-[#0B132B]/20 p-3 rounded-xl text-[#0B132B] hover:bg-gray-50">
                    {copiedCode ? <Check size={18} /> : <Copy size={18} />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center"><Target size={28} /></div>
                  <div><p className="text-sm text-gray-500 font-medium">Attendance Streak</p><p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.attendance_streak || 0} Days</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-green-50 text-green-500 rounded-full flex items-center justify-center"><Award size={28} /></div>
                  <div><p className="text-sm text-gray-500 font-medium">Reward Points</p><p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.reward_points || 0} pts</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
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
                        <div key={i} className={`flex items-center gap-4 p-4 rounded-xl border-l-4 ${hw.status === "urgent" ? "bg-orange-50 border-orange-400" : "bg-gray-50 border-gray-300"}`}>
                          <div className="flex-grow">
                            <h3 className="font-bold text-[#0B132B]">{hw.subject}: {hw.title}</h3>
                            <p className="text-sm text-gray-500 font-medium mt-1">Due {hw.due}</p>
                          </div>
                          <button onClick={() => { setHelpSubject(hw.subject); setHomeworkQuestion(`Help me with: ${hw.title}`); setActiveTab("ask"); }}
                            className={`px-6 py-2 rounded-lg text-sm font-bold shadow-sm ${hw.status === "urgent" ? "bg-[#0B132B] text-white hover:bg-blue-900" : "border border-gray-300 text-[#0B132B] hover:bg-gray-100"}`}>
                            {hw.status === "urgent" ? "Get Help" : "View"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-100 p-6 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="bg-[#0B132B] p-3 rounded-xl text-[#D4AF37]"><BookMarked size={28} /></div>
                      <div>
                        <h3 className="text-lg font-bold text-[#0B132B]">Resource Library</h3>
                        <p className="text-sm text-gray-500">Access study notes, past papers, and workbooks.</p>
                      </div>
                    </div>
                    <button onClick={() => setActiveTab("resources")} className="bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-900 whitespace-nowrap shadow-md">Explore Library</button>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
                    <h2 className="text-lg font-bold text-[#0B132B] mb-4">Today's Class</h2>
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4"><PlayCircle size={32} /></div>
                    <h3 className="font-bold text-[#0B132B] text-xl mb-1">{dashboardData?.today_class?.subject || "No Class"}</h3>
                    <p className="text-sm text-gray-500 mb-6">{dashboardData?.today_class?.time || "N/A"}</p>
                    <Link href="/portal/learner/classroom" className="w-full block bg-blue-600 text-white px-4 py-3 rounded-xl text-sm font-bold hover:bg-blue-700 shadow-md">Join Now</Link>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ SUBJECTS TAB ============ */}
          {activeTab === "subjects" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B132B]">{curriculum} {grade} Subjects & Modules</h2>
                  <p className="text-gray-500 text-sm mt-1">HL: {homeLang} • FAL: {falLang}</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {([1, 2, 3, 4] as const).map((t) => (
                    <button key={t} onClick={() => setSelectedTerm(t)}
                      className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${selectedTerm === t ? "bg-[#0B132B] text-[#D4AF37]" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                      Term {t}
                    </button>
                  ))}
                  <button onClick={() => setShowSetupModal(true)} className="px-4 py-2 rounded-xl text-sm font-bold bg-[#D4AF37] text-[#0B132B] hover:bg-yellow-400">+ Edit Subjects</button>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-[#0B132B] text-sm">School Syllabus / Annual Teaching Plan</h3>
                  <p className="text-xs text-gray-600 mt-1">{syllabusFile ? `Uploaded: ${syllabusFile}` : "Upload your school pace-setter so tutors follow your schedule."}</p>
                </div>
                <label className="bg-[#0B132B] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-900">
                  Upload Syllabus
                  <input type="file" className="hidden" />
                </label>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {[
                  { name: `${homeLang} (Home Language)`, modules: ["Listening & Speaking","Reading & Viewing","Writing & Presenting","Language & Literature"] },
                  { name: `${falLang} (First Additional Language)`, modules: ["Comprehension","Creative Writing","Setwork Literature","Grammar & Vocabulary"] },
                  ...availableSubjects.filter((s) => selectedSubjects.includes(s.name)),
                ].map((subj) => (
                  <div key={subj.name} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-bold text-[#0B132B] text-lg">{subj.name}</h3>
                      <span className="text-xs font-bold bg-[#0B132B] text-[#D4AF37] px-3 py-1 rounded-full">Term {selectedTerm}</span>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">Tick modules where you need extra help:</p>
                    <div className="space-y-2">
                      {subj.modules.map((mod) => (
                        <label key={mod} className="flex items-center gap-3 cursor-pointer text-sm text-gray-700 hover:bg-gray-50 p-2 rounded-lg">
                          <input type="checkbox" checked={weakModules.includes(mod)} onChange={() => toggleModule(mod)} className="accent-[#0B132B] w-4 h-4" />
                          {mod}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ ASK & WHITEBOARD TAB ============ */}
          {activeTab === "ask" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B132B]">Homework & Question Assistance</h2>
                  <p className="text-gray-500 text-sm mt-1">Paste a question, or draw together on the Live Whiteboard.</p>
                </div>
                <button onClick={() => setWhiteboardOpen(!whiteboardOpen)} className="bg-[#0B132B] text-[#D4AF37] px-5 py-3 rounded-xl font-bold inline-flex items-center gap-2 hover:bg-blue-950 shadow-md">
                  <Layers size={18} /> {whiteboardOpen ? "Hide Whiteboard" : "Open Live Whiteboard"}
                </button>
              </div>

              {whiteboardOpen && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-[#0B132B] text-sm">Shared Interactive Whiteboard</h3>
                    <div className="flex items-center gap-2">
                      {["#0B132B","#DC2626","#2563EB","#16A34A"].map((color) => (
                        <button key={color} onClick={() => setPenColor(color)} style={{ backgroundColor: color }}
                          className={`w-6 h-6 rounded-full border-2 ${penColor === color ? "border-[#D4AF37] scale-110" : "border-white"}`} />
                      ))}
                      <button onClick={clearWhiteboard} className="text-xs font-bold text-gray-500 hover:text-[#0B132B] ml-2"><Eraser size={16} /> Clear</button>
                    </div>
                  </div>
                  <canvas
                    ref={canvasRef}
                    width={800}
                    height={320}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    className="w-full bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 cursor-crosshair"
                  />
                </div>
              )}

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <form onSubmit={handleAskSubmit} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Who should assist you?</label>
                      <select value={helpTarget} onChange={(e) => setHelpTarget(e.target.value as any)} className="w-full border border-gray-300 rounded-xl p-3 text-sm">
                        <option>AI Assistant</option><option>Assigned Tutor</option><option>Academic Admin</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Subject</label>
                      <select value={helpSubject} onChange={(e) => setHelpSubject(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm">
                        <option>{homeLang} (HL)</option><option>{falLang} (FAL)</option>
                        {selectedSubjects.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Paste Homework or Test Question</label>
                    <textarea rows={4} value={homeworkQuestion} onChange={(e) => setHomeworkQuestion(e.target.value)}
                      placeholder="Type or paste your question here..."
                      className="w-full border border-gray-300 rounded-xl p-3 text-sm focus:outline-none focus:border-[#0B132B]" />
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <label className="border border-gray-300 rounded-xl px-4 py-2 text-sm font-bold text-[#0B132B] cursor-pointer hover:bg-gray-50 flex items-center gap-2">
                      <Upload size={16} /> Attach Photo / PDF
                      <input type="file" className="hidden" />
                    </label>
                    <button type="submit" className="bg-[#0B132B] text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2"><Send size={16} /> Submit for Assistance</button>
                  </div>
                </form>
                {aiResponse && (
                  <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                    <div className="flex items-center gap-2 text-green-800 font-bold text-sm mb-2"><CheckCircle2 size={16} /> Response received</div>
                    <p className="text-sm text-gray-700 whitespace-pre-line">{aiResponse}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============ TUTORING TAB ============ */}
          {activeTab === "tutoring" && (
            <div className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-xl font-bold text-[#0B132B] mb-4">Request 1-on-1 Tutoring</h2>
                <p className="text-sm text-gray-500 mb-6">Select the subject and module you struggle with. Your parent will approve & pay on the Parent Portal.</p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Subject</label>
                    <select value={bookingSubject} onChange={(e) => setBookingSubject(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm">
                      {selectedSubjects.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Specific Module / Topic</label>
                    <input type="text" value={bookingModule} onChange={(e) => setBookingModule(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Date</label>
                      <input type="date" value={bookingDate} onChange={(e) => setBookingDate(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Time</label>
                      <select value={bookingTime} onChange={(e) => setBookingTime(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm">
                        <option>14:30</option><option>15:30</option><option>16:30</option><option>17:30</option><option>Saturday 09:00</option>
                      </select>
                    </div>
                  </div>
                  <button onClick={() => setBookingSuccess(true)} className="w-full bg-[#0B132B] text-[#D4AF37] py-3 rounded-xl font-bold hover:bg-blue-950">Request Session</button>
                  {bookingSuccess && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800 font-medium">
                      Session requested for {bookingSubject} ({bookingModule}). Your tutor and parent have been notified.
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-xl font-bold text-[#0B132B] mb-4">My Weekly Timetable</h2>
                <div className="space-y-3">
                  {[
                    { day: "Mon", time: "15:00 – 16:00", title: "Physical Sciences (Live Group)", type: "Live" },
                    { day: "Wed", time: "16:00 – 17:00", title: "Mathematics: Trigonometry (1-on-1)", type: "1-on-1" },
                    { day: "Fri", time: "14:30 – 15:15", title: `${homeLang} HL Essay Prep`, type: "Self-Study" },
                    { day: "Sat", time: "10:00 – 11:30", title: "Past Paper Walkthrough", type: "Exam Prep" },
                  ].map((slot, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="bg-[#0B132B] text-white text-xs font-bold px-3 py-2 rounded-lg w-14 text-center">{slot.day}</div>
                      <div className="flex-grow">
                        <p className="font-bold text-[#0B132B] text-sm">{slot.title}</p>
                        <p className="text-xs text-gray-500">{slot.time}</p>
                      </div>
                      <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded">{slot.type}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============ PRACTICE TAB ============ */}
          {activeTab === "practice" && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold bg-[#D4AF37] text-[#0B132B] px-3 py-1 rounded-full">Daily Quiz • +25 XP</span>
                  <span className="text-xs font-bold text-gray-500">{curriculum} {grade}</span>
                </div>
                <h3 className="text-lg font-bold text-[#0B132B] mb-4">Simplify: sin²θ + cos²θ</h3>
                <div className="space-y-2">
                  {["0","1","tan²θ","2sinθ"].map((opt, idx) => (
                    <button key={idx} onClick={() => { setQuizAnswer(idx); setQuizSubmitted(false); }}
                      className={`w-full text-left p-4 rounded-xl border font-medium text-sm transition-colors ${quizAnswer === idx ? "border-[#0B132B] bg-[#0B132B]/5 font-bold" : "border-gray-200 hover:bg-gray-50"}`}>
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  ))}
                </div>
                <button onClick={() => setQuizSubmitted(true)} disabled={quizAnswer === null} className="mt-4 bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold disabled:opacity-40">Submit Answer</button>
                {quizSubmitted && (
                  <div className={`mt-4 p-4 rounded-xl text-sm font-bold ${quizAnswer === 1 ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"}`}>
                    {quizAnswer === 1 ? "Correct! sin²θ + cos²θ = 1 (+25 XP earned)." : "Not quite—remember the Pythagorean identity."}
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-[#0B132B] mb-4 flex items-center gap-2"><Puzzle size={18} /> Timed Mock Tests</h3>
                  <div className="space-y-2">
                    {["Term 1 Control Test (60 min)","Mid-Year Paper 1 Practice","DBE Timed Challenge"].map((t) => (
                      <div key={t} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                        <span className="text-sm font-medium text-gray-700">{t}</span>
                        <button className="text-xs font-bold text-[#0B132B] hover:underline">Start</button>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-[#0B132B] mb-4 flex items-center gap-2"><Sparkles size={18} /> Brain Puzzles</h3>
                  <p className="text-sm text-gray-500 mb-4">Crosswords, vocabulary match-ups and number logic for {grade}.</p>
                  <button className="w-full bg-[#D4AF37] text-[#0B132B] py-3 rounded-xl font-bold hover:bg-yellow-400">Play Today's Puzzle</button>
                </div>
              </div>
            </div>
          )}

          {/* ============ RESOURCES TAB ============ */}
          {activeTab === "resources" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0B132B]">Free {curriculum} {grade} Resource Vault</h2>
                <p className="text-gray-500 text-sm mt-1">Videos, notes, past papers & memos — unlocked on your Free Trial.</p>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { type: "Video Lesson", title: `${grade} Mathematics: Functions & Graphs`, meta: "24 min", Icon: Video },
                  { type: "Past Paper + Memo", title: `${curriculum} Term ${selectedTerm} Exam Paper`, meta: "PDF", Icon: FileText },
                  { type: "Summary Notes", title: `${grade} Formula Cheat Sheet`, meta: "18 pages", Icon: BookMarked },
                ].map((res) => (
                  <div key={res.title} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-center gap-2 text-xs font-bold text-blue-600 mb-2"><res.Icon size={14} /> {res.type}</div>
                    <h3 className="font-bold text-[#0B132B] mb-1">{res.title}</h3>
                    <p className="text-xs text-gray-500 mb-4">{res.meta}</p>
                    <button className="w-full bg-[#0B132B] text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-900">Open</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ REPORTS TAB ============ */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center flex-wrap gap-3">
                <h2 className="text-2xl font-bold text-[#0B132B]">School Reports & Progress</h2>
                <label className="bg-[#0B132B] text-white text-sm font-bold px-5 py-3 rounded-xl cursor-pointer hover:bg-blue-900 flex items-center gap-2">
                  <Upload size={16} /> Upload Report
                  <input type="file" className="hidden" />
                </label>
              </div>
              <div className="space-y-3">
                {uploadedReports.map((rep, i) => (
                  <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex justify-between items-center">
                    <div>
                      <p className="font-bold text-[#0B132B]">{rep.term}</p>
                      <p className="text-xs text-gray-500 mt-1">{rep.file} • {rep.date}</p>
                    </div>
                    <span className="text-2xl font-bold text-[#0B132B]">{rep.average}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ COMMUNITY TAB ============ */}
          {activeTab === "community" && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-[#0B132B]">Learner Community</h2>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex gap-3">
                <input type="text" value={newPost} onChange={(e) => setNewPost(e.target.value)}
                  placeholder="Ask a question to other learners..."
                  className="flex-grow border border-gray-300 rounded-xl px-4 py-3 text-sm" />
                <button onClick={() => {
                  if (!newPost.trim()) return;
                  setCommunityPosts([{ author: `${user.first_name} (${grade} • ${curriculum})`, subject: selectedSubjects[0] || "General", question: newPost, replies: 0, points: "+10 XP" }, ...communityPosts]);
                  setNewPost("");
                }} className="bg-[#0B132B] text-[#D4AF37] px-6 py-3 rounded-xl font-bold text-sm">Post</button>
              </div>
              <div className="space-y-3">
                {communityPosts.map((post, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex justify-between mb-2">
                      <p className="font-bold text-[#0B132B] text-sm">{post.author}</p>
                      <span className="text-xs font-bold bg-gray-100 px-2 py-1 rounded">{post.subject}</span>
                    </div>
                    <p className="text-sm text-gray-700 mb-3">{post.question}</p>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500">{post.replies} learner replies</span>
                      <span className="font-bold text-[#D4AF37]">{post.points}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>

      {/* ============ SETUP MODAL ============ */}
      {showSetupModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-[#0B132B]">Academic Profile Setup</h2>
              <button onClick={() => setShowSetupModal(false)} className="text-gray-400 hover:text-gray-700"><X size={22} /></button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-[#0B132B] mb-2">Curriculum</label>
                <div className="grid grid-cols-2 gap-3">
                  {(["CAPS","IEB"] as const).map((c) => (
                    <button key={c} type="button" onClick={() => setCurriculum(c)}
                      className={`p-4 rounded-xl border-2 font-bold text-left ${curriculum === c ? "border-[#0B132B] bg-[#0B132B] text-[#D4AF37]" : "border-gray-200 text-[#0B132B] hover:border-gray-300"}`}>
                      <div>{c}</div>
                      <div className="text-xs font-normal mt-1 opacity-70">{c === "CAPS" ? "DBE" : "Independent Examinations Board"}</div>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-[#0B132B] mb-2">Grade (R–12)</label>
                <select value={grade} onChange={(e) => {
                  const next = e.target.value;
                  setGrade(next);
                  const nextPhase = GRADES.find((g) => g.label === next)?.phase || "";
                  setSelectedSubjects((SUBJECTS_BY_PHASE[nextPhase] || []).slice(0,3).map((s) => s.name));
                }} className="w-full border border-gray-300 rounded-xl p-3 font-bold text-[#0B132B]">
                  {GRADES.map((g) => <option key={g.label}>{g.label} — {g.phase}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-bold text-[#0B132B] mb-2">Home Language</label>
                  <select value={homeLang} onChange={(e) => setHomeLang(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm">
                    {SA_LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-[#0B132B] mb-2">First Additional Language</label>
                  <select value={falLang} onChange={(e) => setFalLang(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm">
                    {SA_LANGUAGES.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-[#0B132B] mb-2">Subjects ({currentPhase})</label>
                <div className="grid grid-cols-2 gap-2">
                  {availableSubjects.map((sub) => {
                    const active = selectedSubjects.includes(sub.name);
                    return (
                      <button key={sub.name} type="button" onClick={() => toggleSubject(sub.name)}
                        className={`text-left p-3 rounded-lg border text-sm font-medium flex items-center justify-between ${active ? "bg-[#0B132B] text-white border-[#0B132B]" : "bg-gray-50 text-[#0B132B] border-gray-200"}`}>
                        {sub.name}{active && <Check size={14} />}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button onClick={() => setShowSetupModal(false)} className="w-full bg-[#D4AF37] text-[#0B132B] py-3 rounded-xl font-bold text-base hover:bg-yellow-400 shadow-lg">
                Save My {curriculum} {grade} Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}