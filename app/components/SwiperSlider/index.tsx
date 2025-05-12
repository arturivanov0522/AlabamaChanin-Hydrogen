import React, {useEffect, useState} from 'react';
import {Swiper, SwiperSlide} from 'swiper/react';
import SwiperCore, {
  Navigation,
  Pagination,
  Virtual,
  SwiperOptions,
} from 'swiper';
import {IProduct} from 'src/types/product';
import classNames from 'classnames';
import Link from 'next/link';
import {parseImgUrl} from 'src/helpers';
import _, {isEmpty} from 'lodash';
import dynamic from 'next/dynamic';
import style from './swiperslider.module.css';
import {Price} from '../Product/Price';
import {useTriggerResizeOnce} from './hooks';

SwiperCore.use([Navigation, Pagination, Virtual]);
interface IMultiProps {
  products: {
    relatedProducts?: IProduct[];
    recentProducts?: IProduct[];
    materialProducts?: IProduct[];
  };
}

const windowWdith = () => {
  const {innerWidth: width, innerHeight: height} = window;
  return width;
};

export const MultiSwiper: React.FC<IMultiProps> = (props) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [instance, setSwiperInstance] = useState<any>(null);
  const [width, setWindow] = useState(0);

  const products = _.pickBy(props.products, (v) => {
    return v?.length;
  });

  useEffect(() => {
    function handleResize() {
      setWindow(windowWdith());
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const config: SwiperOptions = {
    loop: false,
    slidesPerView: `auto` as 'auto', //* ts being a little dummy here x_x
    centeredSlides: true,
    initialSlide: 0,
    roundLengths: true,
    simulateTouch: false,
    navigation: {
      nextEl: `.${style.swiperNext}`,
      prevEl: `.${style.swiperPrev}`,
      disabledClass: `${style.swiperButtonDisabled}`,
    },
    autoHeight: true,
    breakpoints: {
      640: {
        autoHeight: false,
        centeredSlides: true,
      },
    },
    observer: true,
    observeParents: true,
    observeSlideChildren: true,
  };
  useTriggerResizeOnce(products);

  const checkActiveSlide = (index: number) => {
    return index === activeSlide;
  };

  return (
    <div className={classNames(style.productSwiper)}>
      <div
        className={classNames(
          style.swiperTabs,
          `text-center`,
          `w-full`,
          `pb-8`,
          `pt-20`,
          `xl:pt-30`,
        )}
      >
        {Object.entries(products).map(([key, collection], index) => {
          if (!collection?.length) return null;
          const title = (() => {
            switch (key) {
              case 'relatedProducts':
                return 'related products';
              case 'materialProducts':
                return 'more in this material';
              case 'recentProducts':
                return 'recent products';
              default:
                return '';
            }
          })();
          return (
            <button
              key={index}
              onClick={() => instance.slideTo(index)}
              onKeyUp={() => instance.slideTo(index)}
              className={classNames(
                `inline-block`,
                `text-11px`,
                `md:text-11px`,
                `xs:text-sm`,
                `uppercase`,
                `cursor-pointer`,
                `font-secondary`,
                `tracking-xl`,
                `mx-4`,
                {[`border-b border-gray-500`]: instance?.activeIndex === index},
              )}
              aria-label={`Go to ${title}`}
            >
              {title}
            </button>
          );
        })}
      </div>

      <Swiper
        {...config}
        onInit={(i) => {
          setSwiperInstance(i);
          setWindow(windowWdith());
        }}
        onSlideChange={(c) => setActiveSlide(c.activeIndex)}
        aria-label="carousel"
        role="contentinfo"
      >
        <div
          aria-label="Go to next slide"
          role="button"
          tabIndex={0}
          className={classNames(style.swiperNext, `hidden`, `lg:block`)}
        ></div>
        <div
          aria-label="Go to previous slide"
          role="button"
          tabIndex={0}
          className={classNames(style.swiperPrev, `hidden`, `lg:block`)}
        ></div>
        {Object.entries(products).map(([key, collection], index) => {
          if (!collection?.length) return null;
          const collection2 =
            width < 760 && collection.length > 2
              ? collection?.slice(0, 2)
              : collection;
          return (
            <SwiperSlide
              key={key}
              className={classNames(
                style.productSlide,
                `sm:flex`,
                `lg:block`,
                `flex-row`,
                `flex-nowrap`,
                `lg:block`,
                {
                  [style.activeSlide]:
                    checkActiveSlide(index) || _.size(products) < 2,
                },
              )}
            >
              {collection2.map((product, i) => {
                return product ? (
                  <Link
                    href={`/products/${product.handle}`}
                    key={product.handle + i}
                  >
                    <a
                      className={`product block sm:flex sm:flex-wrap lg:w-1/3 lg:inline-block px-4 align-top`}
                    >
                      <div className={classNames(`mx-auto`)}>
                        <figure
                          className={`w-9/12 sm:w-full mx-auto sm:mx-0`}
                          role="none"
                        >
                          <img
                            className={`mx-auto`}
                            src={product?.images?.edges[0]?.node?.url}
                            width="285"
                            height="424"
                            alt={
                              product?.images?.edges[0]?.node?.altText ||
                              product.handle ||
                              'product slider image'
                            }
                          />
                        </figure>
                        <div
                          className={`py-2 w-9/12 sm:w-full mx-auto sm:mx-0 font-roman`}
                        >
                          <p
                            className={classNames(
                              `text-12px sm:text-14px pb-1`,
                            )}
                          >
                            {product.title}
                          </p>
                          <p
                            className={classNames(
                              `xs:text-sm text-11px leading-3 tracking-xl uppercase`,
                            )}
                          >
                            <Price
                              decimalScale={2}
                              price={
                                product?.priceRange?.maxVariantPrice?.amount
                              }
                            />
                          </p>
                        </div>
                      </div>
                    </a>
                  </Link>
                ) : (
                  false
                );
              })}
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
};

export interface ISingleSwiperSlide {
  type: string;
  settings: {
    slide_img?: string;
    slide_headline?: string;
    slide_text?: string;
    slide_linktext?: string;
    slide_link_text?: string;
    slide_link?: string;
  };
}

interface ISingleSwiperProps {
  slides?: Record<string, ISingleSwiperSlide>;
  richSlides?: Record<string, any>[];
  title: string;
  initialSlide?: number;
  size?: string;
  bgColor?: string;
}

export const SingleSwiper: React.FC<ISingleSwiperProps> = (props) => {
  const {slides, title, initialSlide, richSlides, size, bgColor} = props;
  const [instance, setSwiperInstance] = useState<any>(null);
  useTriggerResizeOnce(slides);
  if (isEmpty(slides) && isEmpty(richSlides)) return null;
  const iIndex = initialSlide ? Number(initialSlide) : 0;
  const config: SwiperOptions = {
    loop: true,
    slidesPerView: `auto` as 'auto', //* ts being a little dummy here x_x
    centeredSlides: true,
    initialSlide: iIndex,
    roundLengths: true,
    simulateTouch: true,
    pagination: {
      clickable: true,
      modifierClass: `${style.swiperPagination} w-full `,
      bulletClass: `${style.swiperPaginationBullet}`,
      bulletActiveClass: `swiper-pagination-bullet-active ${style.swiperPaginationActiveBullet}`,
    },
    navigation: {
      nextEl: `.${style.swiperNext}`,
      prevEl: `.${style.swiperPrev}`,
    },
    observer: true,
    observeParents: true,
    observeSlideChildren: true,
  };

  return (
    <div
      className={classNames(
        `${style.singleSwiper}, ${style.contentSwiper}`,
        `pb-6`,
        `sm:pb-12`,
      )}
      style={{
        ...(bgColor
          ? {
              background: bgColor,
            }
          : {}),
      }}
    >
      <h3
        className={classNames(
          style.singleSwiperTitle,
          `text-center`,
          `uppercase`,
          `tracking-xl`,
          `text-xxs`,
          `font-secondary`,
        )}
      >
        {title}
      </h3>
      <Swiper
        onInit={(i) => {
          setSwiperInstance(i);
        }}
        {...config}
        className={classNames()}
        aria-label="carousel"
        role="contentinfo"
      >
        <div
          role="button"
          tabIndex={0}
          aria-label="Go to next slide in carousel"
          className={classNames(style.swiperNext, `hidden`, `lg:block`)}
          onKeyUp={() => instance.slideNext()}
        />
        <div
          role="button"
          tabIndex={0}
          aria-label="Go to previous slide in carousel"
          className={classNames(style.swiperPrev, `hidden`, `lg:block`)}
          onKeyUp={() => instance.slidePrev()}
        />
        {!isEmpty(slides) &&
          Object.entries(slides as Record<string, ISingleSwiperSlide>).map(
            ([key, value], index) => {
              const {settings} = value;
              return (
                <SwiperSlide
                  key={key}
                  className={classNames(style.singleSlide, {})}
                >
                  {({isActive}: {isActive: boolean; index: number}) => (
                    <div
                      className={classNames(style.singleSlideContent, {
                        [style.activeSlide]: isActive,
                      })}
                    >
                      {settings?.slide_img && (
                        <figure className={classNames(`mb-5`)} role="none">
                          <img
                            src={`${parseImgUrl(settings?.slide_img || '')}`}
                            alt={settings?.slide_headline}
                            width={size === 'sm' ? '500' : '865'}
                            height={size === 'sm' ? '300' : '576'}
                          />
                        </figure>
                      )}
                      <div
                        className={classNames(`pt-4 border-t border-gray-300`)}
                      >
                        <h4 className={classNames(`font-roman`, `pb-2`)}>
                          <span>
                            {index + 1}/
                            {
                              Object.keys(
                                slides as Record<string, ISingleSwiperSlide>,
                              ).length
                            }
                            &nbsp;
                          </span>
                          {settings?.slide_headline && (
                            <span>{settings?.slide_headline}</span>
                          )}
                        </h4>
                        {settings?.slide_text && (
                          <div
                            className={classNames(
                              style.singleSlideCaption,
                              `scrollable`,
                              `font-book`,
                              `leading-5`,
                            )}
                          >
                            <p>{settings?.slide_text}</p>
                          </div>
                        )}
                        {(settings?.slide_link_text ||
                          settings?.slide_linktext) && (
                          <a
                            className={classNames(
                              `font-secondary`,
                              `inline-block`,
                              `text-xxs`,
                              `uppercase`,
                              `tracking-xl`,
                              `pt-6`,
                            )}
                            href={settings?.slide_link}
                          >
                            {settings?.slide_link_text ||
                              settings?.slide_linktext}
                            &nbsp;
                            <img
                              className={`inline`}
                              src="/assets/cta-arrow@2x.png"
                              width="16"
                              height="auto"
                              alt={
                                settings?.slide_link_text ||
                                settings?.slide_linktext
                              }
                            />
                          </a>
                        )}
                      </div>
                    </div>
                  )}
                </SwiperSlide>
              );
            },
          )}
        {!isEmpty(richSlides) &&
          richSlides?.map((entry, key) => (
            <SwiperSlide
              key={key}
              className={classNames(style.singleSlide, {
                [style.smallSlide]: size === 'sm',
              })}
            >
              {({isActive}: {isActive: boolean; index: number}) => (
                <div
                  className={classNames(style.singleSlideContent, {
                    [style.activeSlide]: isActive,
                  })}
                >
                  <figure className={classNames(`mb-5`)} role="none">
                    <img
                      src={`${parseImgUrl(entry?.image || '')}`}
                      alt={`Slide image ${key}`}
                      width="865"
                      height="576"
                    />
                  </figure>
                  <div className={classNames(`pt-4 border-t border-gray-300`)}>
                    <div className={classNames(`${style.captionFlex}`)}>
                      <span className={classNames(`font-roman`, `pb-2`)}>
                        {key + 1}/{richSlides.length}
                        &nbsp;
                        <h3
                          className={classNames(`font-roman`, `pb-2`)}
                          dangerouslySetInnerHTML={{__html: entry.content}}
                        ></h3>
                      </span>
                      {entry?.caption && (
                        <div
                          className={classNames(
                            `inline-block`,
                            style.slideText,
                          )}
                          dangerouslySetInnerHTML={{__html: entry.caption}}
                        />
                      )}
                      {entry?.content && isActive && (
                        <div
                          className={classNames(
                            style.slideCaption,
                            `inline-block scrollable`,
                          )}
                        />
                      )}
                    </div>
                    {entry?.extraDescription && isActive && (
                      <div
                        className={classNames(
                          style.slideCaption,
                          `inline-block`,
                        )}
                      >
                        {entry.extraDescription}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </SwiperSlide>
          ))}
      </Swiper>
    </div>
  );
};

type ImageNode = {
  url: string;
  altText: string;
};

interface ImagesSwiperProps {
  images: ImageNode[];
  initialSlide?: number;
  classes?: string;
}

export const ImagesSwiper: React.FC<ImagesSwiperProps> = (props) => {
  const {images, initialSlide, classes} = props;
  const iIndex = initialSlide ? Number(initialSlide) : 0;

  const config: SwiperOptions = {
    loop: true,
    slidesPerView: `auto` as 'auto', //* ts being a little dummy here x_x
    centeredSlides: true,
    initialSlide: iIndex,
    roundLengths: true,
    simulateTouch: true,
    navigation: false,
    pagination: {
      clickable: true,
      modifierClass: `${style.swiperPagination} w-full `,
      bulletClass: `${style.swiperPaginationBullet}`,
      bulletActiveClass: `swiper-pagination-bullet-active ${style.swiperPaginationActiveBullet}`,
    },
    observer: true,
    observeParents: true,
    observeSlideChildren: true,
  };
  useTriggerResizeOnce(images);

  if (!images.length) return null;
  if (images.length === 1) {
    return (
      <Swiper
        className={classNames(
          classes,
          style.imagesSwiper,
          `block`,
          `lg:hidden`,
        )}
        aria-label="carousel"
        role="contentinfo"
      >
        {images.map((node, index) => (
          <SwiperSlide
            key={index}
            className={classNames(style.imagesSlide, {})}
          >
            {({isActive}: {isActive: boolean; index: number}) => (
              <div
                className={classNames(style.singleSlideContent, {
                  [style.activeSlide]: isActive,
                })}
              >
                <figure className={classNames(`mb-5`)} role="none">
                  <img
                    src={`${parseImgUrl(node.url || '')}`}
                    alt={node.altText}
                    width="865"
                    height="576"
                  />
                </figure>
              </div>
            )}
          </SwiperSlide>
        ))}
      </Swiper>
    );
  }

  return (
    <Swiper
      {...config}
      className={classNames(classes, style.imagesSwiper, `block`, `lg:hidden`)}
      aria-label="carousel"
      role="contentinfo"
    >
      {Boolean(images.length) &&
        images.map((node, index) => (
          <SwiperSlide
            key={index}
            className={classNames(style.imagesSlide, {})}
          >
            {({isActive}: {isActive: boolean; index: number}) => (
              <div
                className={classNames(style.singleSlideContent, {
                  [style.activeSlide]: isActive,
                })}
              >
                <figure className={classNames(`mb-5`)} role="none">
                  <img
                    src={`${parseImgUrl(node.url || '')}`}
                    alt={node.altText}
                    width="865"
                    height="576"
                  />
                </figure>
              </div>
            )}
          </SwiperSlide>
        ))}
    </Swiper>
  );
};
