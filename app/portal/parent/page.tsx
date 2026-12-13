"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Home, Users, CreditCard, MessageSquare, Settings, LogOut,
  Bell, Menu, PlayCircle, Star, Award, Target, ArrowRight,
  BookOpen, DollarSign, Clock, CheckCircle2, TrendingUp,
  Video, Upload, Save, X, User, Wallet, ShieldCheck, GraduationCap,
  Sparkles, Plus, FolderOpen, Link as LinkIcon, AlertCircle,
  Heart, Send 
} from "lucide-react";

export default function ParentDashboard() {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Active Tab
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "children" | "communication" | "finance" | "settings" 
  >("dashboard");

  // Link Child State
  const [linkCode, setLinkCode] = useState("");
  const [linkError, setLinkError] = useState("");
  const [linkSuccess, setLinkSuccess] = useState(false);
  const [isLinking, setIsLinking] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("edunova_token");
      const userData = localStorage.getItem("edunova_user");
      if (!token || !userData) { router.replace("/login/parent"); return; }
      setUser(JSON.parse(userData));

      const fetchData = async () => {
        try {
          const response = await fetch("https://edunova-academy-qkk5.onrender.com/api/parent/dashboard", {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (response.ok) setDashboardData(await response.json());
        } catch (err) { console.error(err); }
        finally { setIsLoading(false); }
      };
      fetchData();
    }
  }, [router]);

  const handleLogout = () => { localStorage.clear(); router.push("/login/parent"); };

  const handleLinkChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkError(""); setLinkSuccess(false); setIsLinking(true);
    const token = localStorage.getItem("edunova_token");

    try {
      const res = await fetch(`https://edunova-academy-qkk5.onrender.com/api/parent/link-child?link_code=${linkCode}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setLinkSuccess(true);
        setLinkCode("");
        // Refresh dashboard
        const dashRes = await fetch("https://edunova-academy-qkk5.onrender.com/api/parent/dashboard", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (dashRes.ok) setDashboardData(await dashRes.json());
      } else {
        setLinkError(data.detail || "Failed to link child.");
      }
    } catch (err) { setLinkError("Network error. Please try again."); }
    finally { setIsLinking(false); }
  };

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <p className="text-[#0B132B] font-bold">Loading parent portal...</p>
      </div>
    );
  }

  const navItems = [
    { id: "dashboard", label: "Parent Dashboard", icon: Home },
    { id: "children", label: "My Children", icon: Users },
    { id: "communication", label: "Communication", icon: MessageSquare },
    { id: "finance", label: "Fees & Payments", icon: CreditCard },
    { id: "settings", label: "Profile & Settings", icon: Settings },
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
              <span className="font-bold">EduNova Parent</span>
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
            <span className="text-sm font-bold text-gray-500 hidden md:block">Parent Portal</span>
          </div>
          <div className="flex items-center gap-6">
            <button className="relative text-gray-500"><Bell size={22} /><span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span></button>
            <div className="flex items-center gap-3 border-l border-gray-200 pl-6">
              <div className="w-10 h-10 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold">{user.first_name.charAt(0)}</div>
              <div className="hidden md:block">
                <p className="text-sm font-bold text-[#0B132B] leading-tight">{user.first_name} {user.last_name}</p>
                <p className="text-xs text-gray-500 capitalize">Parent</p>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-6 md:p-8">

          {/* ============ DASHBOARD TAB ============ */}
          {activeTab === "dashboard" && (
            <div className="space-y-8">
              {/* Hero Banner */}
              <div className="relative bg-gradient-to-r from-[#0B132B] to-blue-900 rounded-3xl p-8 md:p-10 shadow-xl overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                <Star className="absolute top-6 right-8 text-white/10" size={140} />
                <div className="relative z-10">
                  <h1 className="text-3xl font-serif font-bold text-white mb-2">Welcome, {user.first_name}!</h1>
                  <p className="text-blue-100 mb-6 max-w-xl text-lg">Monitor your child's academic progress, attendance, and fees all in one place.</p>
                </div>
                <div className="absolute bottom-8 right-8 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5 text-center min-w-[200px] z-10">
                  <p className="text-xs text-gray-300 mb-1">Outstanding Balance</p>
                  <p className="text-3xl font-bold text-[#D4AF37]">{dashboardData?.outstanding_balance || "R 0.00"}</p>
                  <button onClick={() => setActiveTab("finance")} className="text-xs text-white font-bold underline mt-2">Pay Now</button>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center"><Users size={28} /></div>
                  <div><p className="text-sm text-gray-500 font-medium">Linked Children</p><p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.children?.length || 0}</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-green-50 text-green-500 rounded-full flex items-center justify-center"><TrendingUp size={28} /></div>
                  <div><p className="text-sm text-gray-500 font-medium">Overall Average</p><p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.children?.[0]?.average || "N/A"}</p></div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center"><DollarSign size={28} /></div>
                  <div><p className="text-sm text-gray-500 font-medium">Outstanding Fees</p><p className="text-2xl font-bold text-[#0B132B]">{dashboardData?.outstanding_balance || "R 0.00"}</p></div>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  {/* Children Overview */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-bold text-[#0B132B]">My Children</h2>
                      <button onClick={() => setActiveTab("children")} className="text-sm font-bold text-blue-600 hover:underline">View All</button>
                    </div>
                    <div className="space-y-4">
                      {dashboardData?.children?.length ? dashboardData.children.map((child: any) => (
                        <div key={child.id} className="flex items-center gap-4 p-4 border border-gray-100 rounded-xl bg-gray-50">
                          <div className="w-12 h-12 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold">{child.name?.charAt(0)}</div>
                          <div className="flex-grow">
                            <h3 className="font-bold text-[#0B132B]">{child.name} {child.surname}</h3>
                            <p className="text-sm text-gray-500">{child.grade} • {child.school}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">Average</p>
                            <p className="text-lg font-bold text-[#0B132B]">{child.average}</p>
                          </div>
                        </div>
                      )) : (
                        <div className="text-center py-6">
                          <p className="text-gray-500 text-sm mb-3">No children linked yet.</p>
                          <button onClick={() => setActiveTab("children")} className="bg-[#0B132B] text-white px-6 py-2 rounded-lg font-bold text-sm">Link a Child</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  {/* Quick Link Action */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="text-lg font-bold text-[#0B132B] mb-4 flex items-center gap-2"><LinkIcon size={18}/> Link New Child</h2>
                    <form onSubmit={handleLinkChild} className="space-y-3">
                      <input required type="text" placeholder="Enter Child's Link Code (e.g. LNK-1234)" value={linkCode} onChange={(e) => setLinkCode(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#0B132B] outline-none text-sm font-mono" />
                      {linkError && <div className="p-2 bg-red-50 text-red-600 rounded text-xs flex items-center gap-1"><AlertCircle size={14}/> {linkError}</div>}
                      {linkSuccess && <div className="p-2 bg-green-50 text-green-600 rounded text-xs flex items-center gap-1"><CheckCircle2 size={14}/> Child linked successfully!</div>}
                      <button type="submit" disabled={isLinking} className="w-full bg-[#0B132B] text-white py-2.5 rounded-xl font-bold text-sm hover:bg-blue-900">
                        {isLinking ? "Linking..." : "Link Child"}
                      </button>
                    </form>
                  </div>

                  {/* Payment Banner */}
                  <div className="bg-[#0B132B] rounded-2xl shadow-lg p-6 text-white border-t-4 border-[#D4AF37]">
                    <h2 className="text-lg font-bold mb-2">School Fees</h2>
                    <p className="text-sm text-gray-300 mb-4">View invoices and pay securely with PayFast or Instant EFT.</p>
                    <button onClick={() => setActiveTab("finance")} className="w-full bg-[#D4AF37] text-[#0B132B] py-2 rounded-lg font-bold text-sm hover:bg-yellow-500">Go to Fees</button>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* ============ CHILDREN TAB ============ */}
          {activeTab === "children" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#0B132B]">My Children</h2>
                  <p className="text-gray-500 text-sm mt-1">View detailed progress for each linked learner.</p>
                </div>
              </div>

              {(!dashboardData?.children || dashboardData.children.length === 0) ? (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
                  <Users size={48} className="mx-auto text-gray-300 mb-4" />
                  <p className="text-gray-500 mb-4">You have not linked any children yet.</p>
                  <p className="text-sm text-gray-400 mb-4">Ask your child for their Parent Link Code (e.g. LNK-1234) and enter it on the Dashboard tab to link them.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {dashboardData.children.map((child: any) => (
                    <div key={child.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-[#0B132B] text-white rounded-full flex items-center justify-center font-bold text-2xl">{child.name?.charAt(0)}</div>
                        <div>
                          <h3 className="text-xl font-bold text-[#0B132B]">{child.name} {child.surname}</h3>
                          <p className="text-sm text-gray-500">{child.grade} • {child.school}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-green-50 rounded-xl p-3 text-center border border-green-100">
                          <p className="text-xs text-green-700 font-bold uppercase">Average</p>
                          <p className="text-2xl font-bold text-[#0B132B]">{child.average}</p>
                        </div>
                        <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
                          <p className="text-xs text-blue-700 font-bold uppercase">Attendance</p>
                          <p className="text-2xl font-bold text-[#0B132B]">{child.attendance}</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <button className="w-full bg-[#0B132B] text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-900">
                          View Full Report Card
                        </button>
                        <button className="w-full border border-gray-300 text-[#0B132B] py-3 rounded-xl font-bold text-sm hover:bg-gray-50">
                          Book Tutoring Session
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ============ FINANCE TAB ============ */}
          {activeTab === "finance" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0B132B]">Fees & Payments</h2>
                <p className="text-gray-500 text-sm mt-1">Pay school fees, purchase study materials, and view your payment history.</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-[#0B132B]">Outstanding Balance</h3>
                    <div className="bg-red-50 text-red-600 p-2 rounded-lg"><DollarSign size={20} /></div>
                  </div>
                  <p className="text-4xl font-bold text-[#0B132B] mb-2">{dashboardData?.outstanding_balance || "R 0.00"}</p>
                  <p className="text-sm text-gray-500 mb-6">Please clear your balance before the end of term.</p>
                  <button className="w-full bg-[#0B132B] text-white py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors shadow-md">
                    Pay Now (PayFast)
                  </button>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-[#0B132B]">Upload Proof of Payment</h3>
                    <div className="bg-blue-50 text-blue-600 p-2 rounded-lg"><Upload size={20} /></div>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">Paid via bank transfer? Upload your receipt for verification.</p>
                  <label className="border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 mb-4">
                    <Upload size={24} className="text-gray-400 mb-2" />
                    <span className="text-sm font-bold text-[#0B132B]">Choose Receipt</span>
                    <input type="file" className="hidden" />
                  </label>
                  <button className="w-full border border-gray-300 text-[#0B132B] py-3 rounded-xl font-bold hover:bg-gray-50">
                    Submit Receipt
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="font-bold text-[#0B132B] mb-4">Payment History</h3>
                <div className="space-y-3">
                  {[
                    { date: "2026-02-15", desc: "Term 1 School Fees", amount: "R 4,500.00", status: "Paid" },
                    { date: "2026-01-10", desc: "Registration Fee", amount: "R 500.00", status: "Paid" },
                  ].map((tx, i) => (
                    <div key={i} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                      <div>
                        <p className="text-sm font-bold text-[#0B132B]">{tx.desc}</p>
                        <p className="text-xs text-gray-500">{tx.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-[#0B132B]">{tx.amount}</p>
                        <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded">{tx.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ============ SETTINGS TAB ============ */}
          {activeTab === "settings" && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0B132B]">Profile & Settings</h2>
                <p className="text-gray-500 text-sm mt-1">Manage your personal details and notification preferences.</p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="font-bold text-[#0B132B] mb-4">Personal Details</h3>
                <form className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">First Name</label>
                      <input type="text" defaultValue={user.first_name} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-600 mb-1">Last Name</label>
                      <input type="text" defaultValue={user.last_name} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Email Address</label>
                    <input type="email" defaultValue={user.email} className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1">Phone / WhatsApp</label>
                    <input type="text" placeholder="+27 XX XXX XXXX" className="w-full border border-gray-300 rounded-xl p-3 text-sm" />
                  </div>
                  <button type="submit" className="bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2">
                    <Save size={16} /> Save Changes
                  </button>
                </form>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="font-bold text-[#0B132B] mb-4">Notifications</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="text-sm text-gray-700">Email me about fee due dates</span>
                    <input type="checkbox" defaultChecked className="w-5 h-5 accent-[#0B132B]" />
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="text-sm text-gray-700">SMS me when my child's marks are released</span>
                    <input type="checkbox" defaultChecked className="w-5 h-5 accent-[#0B132B]" />
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="text-sm text-gray-700">Weekly progress summary</span>
                    <input type="checkbox" className="w-5 h-5 accent-[#0B132B]" />
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
          {/* ============ COMMUNICATION TAB ============ */}
          {activeTab === "communication" && (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-[#0B132B]">Communication Hub</h2>
                <p className="text-gray-500 text-sm mt-1">Safeguarded messaging with your child's assigned tutor and the academy admin team.</p>
              </div>

              {/* Safeguarding Banner */}
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                <ShieldCheck size={20} className="text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-amber-900">All messages are monitored by Admin</p>
                  <p className="text-xs text-amber-700 mt-1">This chat is part of our safeguarding policy for minors. Any attempt by a tutor to move the conversation off-platform will be flagged to you and the admin team immediately.</p>
                </div>
              </div>

              <div className="grid lg:grid-cols-3 gap-6">
                {/* Left: Tutor Profiles */}
                <div className="lg:col-span-1 space-y-4">
                  <h3 className="font-bold text-[#0B132B] text-sm uppercase tracking-wider">Assigned Tutors</h3>
                  {[
                    { name: "Mr. T. Nkosi", subject: "Mathematics", learner: "Lerato Mokoena", sace: true, saps: true, image: "👨🏾‍🏫" },
                    { name: "Mrs. K. Zulu", subject: "English Home Language", learner: "Lerato Mokoena", sace: true, saps: true, image: "👩🏾‍🏫" },
                    { name: "Dr. A. Smith", subject: "Physical Sciences", learner: "Kabelo Mokoena", sace: true, saps: true, image: "👨🏼‍🔬" },
                  ].map((tutor, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-[#0B132B] text-white rounded-full flex items-center justify-center text-2xl">{tutor.image}</div>
                        <div>
                          <p className="font-bold text-[#0B132B] text-sm">{tutor.name}</p>
                          <p className="text-xs text-gray-500">{tutor.subject}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 mb-3">
                        {tutor.sace && (
                          <span className="text-[10px] font-bold bg-green-100 text-green-700 px-2 py-1 rounded flex items-center gap-1"><ShieldCheck size={10}/> SACE</span>
                        )}
                        {tutor.saps && (
                          <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded flex items-center gap-1"><ShieldCheck size={10}/> SAPS</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mb-3">Teaching: <strong>{tutor.learner}</strong></p>
                      <button className="w-full bg-[#0B132B] text-white py-2 rounded-lg text-sm font-bold hover:bg-blue-900">
                        Message Tutor
                      </button>
                    </div>
                  ))}

                  {/* Admin Contact Card */}
                  <div className="bg-[#0B132B] rounded-2xl shadow-lg p-4 text-white">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 bg-[#D4AF37] text-[#0B132B] rounded-full flex items-center justify-center font-bold"><ShieldCheck size={20}/></div>
                      <div>
                        <p className="font-bold text-sm">Academy Admin Team</p>
                        <p className="text-xs text-gray-300">Academic support</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-300 mb-3">Have a concern about fees, safeguarding, or academic progress? Message the admin team directly.</p>
                    <button className="w-full bg-[#D4AF37] text-[#0B132B] py-2 rounded-lg text-sm font-bold hover:bg-yellow-500">
                      Message Admin
                    </button>
                  </div>
                </div>

                {/* Right: Message Threads */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="font-bold text-[#0B132B] text-sm uppercase tracking-wider">Recent Conversations</h3>

                  {/* Message Thread 1 */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <p className="font-bold text-[#0B132B]">Mr. T. Nkosi • Mathematics</p>
                        <p className="text-xs text-gray-500">About: Lerato Mokoena</p>
                      </div>
                      <span className="text-xs text-gray-400">2 hours ago</span>
                    </div>
                    <div className="space-y-3 mb-4">
                      <div className="flex gap-2">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-sm">👨🏾‍🏫</div>
                        <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 max-w-md">
                          Good day. Lerato did very well in today's trigonometry test, she scored 85%. Please encourage her to continue with the past papers for the final exam.
                        </div>
                      </div>
                      <div className="flex gap-2 justify-end">
                        <div className="bg-[#0B132B] text-white rounded-lg p-3 text-sm max-w-md">
                          That's wonderful news! Thank you for the update. I will remind her to practice more.
                        </div>
                      </div>
                      {/* Safeguarding Flag Example */}
                      <div className="flex gap-2">
                        <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-sm">⚠️</div>
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800 max-w-md">
                          <strong>Admin flag:</strong> A message from this tutor was flagged for review. The admin team has been notified and is monitoring the conversation.
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <input type="text" placeholder="Type your message..." className="flex-grow border border-gray-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B132B]" />
                      <button className="bg-[#0B132B] text-white px-6 rounded-xl font-bold text-sm"><Send size={16}/></button>
                    </div>
                  </div>

                  {/* Message Thread 2 */}
                  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex justify-between items-center mb-3">
                      <div>
                        <p className="font-bold text-[#0B132B]">Academy Admin • Billing</p>
                        <p className="text-xs text-gray-500">About: Outstanding Fees</p>
                      </div>
                      <span className="text-xs text-gray-400">Yesterday</span>
                    </div>
                    <div className="flex gap-2 mb-4">
                      <div className="w-8 h-8 bg-[#D4AF37] rounded-full flex items-center justify-center text-sm text-[#0B132B]">🛡️</div>
                      <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 max-w-md">
                        Good day. Your Term 1 fee of R4,500 is now due. Please log in to the Fees tab to make a payment or upload a receipt. Thank you.
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <input type="text" placeholder="Type your message..." className="flex-grow border border-gray-300 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B132B]" />
                      <button className="bg-[#0B132B] text-white px-6 rounded-xl font-bold text-sm"><Send size={16}/></button>
                    </div>
                  </div>

                  {/* Wellness Check-In Card */}
                  <div className="bg-gradient-to-br from-green-50 to-white rounded-2xl border border-green-100 shadow-sm p-5">
                    <h3 className="font-bold text-[#0B132B] mb-2 flex items-center gap-2"><Heart size={18} className="text-red-500"/> Weekly Wellness Check-In</h3>
                    <p className="text-sm text-gray-600 mb-4">How is Lerato feeling about her schoolwork this week?</p>
                    <div className="grid grid-cols-3 gap-2">
                      <button className="bg-green-100 text-green-800 py-3 rounded-xl font-bold text-sm hover:bg-green-200">
                        😊 Great
                      </button>
                      <button className="bg-yellow-100 text-yellow-800 py-3 rounded-xl font-bold text-sm hover:bg-yellow-200">
                        😐 Okay
                      </button>
                      <button className="bg-red-100 text-red-800 py-3 rounded-xl font-bold text-sm hover:bg-red-200">
                        😟 Struggling
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}