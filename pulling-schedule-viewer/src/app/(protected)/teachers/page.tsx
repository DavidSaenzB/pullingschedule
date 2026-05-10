'use client';
import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { getTeacherSummaries } from '../../../data/scheduleData';
import { Users, Printer } from 'lucide-react';

export default function TeachersPage() {
  const router = useRouter();
  const summaries = getTeacherSummaries();
  const [filter, setFilter] = useState<'Both' | 'Monday' | 'Tuesday'>('Both');
  const filtered = useMemo(() => filter === 'Both' ? summaries : summaries.filter((t) => t.testingDays.includes(filter)), [summaries, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-bold text-2xl text-navy">Teachers</h1>
          <p className="text-sm text-slate-500 mt-1">{filtered.length} testing rooms</p>
        </div>
        <div className="flex bg-[#F1F5F9] rounded-lg p-0.5 self-start">
          {(['Both', 'Monday', 'Tuesday'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${filter === f ? 'bg-white text-navy shadow-sm' : 'text-slate-500'}`}>{f}</button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((teacher, i) => (
          <motion.button key={`${teacher.name}-${teacher.testingDays.join('-')}`}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
            onClick={() => router.push(`/teacher/${encodeURIComponent(teacher.name)}`)}
            className="bg-white rounded-2xl p-5 text-left shadow-soft hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-navy group-hover:text-terracotta transition-colors">{teacher.name}</h3>
                  <button
                    onClick={(e) => { e.stopPropagation(); router.push(`/teacher/${encodeURIComponent(teacher.name)}`); setTimeout(() => window.print(), 500); }}
                    className="no-print p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-navy transition-colors"
                    title="Print this teacher's roster"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
                {teacher.extension && <span className="inline-block mt-1 px-2.5 py-0.5 bg-slate-100 rounded-full text-xs text-slate-500 font-medium">Ext. {teacher.extension}</span>}
              </div>
              <div className="flex items-center gap-1.5 text-blue-500 bg-blue-50 px-2 py-1 rounded-lg"><Users className="w-4 h-4" /><span className="font-bold text-lg">{teacher.studentCount}</span></div>
            </div>
            <div className="flex items-center gap-2 mt-4 flex-wrap">
              {teacher.hasDay1 && <span className="px-2.5 py-1 bg-orange-50 text-orange-600 rounded-full text-xs font-semibold">Day 1</span>}
              {teacher.hasDay2 && <span className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-semibold">Day 2</span>}
              {teacher.hasWhiteRows && <span className="px-2.5 py-1 bg-terracotta/10 text-terracotta rounded-full text-xs font-semibold">Unassigned</span>}
              {teacher.testingDays.map((d) => <span key={d} className="px-2.5 py-1 bg-slate-50 text-slate-500 rounded-full text-xs font-medium">{d}</span>)}
            </div>
            <div className="mt-4 pt-3 border-t border-slate-50 text-xs text-slate-400 font-medium">Periods: {teacher.periods.sort((a, b) => a - b).join(', ')}</div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
