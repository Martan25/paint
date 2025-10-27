
import React from 'react';

interface ImageComparisonProps {
  originalSrc: string;
  generatedSrc: string;
}

const ImageComparison: React.FC<ImageComparisonProps> = ({ originalSrc, generatedSrc }) => {
  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
      <div className="flex flex-col items-center">
        <h3 className="text-xl font-semibold mb-4 text-gray-400">Original</h3>
        <img src={originalSrc} alt="Original" className="rounded-lg shadow-lg w-full" />
      </div>
      <div className="flex flex-col items-center">
        <h3 className="text-xl font-semibold mb-4 text-cyan-400">Oil Painting</h3>
        <img src={generatedSrc} alt="Generated Oil Painting" className="rounded-lg shadow-lg w-full" />
      </div>
    </div>
  );
};

export default ImageComparison;
