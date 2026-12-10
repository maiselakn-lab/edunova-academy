"use client";
import Link from "next/link";
import { ArrowLeft, User, Mail, Lock, AlertTriangle } from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="p-8 max-w-3xl mx-auto">
      <Link href="/portal/learner" className="inline-flex items-center gap-2 text-gray-500 hover:text-[#0B132B] font-bold mb-6">
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
      
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold text-[#0B132B]">Account Settings</h1>
        <p className="text-gray-500 mt-1">Manage your personal information and security.</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 mb-8">
        <h2 className="text-xl font-bold text-[#0B132B] mb-6 flex items-center gap-2"><User size={20}/> Profile Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">First Name</label>
            <input type="text" defaultValue="alphues" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B132B] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Last Name</label>
            <input type="text" defaultValue="motshele" className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B132B] outline-none" />
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input type="email" defaultValue="learner@test.com" className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B132B] outline-none bg-gray-50" disabled />
          </div>
          <p className="text-xs text-gray-400 mt-1">Contact support to change your registered email.</p>
        </div>

        <button className="bg-[#0B132B] text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-900 transition-colors">
          Save Changes
        </button>
      </div>

      {/* Danger Zone */}
      <div className="bg-red-50 rounded-2xl border border-red-100 p-8">
        <h2 className="text-lg font-bold text-red-700 mb-2 flex items-center gap-2"><AlertTriangle size={20}/> Danger Zone</h2>
        <p className="text-sm text-red-600 mb-4">Once you delete your account, there is no going back. Please be certain.</p>
        <button className="bg-red-600 text-white px-6 py-2 rounded-lg font-bold text-sm hover:bg-red-700 transition-colors">
          Delete Account
        </button>
      </div>
    </div>
  );
}