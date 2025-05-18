import {Form, useSearchParams, useSubmit} from '@remix-run/react';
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

export default function CollectionFilters({
  availableFilters,
  handle,
}: CollectionFiltersProps) {
  const [searchParams] = useSearchParams();
  const selected = searchParams.getAll('filter');

  const [open, setOpen] = useState(false);
  const toggleOpen = () => setOpen((o) => !o);

  const submit = useSubmit();

  return (
    <div className="w-full max-w-full wrapper my-8">
      <button
        type="button"
        onClick={toggleOpen}
        className="flex w-full py-2 txt-title-caps items-center"
      >
        Filters
        <span
          className={`transform transition-transform duration-200 ml-2 ${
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
          <div className="flex flex-wrap w-full justify-evenly gap-48 my-16">
            {availableFilters.map((filterGroup) => (
              <div key={filterGroup.type} className="flex-1 p-2">
                <h3 className="txt-title-caps mb-16">{filterGroup.label}</h3>
                <div className="flex flex-wrap gap-2">
                  {filterGroup.values.map((value) => (
                    <label
                      key={value.input}
                      className="flex w-full mb-1 leading-normal cursor-pointer"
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
