import { Link } from '@remix-run/react';
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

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
      className={`overlay ${type === 'mobile'? "overlay-mobile": ""} ${expanded ? 'expanded' : ''}`}
      role="dialog"
    >
      
      <button className="close-outside" onClick={close} />
      <aside>
        {
          type === 'mobile' &&
          // <header>
          //   <h3>{heading}</h3>
          //   <button className="close reset" onClick={close} aria-label="Close">
          //     &times;
          //   </button>
          // </header>
          <div className='mt-[45px] mx-[20px] mb-[20px]'>
            <button className="close reset text-[18px] " onClick={close} aria-label="Close">
              &times;
            </button>
          </div>
        }
        <main className='mx-0'>
          {children}

          {
            type === 'mobile' &&
            <div className="flex flex-col mt-[20px] mx-[20px] mb-0 md:hidden mobile-other-menu gap-[8px] mb-[48px]">
              <Link to="/account" className='text-[7px] md:text-xs uppercase'>
                Account
              </Link>

              <Link to="/wishlist" className='text-[7px] md:text-xs uppercase'>
                Wishlist
              </Link>
            </div>
          }

          {   
            type === 'mobile'&&
            <div className="block flex-1 px-5 pt-12 sm:pr-5 pb-5 bg-secondary text-[7px] leading-normal font-secondary support-content">
              <p className="uppercase tracking-[1.4px] leading-[10px]">Speak with a stylist</p>
              <p className="pt-1 font-book tracking-[0.3px] leading-[12px] pt-[2.5px]">Monday - Friday 8:00 am - 5:00 pm CT</p>
              <p className="pt-1 pb-4 font-book tracking-[0.3px] pt-[2.5px]">Email us anytime: 
                <a href="mailto:office@alabamachanin.com">office@alabamachanin.com</a>
              </p>
              <a href="mailto:office@alabamachanin.com" aria-label="Say hello">
                <span className="uppercase tracking-xwide leading-none sm:text-11px">Say hello</span>
                <img className="inline ml-2" src="/assets/cta-arrow@2x.png" width="16" height="auto" alt="Call to action arrow icon" role="presentation"/>
              </a>
            </div>
          }
        </main>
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
