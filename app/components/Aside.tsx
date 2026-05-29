import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import {NavLink, useLocation} from 'react-router';
import {IconClose, Wheel} from '~/assets/icons';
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
  classes,
}: {
  children?: React.ReactNode;
  type: AsideType;
  heading: React.ReactNode;
  classes?: string;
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

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [expanded]);

  return (
    <div
      aria-modal
      className={`overlay ${expanded ? 'expanded' : ''}`}
      role="dialog"
    >
      <button className="close-outside" onClick={close} />
      <Aside.Provider>
        <aside
          className={classNames(
            'w-full',
            type === 'search' ? 'max-w-full' : 'max-w-[420px]',
            'lg:max-w-[680px]',
            'xl:max-w-[970px]',
            type === 'mobile'
              ? 'from-left flex flex-col h-[100dvh] max-h-[100dvh] md:max-w-[380px]'
              : 'from-right md:max-w-[1024px]',
            classes,
          )}
        >
          {type === 'search' ? (
            <button
              className={`cursor-pointer close reset absolute right-[18px] top-[25px] z-1 md:right-[34px] md:top-[34px]`}
              onClick={close}
              aria-label="Close"
            >
              <IconClose
                color="text"
                size="w-[13px] h-[13px] md:w-[25px] md:h-[25px]"
              />
            </button>
          ) : (
            <header
              className={classNames(
                'relative shrink-0 wrapper flex items-center justify-between w-full',
                type === 'cart' &&
                  'border-b border-secondary cart-header py-[15px] md:py-[18px] lg:py-[23px] !h-auto px-[18px] md:px-[20px] lg:px-[34px]',
                type === 'mobile' &&
                  'justify-center border-b border-secondary h-16 px-5',
              )}
            >
              {type === 'cart' && (
                <h3 className="leading-normal text-[1.7rem] md:text-[2.5rem] tracking-[.02em] lg:text-[3.6rem] md:leading-normal relative top-[4px]">
                  {heading}
                </h3>
              )}
              {type === 'mobile' && (
                <NavLink
                  to="/"
                  prefetch="intent"
                  className="flex items-center"
                  aria-label="Home"
                  onClick={close}
                >
                  <Wheel className="h-[52px] w-[80px] p-[6px]" />
                </NavLink>
              )}
              {type === 'cart' ? (
                <button
                  className="cursor-pointer close reset absolute right-[18px] md:right-[18px] lg:right-[35px] top-[50%] translate-y-[-50%]"
                  onClick={close}
                  aria-label="Close"
                >
                  <IconClose
                    color="text"
                    size="w-[12px] h-[12px] md:w-[25px] md:h-[25px]"
                  />
                </button>
              ) : (
                <button
                  className={classNames(
                    'close reset absolute',
                    type === 'mobile'
                      ? 'right-[18px] top-1/2 -translate-y-1/2'
                      : 'right-[18px] top-[15px]',
                  )}
                  onClick={close}
                  aria-label="Close"
                >
                  <IconClose
                    color="text"
                    size="w-[12px] h-[12px] md:w-[18px] md:h-[18px]"
                  />
                </button>
              )}
            </header>
          )}
          <main
            className={classNames(
              type === 'mobile' && 'flex min-h-0 flex-1 flex-col overflow-hidden',
            )}
          >
            {children}
          </main>
        </aside>
      </Aside.Provider>
    </div>
  );
}

const AsideContext = createContext<AsideContextValue | null>(null);

Aside.Provider = function AsideProvider({children}: {children: ReactNode}) {
  const [type, setType] = useState<AsideType>('closed');
  const location = useLocation();

  useEffect(() => {
    // Ensure any open aside is closed when the URL changes and
    // defensively remove the `expanded` class from any overlays.
    setType('closed');
    if (typeof document !== 'undefined') {
      document
        .querySelectorAll('.overlay.expanded')
        .forEach((el) => el.classList.remove('expanded'));
    }
    // We only need to run this when the location changes.
  }, [location.pathname]);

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
