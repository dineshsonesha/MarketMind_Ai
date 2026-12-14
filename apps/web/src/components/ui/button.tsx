import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e9b957] disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none",
  {
    variants: {
      variant: {
        default: "bg-[#e9b957] text-[#151719] hover:bg-[#d4a543] font-semibold shadow-sm",
        secondary: "bg-[#292d31] text-[#f5f5f5] hover:bg-[#34383d] border border-[#34383d]",
        outline: "border border-[#34383d] bg-transparent text-[#f5f5f5] hover:bg-[#1c1f22] hover:border-[#e9b957]",
        ghost: "text-[#a7adb4] hover:text-[#f5f5f5] hover:bg-[#222529]",
        danger: "bg-[#e45b61]/20 text-[#e45b61] border border-[#e45b61]/30 hover:bg-[#e45b61]/30",
        positive: "bg-[#28b77a]/20 text-[#28b77a] border border-[#28b77a]/30 hover:bg-[#28b77a]/30",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-md px-8 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
