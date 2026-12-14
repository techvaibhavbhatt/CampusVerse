import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: "neutral" | "error";
};

export default function EmptyState({ icon: Icon, title, description, action, tone = "neutral" }: Props) {
  const iconBg = tone === "error" ? "bg-[#EF4444]/10" : "bg-[#6366F1]/10";
  const iconColor = tone === "error" ? "text-[#EF4444]" : "text-[#6366F1]";

  return (
    <div className="rounded-2xl border border-black/10 dark:border-white/10 p-10 text-center" role="status">
      <div className={"w-14 h-14 rounded-2xl " + iconBg + " flex items-center justify-center mx-auto mb-4"}>
        <Icon size={24} className={iconColor} aria-hidden="true" />
      </div>
      <h3 className="cv-heading font-bold text-lg mb-1.5">{title}</h3>
      {description && (
        <p className="text-sm text-black/50 dark:text-white/50 max-w-sm mx-auto">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}