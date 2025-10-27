
import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4 my-8">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-cyan-500"></div>
      <p className="text-lg text-cyan-400 font-semibold">Creating your masterpiece...</p>
      <p className="text-sm text-gray-400">This may take a moment.</p>
    </div>
  );
};

export default Loader;
