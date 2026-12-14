"use client";
export const dynamic = "force-dynamic";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Home, BookOpen, Calendar, FileText, Settings, LogOut,
  Bell, Menu, PlayCircle, Star, Award, Target, ArrowRight,
  Users, BookMarked, Upload, CheckCircle2, Copy, Check,
  Sparkles, PenTool, Video, Puzzle, TrendingUp, Layers,
  Eraser, Send, GraduationCap, X, UserCog, ClipboardList,
  MessageSquare, Mic, Plus, FolderOpen, Save, User, CreditCard,
  ShieldCheck, DollarSign, Briefcase
} from "lucide-react";

// --- TERTIARY DATA STRUCTURES (TVET & VUT) ---
const INSTITUTIONS = ["TVET College (NATED)", "University of Technology (VUT)"];

const FACULTIES_TVET = [
  {
    name: "Business Studies",
    qualifications: [
      { name: "Business Management", modules: ["Entrepreneurship", "Financial Accounting", "Business Law", "Management Practice"] },
      { name: "Financial Management", modules: ["Cost & Management Accounting", "Computerised Financial Systems", "Financial Accounting"] },
      { name: "Human Resource Management", modules: ["Personnel Management", "Labour Relations", "Training & Development"] },
      { name: "Management Assistant", modules: ["Office Practice", "Communication", "Information Processing"] },
      { name: "Public Management", modules: ["Public Administration", "Municipal Administration", "Public Finance"] },
    ]
  },
  {
    name: "Engineering Studies",
    qualifications: [
      { name: "Mechanical Engineering", modules: ["Mathematics N4", "Engineering Science N4", "Mechanical Draughting", "Mechanotechnics"] },
      { name: "Electrical Engineering", modules: ["Mathematics N4", "Engineering Science N4", "Industrial Electronics", "Electrotechnics"] },
      { name: "Civil Engineering", modules: ["Mathematics N4", "Building Science", "Quantity Surveying", "Civil Engineering Drawing"] },
    ]
  },
  {
    name: "Utility Studies",
    qualifications: [
      { name: "Hospitality", modules: ["Food Preparation", "Applied Management", "Hospitality Services", "Nutrition"] },
      { name: "Farming Management", modules: ["Crop Production", "Animal Production", "Farm Management", "Agricultural Economics"] },
    ]
  }
];

const FACULTIES_VUT = [
  {
    name: "Faculty of Applied & Computer Sciences",
    qualifications: [
      { name: "Dip: Information Technology", modules: ["Programming", "Database Design", "Networks", "Software Engineering"] },
      { name: "Dip: Analytical Chemistry", modules: ["Organic Chemistry", "Inorganic Chemistry", "Analytical Techniques"] },
      { name: "Dip: Agriculture", modules: ["Crop Science", "Animal Science", "Soil Science"] },
    ]
  },
  {
    name: "Faculty of Engineering & Technology",
    qualifications: [
      { name: "Dip: Chemical Engineering", modules: ["Chemical Engineering Principles", "Process Control", "Thermodynamics"] },
      { name: "Dip: Civil Engineering", modules: ["Structural Analysis", "Geotechnical Engineering", "Water Resources"] },
      { name: "Dip: Mechanical Engineering", modules: ["Thermodynamics", "Machine Design", "Fluid Mechanics"] },
      { name: "Dip: Electrical Engineering", modules: ["Power Systems", "Control Systems", "Electronics"] },
    ]
  },
  {
    name: "Faculty of Management Sciences",
    qualifications: [
      { name: "Dip: Accounting", modules: ["Financial Accounting", "Cost Accounting", "Auditing", "Taxation"] },
      { name: "Dip: Human Resource Management", modules: ["Labour Law", "Organisational Behaviour", "Recruitment"] },
      { name: "Dip: Logistics & Supply Chain", modules: ["Supply Chain Management", "Transport Management", "Warehousing"] },
      { name: "Dip: Marketing", modules: ["Marketing Research", "Consumer Behaviour", "Brand Management"] },
    ]
  },
  {
    name: "Faculty of Human Sciences",
    qualifications: [
      { name: "Dip: Fashion", modules: ["Garment Construction", "Fashion Illustration", "Textile Science"] },
      { name: "Dip: Tourism Management", modules: ["Tourism Principles", "Tourism Marketing", "Tour Operations"] },
      { name: "Dip: Public Relations", modules: ["PR Principles", "Media Relations", "Event Management"] },
      { name: "Dip: Policing", modules: ["Criminal Law", "Policing Procedures", "Forensic Science"] },
      { name: "B.Ed (Senior Phase & FET)", modules: ["Teaching & Learning", "Mathematics", "Physical Science"] },
    ]
  }
];

