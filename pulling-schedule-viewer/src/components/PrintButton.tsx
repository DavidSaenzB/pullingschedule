import { Printer } from 'lucide-react';

interface PrintButtonProps {
  label?: string;
  className?: string;
}

export default function PrintButton({ label = 'Print', className = '' }: PrintButtonProps) {
  return (
    <button
      onClick={() => window.print()}
      className={`inline-flex items-center gap-2 px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs font-medium text-[#64748B] hover:text-[#0F172A] hover:border-[#3B82F6] transition-all no-print ${className}`}
      title="Open browser print dialog (Save as PDF available)"
    >
      <Printer className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}
