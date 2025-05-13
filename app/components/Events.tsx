import {Link} from '@remix-run/react';
import {RichText} from '@shopify/hydrogen';
import {IconArrow} from '~/assets/icons';

export function Event({event}: {event: any}) {
  return (
    <div>
      {event.type}
      {event.handle}
      {event.fields.map((field: any) => {
        const fieldMap = Object.fromEntries(
          event.fields.map((f: any) => {
            const isMedia = f.type === 'file_reference' && f.reference;
            return [f.key, isMedia ? f.reference : f.value];
          }),
        );
        return (
          <div key={fieldMap.id} className="mb-4">
            {fieldMap.title}
            {fieldMap.image?.image}
            {fieldMap.url}
          </div>
        );
      })}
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
  return (
    <div className="py-12">
      <div className="border-t border-secondary md:grid md:grid-cols-2 lg:gap-8 py-12">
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
