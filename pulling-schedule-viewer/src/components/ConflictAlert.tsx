import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { getConflicts } from '../data/scheduleData';

export default function ConflictAlert() {
  const conflicts = getConflicts();
  const [expanded, setExpanded] = useState(false);

  if (conflicts.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-[#FEE2E2] border border-[#FECACA] rounded-xl p-4"
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-[#DC2626] shrink-0" />
          <div className="text-left">
            <p className="font-semibold text-sm text-[#991B1B]">
              {conflicts.length} student{conflicts.length > 1 ? 's' : ''} assigned to multiple rooms on the same day
            </p>
            <p className="text-xs text-[#B91C1C]">
              These students appear in 2+ destinations with the same Day assignment. Review needed.
            </p>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-[#991B1B]" /> : <ChevronDown className="w-4 h-4 text-[#991B1B]" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-3 pt-3 border-t border-[#FECACA] space-y-2">
              {conflicts.map((c) => (
                <div key={c.studentName} className="bg-white/60 rounded-lg p-3">
                  <p className="font-medium text-sm text-[#0F172A]">{c.studentName}</p>
                  <div className="mt-1 space-y-0.5">
                    {c.entries.map((e, i) => (
                      <p key={i} className="text-xs text-[#64748B]">
                        {e.day} &rarr; {e.destinationTeacher} (Period {e.period}, {e.testingDay})
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
