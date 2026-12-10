"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Star, User, ChevronRight } from "lucide-react";

type Tutor = {
  id: number;
  name: string;
  subject: string;
  grade: string;
  rating: number;
  reviews: number;
  bio: string;
  image_url: string;
};

export default function TutorDirectoryPage() {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchTutors = async () => {
      try {
        // Fetching from the new backend route
        const response = await fetch("https://edunova-academy-qkk5.onrender.com/api/public/tutors");
        if (response.ok) {
          const data = await response.json();
          setTutors(data);
        }
      } catch (error) {
        console.error("Failed to load tutors", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTutors();
  }, []);

  const filteredTutors = tutors.filter((tutor) => 
    tutor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tutor.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-20">
      
      {/* Premium Header */}
      <div className="bg-[#0B132B] px-8 py-20 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37] opacity-10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="relative z-10 max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">
            Find a Tutor
          </h1>
          <p className="text-blue-100 text-lg max-w-xl mx-auto mb-8">
            Browse our directory of verified, expert educators ready to help you excel.
          </p>

          {/* Search Bar */}
          <div className="bg-white p-2 rounded-xl shadow-lg flex items-center max-w-lg mx-auto">
            <div className="pl-4 text-gray-400"><Search size={20} /></div>
            <input 
              type="text" 
              placeholder="Search by subject or name..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 outline-none text-gray-700 font-medium rounded-xl"
            />
            <button className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors">
              Search
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-8 -mt-8 relative z-20">
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <User size={48} className="text-gray-300 mb-4 animate-pulse" />
            <p className="text-gray-500 font-bold">Tutor directory is loading...</p>
          </div>
        ) : filteredTutors.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
            <Search size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-xl font-bold text-[#0B132B]">No tutors found</h3>
            <p className="text-gray-500">Try adjusting your search terms.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTutors.map((tutor) => (
              <div key={tutor.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden group">
                
                {/* Image & Rating Overlay */}
                <div className="h-48 bg-gray-200 relative">
                  <img src={tutor.image_url} alt={tutor.name} className="w-full h-full object-cover" />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                    <Star size={14} className="text-[#D4AF37]" fill="#D4AF37" />
                    <span className="font-bold text-sm text-[#0B132B]">{tutor.rating}</span>
                    <span className="text-xs text-gray-500">({tutor.reviews})</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-1">{tutor.subject}</p>
                  <h3 className="text-xl font-bold text-[#0B132B] mb-1">{tutor.name}</h3>
                  <p className="text-sm text-gray-500 font-medium mb-4">{tutor.grade}</p>
                  <p className="text-sm text-gray-600 line-clamp-2 mb-6">{tutor.bio}</p>
                  
                  <div className="flex items-center gap-3 mt-auto pt-4 border-t border-gray-100">
                    <Link href={`/tutors/${tutor.id}`} className="flex-grow text-center border-2 border-[#0B132B] text-[#0B132B] font-bold py-2 rounded-lg hover:bg-gray-50 transition-colors">
                      View Profile
                    </Link>
                    <Link href="/tutoring" className="flex-grow text-center bg-[#0B132B] text-white font-bold py-2 rounded-lg hover:bg-blue-900 transition-colors">
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}