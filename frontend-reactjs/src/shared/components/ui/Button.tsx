import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/shared/utils/class-names";

const buttonVariants = cva(
  "group/button inline-flex shrink-0  rounded-xl cursor-pointer items-center justify-center border border-transparent bg-clip-padding text-sm  whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-150 outline-none select-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4   active:translate-y-0.5",
  {
    variants: {
      variant: {
        default:
          "border-ink-accent/25 hover:shadow-offset bg-action-primary text-white hover:bg-action-hover  active:shadow-none aria-expanded:bg-ink-accent/10 shadow-press",
        outline:
          "border-line-strong bg-action-secondary hover:shadow-offset text-ink-primary hover:border-line-strong border hover:bg-action-secondary-hover hover:text-ink-accent aria-expanded:bg-base-accent shadow-press",
        secondary:
          "bg-base-accent border  border-line-strong text-ink-accent shadow-press  hover:bg-action-secondary-hover",
        ghost: "text-ink-secondary  hover:bg-action-secondary-hover ",
        destructive: "bg-ink-danger text-white hover:bg-ink-danger-hover shadow-press hover:shadow-offset",
        link: "text-ink-accent group decoration-line-strong hover:decoration-ink-accent underline hover:underline",
      },
      size: {
        default: "h-11 gap-2 px-4 sm:h-10 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-9 gap-1 px-2 text-xs sm:h-7 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-11 gap-1.5 px-3 text-xs sm:h-9 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-5",
        icon: "size-11 sm:size-10",
        "icon-xs": "size-9 sm:size-7 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-11 sm:size-9",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return <ButtonPrimitive data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
