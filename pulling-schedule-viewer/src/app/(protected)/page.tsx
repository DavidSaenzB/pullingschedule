'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Users, Calendar, AlertTriangle, ArrowRight, Search as SearchIcon, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getStats } from '../../data/scheduleData';
import ConflictAlert from '../../components/ConflictAlert';

const cardAnim = { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 } };

export default function DashboardPage() {
  const router = useRouter();
  const stats = getStats();
  const [filter, setFilter] = useState<'Both' | 'Monday' | 'Tuesday'>('Both');

  const barData = Object.entries(stats.periodCounts).map(([period, counts]) => ({
    period: `P${period}`, Monday: filter === 'Tuesday' ? 0 : counts.monday, Tuesday: filter === 'Monday' ? 0 : counts.tuesday,
  }));
  const pieData = [
    { name: 'Day 1', value: stats.day1Count, color: '#E85D3F' }, // terracotta
    { name: 'Day 2', value: stats.day2Count, color: '#0F172A' }, // navy
    { name: 'Unassigned', value: stats.whiteCount, color: '#CBD5E1' }, // light slate
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-bold text-2xl text-navy">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Overview of all testing schedules</p>
      </div>

      {/* Conflict Alert */}
      <ConflictAlert />

      {/* Stat Cards - 5 cards now */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        {[
          { label: 'Total Rows', value: stats.total, sub: `${stats.uniqueCount} unique students`, icon: Users, color: 'bg-navy text-white' },
          { label: 'Unique Students', value: stats.uniqueCount, sub: 'across all destinations', icon: Users, color: 'bg-white text-navy' },
          { label: 'Monday Testing', value: stats.monday, sub: 'Rozul + Saenz', icon: Calendar, color: 'bg-white text-emerald-600' },
          { label: 'Tuesday Testing', value: stats.tuesday, sub: 'Carty + Joseph + Fernandez', icon: Calendar, color: 'bg-white text-terracotta' },
          { label: 'White Rows', value: stats.whiteCount, sub: `${stats.uniqueWhiteCount} students need assignment`, icon: AlertTriangle, color: 'bg-white text-red-500' },
        ].map((card, i) => (
          <motion.div key={card.label} variants={cardAnim} initial="initial" animate="animate" transition={{ delay: i * 0.1 }}
            className={`rounded-2xl p-5 ${card.color} shadow-soft`}>
            <div className="flex items-center gap-3">
              <card.icon className="w-5 h-5 opacity-70" />
              <span className="text-sm font-medium opacity-70">{card.label}</span>
            </div>
            <p className="font-bold text-3xl mt-3">{card.value}</p>
            <p className="text-xs opacity-60 mt-1">{card.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl p-6 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-lg text-navy">Students by Period</h2>
            <div className="flex bg-[#F1F5F9] rounded-lg p-0.5">
              {(['Both', 'Monday', 'Tuesday'] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${filter === f ? 'bg-white text-navy shadow-sm' : 'text-slate-500'}`}>{f}</button>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: '10px' }} iconType="circle" />
              <Bar dataKey="Monday" fill="#0F172A" barSize={12} radius={[4, 4, 4, 4]} />
              <Bar dataKey="Tuesday" fill="#E85D3F" barSize={12} radius={[4, 4, 4, 4]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="bg-white rounded-2xl p-6 shadow-soft">
          <h2 className="font-semibold text-lg mb-4 text-navy">Students by Day</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={4} dataKey="value" stroke="none">
                {pieData.map((entry, i) => (<Cell key={i} fill={entry.color} />))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.05)', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: '10px' }} iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Quick Links */}
      <div>
        <h2 className="font-semibold text-lg mb-4 text-navy">Quick Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { label: 'Teachers', desc: 'View all 42 teachers', icon: Users, path: '/teachers', color: 'bg-blue-50 text-blue-600' },
            { label: 'Periods', desc: 'Browse by period', icon: Clock, path: '/periods', color: 'bg-orange-50 text-orange-600' },
            { label: 'Search', desc: 'Find students', icon: SearchIcon, path: '/search', color: 'bg-emerald-50 text-emerald-600' },
            { label: 'White Rows', desc: `${stats.whiteCount} pending`, icon: AlertTriangle, path: '/settings', color: 'bg-red-50 text-red-600' },
          ].map((link) => (
            <button key={link.label} onClick={() => router.push(link.path)}
              className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-soft hover:-translate-y-0.5 transition-all group text-left">
              <div className={`w-12 h-12 rounded-xl ${link.color} flex items-center justify-center`}><link.icon className="w-5 h-5" /></div>
              <div className="flex-1">
                <p className="font-semibold text-sm text-navy">{link.label}</p>
                <p className="text-xs text-slate-500 mt-0.5">{link.desc}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-terracotta transition-colors" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
