"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Filter, ShoppingCart, Download, Sparkles } from "lucide-react";

export default function LibraryShopPage() {
  const [cart, setCart] = useState<number[]>([]);
  const [activeGrade, setActiveGrade] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Mock data based on your screenshots
  const resources = [
    { id: 1, title: "NOTES BUNDLE AFR-HL", grade: "Grade 4", subject: "Languages", price: 255, oldPrice: 330, type: "Bundle" },
    { id: 2, title: "SUCCESS PACK MATHS", grade: "Grade 5", subject: "Mathematics", price: 160, oldPrice: 190, type: "Pack" },
    { id: 3, title: "HONORS BUNDLE TERM 1", grade: "Grade 7", subject: "All Subjects", price: 750, oldPrice: 999, type: "Bundle" },
    { id: 4, title: "NS NOTES", grade: "Grade 7", subject: "Natural Sciences", price: 49.99, oldPrice: null, type: "Notes" },
    { id: 5, title: "A+ PACK AFRIKAANS FAL", grade: "Grade 4", subject: "Languages", price: 239, oldPrice: 299, type: "Pack" },
    { id: 6, title: "GEOGRAPHY SUCCESS PACK", grade: "Grade 7", subject: "Geography", price: 240, oldPrice: 300, type: "Pack" },
  ];

  const handleAddToCart = (id: number) => {
    if (!cart.includes(id)) setCart([...cart, id]);
  };

  const filteredResources = resources.filter(res => {
    const matchesGrade = activeGrade === "All" || res.grade === activeGrade;
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) || res.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGrade && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA] pb-20 font-sans">
      
      {/* Header Area */}
      <div className="bg-white border-b border-gray-200 pt-12 pb-8 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-3xl font-serif font-bold text-[#0B132B] mb-2">Study materials</h1>
          <p className="text-gray-500 mb-6">A little preparation. A lot more confidence.</p>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {["Grade R", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"].map((g) => (
                <button 
                  key={g} 
                  onClick={() => setActiveGrade(g)}
                  className={`px-4 py-1.5 rounded-full text-sm font-bold border transition-colors ${activeGrade === g ? 'bg-[#0B132B] text-white border-[#0B132B]' : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'}`}
                >
                  {g}
                </button>
              ))}
            </div>
            
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input type="text" placeholder="Search a subject, title..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B132B]" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-8 flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar Filters */}
        <div className="w-full md:w-64 shrink-0">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm sticky top-24">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800 flex items-center gap-2"><Filter size={16}/> Filters</h3>
              <span className="text-xs text-brand-royal cursor-pointer hover:underline">Reset</span>
            </div>
            {["Subject", "Resource type", "Term", "More filters"].map((filter) => (
              <div key={filter} className="mb-4 border-b border-gray-100 pb-4 last:border-0">
                <label className="block text-sm font-bold text-gray-700 mb-2">{filter}</label>
                <select className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:outline-none bg-white">
                  <option>All {filter.toLowerCase()}s</option>
                </select>
              </div>
            ))}
            
            <div className="mt-6 bg-blue-50 p-4 rounded-lg">
              <h4 className="font-bold text-[#0B132B] mb-1">Need a hand?</h4>
              <p className="text-xs text-gray-600 mb-3">Let's find the right material for your learner.</p>
              <Link href="/contact" className="text-sm font-bold text-blue-600 hover:underline flex items-center gap-1">Contact us →</Link>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-grow">
          <div className="mb-4 flex justify-between items-center">
            <p className="text-sm text-gray-500 font-medium">{filteredResources.length} resources</p>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-bold text-gray-700">Sort by</span>
              <select className="p-1 border border-gray-300 rounded bg-white font-medium text-gray-700">
                <option>Featured mix</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((res) => (
              <div key={res.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-lg transition-all flex flex-col overflow-hidden group">
                {/* Fake Cover Image (Colored block for now) */}
                <div className="h-48 bg-gray-100 flex items-center justify-center relative overflow-hidden">
                   <span className="text-gray-400 font-bold text-lg">{res.grade} {res.subject}</span>
                   <div className="absolute top-2 right-2 bg-[#0B132B] text-white text-xs font-bold px-2 py-1 rounded">PDF</div>
                </div>
                
                <div className="p-5 flex-grow flex flex-col">
                  <p className="text-xs text-blue-600 font-bold mb-1 uppercase tracking-wider">{res.grade} • {res.subject}</p>
                  <h3 className="font-bold text-[#0B132B] text-lg leading-tight mb-2 group-hover:text-blue-600 transition-colors">{res.title}</h3>
                  <button className="text-sm font-bold text-blue-600 flex items-center gap-1 hover:underline mt-auto">Read more →</button>
                  
                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-end justify-between">
                    <div>
                      {res.oldPrice && <p className="text-xs text-gray-400 line-through">R{res.oldPrice.toFixed(2)}</p>}
                      <p className="font-bold text-[#0B132B] text-xl">R{res.price.toFixed(2)}</p>
                    </div>
                    <button onClick={() => handleAddToCart(res.id)} className={`px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-colors ${cart.includes(res.id) ? 'bg-green-100 text-green-700' : 'bg-[#0B132B] text-white hover:bg-blue-900'}`}>
                      <ShoppingCart size={16} /> {cart.includes(res.id) ? 'Added' : 'Add to cart'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Yellow Custom Pack Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-16">
        <div className="bg-[#F5A623] rounded-3xl p-8 md:p-12 shadow-lg flex flex-col md:flex-row items-center justify-between relative overflow-hidden">
          <div className="relative z-10 max-w-2xl">
            <h2 className="text-3xl font-serif font-bold text-[#0B132B] mb-4 flex items-center gap-2"><Sparkles /> Looking for something specific?</h2>
            <p className="text-[#0B132B] text-lg mb-4 font-medium">If you have the demarcation or topics, we can create a custom study pack for your learner — for an extra R50 per subject per term.</p>
            <p className="text-[#0B132B]/80 text-sm mb-6">Custom packs take 3-7 business days after your payment is confirmed — keep an eye on your email for your download link.</p>
            <button className="bg-[#0B132B] text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors shadow-xl">Request a custom pack</button>
          </div>
        </div>
      </div>

    </div>
  );
}