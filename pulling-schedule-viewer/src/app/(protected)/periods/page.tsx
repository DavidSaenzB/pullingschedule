'use client';
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { students } from '../../../data/scheduleData';

export default function PeriodsPage() {
  const [filter, setFilter] = useState<'Both' | 'Monday' | 'Tuesday'>('Both');
  const [expanded, setExpanded] = useState<Set<number>>(new Set([1, 2, 3]));
  const filteredStudents = useMemo(() => filter === 'Both' ? students : students.filter((s) => s.testingDay === filter), [filter]);
  const periodGroups = useMemo(() => {
    const groups = new Map<number, typeof students>();
    filteredStudents.forEach((s) => { if (!groups.has(s.period)) groups.set(s.period, []); groups.get(s.period)!.push(s); });
    return Array.from(groups.entries()).sort(([a], [b]) => a - b);
  }, [filteredStudents]);
  const toggle = (p: number) => setExpanded((prev) => { const next = new Set(prev); next.has(p) ? next.delete(p) : next.add(p); return next; });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="font-bold text-2xl text-navy">Periods</h1><p className="text-sm text-slate-500 mt-1">Students organized by class period</p></div>
        <div className="flex bg-[#F1F5F9] rounded-lg p-0.5 self-start">
          {(['Both', 'Monday', 'Tuesday'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${filter === f ? 'bg-white text-navy shadow-sm' : 'text-slate-500'}`}>{f}</button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {periodGroups.map(([period, periodStudents]) => {
          const isExpanded = expanded.has(period);
          return (
            <div key={period} className="bg-white rounded-2xl shadow-soft overflow-hidden">
              <button onClick={() => toggle(period)} className="w-full flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  {isExpanded ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronRight className="w-5 h-5 text-slate-400" />}
                  <span className="font-semibold text-navy text-lg">Period {period}</span>
                  <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg font-medium">{periodStudents.length}</span>
                </div>
              </button>
              {isExpanded && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="border-t border-slate-100">
                  <div className="grid grid-cols-12 gap-2 px-6 py-3 bg-white text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                    <span className="col-span-1">#</span><span className="col-span-2">Last</span><span className="col-span-2">First</span>
                    <span className="col-span-2 hidden sm:block">Teacher</span><span className="col-span-2 hidden sm:block">Source</span><span className="col-span-1">Day</span>
                  </div>
                  {periodStudents.sort((a, b) => a.destinationTeacher.localeCompare(b.destinationTeacher) || a.fullName.localeCompare(b.fullName)).map((s, idx) => (
                    <div key={s.id} className={`grid grid-cols-12 gap-2 px-6 py-3 text-sm border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                      <span className="col-span-1 text-slate-400 font-medium">{idx + 1}</span>
                      <span className="col-span-2 font-medium text-navy">{s.lastName}</span>
                      <span className="col-span-2 text-navy">{s.firstName}</span>
                      <span className="col-span-2 hidden sm:block text-slate-500">{s.destinationTeacher}</span>
                      <span className="col-span-2 hidden sm:block text-slate-400 text-xs">{s.sourceTeacher}</span>
                      <span className="col-span-1">{s.day === 'Day 1' ? <span className="px-2.5 py-1 bg-orange-50 text-orange-600 rounded-full text-[10px] font-bold tracking-wide uppercase">Day 1</span> : s.day === 'Day 2' ? <span className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full text-[10px] font-bold tracking-wide uppercase">Day 2</span> : <span className="px-2.5 py-1 bg-terracotta/10 text-terracotta rounded-full text-[10px] font-bold tracking-wide uppercase">&mdash;</span>}</span>
                    </div>
                  ))}
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
