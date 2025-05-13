import {Banner} from './Banner';
import {Blockquote} from './Blockquote';
import {TwoBlockContent} from './TwoBlockContent';
import {GridSimple} from './GridSimple';
import {HeroImage} from './HeroImage';
import {Carousel} from './Carousel';
import {EventGroup} from './Events';

export function PageSections({sections}: {sections: any[]}) {
  return (
    <>
      {sections.map((section, idx) => {
        const fieldMap = Object.fromEntries(
          section.fields.map((f: any) => {
            const isMedia = f.type === 'file_reference' && f.reference;
            return [f.key, isMedia ? f.reference : f.value];
          }),
        );

        switch (section.type) {
          case 'blockquote':
            return (
              <Blockquote
                key={idx}
                title={fieldMap.title}
                text={fieldMap.text}
              />
            );
          case 'banner': {
            if (
              !fieldMap.media ||
              typeof fieldMap.media.__typename !== 'string'
            )
              return null;

            const bannerMedia:
              | {
                  __typename: 'MediaImage';
                  image: {
                    url: string;
                    altText: string;
                    width: number;
                    height: number;
                  };
                }
              | {
                  __typename: 'Video';
                  sources: {mimeType: string; url: string}[];
                }
              | null =
              fieldMap.media.__typename === 'MediaImage'
                ? {
                    __typename: 'MediaImage',
                    image: fieldMap.media.image,
                  }
                : fieldMap.media.__typename === 'Video'
                  ? {
                      __typename: 'Video',
                      sources: fieldMap.media.sources,
                    }
                  : null;

            return (
              <Banner
                key={idx}
                media={bannerMedia!}
                title={fieldMap.title}
                text={fieldMap.text}
                invertColor={fieldMap.invert_color}
              />
            );
          }
          case 'two_block_content':
            return (
              <TwoBlockContent
                key={idx}
                block1={fieldMap.block_1}
                block2={fieldMap.block_2}
              />
            );
          case 'grid_simple':
            const title =
              section.fields.find((f: any) => f.key === 'title')?.value || '';

            const items = (
              section.fields.find((f: any) => f.key === 'items')?.references
                ?.nodes || []
            ).map((item: any) => {
              const itemFields = Object.fromEntries(
                item.fields.map((f: any) => {
                  const isMedia = f.type === 'file_reference' && f.reference;
                  return [f.key, isMedia ? f.reference : f.value];
                }),
              );
              return {
                title: itemFields.title,
                image: itemFields.image?.image,
                url: itemFields.url,
              };
            });

            return <GridSimple key={idx} items={items} title={title} />;
          case 'hero_image':
            if (!fieldMap.image) return null;
            return <HeroImage key={idx} image={fieldMap.image.image} />;
          case 'event_group': {
            // Find the original 'items' field object to access its references
            const events = section.fields.find((f: any) => f.key === 'events');
            console.log(`events >>> `, events);
            const nodes = events?.references?.nodes || [];
            const eventProducts = nodes.map((item: any) => {
              const eventFields = Object.fromEntries(
                item.fields.map((f: any) => {
                  const isMedia =
                    f.type === 'file_reference' &&
                    f.reference?.__typename === 'MediaImage';
                  return [
                    f.key,
                    isMedia
                      ? f.reference.image // already 800px wide
                      : f.value,
                  ];
                }),
              );
              return eventFields.products;
            });
            return (
              <EventGroup
                key={idx}
                title={fieldMap.admin_title}
                events={eventProducts}
                text={fieldMap.text}
              />
            );
          }
          case 'carousel': {
            // Find the original 'items' field object to access its references
            const itemsField = section.fields.find(
              (f: any) => f.key === 'items',
            );
            const nodes = itemsField?.references?.nodes || [];
            const carouselItems = nodes.map((item: any) => {
              const itemFields = Object.fromEntries(
                item.fields.map((f: any) => {
                  const isMedia =
                    f.type === 'file_reference' &&
                    f.reference?.__typename === 'MediaImage';
                  return [
                    f.key,
                    isMedia
                      ? f.reference.image // already 800px wide
                      : f.value,
                  ];
                }),
              );
              return {
                title: itemFields.title,
                image: itemFields.image,
                text: itemFields.text,
              };
            });
            return (
              <Carousel
                key={idx}
                title={fieldMap.title}
                items={carouselItems}
              />
            );
          }
          default:
            return null;
        }
      })}
    </>
  );
}
