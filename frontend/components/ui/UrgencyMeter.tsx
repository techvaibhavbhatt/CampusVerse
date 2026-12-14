export default function UrgencyMeter({ value }: { value: number }) {
  const color = value > 70 ? "bg-[#EF4444]" : value > 40 ? "bg-[#F59E0B]" : "bg-[#10B981]";
  return (
    <div className="w-full h-1.5 rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
      <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${value}%` }} />
    </div>
  );
}
