"use client";
import Link from "next/link";
import { ArrowLeft, Bot, Send, User } from "lucide-react";
import { useState } from "react";

export default function AIAssistantPage() {
  const [messages, setMessages] = useState([
    { role: 'ai', text: "Hello! I'm your EduNova AI Tutor. What would you like to study today?" }
  ]);
  const [input, setInput] = useState("");

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    setMessages([...messages, { role: 'user', text: input }]);
    setInput("");
    // Mock AI response
    setTimeout(() => {
      setMessages(prev => [...prev, { role: 'ai', text: "That's a great question. Let's break it down step-by-step..." }]);
    }, 1000);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <Link href="/portal/student" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0B132B] font-bold mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
      
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-[#0B132B] flex items-center gap-2"><Bot className="text-[#D4AF37]" /> AI Study Assistant</h1>
          <p className="text-gray-500 mt-1">Get instant help with your homework and exam prep.</p>
        </div>
      </div>

      <div className="flex-grow bg-white rounded-2xl border border-gray-100 shadow-sm flex flex-col overflow-hidden">
        <div className="flex-grow overflow-y-auto p-6 space-y-6">
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'ai' ? 'bg-[#0B132B] text-[#D4AF37]' : 'bg-gray-100 text-gray-600'}`}>
                {msg.role === 'ai' ? <Bot size={20} /> : <User size={20} />}
              </div>
              <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'ai' ? 'bg-gray-50 text-gray-800 rounded-tl-none' : 'bg-[#0B132B] text-white rounded-tr-none'}`}>
                <p className="text-sm leading-relaxed">{msg.text}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <form onSubmit={handleSend} className="flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask a question..." 
              className="flex-grow p-4 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#0B132B] bg-white" 
            />
            <button type="submit" className="bg-[#0B132B] text-white px-6 rounded-xl font-bold hover:bg-blue-900 transition-colors flex items-center gap-2">
              <Send size={18} /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}