import React from 'react';
import { Language } from '../types';

interface LanguageSelectorProps {
  onSelectLanguage: (language: Language) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ onSelectLanguage }) => {
  return (
    <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col justify-center items-center z-50 p-4">
      <div className="bg-white rounded-lg p-8 shadow-2xl text-center max-w-md w-full">
        <h1 className="text-3xl font-bold mb-2 text-gray-800">ಸ್ವಾಗತ! Welcome!</h1>
        <p className="text-gray-600 mb-6">Please choose your conversational language:</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={() => onSelectLanguage(Language.EN)}
            className="px-6 py-3 bg-yellow-500 text-black font-bold rounded-lg shadow-md hover:bg-yellow-600 transition-all duration-300 transform hover:scale-105"
          >
            English
          </button>
          <button
            onClick={() => onSelectLanguage(Language.KN)}
            className="px-6 py-3 bg-red-600 text-white font-bold rounded-lg shadow-md hover:bg-red-700 transition-all duration-300 transform hover:scale-105"
          >
            ಕನ್ನಡ
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-6">
          You can switch languages anytime by typing 'Switch to Kannada' or 'Switch to English'.
        </p>
      </div>
    </div>
  );
};

export default LanguageSelector;