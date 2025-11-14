import {Form, useSearchParams, useSubmit} from 'react-router';
import {useState} from 'react';
import {IconChevron} from '~/assets/icons';

interface CollectionFiltersProps {
  availableFilters: Array<{
    label: string;
    type: string;
    values: Array<{label: string; count: number; input: string}>;
  }>;
  handle: string;
}

const SORT_OPTIONS = [
  {label: 'Price: Low to High', value: 'price-low-high'},
  {label: 'Price: High to Low', value: 'price-high-low'},
];

export default function CollectionFilters({
  availableFilters,
  handle,
}: CollectionFiltersProps) {
  const [searchParams] = useSearchParams();
  const selected = searchParams.getAll('filter');
  const currentSort = searchParams.get('sort') || '';

  const [open, setOpen] = useState(false);
  const toggleOpen = () => setOpen((o) => !o);

  const submit = useSubmit();

  const handleSortChange = (value: string) => {
    // If the same sort option is clicked again, deselect it
    const sortInput = document.querySelector(
      `input[name="sort"][value="${value}"]`,
    ) as HTMLInputElement;
    if (currentSort === value && sortInput) {
      sortInput.checked = false;
      // Submit the form to clear the sort
      const form = sortInput.closest('form');
      if (form) submit(form);
    }
  };

  return (
    <div className="w-full max-w-full my-8 wrapper lg:mt-0">
      <button
        type="button"
        onClick={toggleOpen}
        className="flex w-full py-2 txt-title-caps items-center tracking-[.2em] cursor-pointer"
      >
        Filters
        <span
          className={`transform transition-transform duration-200 ml-4 ${
            open ? 'rotate-180' : ''
          }`}
        >
          <IconChevron />
        </span>
      </button>
      <Form
        action={`/collections/${handle}`}
        method="get"
        replace
        onChange={(e) => submit(e.currentTarget)}
        className="w-full max-w-full"
      >
        <div
          className={`w-full overflow-hidden transition-[max-height] duration-300 ease-in-out px-48 ${
            open ? 'max-h-[1000px]' : 'max-h-0'
          }`}
        >
          <div
            className={`${availableFilters.length > 2 ? 'gap-8' : 'gap-48'} flex flex-wrap w-full my-16 justify-evenly`}
          >
            {/* Sort Options */}
            <div className="flex-1 p-2">
              <h3 className="mb-16 txt-title-caps">Sort By</h3>
              <div className="flex flex-wrap gap-2">
                {SORT_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className="flex w-full mb-0 leading-normal cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="sort"
                      value={option.value}
                      defaultChecked={currentSort === option.value}
                      onClick={() => handleSortChange(option.value)}
                      className="mr-4 appearance-none h-[5px] w-[5px] border border-tertiary rounded-full checked:bg-black"
                    />
                    <span className="txt-title-caps">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Filters */}
            {availableFilters.map((filterGroup, index) => (
              // eslint-disable-next-line react/no-array-index-key
              <div key={`${filterGroup.type}-${index}`} className="flex-1 p-2">
                <h3 className="mb-16 txt-title-caps">{filterGroup.label}</h3>
                <div className="flex flex-wrap gap-2">
                  {filterGroup.values.map((value) => (
                    <label
                      key={value.input}
                      className="flex w-full mb-0 leading-normal cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        name="filter"
                        value={value.input}
                        defaultChecked={selected.includes(value.input)}
                        className="mr-4 appearance-none h-[5px] w-[5px] border border-tertiary rounded-none checked:bg-black"
                      />
                      <span className="txt-title-caps">
                        {value.label}
                        {/* ({value.count}) */}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Form>
    </div>
  );
}
