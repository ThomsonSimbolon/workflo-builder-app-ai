import { ButtonHTMLAttributes, forwardRef } from 'react';
import { ShoppingBag } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming you have a utils file for merging classes, or I'll implement one.

// I'll assume cn (clsx + tailwind-merge) exists or I will use standard template literals if not found.
// Checking previous file list, I saw `lib` folder. I'll check if utils exists, if not I'll create it.
// For now I'll implement a simple version and if utils is missing I'll create it.

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'glass';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, ...props }, ref) => {
    
    const baseStyles = "inline-flex items-center justify-center rounded-lg font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]";
    
    const variants = {
      primary: "bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/20",
      secondary: "bg-slate-800 text-white hover:bg-slate-700 border border-slate-700",
      outline: "border border-slate-700 bg-transparent hover:bg-slate-800 text-slate-200",
      ghost: "hover:bg-slate-800/50 text-slate-300 hover:text-white",
      glass: "bg-white/5 backdrop-blur-lg border border-white/10 text-white hover:bg-white/10 shadow-xl",
    };

    const sizes = {
      sm: "h-8 px-3 text-xs",
      md: "h-10 px-4 py-2",
      lg: "h-12 px-8 text-lg",
      icon: "h-10 w-10",
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        disabled={isLoading || props.disabled}
        {...props}
      >
        {isLoading ? (
          <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
