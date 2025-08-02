import React from 'react';

const ContentDisplay = ({ type = 'default', content, title = '', theme = 'light' }) => {
  // Render different content types
  const renderContent = () => {
    switch(type) {
      case 'code':
        return (
          <div className={`rounded-lg shadow-md overflow-hidden ${
            theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
          }`}>
            {title && (
              <div className={`px-4 py-2 font-semibold border-b ${
                theme === "dark" ? "bg-gray-700 text-white border-gray-600" : "bg-gray-50 text-gray-800 border-gray-200"
              }`}>
                {title}
              </div>
            )}
            <pre className={`p-4 overflow-x-auto font-mono text-sm ${
              theme === "dark" ? "bg-gray-800 text-gray-200" : "bg-white text-gray-800"
            }`}>
              <code>{content}</code>
            </pre>
          </div>
        );
      
      case 'points':
        return (
          <div className={`rounded-lg shadow-md p-4 ${
            theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
          }`}>
            {title && (
              <h3 className={`text-lg font-semibold mb-3 ${
                theme === "dark" ? "text-white" : "text-gray-800"
              }`}>
                {title}
              </h3>
            )}
            <ul className={`list-disc pl-5 space-y-2 ${
              theme === "dark" ? "text-gray-300" : "text-gray-700"
            }`}>
              {content.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>
          </div>
        );
      
      case 'summary':
        return (
          <div className={`rounded-lg shadow-md p-4 ${
            theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
          }`}>
            {title && (
              <h3 className={`text-lg font-semibold mb-3 ${
                theme === "dark" ? "text-white" : "text-gray-800"
              }`}>
                {title}
              </h3>
            )}
            <p className={`${
              theme === "dark" ? "text-gray-300" : "text-gray-700"
            }`}>
              {content}
            </p>
          </div>
        );
      
      default:
        return (
          <div className={`rounded-lg shadow-md p-4 ${
            theme === "dark" ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
          }`}>
            <p className={`${
              theme === "dark" ? "text-gray-300" : "text-gray-700"
            }`}>
              {content}
            </p>
          </div>
        );
    }
  };

  return (
    <div className="max-w-full mx-auto my-4">
      {renderContent()}
    </div>
  );
};

export default ContentDisplay;