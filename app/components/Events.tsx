import {Link} from 'react-router';
import {RichText} from '@shopify/hydrogen';
import {IconArrow} from '~/assets/icons';
import {Image} from '@shopify/hydrogen';

export function Event({event}: {event: any}) {
  const fieldMap = Object.fromEntries(
    event.fields.map((f: any) => {
      if (f.key === 'image' && f.type === 'file_reference' && f.reference) {
        const {url, altText, width, height} = f.reference.image;
        return [f.key, {id: f.value, url, altText, width, height}];
      }
      if (f.key === 'text' && f.type === 'rich_text_field') {
        return [f.key, f.value];
      }
      return [f.key, f.value];
    }),
  );

  const imageData = fieldMap.image;
  const richTextData = fieldMap.text;

  return (
    <div className="flex gap-4 py-6 border-t border-secondary first:pt-0 first:border-t-0 first:mt-0">
      {imageData && (
        <div className="lg:w-1/4 max-w-[216px]">
          <Image
            data={imageData}
            alt={imageData?.altText || 'Event Image'}
            width={200}
            key={imageData.id}
          />
        </div>
      )}
      {richTextData && (
        <div className="lg:w-3/4">
          <RichText
            data={richTextData}
            className="h-full"
            components={{
              root({node}) {
                return (
                  <div className="flex flex-col !h-[100%]">{node.children}</div>
                );
              },
              paragraph({node}) {
                return (
                  <p className="p-0 m-0 txt-title-caps last:mt-auto">
                    {node.children}
                  </p>
                );
              },
              heading({node}) {
                console.log(`node.children >>> `, node.children);
                const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
                return (
                  <Tag className="mb-1 font-roman text-pretty sm:text-[1.2rem] sm:leading-[1.8rem] sm:mb-0 xl:text-[1.6rem]">
                    {node.children}
                  </Tag>
                );
              },
              link({node}) {
                return (
                  <a
                    href={node.url}
                    className="flex items-center gap-2 txt-title-caps"
                  >
                    {node.children}
                    <IconArrow color={'dark'} aria-hidden="true" />
                  </a>
                );
              },
            }}
          />
        </div>
      )}
    </div>
  );
}

export function EventGroup({
  title,
  events,
  text,
}: {
  title: string;
  events: any;
  text: string;
}) {
  const hasEvents = events && events.length > 0;
  const richTextComponents = {
    root({node}: any) {
      return (
        <div className="sm:max-w-[360px] xl:max-w-md">{node.children}</div>
      );
    },
    paragraph({node}: any) {
      return <p className="mb-4">{node.children}</p>;
    },
    heading({node}: any) {
      const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
      return <Tag className="mb-4 txt-xl">{node.children}</Tag>;
    },
    link({node}: any) {
      return (
        <a href={node.url} className="flex items-center gap-2 txt-title-caps">
          {node.children}
          <IconArrow color={'dark'} aria-hidden="true" />
        </a>
      );
    },
  };
  return (
    <div className="event-group wrapper lg:px-[20px]">
      <div
        className={`${title == 'Events' ? 'sm:flex sm:pt-26 sm:pb-8 sm:border-0' : ''} pt-2 pb-12 border-t md:grid md:grid-cols-2 lg:gap-8 lg:pb-6 lg:pt-22 border-secondary`}
      >
        <div
          className={`${title == 'Events' ? 'sm:w-1/2 lg:w-full' : ''} sm:mb-16`}
        >
          <h3
            className={`${title == 'Events' ? 'mt-8 mb-22 sm:w-1/2 sm:mt-2 lg:w-full lg:mt-5' : 'my-8 sm:mt-16 sm:mb-7 lg:mt-10 lg:mb-10 xl:mb-12'} txt-xl sm:text-[2.2rem] lg:text-[2.5rem] text-pretty xl:text-[3.6rem]`}
          >
            {title.includes(':') ? (
              <>
                {title.split(':', 2)[0]}:
                <br />
                {title.split(':', 2)[1]}
              </>
            ) : (
              title
            )}
          </h3>
          {hasEvents && (
            <div
              className={`${title == 'Events' ? 'sm:w-1/2 lg:w-full' : ''} event-description`}
            >
              <RichText data={text!} components={richTextComponents} />
            </div>
          )}
        </div>
        <div
          className={`${title == 'Events' ? 'sm:w-1/2 lg:w-full' : ''} event-description`}
        >
          {hasEvents ? (
            events.map((event: any, idx: any) => (
              <Event key={idx} event={event} />
            ))
          ) : (
            <RichText data={text!} components={richTextComponents} />
          )}
        </div>
      </div>
    </div>
  );
}
