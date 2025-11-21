type ProductOptionValueSwatch = {
  color?: string;
  image?: {url: string; width: number; height: number};
};

interface MappedOptionValue {
  name: string;
  selected: boolean;
  exists: boolean;
  available: boolean;
  swatch?: ProductOptionValueSwatch;
}

export function ColorSwatch({
  swatch,
  name,
}: {
  swatch?: ProductOptionValueSwatch;
  name: string;
}) {
  if (swatch?.image) {
    return (
      <Image
        data={swatch.image}
        className="w-6 h-6 rounded-none border border-neutral"
        alt={name}
        width={24}
        height={24}
      />
    );
  }
  if (swatch?.color) {
    return (
      <span
        className="w-6 h-6 block border border-neutral"
        style={{backgroundColor: swatch.color}}
        aria-label={name}
      />
    );
  }
  return <span className="px-1">{name}</span>;
}
