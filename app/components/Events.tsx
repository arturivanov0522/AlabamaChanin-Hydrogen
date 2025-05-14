import {Link} from '@remix-run/react';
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
    <div className="py-6 border-t border-secondary flex gap-4 first:pt-0 first:border-t-0 first:mt-0">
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
              <p className="txt-md m-0 p-0 last:mt-auto">{node.children}</p>
            );
          },
          heading({node}) {
            const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
            return (
              <Tag className="font-normal text-pretty mb-1">
                {node.children}
              </Tag>
            );
          },
          link({node}) {
            return (
              <a href={node.url} className="txt-md flex items-center gap-2">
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

export function EventGroup({events, text}: {events: any; text: string}) {
  return (
    <div className="py-12">
      <div className="border-t border-secondary md:grid md:grid-cols-2 lg:gap-8 py-6">
        <div className="">
          <Link to="" className={``}>
            <RichText
              data={text!}
              components={{
                root({node}) {
                  return <div>{node.children}</div>;
                },
                paragraph({node}) {
                  return <p className="mb-4">{node.children}</p>;
                },
                heading({node}) {
                  const Tag = `h${node.level}` as keyof JSX.IntrinsicElements;
                  return <Tag className="txt-xl mb-4">{node.children}</Tag>;
                },
                link({node}) {
                  return (
                    <a
                      href={node.url}
                      className="txt-md flex items-center gap-2"
                    >
                      {node.children}
                      <IconArrow color={'dark'} aria-hidden="true" />
                    </a>
                  );
                },
              }}
            />
          </Link>
        </div>
        <div>
          {events.map((event: any, idx: any) => {
            return <Event key={idx} event={event} />;
          })}
        </div>
      </div>
    </div>
  );
}
