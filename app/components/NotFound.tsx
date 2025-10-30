import {Link} from 'react-router';
import {Image} from '@shopify/hydrogen';
import {SearchForm} from '~/components/SearchForm';

const SUGGESTED_CONTENT = [
  {
    title: 'Alabama Chanin Collections',
    href: '/collections/all',
    image: {
      id: 'not-found-collections',
      altText: 'Garment from the Alabama Chanin collection.',
      url: 'https://cdn.shopify.com/s/files/1/0411/9864/9508/files/alabama-chanin--racerback-wrap-top--mushroom-applique--navy--styled--front_0f6b3447-6bac-42d1-a886-de14b49831fa.jpg',
      width: 800,
      height: 1200,
    },
  },
  {
    title: 'The School of Making',
    href: '/pages/the-school-of-making',
    image: {
      id: 'not-found-school',
      altText: 'Chalkboard with hand-sewn instructions.',
      url: 'https://cdn.shopify.com/s/files/1/0411/9864/9508/files/the-school-of-making--chalkboard--workshops--sewing--diy--event_fc6b3846-69e1-4f67-a273-76d97d58926c.jpg',
      width: 800,
      height: 1200,
    },
  },
  {
    title: 'Archives',
    href: '/blogs/journal/tagged/archives',
    image: {
      id: 'not-found-archives',
      altText: 'Archive imagery from Alabama Chanin.',
      url: 'https://cdn.shopify.com/s/files/1/0411/9864/9508/files/alabama-chanin--photography-and-film--scouting-photos--vienna--1990-1999--photo-natalie-chanin_2350d68e-7e6e-4142-8f63-2ef4bcccf223.jpg',
      width: 800,
      height: 1200,
    },
  },
  {
    title: 'Learn More About Us',
    href: '/pages/about',
    image: {
      id: 'not-found-about',
      altText: 'Made in the USA stamp on a work bench.',
      url: 'https://cdn.shopify.com/s/files/1/0411/9864/9508/files/alabama-chanin-founded--21-years-archive--rubber-stamps--made-in-the-usa-stamp--vert.jpg',
      width: 800,
      height: 1200,
    },
  },
] as const;

export function NotFoundPage() {
  return (
    <div role="main">
      <header className="p-10 pb-8 pl-5 pr-5 m-auto text-center lg:w-3/6">
        <h1 className="txt-title-caps tracking-[0.2rem]">
          Page not found but there&apos;s lots to discover.
        </h1>
        <p className="mb-4 text-md">
          In the year 2000 Natalie &lsquo;Alabama&rsquo; Chanin began her first
          collection &mdash; a project that would become Alabama Chanin. Over
          two decades later, her legacy as a pioneer of sustainable design is
          told through organic cotton collections, maker workshops, books, and
          published articles.
        </p>
        <p className="mb-4 text-md">
          Search for something special or explore something new below.
        </p>
      </header>

      <div className="flex justify-center w-full">
        <SearchForm
          className="flex flex-col items-center w-full max-w-xl gap-4 sm:flex-row sm:gap-2"
          action="/search"
        >
          {({inputRef}) => (
            <>
              <label htmlFor="not-found-search" className="sr-only">
                Search Alabama Chanin
              </label>
              <input
                ref={inputRef}
                id="not-found-search"
                name="q"
                type="search"
                placeholder="Search"
                className="w-full border border-secondary px-6 py-3 text-[1.5rem] tracking-[0.05rem] outline-none transition focus:border-primary sm:flex-1"
              />
              <button type="submit" className="cursor-pointer txt-title-caps">
                Search
              </button>
            </>
          )}
        </SearchForm>
      </div>

      <section className="grid gap-12 px-6 m-auto mt-20 mb-8 text-center lg:w-5/6 sm:grid-cols-2 lg:grid-cols-4">
        {SUGGESTED_CONTENT.map((item) => (
          <Link
            key={item.title}
            to={item.href}
            className="flex flex-col items-center text-center group"
            prefetch="intent"
          >
            <span className="txt-title-caps tracking-[0.2rem] mb-8">
              {item.title}
            </span>
            <div className="relative w-full overflow-hidden border border-secondary">
              <Image
                data={item.image}
                className="w-full transition-transform duration-700 group-hover:scale-105"
                sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw"
                loading="lazy"
              />
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
