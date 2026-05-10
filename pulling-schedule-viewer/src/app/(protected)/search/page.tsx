'use client';
import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Users } from 'lucide-react';
import { searchStudents } from '../../../data/scheduleData';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => { const timer = setTimeout(() => setDebounced(query), 300); return () => clearTimeout(timer); }, [query]);
  useEffect(() => { document.getElementById('search-input')?.focus(); }, []);

  const results = useMemo(() => debounced.trim() ? searchStudents(debounced) : [], [debounced]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof results>();
    results.forEach((r) => { if (!map.has(r.destinationTeacher)) map.set(r.destinationTeacher, []); map.get(r.destinationTeacher)!.push(r); });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [results]);

  const highlight = (text: string, q: string) => {
    if (!q.trim()) return text;
    const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) => part.toLowerCase() === q.toLowerCase() ? <mark key={i} className="bg-[#BFDBFE] text-[#1E40AF] rounded px-0.5">{part}</mark> : <span key={i}>{part}</span>);
  };

  return (
    <div className="space-y-6">
      <div><h1 className="font-bold text-2xl text-navy">Search Students</h1><p className="text-sm text-slate-500 mt-1">Find students by name</p></div>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input id="search-input" type="text" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by first name, last name, or full name..."
          className="w-full pl-12 pr-12 py-3.5 bg-white rounded-2xl text-sm shadow-soft focus:outline-none focus:ring-2 focus:ring-terracotta focus:border-transparent transition-all" />
        {query && <button onClick={() => setQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"><X className="w-5 h-5" /></button>}
      </div>
      <AnimatePresence mode="wait">
        {debounced.trim() ? (
          <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <p className="text-sm text-[#64748B] mb-4">{results.length} student{results.length !== 1 ? 's' : ''} found</p>
            {grouped.length === 0 ? (
              <div className="text-center py-16"><Search className="w-12 h-12 mx-auto text-[#E2E8F0] mb-3" /><p className="text-[#94A3B8] font-medium">No students found</p><p className="text-xs text-[#94A3B8] mt-1">Try a different search term</p></div>
            ) : (
              <div className="space-y-4">
                {grouped.map(([teacher, students]) => (
                  <div key={teacher} className="bg-white rounded-2xl shadow-soft overflow-hidden">
                    <div className="px-6 py-4 bg-slate-50 flex items-center gap-3">
                      <Users className="w-5 h-5 text-slate-400" />
                      <span className="font-semibold text-base text-navy">{teacher}</span>
                      <span className="text-xs text-slate-500 bg-white px-2.5 py-1 rounded-lg font-medium">{students.length}</span>
                    </div>
                    <div className="divide-y divide-slate-50">
                      {students.map((s, idx) => (
                        <div key={s.id} className={`flex items-center justify-between px-6 py-3.5 text-sm transition-colors hover:bg-slate-50 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                          <div className="flex items-center gap-4"><span className="font-medium text-navy">{highlight(s.fullName, debounced)}</span><span className="text-xs text-slate-400">Period {s.period}</span></div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-slate-500 hidden sm:block">{s.sourceTeacher}</span>
                            {s.day === 'Day 1' ? <span className="px-2.5 py-1 bg-orange-50 text-orange-600 rounded-full text-[10px] font-bold tracking-wide uppercase">Day 1</span> : s.day === 'Day 2' ? <span className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold tracking-wide uppercase">Day 2</span> : <span className="px-2.5 py-1 bg-terracotta/10 text-terracotta rounded-full text-[10px] font-bold tracking-wide uppercase">&mdash;</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-16">
            <Search className="w-12 h-12 mx-auto text-[#E2E8F0] mb-3" /><p className="text-[#94A3B8]">Start typing to search students</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
