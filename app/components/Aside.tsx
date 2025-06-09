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
  classes,
}: {
  children?: React.ReactNode;
  type: AsideType;
  heading: React.ReactNode;
  classes: string;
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
      <Aside.Provider>
        <aside
          className={classNames(
            'lg:max-w-[var(--aside-width)]',
            'lg:min-w-[var(--aside-width)]',            
            'md:max-w-[680px]',
            'md:min-w-[680px]',
            'max-w-[100vw]',
            'min-w-[100vw]',
            type === 'mobile' ? 'from-left' : 'from-right',
            `${classes}`
          )}
        >
          {type === 'search' ? (
              <button
                className={`cursor-pointer close reset absolute right-[18px] top-[25px] z-1 md:right-[34px] md:top-[34px]`} 
                onClick={close}
                aria-label="Close"
              >
                <IconClose color="text" size="w-[15px] h-[15px] md:w-[25px] md:h-[25px]" />
              </button>
          ) : (
            <header className={`relative wrapper flex items-center justify-between ${type == 'cart' ? 'border-b border-secondary cart-header py-[15px] md:py-[18px] lg:py-[23px] !h-auto px-[18px] md:px-[20px] lg:px-[34px]' : ''}`}>
              {type == 'cart' && <h3 className="text-[1.8rem] md:text-[2.5rem] lg:text-[3.6rem] md:leading-normal relative top-[4px]">{heading}</h3>}
              {type == 'cart' ? <button className={`cursor-pointer close reset absolute right-[18px] md:right-[18px] lg:right-[35px] top-[50%] translate-y-[-50%]`} onClick={close} aria-label="Close"><IconClose color="text" size="w-[12px] h-[12px] md:w-[25px] md:h-[25px]"/></button> : <button className={`close reset absolute ${type == 'mobile' ? 'left-[21px] bottom-[2px]' : 'right-[18px] top-[15px]'}`} onClick={close} aria-label="Close"><IconClose color="text" size="w-[12px] h-[12px] md:w-[18px] md:h-[18px]"/></button>}
            </header>
          )}
          <main>{children}</main>
        </aside>
      </Aside.Provider>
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
