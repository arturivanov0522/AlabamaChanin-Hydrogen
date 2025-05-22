import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import {IconClose} from '~/assets/icons';
import classNames from 'classnames';

type AsideType = 'search' | 'cart' | 'mobile' | 'closed';
type AsideContextValue = {
  type: AsideType;
  open: (mode: AsideType) => void;
  close: () => void;
};

/**
 * A side bar component with Overlay
 * @example
 * ```jsx
 * <Aside type="search" heading="SEARCH">
 *  <input type="search" />
 *  ...
 * </Aside>
 * ```
 */
export function Aside({
  children,
  heading,
  type,
}: {
  children?: React.ReactNode;
  type: AsideType;
  heading: React.ReactNode;
}) {
  const {type: activeType, close} = useAside();
  const expanded = type === activeType;

  useEffect(() => {
    const abortController = new AbortController();

    if (expanded) {
      document.addEventListener(
        'keydown',
        function handler(event: KeyboardEvent) {
          if (event.key === 'Escape') {
            close();
          }
        },
        {signal: abortController.signal},
      );
    }
    return () => abortController.abort();
  }, [close, expanded]);

  return (
    <div
      aria-modal
      className={`overlay ${expanded ? 'expanded' : ''}`}
      role="dialog"
    >
      <button className="close-outside" onClick={close} />
      <aside
        className={classNames(
          'md:max-w-[var(--aside-width)]',
          'md:min-w-[var(--aside-width)]',
          'max-w-[100vw]',
          'min-w-[100vw]',
          type === 'mobile' ? 'from-left' : 'from-right'
        )}
      >
        {type === 'search' ? (
            <button
              className={`close reset absolute w-6 h-6 right-[18px] top-[26px] z-1 md:right-[] md:top-[]`}
              onClick={close}
              aria-label="Close"
            >
              <IconClose color="text" />
            </button>
        ) : (
          <header className={`relative wrapper ${type == 'cart' ? 'border-b border-secondary cart-header' : ''}`}>
            {type == 'cart' && <h3 className="text-[1.8rem] relative top-[4px]">{heading}</h3>}
            <button
              className={`close reset absolute w-6 h-6 ${type == 'mobile' ? 'left-[18px] bottom-0' : 'right-[18px] top-[15px]'}`}
              onClick={close}
              aria-label="Close"
            >
              <IconClose color="text" />
            </button>
          </header>
        )}
        <main>{children}</main>
      </aside>
    </div>
  );
}

const AsideContext = createContext<AsideContextValue | null>(null);

Aside.Provider = function AsideProvider({children}: {children: ReactNode}) {
  const [type, setType] = useState<AsideType>('closed');

  return (
    <AsideContext.Provider
      value={{
        type,
        open: setType,
        close: () => setType('closed'),
      }}
    >
      {children}
    </AsideContext.Provider>
  );
};

export function useAside() {
  const aside = useContext(AsideContext);
  if (!aside) {
    throw new Error('useAside must be used within an AsideProvider');
  }
  return aside;
}
