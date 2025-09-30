import React, {useState, useEffect} from 'react';
import classNames from 'classnames';

interface Props {
  title?: string;
  urlToShare?: string;
  imgToShare?: string;
  containerClassName?: string;
}

export const Share: React.FC<Props> = (props) => {
  const {title} = props;
  const [urls, setUrls] = useState({});
  const [menuOpen, setMenuOpen] = useState(false);

  const shareUrl = (url: string[]) => {
    window.open(...url);
  };

  // TODO: ensure these work
  useEffect(() => {
    const sharedUrl =
      typeof window !== 'undefined' ? window.location.href : props.urlToShare;
    const sharedImg = props?.imgToShare ? props.imgToShare : '';
    setUrls({
      facebook: [
        `https://www.facebook.com/sharer/sharer.php?u=${sharedUrl}&picture=${sharedImg}`,
        '_blank',
        'width=640',
        'height=320',
      ],
      pinterest: [
        `http://pinterest.com/pin/create/link/?url=${sharedUrl}&media=${sharedImg}`,
        '_blank',
        'width=640',
        'height=400',
      ],
      email: [
        `mailto:?Subject=Alabama Chanin&body=Check out ${title}: ${window.location.href}`,
      ],
    });
  }, [props.imgToShare, props.urlToShare, title]);

  return (
    <>
      <div className={classNames('pt-4 pb-4', props.containerClassName)}>
        <span
          onClick={() => setMenuOpen(!menuOpen)}
          onKeyUp={(e: any) => {
            if (e.keyCode === 13) {
              setMenuOpen(!menuOpen);
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Open social sharing menu"
          aria-controls="social-share"
          aria-expanded={menuOpen ? 'true' : 'false'}
          className="txt-title-caps lg:text-[1.1rem] cursor-pointer"
        >
          share <span>{menuOpen ? '–' : '+'}</span>
        </span>

        <ul
          aria-hidden={menuOpen ? 'false' : 'true'}
          id="social-share"
          className={`mt-0 ${menuOpen ? '' : 'hidden'}`}
        >
          {Object.entries(urls).map(([k, v]) => (
            <li key={k} className={classNames(`block mb-0 leading-normal`)}>
              <span
                className={classNames(`txt-title-caps cursor-pointer`)}
                key={k}
                onClick={() => shareUrl(v as string[])}
                onKeyUp={(e: React.KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    shareUrl(v as string[]);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Share ${k}`}
              >
                {k}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};
