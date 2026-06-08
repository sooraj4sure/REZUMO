import { cn } from "@/lib/utils";
type Variant = "blue"|"green"|"amber"|"red"|"gray";
interface BadgeProps { children: React.ReactNode; variant?: Variant; className?: string; }
export function Badge({ children, variant="blue", className }: BadgeProps) {
  const v = { blue:"bg-blue-100 text-blue-700", green:"bg-green-100 text-green-700", amber:"bg-yellow-100 text-yellow-700", red:"bg-red-100 text-red-700", gray:"bg-gray-100 text-gray-600" };
  return <span className={cn("inline-block px-2 py-0.5 rounded text-xs font-medium", v[variant], className)}>{children}</span>;
}
