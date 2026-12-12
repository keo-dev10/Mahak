import * as TabsPrimitive from '@radix-ui/react-tabs';
import { forwardRef, type ComponentPropsWithoutRef, type ElementRef } from 'react';

import { cn, FOCUS_RING, TRANSITION } from '../cn';
import { useDirection } from '../provider';

export type TabsProps = ComponentPropsWithoutRef<typeof TabsPrimitive.Root>;

/**
 * Tabs with roving focus: in RTL, ArrowRight moves to the previous tab and ArrowLeft to the next one.
 * Direction comes from `dir`, `MahakProvider`, or defaults to `rtl`.
 */
export const Tabs = forwardRef<ElementRef<typeof TabsPrimitive.Root>, TabsProps>(function Tabs(
  { dir, className, ...props },
  ref,
) {
  return <TabsPrimitive.Root ref={ref} dir={useDirection(dir)} className={cn('flex flex-col gap-4', className)} {...props} />;
});

export const TabsList = forwardRef<
  ElementRef<typeof TabsPrimitive.List>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(function TabsList({ className, ...props }, ref) {
  return (
    <TabsPrimitive.List
      ref={ref}
      className={cn('flex items-center gap-1 overflow-x-auto border-b border-border', className)}
      {...props}
    />
  );
});

export const TabsTrigger = forwardRef<
  ElementRef<typeof TabsPrimitive.Trigger>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(function TabsTrigger({ className, ...props }, ref) {
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(
        'relative -mb-px inline-flex h-10 shrink-0 items-center whitespace-nowrap border-0 border-b-2 border-transparent bg-transparent px-4',
        'text-base font-semibold text-muted-foreground [font-family:inherit] hover:text-foreground',
        'data-[state=active]:border-primary data-[state=active]:text-foreground',
        'disabled:pointer-events-none disabled:opacity-50',
        TRANSITION,
        FOCUS_RING,
        className,
      )}
      {...props}
    />
  );
});

export const TabsContent = forwardRef<
  ElementRef<typeof TabsPrimitive.Content>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(function TabsContent({ className, ...props }, ref) {
  return <TabsPrimitive.Content ref={ref} className={cn('outline-none', FOCUS_RING, className)} {...props} />;
});
