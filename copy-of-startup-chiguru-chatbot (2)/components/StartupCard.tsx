import React from 'react';
import { Startup } from '../types';

interface StartupCardProps {
  startup: Startup;
}

const StartupCard: React.FC<StartupCardProps> = ({ startup }) => {
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-md p-4 w-full transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
      <h3 className="text-xl font-bold text-gray-800">{startup.name}</h3>
      <p className="text-sm text-gray-500 mt-1">
        Founded in <span className="font-semibold">{startup.founded}</span> by <span className="font-semibold">{startup.founders.join(', ')}</span>
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium">{startup.sector}</span>
        <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full font-medium">{startup.city}</span>
        {startup.status && <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">{startup.status}</span>}
      </div>
    </div>
  );
};

export default StartupCard;
