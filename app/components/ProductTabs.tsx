import React, {useEffect, useState, useMemo} from 'react';
import classNames from 'classnames';

export const ProductTabsFromDesc: React.FC<{
  tabsData: Record<string, string>;
}> = (props) => {
  const {tabsData} = props;
  const [activeTab, setActiveTab] = useState<number | string>(0);

  useEffect(() => {
    setActiveTab(tabsData ? Object.keys(tabsData)[0] : 0);
  }, []);

  const processedHTML = useMemo(() => {
    const raw = tabsData[activeTab] || '<p>No content available.</p>';
    return raw.replace(
      /<p(?![^>]*class)([^>]*)>/g,
      '<p class="text-[13px] leading-snug"$1>',
    );
  }, [tabsData, activeTab]);

  if (Object.keys(tabsData).length === 0) return null;

  return (
    <>
      <div className="flex gap-8 py-8 border-t border-secondary">
        {tabsData &&
          Object.entries(tabsData).map(([key, value]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              onKeyUp={(e: any) => {
                if (e.keyCode === 13) {
                  setActiveTab(key);
                }
              }}
              className={classNames('title-sm text-11px', {
                'underline underline-offset-4': activeTab === key,
              })}
              aria-label={`Product information tab ${key}`}
            >
              {key}
            </button>
          ))}
      </div>
      <div
        className={classNames(
          `list-disc list-inside text-sm text-13px`,
          //  xs:leading-6 xxl:text-13px py-6 opacity-100 transition-opacity
        )}
        dangerouslySetInnerHTML={{
          __html: processedHTML,
        }}
      ></div>
    </>
  );
};
