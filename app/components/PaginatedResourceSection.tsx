import * as React from 'react';
import {Pagination} from '@shopify/hydrogen';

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
          <div className="wrapper">
            <div className="text-center pt-4 pb-16">
              <PreviousLink>
                <span className="inline-block mx-auto py-4 px-32 hover:font-secondary bg-secondary">
                  {isLoading ? 'Loading...' : 'Load previous'}
                </span>
              </PreviousLink>
            </div>
            {resourcesClassName ? (
              <div className={resourcesClassName}>{resourcesMarkup}</div>
            ) : (
              resourcesMarkup
            )}
            <div className="text-center pt-4 pb-16">
              <NextLink>
                <span className="inline-block mx-auto py-4 px-32 hover:font-secondary bg-secondary">
                  {isLoading ? 'Loading...' : 'Load more'}
                </span>
              </NextLink>
            </div>
          </div>
        );
      }}
    </Pagination>
  );
}
