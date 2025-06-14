import * as React from 'react';
import {Pagination} from '@shopify/hydrogen';
import Masonry, {ResponsiveMasonry} from 'react-responsive-masonry';

/**
 * <PaginatedResourceSection > is a component that encapsulate how the previous and next behaviors throughout your application.
 */
export function PaginatedResourceSection<NodesType>({
  connection,
  children,
  resourcesClassName,
}: {
  connection: React.ComponentProps<typeof Pagination<NodesType>>['connection'];
  children: React.FunctionComponent<{node: NodesType; index: number}>;
  resourcesClassName?: string;
}) {
  return (
    <Pagination connection={connection}>
      {({nodes, isLoading, PreviousLink, NextLink}) => {
        const resourcesMarkup = nodes.map((node, index) =>
          children({node, index}),
        );

        return (
          <div className="">
            <PreviousLink>
              <div className="pt-4 pb-16 text-center">
                <span className="inline-block px-32 py-4 mx-auto font-light bg-secondary">
                  {isLoading ? 'Loading...' : 'Load previous'}
                </span>
              </div>
            </PreviousLink>
            {resourcesClassName?.includes('masonry') ? (
              <ResponsiveMasonry
                columnsCountBreakPoints={{350: 1, 750: 2, 900: 3, 1200: 4}}
                gutterBreakPoints={{
                  350: '30px',
                  750: '30px',
                  900: '30px',
                  1200: '30px',
                }}
              >
                <Masonry>{resourcesMarkup}</Masonry>
              </ResponsiveMasonry>
            ) : (
              <div className={resourcesClassName}>{resourcesMarkup}</div>
            )}
            <NextLink>
              <div className="text-center pt-[110px] pb-6 md:pt-12 md:pb-16 lg:pb-6">
                <span className="inline-block px-32 py-4 mx-auto font-light bg-secondary">
                  {isLoading ? 'Loading...' : 'Load more'}
                </span>
              </div>
            </NextLink>
          </div>
        );
      }}
    </Pagination>
  );
}
