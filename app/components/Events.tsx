import { Link } from 'react-router';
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
      <Image
        data={imageData}
        alt={imageData.altText || 'Event Image'}
        width={200}
        key={imageData.id}
      />
      <RichText
        data={richTextData}
        components={{
          root({node}) {
            return <div className="flex flex-col h-full">{node.children}</div>;
          },
          paragraph({node}) {
            return (
              <p className="p-0 m-0 txt-title-caps last:mt-auto">
                {node.children}
              </p>
            );
          },
          heading({node}) {
            const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
            return (
              <Tag className="mb-1 font-normal text-pretty sm:text-[1.2rem] sm:leading-[1.8rem] sm:mb-0">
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
      return <div className="max-w-md">{node.children}</div>;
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
    <div className="event-group wrapper">
      <div className="py-2 border-t md:grid md:grid-cols-2 lg:gap-8 lg:py-12 border-secondary">
        <div className="max-w-md">
          <h3 className="mt-6 mb-4 txt-xl text-pretty">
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
            <RichText data={text!} components={richTextComponents} />
          )}
        </div>
        <div>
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
