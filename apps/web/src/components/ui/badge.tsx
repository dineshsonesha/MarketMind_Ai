import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#e9b957] text-[#151719] shadow",
        secondary: "border-transparent bg-[#292d31] text-[#f5f5f5]",
        outline: "border-[#34383d] text-[#f5f5f5]",
        bullish: "border-[#28b77a]/30 bg-[#28b77a]/15 text-[#28b77a]",
        bearish: "border-[#e45b61]/30 bg-[#e45b61]/15 text-[#e45b61]",
        neutral: "border-[#34383d] bg-[#292d31] text-[#a7adb4]",
        uncertain: "border-amber-500/30 bg-amber-500/15 text-amber-400",
        live: "border-[#28b77a]/40 bg-[#28b77a]/20 text-[#28b77a] animate-pulse",
        delayed: "border-amber-500/40 bg-amber-500/20 text-amber-400",
        demo: "border-blue-500/40 bg-blue-500/20 text-blue-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
