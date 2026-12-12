import { DirectionProvider } from '@radix-ui/react-direction';
import { createContext, useContext, type ReactNode } from 'react';

export type Direction = 'rtl' | 'ltr';

const MahakDirectionContext = createContext<Direction>('rtl');

/** The direction components use for keyboard navigation and portaled content. Defaults to `rtl`. */
export function useDirection(local?: Direction): Direction {
  const inherited = useContext(MahakDirectionContext);
  return local ?? inherited;
}

export interface MahakProviderProps {
  /** Default `rtl`. Set `ltr` for an English-only part of the app. */
  dir?: Direction;
  children: ReactNode;
}

/**
 * Optional. Components already default to RTL; use the provider to switch the whole subtree to LTR,
 * so arrow keys in Tabs and the slide direction of Drawers match what the user sees.
 */
export function MahakProvider({ dir = 'rtl', children }: MahakProviderProps) {
  return (
    <MahakDirectionContext.Provider value={dir}>
      <DirectionProvider dir={dir}>{children}</DirectionProvider>
    </MahakDirectionContext.Provider>
  );
}
