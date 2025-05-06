import {Carousel} from './Carousel';

case 'carousel':
  const carouselItems =
    fieldMap.items?.references?.nodes.map((item: any) => {
      const itemFields = Object.fromEntries(
        item.fields.map((f: any) => {
          const isMedia = f.type === 'file_reference' && f.reference;
          return [f.key, isMedia ? f.reference : f.value];
        }),
      );
      return {
        title: itemFields.title,
        image: itemFields.image?.image,
        text: itemFields.text,
      };
    }) || [];
  return (
    <Carousel
      key={idx}
      title={fieldMap.title}
      items={carouselItems}
    />
  );
