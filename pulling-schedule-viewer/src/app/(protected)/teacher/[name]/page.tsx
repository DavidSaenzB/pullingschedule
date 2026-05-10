'use client';
import { useParams, useRouter } from 'next/navigation';
import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronDown, ChevronRight } from 'lucide-react';
import PrintButton from '../../../../components/PrintButton';
import { getStudentsByTeacher } from '../../../../data/scheduleData';

export default function TeacherDetailPage() {
  const { name } = useParams<{ name: string }>();
  const router = useRouter();
  const teacherName = decodeURIComponent(name || '');
  const students = getStudentsByTeacher(teacherName);
  const [expandedPeriods, setExpandedPeriods] = useState<Set<number>>(new Set());

  const { ext: extension, day1Count, day2Count, whiteCount, periodGroups } = useMemo(() => {
    const ext = students[0]?.extension || '';
    return {
      ext, day1Count: students.filter((s) => s.day === 'Day 1').length,
      day2Count: students.filter((s) => s.day === 'Day 2').length,
      whiteCount: students.filter((s) => s.day === '—').length,
      periodGroups: students.reduce((m, s) => { if (!m.has(s.period)) m.set(s.period, []); m.get(s.period)!.push(s); return m; }, new Map<number, typeof students>()),
    };
  }, [students]);

  const togglePeriod = (p: number) => setExpandedPeriods((prev) => { const next = new Set(prev); next.has(p) ? next.delete(p) : next.add(p); return next; });

  if (!students.length) return <div className="text-center py-20"><p className="text-[#94A3B8]">Teacher not found</p></div>;

  return (
    <div className="space-y-6">
      <button onClick={() => router.push('/teachers')} className="flex items-center gap-2 text-sm text-[#64748B] hover:text-[#0F172A] transition-colors"><ArrowLeft className="w-4 h-4" /> Teachers</button>
      <div>
        <div className="flex items-center justify-between">
          <h1 className="font-bold text-2xl text-[#0F172A] font-[Poppins]">{teacherName}</h1>
          <PrintButton label="Print Roster" />
        </div>
        <div className="flex items-center gap-3 mt-2 flex-wrap">
          {extension && <span className="px-2 py-0.5 bg-[#F1F5F9] rounded-full text-xs text-[#64748B] font-medium">Ext. {extension}</span>}
          <span className="text-sm text-[#64748B]">{students.length} students</span>
          <span className="px-2 py-0.5 bg-[#FFF2CC] text-[#92400E] rounded-full text-xs font-medium">{day1Count} Day 1</span>
          <span className="px-2 py-0.5 bg-[#DBEAFE] text-[#1E40AF] rounded-full text-xs font-medium">{day2Count} Day 2</span>
          {whiteCount > 0 && <span className="px-2 py-0.5 bg-[#FEE2E2] text-[#991B1B] rounded-full text-xs font-medium">{whiteCount} Unassigned</span>}
        </div>
      </div>
      <div className="space-y-3">
        {Array.from(periodGroups.entries()).sort(([a], [b]) => a - b).map(([period, periodStudents]) => {
          const isExpanded = expandedPeriods.has(period);
          return (
            <div key={period} className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
              <button onClick={() => togglePeriod(period)} className="w-full flex items-center justify-between px-5 py-3 hover:bg-[#F8FAFC] transition-colors">
                <div className="flex items-center gap-3">
                  {isExpanded ? <ChevronDown className="w-4 h-4 text-[#94A3B8]" /> : <ChevronRight className="w-4 h-4 text-[#94A3B8]" />}
                  <span className="font-semibold text-[#0F172A] font-[Poppins]">Period {period}</span>
                  <span className="text-xs text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded-full">{periodStudents.length}</span>
                </div>
              </button>
              {isExpanded && (
                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="border-t border-[#F1F5F9]">
                  <div className="grid grid-cols-12 gap-2 px-5 py-2 bg-[#F8FAFC] text-xs font-semibold text-[#64748B] uppercase">
                    <span className="col-span-1">#</span><span className="col-span-2">Last Name</span><span className="col-span-2 hidden md:block">2nd Last</span>
                    <span className="col-span-2">First Name</span><span className="col-span-2 hidden sm:block">Source</span><span className="col-span-1">Day</span><span className="col-span-2 hidden lg:block">Action</span>
                  </div>
                  {periodStudents.map((student, idx) => (
                    <div key={student.id} className={`grid grid-cols-12 gap-2 px-5 py-2.5 items-center text-sm border-t border-[#F1F5F9] transition-colors hover:brightness-95 ${student.dayColor === 'yellow' ? 'bg-[#FFF2CC]' : student.dayColor === 'blue' ? 'bg-[#DDEBF7]' : 'bg-white'}`}>
                      <span className="col-span-1 text-[#94A3B8] font-medium">{idx + 1}</span>
                      <span className="col-span-2 font-medium text-[#0F172A]">{student.lastName}</span>
                      <span className="col-span-2 hidden md:block text-[#64748B]">{student.secondLastName}</span>
                      <span className="col-span-2 text-[#0F172A]">{student.firstName}</span>
                      <span className="col-span-2 hidden sm:block text-[#64748B] text-xs">{student.sourceTeacher}</span>
                      <span className="col-span-1">
                        {student.day === 'Day 1' ? <span className="px-2 py-0.5 bg-[#FEF3C7] text-[#92400E] rounded-full text-xs font-medium">Day 1</span> :
                         student.day === 'Day 2' ? <span className="px-2 py-0.5 bg-[#DBEAFE] text-[#1E40AF] rounded-full text-xs font-medium">Day 2</span> :
                         <span className="px-2 py-0.5 bg-[#F1F5F9] text-[#64748B] rounded-full text-xs font-medium">&mdash;</span>}
                      </span>
                      <span className="col-span-2 hidden lg:block">
                        {student.day === '—' && (
                          <div className="flex gap-1">
                            <button className="px-2 py-0.5 bg-[#FFF2CC] text-[#92400E] rounded text-xs font-medium hover:bg-[#FDE68A]">Day 1</button>
                            <button className="px-2 py-0.5 bg-[#DBEAFE] text-[#1E40AF] rounded text-xs font-medium hover:bg-[#BFDBFE]">Day 2</button>
                          </div>
                        )}
                      </span>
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
