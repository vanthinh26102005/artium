import * as React from 'react'
import { Slot, Slottable } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '@shared/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[26px] font-medium transition-colors focus-visible:outline-none cursor-pointer disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
        outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost:
          'hover:bg-accent hover:text-accent-foreground !ring-offset-0 !ring-transparent !ring-offset-transparent',
        link: 'text-primary underline-offset-4 hover:underline',
        pill:
          'border border-slate-900 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-800 text-white shadow-[0_12px_30px_-16px_rgba(15,23,42,0.65)] transition-all duration-150 hover:from-slate-800 hover:via-slate-900 hover:to-slate-900 hover:text-white hover:shadow-[0_16px_38px_-18px_rgba(15,23,42,0.75)] focus-visible:ring-2 focus-visible:ring-slate-300 focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-[1px]',
      },
      size: {
        default: 'h-[43px] px-[24px] py-2 text-[14px]',
        xs: 'h-[22px] px-[8px] rounded-[26px] py-[1px] text-[10px]',
        sm: 'h-[36px] px-[18px] rounded-[26px] px-3 py-1.5 lg:px-3 lg:py-2 text-[12px]',
        lg: 'h-[48px] px-[24px] py-2 text-[16px]',
        xl: 'h-[56px] px-[24px] py-2 text-[20px]',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, loading = false, children, disabled, variant, size, asChild = false, ...props },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={loading || disabled}
        {...props}
      >
        {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
        <Slottable>{children}</Slottable>
      </Comp>
    )
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
