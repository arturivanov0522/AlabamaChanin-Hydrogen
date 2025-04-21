// components/PageSections.tsx

import {Banner} from './Banner';
import {Blockquote} from './Blockquote';
import {TwoBlockContent} from './TwoBlockContent';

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
            return <Blockquote key={idx} title={fieldMap.title} />;
          case 'banner': {
            if (
              !fieldMap.media ||
              typeof fieldMap.media.__typename !== 'string'
            )
              return null;

            const bannerMedia =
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
                media={bannerMedia}
                title={fieldMap.title}
                text={fieldMap.text}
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
          default:
            return null;
        }
      })}
    </>
  );
}
