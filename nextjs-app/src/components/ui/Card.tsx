import { cn } from "@/lib/utils";
export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("bg-white border border-gray-200 rounded-xl p-5 shadow-sm", className)} {...props}>{children}</div>;
}
export function CardTitle({ className, children }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-base font-semibold text-gray-900 mb-3", className)}>{children}</h3>;
}
