
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
        AI Oil Painting Transformer
      </h1>
      <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
        Upload your photo and let our AI transform it into a timeless oil painting masterpiece.
      </p>
    </header>
  );
};

export default Header;
