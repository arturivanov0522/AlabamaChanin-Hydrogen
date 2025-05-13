import {Link} from '@remix-run/react';
import {RichText} from '@shopify/hydrogen';
import {IconArrow} from '~/assets/icons';

export function Event({event}: {event: any}) {
  return <div className="lg:float-left">{event.title}</div>;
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
  // log events

  return (
    <div className="px-5 py-5 lg:py-0 xxl:px-9">
      {title}
      <div className="clearfix gap-8 lg:border-t lg:border-gray-400 lg:grid lg:grid-cols-2">
        <div className="max-w-sm pb-8 pr-2 lg:max-w-full lg:pr-8 lg:py-8 lg:float-left mr-57">
          <Link to="" className={`text-11px xxl:text-11px tracking-xwide`}>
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
      </div>

      {events.map((event: any) => {
        console.log(`event >>> `, event);
        return <Event key={event.id} event={event} />;
      })}
    </div>
  );
}
