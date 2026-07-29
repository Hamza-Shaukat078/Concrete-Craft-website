interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info";
  className?: string;
}

const variants = {
  default: "bg-[#1A1916]/6 text-[#1A1916] border-[#1A1916]/10",
  success: "bg-[#8a9e7e]/20 text-[#8a9e7e] border-[#8a9e7e]/30",
  warning: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  danger: "bg-red-500/20 text-red-300 border-red-500/30",
  info: "bg-[#c9796a]/20 text-[#c9796a] border-[#c9796a]/30",
};

export default function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
