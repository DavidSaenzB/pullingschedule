'use client';
import { motion } from 'framer-motion';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <div className="no-print"><Navbar /></div>
      <main className="lg:ml-[240px] pb-20 lg:pb-0 print:ml-0 print:pb-0">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}
          className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8">
          {children}
          <Footer />
        </motion.div>
      </main>
    </div>
  );
}
