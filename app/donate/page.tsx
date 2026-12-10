"use client";

import { useState } from "react";
import PublicNavbar from "@/components/layout/PublicNavbar";
import { Heart, Loader2, ShieldCheck, Laptop, Shirt, Ticket, ArrowRight, CheckCircle2 } from "lucide-react";

export default function DonatePage() {
  const [activeTab, setActiveTab] = useState<"cash" | "physical" | "voucher">("cash");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Cash Form State
  const [amount, setAmount] = useState<number | string>(100);
  const [customAmount, setCustomAmount] = useState('');

  // Physical/Voucher Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    itemType: "School Uniform",
    details: ""
  });

  const handleDonateCash = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const finalAmount = customAmount ? parseFloat(customAmount) : Number(amount);

    if (isNaN(finalAmount) || finalAmount < 10) {
      alert("Please enter a valid amount (minimum R10).");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch('https://edunova-academy-qkk5.onrender.com/api/donate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: finalAmount })
      });
      const data = await response.json();
      if (response.ok && data.payment_url) {
        window.location.href = data.payment_url;
      } else {
        alert("Payment gateway setup incomplete.");
      }
    } catch (error) {
      console.error(error);
      alert("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDonateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate API call for physical items
    setTimeout(() => {
      setIsLoading(false);
      setSuccess(true);
    }, 1500);
  };

  return (
    <div className="flex flex-col min-h-screen bg-brand-grey">
      <PublicNavbar />
      
      {/* Header Section */}
      <section className="bg-brand-navy py-20 px-4 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-gold opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="relative z-10">
          <Heart className="mx-auto text-brand-gold mb-6" size={48} />
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">
            Support Our Mission
          </h1>
          <p className="text-gray-300 max-w-2xl mx-auto text-lg">
            Your donation helps provide scholarships, school supplies, and academic support to underprivileged learners across South Africa.
          </p>
        </div>
      </section>

      {/* Main Content Container */}
      <section className="flex-grow flex items-start justify-center px-4 -mt-10 pb-20 relative z-20">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-200 w-full max-w-3xl overflow-hidden">
          
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-200">
            <button 
              onClick={() => setActiveTab("cash")} 
              className={`flex-1 py-5 font-bold text-lg flex items-center justify-center gap-2 transition-colors ${activeTab === 'cash' ? 'text-brand-navy border-b-4 border-brand-navy bg-gray-50' : 'text-gray-500 hover:text-brand-navy'}`}
            >
              <Heart size={20} /> Cash Donation
            </button>
            <button 
              onClick={() => setActiveTab("physical")} 
              className={`flex-1 py-5 font-bold text-lg flex items-center justify-center gap-2 transition-colors ${activeTab === 'physical' ? 'text-brand-navy border-b-4 border-brand-navy bg-gray-50' : 'text-gray-500 hover:text-brand-navy'}`}
            >
              <Shirt size={20} /> Uniforms & Gadgets
            </button>
            <button 
              onClick={() => setActiveTab("voucher")} 
              className={`flex-1 py-5 font-bold text-lg flex items-center justify-center gap-2 transition-colors ${activeTab === 'voucher' ? 'text-brand-navy border-b-4 border-brand-navy bg-gray-50' : 'text-gray-500 hover:text-brand-navy'}`}
            >
              <Ticket size={20} /> Vouchers
            </button>
          </div>

          <div className="p-8 md:p-12">
            
            {/* CASH DONATION FORM */}
            {activeTab === "cash" && (
              <form onSubmit={handleDonateCash} className="animate-in fade-in duration-300">
                <h2 className="text-2xl font-bold text-brand-navy mb-6">Make a Contribution</h2>
                <div className="grid grid-cols-3 gap-3 mb-6">
                  {[100, 500, 1000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => { setAmount(val); setCustomAmount(''); }}
                      className={`py-4 rounded-xl font-bold border-2 transition-all ${
                        amount === val ? 'border-brand-navy bg-brand-navy text-white shadow-md' : 'border-gray-200 text-gray-600 hover:border-brand-navy/50'
                      }`}
                    >
                      R{val}
                    </button>
                  ))}
                </div>
                <div className="mb-8">
                  <input
                    type="number"
                    placeholder="Or enter custom amount (ZAR)"
                    value={customAmount}
                    onChange={(e) => { setCustomAmount(e.target.value); setAmount(''); }}
                    className="w-full p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-navy text-lg font-medium"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-brand-navy text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-900 transition-colors flex justify-center items-center gap-2 shadow-lg"
                >
                  {isLoading ? <><Loader2 className="animate-spin" size={20} /> Processing...</> : <>Proceed to Payment <ArrowRight size={20}/></>}
                </button>
                <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
                  <ShieldCheck size={16} className="text-brand-teal" />
                  Secure 256-bit SSL Encrypted Payment
                </div>
              </form>
            )}

            {/* PHYSICAL ITEMS FORM */}
            {activeTab === "physical" && (
              <form onSubmit={handleDonateItem} className="animate-in fade-in duration-300">
                {success ? (
                  <div className="text-center py-12">
                    <CheckCircle2 size={64} className="text-brand-teal mx-auto mb-6" />
                    <h2 className="text-2xl font-bold text-brand-navy mb-2">Thank You!</h2>
                    <p className="text-gray-600">Our team will contact you shortly to arrange the pickup or drop-off of your donation.</p>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold text-brand-navy mb-2">Donate Uniforms, Shoes, or Gadgets</h2>
                    <p className="text-gray-500 mb-6">We visit schools across SA. Fill in your details and we will arrange a pickup or drop-off.</p>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Your Name</label>
                        <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                        <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Phone / WhatsApp</label>
                        <input required type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Item Type</label>
                        <select value={formData.itemType} onChange={e => setFormData({...formData, itemType: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white">
                          <option>School Uniforms</option>
                          <option>Shoes & Socks</option>
                          <option>Laptops / Computers</option>
                          <option>Tablets / Gadgets</option>
                          <option>Stationery</option>
                          <option>Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-gray-700 mb-1">Details (Quantity, Condition, etc.)</label>
                      <textarea required value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none h-24" placeholder="e.g. 5 pairs of school shoes, slightly used."></textarea>
                    </div>
                    <button type="submit" disabled={isLoading} className="w-full bg-brand-navy text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-900 transition-colors flex justify-center items-center gap-2 shadow-lg">
                      {isLoading ? <><Loader2 className="animate-spin" size={20} /> Submitting...</> : "Arrange Donation"}
                    </button>
                  </>
                )}
              </form>
            )}

            {/* VOUCHER FORM */}
            {activeTab === "voucher" && (
              <form onSubmit={handleDonateItem} className="animate-in fade-in duration-300">
                {success ? (
                  <div className="text-center py-12">
                    <CheckCircle2 size={64} className="text-brand-teal mx-auto mb-6" />
                    <h2 className="text-2xl font-bold text-brand-navy mb-2">Voucher Noted!</h2>
                    <p className="text-gray-600">Thank you. Our team will contact you to receive the voucher codes.</p>
                  </div>
                ) : (
                  <>
                    <h2 className="text-2xl font-bold text-brand-navy mb-2">Donate Vouchers</h2>
                    <p className="text-gray-500 mb-6">Have grocery, stationery, or clothing vouchers? We accept all types.</p>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Your Name</label>
                        <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Email</label>
                        <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Phone / WhatsApp</label>
                        <input required type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Voucher Type</label>
                        <select value={formData.itemType} onChange={e => setFormData({...formData, itemType: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none bg-white">
                          <option>Grocery Vouchers</option>
                          <option>Stationery Vouchers</option>
                          <option>Clothing Store Vouchers</option>
                          <option>Tech / Electronics Vouchers</option>
                          <option>Other</option>
                        </select>
                      </div>
                    </div>
                    <div className="mb-6">
                      <label className="block text-sm font-bold text-gray-700 mb-1">Details (Value, Quantity, etc.)</label>
                      <textarea required value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-navy outline-none h-24" placeholder="e.g. 2x R500 Takealot vouchers."></textarea>
                    </div>
                    <button type="submit" disabled={isLoading} className="w-full bg-brand-navy text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-900 transition-colors flex justify-center items-center gap-2 shadow-lg">
                      {isLoading ? <><Loader2 className="animate-spin" size={20} /> Submitting...</> : "Submit Voucher Info"}
                    </button>
                  </>
                )}
              </form>
            )}

          </div>
        </div>
      </section>
    </div>
  );
}