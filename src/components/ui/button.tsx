import * as React from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "gold" | "outline" | "ghost" | "destructive";
type Size = "sm" | "md" | "lg" | "icon";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-primary-foreground hover:bg-primary/90 shadow-luxe",
  gold: "bg-gold-500 text-ink hover:bg-gold-600 shadow-gold",
  outline:
    "border border-border bg-transparent hover:bg-muted text-foreground",
  ghost: "bg-transparent hover:bg-muted text-foreground",
  destructive:
    "bg-destructive text-white hover:bg-destructive/90 shadow-luxe",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-8 text-base",
  icon: "h-10 w-10",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  /**
   * Render the button styles onto the single child element instead of a
   * <button>. Useful for wrapping <Link> without nesting <a> inside <button>.
   */
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", asChild = false, ...props },
    ref
  ) => {
    const classes = cn(
      "btn-focus inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-all duration-300 disabled:pointer-events-none disabled:opacity-50",
      variants[variant],
      sizes[size],
      className
    );

    if (asChild) {
      const child = React.Children.only(
        props.children
      ) as React.ReactElement<{ className?: string }>;
      const { children: _children, ...rest } = props;
      return React.cloneElement(child, {
        ...rest,
        ref,
        className: cn(classes, child.props.className),
      } as React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<unknown> });
    }

    return (
      <button ref={ref} className={classes} {...props} />
    );
  }
);
Button.displayName = "Button";
