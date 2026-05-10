'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getWhiteRows, getStats, meta } from '../../../data/scheduleData';
import { LogOut, Clock, Shield, Tag, AlertTriangle, Printer } from 'lucide-react';
import { logout } from '../../actions/auth';

export default function SettingsPage() {
  const router = useRouter();
  const stats = getStats();
  const whiteRows = getWhiteRows();
  const [tags, setTags] = useState<Record<number, string>>({});
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [filter, setFilter] = useState<'All' | 'Monday' | 'Tuesday'>('All');

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const handleTag = (id: number, day: string) => setTags((prev) => ({ ...prev, [id]: day }));

  const toggleSelect = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const selectAll = () => {
    const visibleIds = filtered.map((s) => s.id);
    const allSelected = visibleIds.every((id) => selected.has(id));
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelected) visibleIds.forEach((id) => next.delete(id));
      else visibleIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const bulkTag = (day: string) => {
    setTags((prev) => {
      const next = { ...prev };
      selected.forEach((id) => { next[id] = day; });
      return next;
    });
    setSelected(new Set());
  };

  const filtered = filter === 'All' ? whiteRows : whiteRows.filter((r) => r.testingDay === filter);
  const selectedCount = Array.from(selected).filter((id) => filtered.some((s) => s.id === id)).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-bold text-2xl text-[#0F172A] font-[Poppins]">Settings</h1>
        <button
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:border-[#3B82F6] transition-all"
        >
          <Printer className="w-3.5 h-3.5" />
          Print
        </button>
      </div>

      {/* Session Card */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-[#DBEAFE] flex items-center justify-center"><Clock className="w-5 h-5 text-[#1E40AF]" /></div>
          <div><h2 className="font-semibold text-[#0F172A] font-[Poppins]">Session</h2><p className="text-xs text-[#64748B]">Manage your active session</p></div>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={() => window.location.reload()} className="flex-1 py-2.5 rounded-lg border border-[#E2E8F0] text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] transition-colors">Refresh App</button>
          <button onClick={handleLogout} className="flex-1 py-2.5 rounded-lg bg-[#EF4444] hover:bg-[#DC2626] text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"><LogOut className="w-4 h-4" />Logout Now</button>
        </div>
      </div>

      {/* White Row Manager with Bulk Assignment */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#FFF2CC] flex items-center justify-center"><Tag className="w-5 h-5 text-[#92400E]" /></div>
            <div>
              <h2 className="font-semibold text-[#0F172A] font-[Poppins]">White Row Manager</h2>
              <p className="text-xs text-[#64748B]">Tag unassigned students to Day 1 or Day 2</p>
            </div>
            <span className="px-2 py-0.5 bg-[#F1F5F9] text-[#64748B] rounded-full text-xs font-medium">{stats.whiteCount} rows</span>
            <span className="px-2 py-0.5 bg-[#FEE2E2] text-[#991B1B] rounded-full text-xs font-medium">{stats.uniqueWhiteCount} students</span>
          </div>
          <div className="flex bg-[#F1F5F9] rounded-lg p-0.5 self-start">
            {(['All', 'Monday', 'Tuesday'] as const).map((f) => (
              <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${filter === f ? 'bg-white text-[#0F172A] shadow-sm' : 'text-[#64748B]'}`}>{f}</button>
            ))}
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {filtered.length > 0 && (
          <div className="no-print flex items-center gap-3 mb-3 p-3 bg-[#F8FAFC] rounded-lg">
            <button
              onClick={selectAll}
              className="text-xs font-medium text-[#3B82F6] hover:text-[#1E40AF] transition-colors"
            >
              {filtered.every((s) => selected.has(s.id)) ? 'Deselect All' : 'Select All'}
            </button>
            <span className="text-xs text-[#94A3B8]">{selectedCount} selected</span>
            {selectedCount > 0 && (
              <>
                <span className="text-[#E2E8F0]">|</span>
                <button
                  onClick={() => bulkTag('Day 1')}
                  className="px-3 py-1.5 bg-[#FFF2CC] text-[#92400E] rounded-lg text-xs font-medium hover:bg-[#FDE68A] transition-colors"
                >
                  Mark {selectedCount} as Day 1
                </button>
                <button
                  onClick={() => bulkTag('Day 2')}
                  className="px-3 py-1.5 bg-[#DBEAFE] text-[#1E40AF] rounded-lg text-xs font-medium hover:bg-[#BFDBFE] transition-colors"
                >
                  Mark {selectedCount} as Day 2
                </button>
              </>
            )}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="text-center py-8"><AlertTriangle className="w-8 h-8 mx-auto text-[#E2E8F0] mb-2" /><p className="text-sm text-[#94A3B8]">No unassigned students in this filter</p></div>
        ) : (
          <div className="divide-y divide-[#F1F5F9] max-h-[600px] overflow-y-auto">
            {/* Header */}
            <div className="no-print grid grid-cols-12 gap-2 px-2 py-2 bg-[#F8FAFC] text-xs font-semibold text-[#64748B] uppercase">
              <span className="col-span-1"><input type="checkbox" className="rounded" checked={filtered.every((s) => selected.has(s.id)) && filtered.length > 0} onChange={selectAll} /></span>
              <span className="col-span-3">Student</span>
              <span className="col-span-1">Period</span>
              <span className="col-span-2">Teacher</span>
              <span className="col-span-2">Testing</span>
              <span className="col-span-3">Action</span>
            </div>
            {filtered.map((student) => (
              <div key={student.id} className="grid grid-cols-12 gap-2 items-center py-2 px-2 hover:bg-[#F8FAFC] transition-colors">
                <span className="no-print col-span-1">
                  <input
                    type="checkbox"
                    className="rounded"
                    checked={selected.has(student.id)}
                    onChange={() => toggleSelect(student.id)}
                  />
                </span>
                <span className="col-span-3 font-medium text-sm text-[#0F172A] truncate">{student.fullName}</span>
                <span className="col-span-1 text-xs text-[#94A3B8]">P{student.period}</span>
                <span className="col-span-2 text-xs text-[#64748B] truncate">{student.destinationTeacher}</span>
                <span className="col-span-2 text-xs text-[#94A3B8]">{student.testingDay}</span>
                <span className="col-span-3 flex items-center gap-1">
                  {tags[student.id] && <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${tags[student.id] === 'Day 1' ? 'bg-[#FFF2CC] text-[#92400E]' : 'bg-[#DBEAFE] text-[#1E40AF]'}`}>{tags[student.id]} &#10003;</span>}
                  <button onClick={() => handleTag(student.id, 'Day 1')} className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${tags[student.id] === 'Day 1' ? 'bg-[#F59E0B] text-white' : 'bg-[#FFF2CC] text-[#92400E] hover:bg-[#FDE68A]'}`}>Day 1</button>
                  <button onClick={() => handleTag(student.id, 'Day 2')} className={`px-2 py-0.5 rounded text-xs font-medium transition-colors ${tags[student.id] === 'Day 2' ? 'bg-[#3B82F6] text-white' : 'bg-[#DBEAFE] text-[#1E40AF] hover:bg-[#BFDBFE]'}`}>Day 2</button>
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* About Card */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-[#DCFCE7] flex items-center justify-center"><Shield className="w-5 h-5 text-[#166534]" /></div>
          <div><h2 className="font-semibold text-[#0F172A] font-[Poppins]">About</h2></div>
        </div>
        <div className="text-sm text-[#64748B] space-y-1">
          <p>{stats.total} rows &middot; {stats.uniqueCount} unique students &middot; {meta.uniqueDestinationTeachers} teachers</p>
          <p>Generated: May 2026</p>
          <p>Monday: Rozul + Saenz (Italian/SPHLARTS) &middot; Tuesday: Carty + Joseph + Fernandez</p>
        </div>
      </div>
    </div>
  );
}
