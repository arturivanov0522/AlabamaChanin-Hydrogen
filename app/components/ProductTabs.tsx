import React, {useEffect, useState} from 'react';
import classNames from 'classnames';

export const ProductTabsFromDesc: React.FC<{
  tabsData: Record<string, string>;
}> = (props) => {
  const {tabsData} = props;
  const [activeTab, setActiveTab] = useState<number | string>(0);

  useEffect(() => {
    setActiveTab(tabsData ? Object.keys(tabsData)[0] : 0);
  }, []);

  if (Object.keys(tabsData).length === 0) return null;
  return (
    <>
      <div className="flex justify-between py-4 border-t border-secondary">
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
              className={
                `title-sm`
                // `inline-block`,
                // `uppercase`,
                // `mr-3`,
                // `text-11px`,
                // `md:text-11px`,
                // `xl:mr-6`,
                // `tracking-xl`,
                // `font-secondary`,
                // `cursor-pointer`,
                // `leading-tight`,
                // {[`border-b border-neutral`]: activeTab === key},
              }
              aria-label={`Product information tab ${key}`}
            >
              {key}
            </button>
          ))}
      </div>
      <div
        className={classNames(
          `list-disc list-inside text-sm`,
          // text-13px xs:leading-6 xxl:text-13px py-6 opacity-100 transition-opacity
        )}
        dangerouslySetInnerHTML={{
          __html: tabsData[activeTab] || '<p>No content available.</p>',
        }}
      ></div>
    </>
  );
};
