"use client";

import { useState } from "react";
import Link from "next/link";
import PublicNavbar from '@/components/layout/PublicNavbar';
import { Search, Filter, ShoppingCart, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";

type ShopItem = {
  id: number;
  title: string;
  grade: string;
  level: string;
  subject: string;
  price: number;
  oldPrice: number | null;
  type: string;
  image: string;
};

export default function ShopPage() {
  const [cart, setCart] = useState<number[]>([]);
  const [activeLevel, setActiveLevel] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Rich mock data covering Primary, High School, TVET, and University
  const shopItems: ShopItem[] = [
    { id: 1, title: "Grade 4 Maths Success Pack", grade: "Grade 4", level: "Primary School", subject: "Mathematics", price: 160, oldPrice: 190, type: "Pack", image: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=400&q=80" },
    { id: 2, title: "Grade 7 Natural Sciences Bundle", grade: "Grade 7", level: "Primary School", subject: "Natural Sciences", price: 255, oldPrice: 330, type: "Bundle", image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=400&q=80" },
    { id: 3, title: "Grade 12 Maths P1 (Nov 2025)", grade: "Grade 12", level: "High School", subject: "Mathematics", price: 49.99, oldPrice: null, type: "Past Paper", image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=400&q=80" },
    { id: 4, title: "Grade 11 Physical Sciences Notes", grade: "Grade 11", level: "High School", subject: "Physical Sciences", price: 120, oldPrice: 150, type: "Notes", image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=400&q=80" },
    { id: 5, title: "TVET N4 Financial Accounting Pack", grade: "N4", level: "TVET College", subject: "Accounting", price: 240, oldPrice: 300, type: "Pack", image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=400&q=80" },
    { id: 6, title: "TVET N6 Engineering Science Notes", grade: "N6", level: "TVET College", subject: "Engineering", price: 180, oldPrice: 210, type: "Notes", image: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?auto=format&fit=crop&w=400&q=80" },
    { id: 7, title: "University Statistics 101 Bundle", grade: "1st Year", level: "University", subject: "Statistics", price: 450, oldPrice: 550, type: "Bundle", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80" },
    { id: 8, title: "Research Methodology Guide", grade: "Honours", level: "University", subject: "Research", price: 300, oldPrice: null, type: "Notes", image: "https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=400&q=80" },
  ];

  const levels = ["All", "Primary School", "High School", "TVET College", "University"];

  const handleAddToCart = (id: number) => {
    if (!cart.includes(id)) setCart([...cart, id]);
  };

  const filteredItems = shopItems.filter(item => {
    const matchesLevel = activeLevel === "All" || item.level === activeLevel;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 font-sans">
      <PublicNavbar />
      
      {/* Header Area */}
      <section className="bg-white border-b border-gray-200 pt-12 pb-8">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h1 className="text-4xl font-serif font-bold text-[#0B132B] mb-2">Study Materials</h1>
              <p className="text-gray-500 text-lg">A little preparation. A lot more confidence.</p>
            </div>
            
            {/* Cart Summary Floating */}
            {cart.length > 0 && (
              <div className="hidden md:flex items-center gap-3 bg-[#0B132B] text-white px-6 py-3 rounded-xl shadow-lg animate-in fade-in">
                <ShoppingCart size={20} className="text-[#D4AF37]" />
                <span className="font-bold">{cart.length} Items in Cart</span>
                <button className="bg-[#D4AF37] text-[#0B132B] px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-yellow-500 transition-colors">Checkout</button>
              </div>
            )}
          </div>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-8">
            <div className="flex flex-wrap gap-2">
              {levels.map((lvl) => (
                <button 
                  key={lvl} 
                  onClick={() => setActiveLevel(lvl)}
                  className={`px-5 py-2 rounded-full text-sm font-bold border transition-colors ${activeLevel === lvl ? 'bg-[#0B132B] text-white border-[#0B132B]' : 'bg-gray-50 text-gray-600 border-gray-300 hover:border-gray-400'}`}
                >
                  {lvl}
                </button>
              ))}
            </div>
            
            <div className="relative w-full md:w-80 shrink-0">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search a subject, title..." 
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)} 
                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0B132B] shadow-sm" 
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 flex-grow">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 flex flex-col md:flex-row gap-8">
          
          {/* Sidebar Filters */}
          <div className="w-full md:w-64 shrink-0">
            <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-[#0B132B] flex items-center gap-2"><Filter size={16}/> Filters</h3>
                <button onClick={() => { setActiveLevel("All"); setSearchQuery(""); }} className="text-xs text-blue-600 font-bold hover:underline">Reset</button>
              </div>
              
              {["Subject", "Resource Type", "Term"].map((filter) => (
                <div key={filter} className="mb-5 border-b border-gray-100 pb-5 last:border-0">
                  <label className="block text-sm font-bold text-gray-700 mb-2">{filter}</label>
                  <select className="w-full p-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0B132B] bg-gray-50">
                    <option>All {filter.toLowerCase()}s</option>
                  </select>
                </div>
              ))}
              
              <div className="mt-6 bg-blue-50 p-5 rounded-xl border border-blue-100">
                <h4 className="font-bold text-[#0B132B] mb-1">Need a hand?</h4>
                <p className="text-xs text-gray-600 mb-3">Let's find the right material for your learner.</p>
                <Link href="/contact" className="text-sm font-bold text-blue-600 hover:underline flex items-center gap-1">Contact us <ArrowRight size={14}/></Link>
              </div>
            </div>
          </div>

          {/* Product Grid */}
          <div className="flex-grow">
            <div className="mb-6 flex justify-between items-center">
              <p className="text-sm text-gray-500 font-medium">{filteredItems.length} resources available</p>
              <div className="flex items-center gap-2 text-sm">
                <span className="font-bold text-gray-700">Sort by:</span>
                <select className="p-1.5 border border-gray-300 rounded-lg bg-white font-medium text-gray-700 focus:outline-none">
                  <option>Featured mix</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredItems.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden group">
                  
                  {/* Product Image (Mock) */}
                  <div className="h-44 bg-gray-100 relative overflow-hidden">
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-3 right-3 bg-[#0B132B] text-white text-xs font-bold px-2.5 py-1 rounded-md shadow-md">
                      {item.type}
                    </div>
                  </div>
                  
                  {/* Product Details */}
                  <div className="p-6 flex-grow flex flex-col">
                    <p className="text-xs text-blue-600 font-bold mb-1 uppercase tracking-wider">{item.level} • {item.subject}</p>
                    <h3 className="font-bold text-[#0B132B] text-lg leading-tight mb-2 group-hover:text-blue-600 transition-colors">{item.title}</h3>
                    <button className="text-sm font-bold text-[#0B132B] flex items-center gap-1 hover:underline mt-auto">Read more →</button>
                    
                    {/* Price & Cart Action */}
                    <div className="mt-5 pt-5 border-t border-gray-100 flex items-end justify-between">
                      <div>
                        {item.oldPrice && <p className="text-xs text-gray-400 line-through font-medium">R{item.oldPrice.toFixed(2)}</p>}
                        <p className="font-bold text-[#0B132B] text-2xl">R{item.price.toFixed(2)}</p>
                      </div>
                      
                      {cart.includes(item.id) ? (
                        <button className="px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 bg-green-50 text-green-700 border border-green-200">
                          <CheckCircle2 size={18} /> Added
                        </button>
                      ) : (
                        <button onClick={() => handleAddToCart(item.id)} className="px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 bg-[#0B132B] text-white hover:bg-blue-900 transition-colors shadow-md">
                          <ShoppingCart size={18} /> Add to cart
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredItems.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl border border-gray-200">
                <Search size={48} className="mx-auto text-gray-300 mb-4" />
                <h3 className="text-xl font-bold text-[#0B132B] mb-1">No materials found</h3>
                <p className="text-gray-500">Try adjusting your search or filters.</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Yellow Custom Pack Banner (Gold Branding) */}
      <section className="max-w-[1400px] mx-auto px-6 sm:px-12 lg:px-16 mb-20">
        <div className="bg-[#D4AF37] rounded-3xl p-8 md:p-12 shadow-xl flex flex-col md:flex-row items-center justify-between relative overflow-hidden">
          
          {/* Decorative Background */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-20 rounded-full blur-3xl -mr-20 -mt-20"></div>
          
          <div className="relative z-10 max-w-3xl">
            <h2 className="text-3xl font-serif font-bold text-[#0B132B] mb-4 flex items-center gap-3">
              <Sparkles /> Looking for something specific?
            </h2>
            <p className="text-[#0B132B] text-lg mb-4 font-medium">
              If you have the demarcation or topics, we can create a custom study pack for your learner — for an extra R50 per subject per term.
            </p>
            <p className="text-[#0B132B]/80 text-sm mb-6">
              Custom packs take 3-7 business days after your payment is confirmed — keep an eye on your email for your download link.
            </p>
            <button className="bg-[#0B132B] text-white px-8 py-3.5 rounded-xl font-bold hover:bg-blue-900 transition-colors shadow-lg flex items-center gap-2">
              Request a custom pack <ArrowRight size={18}/>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}