const NQF_LEVELS = ["N4", "N5", "N6", "Diploma", "Degree"];

export default function StudentDashboard() {
  const router = useRouter();
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<
    "home" | "subjects" | "ask" | "tutoring" | "practice" | "resources" | "reports" | "community" | "finance" | "settings"
  >("home");

  // Academic Profile State
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [institution, setInstitution] = useState("TVET College (NATED)");
  const [faculty, setFaculty] = useState("");
  const [qualification, setQualification] = useState("");
  const [nqfLevel, setNqfLevel] = useState("N4");
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [customSubjectInput, setCustomSubjectInput] = useState("");

  // Profile form
  const [profileForm, setProfileForm] = useState({
    first_name: "", last_name: "", id_number: "", address: "",
    school: "", location: ""
  });
  const [profileSaved, setProfileSaved] = useState(false);

  // Finance & Billing State
  const [invoices, setInvoices] = useState<any[]>([]);
  const [paymentFile, setPaymentFile] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Ask & Whiteboard
  const [helpTarget, setHelpTarget] = useState<"AI Assistant" | "Assigned Tutor" | "Academic Admin">("AI Assistant");
  const [helpSubject, setHelpSubject] = useState("");
  const [homeworkQuestion, setHomeworkQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [whiteboardOpen, setWhiteboardOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [penColor, setPenColor] = useState("#0B132B");

  // Tutoring
  const [bookingSubject, setBookingSubject] = useState("");
  const [bookingModule, setBookingModule] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("15:30");
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Practice
  const [quizSubject, setQuizSubject] = useState("");
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Reports
  const [reportMarks, setReportMarks] = useState<Record<string, string>>({});
  const [uploadedReportFile, setUploadedReportFile] = useState<string | null>(null);

  // Community
  const [communityPosts, setCommunityPosts] = useState([
    { author: "Sipho K. (N4 Mech Eng)", subject: "Mechanical Engineering", question: "Has anyone got the 2025 N4 Mathematics exam paper memo?", replies: 4, points: "+15 XP", voiceNote: false },
    { author: "Lerato M. (VUT Dip Accounting)", subject: "Accounting", question: "Struggling with the cash flow statement section, any tips?", replies: 7, points: "+20 XP", voiceNote: true },
  ]);
  const [newPost, setNewPost] = useState("");
  const [newPostVoice, setNewPostVoice] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("edunova_token");
      const userData = localStorage.getItem("edunova_user");
      if (!token || !userData) { router.replace("/login/student"); return; }
      setUser(JSON.parse(userData));

      const fetchAll = async () => {
        try {
          const [dashRes, profRes] = await Promise.all([
            fetch("https://edunova-academy-qkk5.onrender.com/api/learner/dashboard", { headers: { Authorization: `Bearer ${token}` } }),
            fetch("https://edunova-academy-qkk5.onrender.com/api/learner/profile", { headers: { Authorization: `Bearer ${token}` } }),
          ]);
          if (dashRes.ok) setDashboardData(await dashRes.json());
          if (profRes.ok) {
            const p = await profRes.json();
            setProfile(p);
            setInstitution(p.institution || "TVET College (NATED)");
            setFaculty(p.faculty || "");
            setQualification(p.qualification || "");
            setNqfLevel(p.nqf_level || "N4");
            setSelectedSubjects(p.selected_subjects ? p.selected_subjects.split(",").filter(Boolean) : []);
            setProfileForm({
              first_name: p.first_name || "",
              last_name: p.last_name || "",
              id_number: p.id_number || "",
              address: p.address || "",
              school: p.school || "",
              location: p.location || "",
            });
            if (p.selected_subjects) {
              const first = p.selected_subjects.split(",")[0];
              if (first) { setHelpSubject(first); setBookingSubject(first); setQuizSubject(first); }
            }
          }
        } catch (err) { console.error(err); }
        finally { setIsLoading(false); }
      };
      fetchAll();
    }
  }, [router]);

  const handleLogout = () => { localStorage.clear(); router.push("/login/student"); };

  const availableFaculties = institution === "TVET College (NATED)" ? FACULTIES_TVET : FACULTIES_VUT;
  const currentFacultyObj = availableFaculties.find(f => f.name === faculty);
  const availableQualifications = currentFacultyObj ? currentFacultyObj.qualifications : [];
  const currentQualificationObj = availableQualifications.find(q => q.name === qualification);
  const availableModules = currentQualificationObj ? currentQualificationObj.modules : [];

  const toggleSubject = (name: string) =>
    setSelectedSubjects((prev) => prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]);

  const addCustomSubject = () => {
    const s = customSubjectInput.trim();
    if (s && !selectedSubjects.includes(s)) setSelectedSubjects([...selectedSubjects, s]);
    setCustomSubjectInput("");
  };

  const saveAcademicProfile = async () => {
    const token = localStorage.getItem("edunova_token");
    if (!token) return;
    try {
      await fetch("https://edunova-academy-qkk5.onrender.com/api/learner/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          faculty,
          qualification,
          nqf_level: nqfLevel,
          selected_subjects: selectedSubjects.join(","),
        }),
      });
      setShowSetupModal(false);
    } catch (e) { console.error(e); }
  };

  const saveProfileDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("edunova_token");
    if (!token) return;
    try {
      await fetch("https://edunova-academy-qkk5.onrender.com/api/learner/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(profileForm),
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    } catch (e) { console.error(e); }
  };

  // Whiteboard
  const startDrawing = (e: React.MouseEvent) => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.strokeStyle = penColor; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    setIsDrawing(true);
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
    if (!homeworkQuestion.trim() || !helpSubject) return;
    if (helpTarget === "AI Assistant") {
      setAiResponse(
        `AI Guide (${qualification} • ${helpSubject}):\n1. Identify given values and formula.\n2. Substitute with SI units.\n3. Need drawing? Open the Live Whiteboard above.`
      );
    } else {
      setAiResponse(`Ticket sent to ${helpTarget}. A ${helpSubject} specialist will respond.`);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <p className="text-[#0B132B] font-bold">Loading student portal...</p>
      </div>
    );
  }

  const navItems = [
    { id: "home", label: "My Dashboard", icon: Home },
    { id: "subjects", label: "My Modules", icon: BookOpen },
    { id: "ask", label: "Ask & Whiteboard", icon: PenTool },
    { id: "tutoring", label: "1-on-1 & Timetable", icon: Calendar },
    { id: "practice", label: "Quizzes & Puzzles", icon: Puzzle },
    { id: "resources", label: "Resource Vault", icon: BookMarked },
    { id: "reports", label: "Reports & Marks", icon: TrendingUp },
    { id: "finance", label: "Fees & Payments", icon: CreditCard },
    { id: "community", label: "Student Community", icon: Users },
    { id: "settings", label: "Profile & Settings", icon: UserCog },
  ] as const;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">

      {/* SIDEBAR */}
      <aside className={`${sidebarOpen ? "w-64" : "w-20"} bg-[#0B132B] text-white flex-col transition-all duration-300 shrink-0 shadow-2xl z-20 hidden md:flex`}>
        <div className="h-20 flex items-center justify-center border-b border-white/10 px-4">
          <Link href="/"><img src="/logo.png" alt="EduNova" className={`${sidebarOpen ? "h-12" : "h-8"} w-auto object-contain bg-white rounded p-1`} /></Link>
        </div>
        <nav className="flex-grow py-4 space-y-1 px-3 overflow-y-auto">
          {navItems.map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-lg font-medium transition-colors text-left ${activeTab === item.id ? "bg-[#D4AF37] text-[#0B132B] font-bold" : "text-gray-300 hover:bg-white/10"}`}>
              <item.icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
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
              <span className="font-bold">EduNova Student</span>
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
              <GraduationCap size={14} /> {qualification || "Setup Academic Profile"}
            </button>
            <span className="hidden lg:inline-block text-xs font-mono text-gray-500 bg-gray-100 px-2 py-1 rounded">
              ID: {profile?.student_number || "—"}
            </span>
          </div>
          <div className="flex items-center gap-6">
            <button className="relative text-gray-500"><Bell size={22} /><span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span></button>
            <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
              <div className="w-10 h-10 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold">{user.first_name.charAt(0)}</div>
              <div className="hidden md:block">
                <p className="text-sm font-bold text-[#0B132B] leading-tight">{user.first_name} {user.last_name}</p>
                <p className="text-xs text-gray-500 capitalize">Student</p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-6 md:p-8">

          {/* ============ HOME TAB ============ */}
          {activeTab === "home" && (
            <div className="space-y-8">
              <div className="relative bg-gradient-to-r from-[#0B132B] to-blue-900 rounded-3xl p-8 md:p-10 shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <Briefcase className="absolute top-6 right-8 text-white/10" size={140} />
                <div className="relative z-10">
                  <p className="text-[#D4AF37] text-sm font-bold mb-2">{qualification || "No Qualification Selected"}</p>
                  <h1 className="text-3xl font-serif font-bold text-white mb-2">Welcome back, {user.first_name}!</h1>
                  <p className="text-blue-100 mb-6 max-w-xl text-lg">
                    {selectedSubjects.length} modules enrolled. Student ID: <span className="font-mono font-bold">{profile?.student_number || "—"}</span>
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button onClick={() => setActiveTab("ask")} className="bg-[#D4AF37] text-[#0B132B] px-6 py-3 rounded-xl font-bold inline-flex items-center gap-2 hover:bg-yellow-400 shadow-lg">
                      <PenTool size={18} /> Ask Tutor
                    </button>
                    <button onClick={() => setActiveTab("tutoring")} className="bg-white text-[#0B132B] px-6 py-3 rounded-xl font-bold inline-flex items-center gap-2 hover:bg-gray-100 shadow-lg">
                      <Calendar size={18} /> Book 1-on-1
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center"><Target size={28} /></div>
                  <div><p className="text-sm text-gray-500 font-medium">Attendance</p><p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.attendance_streak || 0} Days</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-green-50 text-green-500 rounded-full flex items-center justify-center"><Award size={28} /></div>
                  <div><p className="text-sm text-gray-500 font-medium">Reward Points</p><p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.reward_points || 0} pts</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center"><BookOpen size={28} /></div>
                  <div><p className="text-sm text-gray-500 font-medium">Modules</p><p className="text-2xl font-bold text-[#0B132B]">{selectedSubjects.length}</p></div>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-xl font-bold text-[#0B132B] mb-6">Upcoming Deadlines</h2>
                    <div className="space-y-4">
                      {dashboardData?.homework_due?.length ? dashboardData.homework_due.map((hw: any, i: number) => (
                        <div key={i} className="flex items-center gap-4 p-4 rounded-xl border-l-4 bg-orange-50 border-orange-400">
                          <div className="flex-grow">
                            <h3 className="font-bold text-[#0B132B]">{hw.subject}: {hw.title}</h3>
                            <p className="text-sm text-gray-500 font-medium mt-1">Due {hw.due}</p>
                          </div>
                          <button className="px-6 py-2 rounded-lg text-sm font-bold bg-[#0B132B] text-white">Submit</button>
                        </div>
                      )) : <p className="text-sm text-gray-500">No upcoming deadlines.</p>}
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl border border-blue-100 p-6 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="bg-[#0B132B] p-3 rounded-xl text-[#D4AF37]"><BookMarked size={28} /></div>
                      <div>
                        <h3 className="text-lg font-bold text-[#0B132B]">Resource Vault</h3>
                        <p className="text-sm text-gray-500">Past papers, memos, and study notes.</p>
                      </div>
                    </div>
                    <button onClick={() => setActiveTab("resources")} className="bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-900 whitespace-nowrap shadow-md">Open Vault</button>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 text-center">
                    <h2 className="text-lg font-bold text-[#0B132B] mb-4">Next Class</h2>
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4"><PlayCircle size={32} /></div>
                    <h3 className="font-bold text-[#0B132B] text-xl mb-1">{dashboardData?.today_class?.subject || "No Class"}</h3>
                    <p className="text-sm text-gray-500 mb-6">{dashboardData?.today_class?.time || "N/A"}</p>
                    <Link href="/portal/student/classroom" className="w-full block bg-blue-600 text-white px-4 py-3 rounded-xl text-sm font-bold hover:bg-blue-700 shadow-md">Join Now</Link>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* ============ MODULES TAB ============ */}
          {activeTab === "subjects" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B132B]">{qualification || "Select Qualification"} Modules</h2>
                  <p className="text-gray-500 text-sm mt-1">{faculty} • NQF: {nqfLevel}</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button onClick={() => setShowSetupModal(true)} className="px-4 py-2 rounded-xl text-sm font-bold bg-[#D4AF37] text-[#0B132B] hover:bg-yellow-400">+ Edit Modules</button>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-[#0B132B] text-sm">Module Syllabus / Lecture Schedule</h3>
                  <p className="text-xs text-gray-600 mt-1">Upload your module syllabus to sync with your tutors.</p>
                </div>
                <label className="bg-[#0B132B] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer hover:bg-blue-900">
                  Upload
                  <input type="file" className="hidden" />
                </label>
              </div>

              {selectedSubjects.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
                  <p className="text-gray-500 mb-4">You have not selected any modules yet.</p>
                  <button onClick={() => setShowSetupModal(true)} className="bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold">Set Up Academic Profile</button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {selectedSubjects.map((sub) => (
                    <div key={sub} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                      <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold text-[#0B132B] text-lg">{sub}</h3>
                        <span className="text-xs font-bold bg-[#0B132B] text-[#D4AF37] px-3 py-1 rounded-full">{nqfLevel}</span>
                      </div>
                      <p className="text-xs text-gray-500 mb-2">Lecture topics & resources:</p>
                      <div className="flex flex-wrap gap-1 text-xs">
                        {["Orientation", "Core Theory", "Practical", "Assessment"].map((m) => (
                          <span key={m} className="bg-gray-100 text-gray-700 px-2 py-1 rounded">{m}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============ ASK & WHITEBOARD TAB ============ */}
          {activeTab === "ask" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B132B]">Assignment & Question Assistance</h2>
                  <p className="text-gray-500 text-sm mt-1">Paste a question or draw on the Live Whiteboard.</p>
                </div>
                <button onClick={() => setWhiteboardOpen(!whiteboardOpen)} className="bg-[#0B132B] text-[#D4AF37] px-5 py-3 rounded-xl font-bold inline-flex items-center gap-2 hover:bg-blue-950 shadow-md">
                  <Layers size={18} /> {whiteboardOpen ? "Hide Whiteboard" : "Open Whiteboard"}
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
                      <button onClick={clearWhiteboard} className="text-xs font-bold text-gray-500 hover:text-[#0B132B] ml-2 flex items-center gap-1"><Eraser size={16} /> Clear</button>
                    </div>
                  </div>
                  <canvas ref={canvasRef} width={800} height={320}
                    onMouseDown={startDrawing} onMouseMove={draw}
                    onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
                    className="w-full bg-gray-50 rounded-xl border-2 border-dashed border-gray-300 cursor-crosshair" />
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
                      <label className="block text-xs font-bold text-gray-600 mb-1">Module</label>
                      <select value={helpSubject} onChange={(e) => setHelpSubject(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm">
                        <option value="">Select a module...</option>
                        {selectedSubjects.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Paste Assignment or Question</label>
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
                <p className="text-sm text-gray-500 mb-6">As an adult student, you manage your own bookings and payments.</p>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Module</label>
                    <select value={bookingSubject} onChange={(e) => setBookingSubject(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm">
                      <option value="">Select a module...</option>
                      {selectedSubjects.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Specific Topic</label>
                    <input type="text" value={bookingModule} onChange={(e) => setBookingModule(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm" placeholder="e.g. Thermodynamics" />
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
                      Session requested for {bookingSubject || "your module"}. Your tutor has been notified.
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="text-xl font-bold text-[#0B132B] mb-4">My Weekly Timetable</h2>
                {selectedSubjects.length === 0 ? (
                  <p className="text-sm text-gray-500">Select modules in your academic profile to see your timetable.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedSubjects.slice(0, 4).map((subj, idx) => {
                      const days = ["Mon", "Wed", "Fri", "Sat"];
                      const times = ["15:00 – 16:00", "16:00 – 17:00", "14:30 – 15:15", "10:00 – 11:30"];
                      const types = ["Lecture", "1-on-1", "Self-Study", "Exam Prep"];
                      return (
                        <div key={subj} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                          <div className="bg-[#0B132B] text-white text-xs font-bold px-3 py-2 rounded-lg w-14 text-center">{days[idx]}</div>
                          <div className="flex-grow">
                            <p className="font-bold text-[#0B132B] text-sm">{subj}</p>
                            <p className="text-xs text-gray-500">{times[idx]}</p>
                          </div>
                          <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded">{types[idx]}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============ PRACTICE TAB ============ */}
          {activeTab === "practice" && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold bg-[#D4AF37] text-[#0B132B] px-3 py-1 rounded-full">Quiz • +25 XP</span>
                  <span className="text-xs font-bold text-gray-500">{qualification || "No Qualification"}</span>
                </div>
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-600 mb-1">Choose Module</label>
                  <select value={quizSubject} onChange={(e) => { setQuizSubject(e.target.value); setQuizAnswer(null); setQuizSubmitted(false); }} className="w-full md:w-64 border border-gray-300 rounded-xl p-3 text-sm">
                    <option value="">Select module...</option>
                    {selectedSubjects.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                {quizSubject && (
                  <>
                    <h3 className="text-lg font-bold text-[#0B132B] mb-4">Practice Quiz: {quizSubject}</h3>
                    <p className="text-sm text-gray-600 mb-3">Sample question for this module. Each lecture unlocks a full module quiz.</p>
                    <div className="space-y-2">
                      {["Option A","Option B","Option C","Option D"].map((opt, idx) => (
                        <button key={idx} onClick={() => { setQuizAnswer(idx); setQuizSubmitted(false); }}
                          className={`w-full text-left p-4 rounded-xl border font-medium text-sm transition-colors ${quizAnswer === idx ? "border-[#0B132B] bg-[#0B132B]/5 font-bold" : "border-gray-200 hover:bg-gray-50"}`}>
                          {String.fromCharCode(65 + idx)}. {opt}
                        </button>
                      ))}
                    </div>
                    <button onClick={() => setQuizSubmitted(true)} disabled={quizAnswer === null} className="mt-4 bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold disabled:opacity-40">Submit Answer</button>
                    {quizSubmitted && (
                      <div className="mt-4 p-4 rounded-xl text-sm font-bold bg-blue-50 text-blue-800 border border-blue-200">
                        Answer submitted for {quizSubject}. Full results appear in Reports & Marks.
                      </div>
                    )}
                  </>
                )}
                {!quizSubject && <p className="text-sm text-gray-500">Select a module above to start a quiz.</p>}
              </div>
            </div>
          )}

          {/* ============ RESOURCES TAB ============ */}
          {activeTab === "resources" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0B132B]">Resource Vault</h2>
                <p className="text-gray-500 text-sm mt-1">Organised per selected module. Past papers, memos, and study notes.</p>
              </div>
              {selectedSubjects.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
                  <p className="text-gray-500">Add modules in your Academic Profile to unlock folders.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {selectedSubjects.map((subj) => (
                    <div key={subj} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="bg-[#0B132B] p-2 rounded-lg text-[#D4AF37]"><FolderOpen size={20} /></div>
                        <div>
                          <h3 className="font-bold text-[#0B132B] text-sm">{subj}</h3>
                          <p className="text-xs text-gray-500">{qualification || "Module"} folder</p>
                        </div>
                      </div>
                      <div className="space-y-2">
                        {[
                          { label: "Past Exam Papers", icon: FileText },
                          { label: "Memorandums", icon: FileText },
                          { label: "Study Notes", icon: BookMarked },
                          { label: "Video Lectures", icon: Video },
                          { label: "Textbook References", icon: ClipboardList },
                        ].map((item) => (
                          <button key={item.label} className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 text-left text-sm text-gray-700">
                            <item.icon size={16} className="text-blue-600" /> {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============ REPORTS TAB ============ */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center flex-wrap gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B132B]">Reports & Marks</h2>
                  <p className="text-gray-500 text-sm mt-1">Enter marks per module, see quiz results and term report.</p>
                </div>
                <label className="bg-[#0B132B] text-white text-sm font-bold px-5 py-3 rounded-xl cursor-pointer hover:bg-blue-900 flex items-center gap-2">
                  <Upload size={16} /> Upload Transcript
                  <input type="file" className="hidden" onChange={(e) => setUploadedReportFile(e.target.files?.[0]?.name || null)} />
                </label>
              </div>
              {uploadedReportFile && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-sm font-medium text-green-800">
                  Uploaded: {uploadedReportFile}
                </div>
              )}

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-[#0B132B] mb-4">Module Marks</h3>
                {selectedSubjects.length === 0 ? (
                  <p className="text-sm text-gray-500">Add modules in your Academic Profile first.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedSubjects.map((subj) => (
                      <div key={subj} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <span className="flex-grow text-sm font-medium text-gray-700">{subj}</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={reportMarks[subj] || ""}
                          onChange={(e) => setReportMarks({ ...reportMarks, [subj]: e.target.value })}
                          placeholder="%"
                          className="w-24 border border-gray-300 rounded-lg p-2 text-sm text-center"
                        />
                        <span className="text-xs font-bold text-gray-500">%</span>
                      </div>
                    ))}
                    <button className="mt-4 bg-[#0B132B] text-white px-6 py-2 rounded-lg font-bold text-sm flex items-center gap-2">
                      <Save size={16} /> Save Marks
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============ FINANCE TAB ============ */}
          {activeTab === "finance" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0B132B]">Fees & Payments</h2>
                <p className="text-gray-500 text-sm mt-1">As an adult student, you manage your own tuition payments here.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-[#0B132B] mb-4">Outstanding Balance</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg"><DollarSign size={24} /></div>
                    <div>
                      <p className="text-3xl font-bold text-[#0B132B]">R 4,500.00</p>
                      <p className="text-xs text-gray-500">Due: 31 March 2026</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <button className="w-full bg-[#0B132B] text-white py-3 rounded-xl font-bold hover:bg-blue-900">Pay with PayFast</button>
                    <button className="w-full bg-[#D4AF37] text-[#0B132B] py-3 rounded-xl font-bold hover:bg-yellow-400">Pay with Instant EFT</button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-[#0B132B] mb-4">Upload Proof of Payment</h3>
                  <p className="text-sm text-gray-500 mb-4">Already paid via bank transfer? Upload your receipt to clear your balance.</p>
                  <label className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 mb-4">
                    <Upload size={24} className="text-gray-400 mb-2" />
                    <span className="text-sm font-bold text-[#0B132B]">Choose Receipt File</span>
                    <input type="file" className="hidden" onChange={(e) => setPaymentFile(e.target.files?.[0]?.name || null)} />
                  </label>
                  {paymentFile && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs font-bold text-blue-800 mb-4">
                      Selected: {paymentFile}
                    </div>
                  )}
                  <button onClick={() => setPaymentSuccess(true)} className="w-full bg-[#0B132B] text-white py-3 rounded-xl font-bold hover:bg-blue-900">Submit Proof</button>
                  {paymentSuccess && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800 font-medium">
                      Proof of payment submitted. Accounts will verify within 24 hours.
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-[#0B132B] mb-4">Payment History</h3>
                <div className="space-y-2">
                  {[
                    { date: "2026-02-15", desc: "Term 1 Tuition", amount: "R 4,500.00", status: "Paid" },
                    { date: "2025-11-20", desc: "Registration Fee", amount: "R 500.00", status: "Paid" },
                  ].map((inv, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                      <div>
                        <p className="text-sm font-bold text-[#0B132B]">{inv.desc}</p>
                        <p className="text-xs text-gray-500">{inv.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-[#0B132B]">{inv.amount}</p>
                        <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded">{inv.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============ COMMUNITY TAB ============ */}
          {activeTab === "community" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0B132B]">Student Community</h2>
                <p className="text-gray-500 text-sm mt-1">All registered students. Ask, share, and support each other. Voice notes allowed.</p>
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col md:flex-row gap-3">
                <input type="text" value={newPost} onChange={(e) => setNewPost(e.target.value)}
                  placeholder="Ask a question to other students..."
                  className="flex-grow border border-gray-300 rounded-xl px-4 py-3 text-sm" />
                <div className="flex gap-2">
                  <button onClick={() => setNewPostVoice(!newPostVoice)}
                    className={`px-4 py-3 rounded-xl font-bold text-sm flex items-center gap-2 ${newPostVoice ? "bg-red-500 text-white" : "bg-gray-100 text-gray-700"}`}>
                    <Mic size={16} /> {newPostVoice ? "Recording..." : "Voice"}
                  </button>
                  <button onClick={() => {
                    if (!newPost.trim()) return;
                    setCommunityPosts([{ author: `${user.first_name} (${qualification || "Student"})`, subject: selectedSubjects[0] || "General", question: newPost, replies: 0, points: "+10 XP", voiceNote: newPostVoice }, ...communityPosts]);
                    setNewPost("");
                    setNewPostVoice(false);
                  }} className="bg-[#0B132B] text-[#D4AF37] px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2">
                    <Send size={16} /> Post
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {communityPosts.map((post, idx) => (
                  <div key={idx} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex justify-between mb-2">
                      <p className="font-bold text-[#0B132B] text-sm">{post.author}</p>
                      <div className="flex items-center gap-2">
                        {post.voiceNote && <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded flex items-center gap-1"><Mic size={12} /> Voice</span>}
                        <span className="text-xs font-bold bg-gray-100 px-2 py-1 rounded">{post.subject}</span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mb-3">{post.question}</p>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-500 flex items-center gap-1"><MessageSquare size={12} /> {post.replies} student replies</span>
                      <span className="font-bold text-[#D4AF37]">{post.points}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ SETTINGS TAB ============ */}
          {activeTab === "settings" && (
            <div className="space-y-6 max-w-3xl">
              <div>
                <h2 className="text-2xl font-bold text-[#0B132B]">Profile & Settings</h2>
                <p className="text-gray-500 text-sm mt-1">Your personal details and student number.</p>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center gap-3 mb-4 p-4 bg-[#D4AF37]/10 rounded-xl border border-[#D4AF37]/30">
                  <div className="bg-[#0B132B] text-[#D4AF37] p-3 rounded-lg"><User size={20} /></div>
                  <div>
                    <p className="text-xs text-gray-600 font-bold">STUDENT NUMBER</p>
                    <p className="font-mono text-lg font-bold text-[#0B132B]">{profile?.student_number || "Generating..."}</p>
                  </div>
                </div>
                <form onSubmit={saveProfileDetails} className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">First Name</label>
                      <input type="text" value={profileForm.first_name} onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Last Name</label>
                      <input type="text" value={profileForm.last_name} onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">ID Number</label>
                    <input type="text" value={profileForm.id_number} onChange={(e) => setProfileForm({ ...profileForm, id_number: e.target.value })} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Address</label>
                    <input type="text" value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Institution</label>
                      <input type="text" value={profileForm.school} onChange={(e) => setProfileForm({ ...profileForm, school: e.target.value })} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Location</label>
                      <input type="text" value={profileForm.location} onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                    </div>
                  </div>
                  {profileSaved && (
                    <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm font-bold text-green-800">Profile saved successfully.</div>
                  )}
                  <button type="submit" className="bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2">
                    <Save size={16} /> Save Profile
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-[#0B132B] mb-4">Academic Profile</h3>
                <p className="text-sm text-gray-600 mb-4">Institution: <strong>{institution}</strong><br/>Qualification: <strong>{qualification || "Not Set"}</strong><br/>NQF Level: <strong>{nqfLevel}</strong></p>
                <button onClick={() => setShowSetupModal(true)} className="bg-[#D4AF37] text-[#0B132B] px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2">
                  <GraduationCap size={16} /> Update Academic Profile
                </button>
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
                <label className="block text-sm font-bold text-[#0B132B] mb-2">Institution Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {INSTITUTIONS.map((inst) => (
                    <button key={inst} type="button" onClick={() => { setInstitution(inst); setFaculty(""); setQualification(""); setSelectedSubjects([]); }}
                      className={`p-4 rounded-xl border-2 font-bold text-left ${institution === inst ? "border-[#0B132B] bg-[#0B132B] text-[#D4AF37]" : "border-gray-200 text-[#0B132B] hover:border-gray-300"}`}>
                      <div>{inst}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-[#0B132B] mb-2">Faculty</label>
                <select value={faculty} onChange={(e) => { setFaculty(e.target.value); setQualification(""); setSelectedSubjects([]); }} className="w-full border border-gray-300 rounded-xl p-3 font-bold text-[#0B132B]">
                  <option value="">Select Faculty...</option>
                  {availableFaculties.map(f => <option key={f.name} value={f.name}>{f.name}</option>)}
                </select>
              </div>

              {faculty && (
                <div>
                  <label className="block text-sm font-bold text-[#0B132B] mb-2">Qualification</label>
                  <select value={qualification} onChange={(e) => { setQualification(e.target.value); setSelectedSubjects([]); }} className="w-full border border-gray-300 rounded-xl p-3 font-bold text-[#0B132B]">
                    <option value="">Select Qualification...</option>
                    {availableQualifications.map(q => <option key={q.name} value={q.name}>{q.name}</option>)}
                  </select>
                </div>
              )}

              {qualification && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-[#0B132B] mb-2">NQF Level</label>
                    <select value={nqfLevel} onChange={(e) => setNqfLevel(e.target.value)} className="w-full border border-gray-300 rounded-xl p-3 text-sm">
                      {NQF_LEVELS.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-[#0B132B] mb-2">Modules</label>
                    <div className="grid grid-cols-2 gap-2">
                      {availableModules.map((mod) => {
                        const active = selectedSubjects.includes(mod);
                        return (
                          <button key={mod} type="button" onClick={() => toggleSubject(mod)}
                            className={`text-left p-3 rounded-lg border text-sm font-medium flex items-center justify-between ${active ? "bg-[#0B132B] text-white border-[#0B132B]" : "bg-gray-50 text-[#0B132B] border-gray-200"}`}>
                            {mod}{active && <Check size={14} />}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-4 flex gap-2">
                      <input type="text" value={customSubjectInput} onChange={(e) => setCustomSubjectInput(e.target.value)}
                        placeholder="Other module not listed..."
                        className="flex-grow border border-gray-300 rounded-xl p-3 text-sm" />
                      <button type="button" onClick={addCustomSubject} className="bg-[#0B132B] text-white px-4 py-3 rounded-xl font-bold text-sm flex items-center gap-2">
                        <Plus size={16} /> Add
                      </button>
                    </div>
                  </div>
                </>
              )}

              <button onClick={saveAcademicProfile} className="w-full bg-[#D4AF37] text-[#0B132B] py-3 rounded-xl font-bold text-base hover:bg-yellow-400 shadow-lg">
                Save My Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}