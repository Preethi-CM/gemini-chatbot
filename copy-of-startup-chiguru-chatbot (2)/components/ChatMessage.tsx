import React from 'react';
import { Message, Role } from '../types';
import LoadingSpinner from './LoadingSpinner';
import StartupCard from './StartupCard';

interface ChatMessageProps {
  message: Message;
  onPlayAudio: (messageId: string) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onPlayAudio }) => {
  const isBot = message.role === Role.BOT;

  const SpeakerIcon = () => (
    <svg xmlns="http://www.w.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9 9 0 0119 10a9 9 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7 7 0 0017 10a7 7 0 00-2.343-5.657 1 1 0 010-1.414zm-2.828 2.828a1 1 0 011.414 0A5 5 0 0115 10a5 5 0 01-1.757 3.536 1 1 0 11-1.414-1.414A3 3 0 0013 10a3 3 0 00-1.172-2.464 1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
  );

  const PlayIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
    </svg>
  );

  return (
    <div className={`flex items-start gap-3 my-4 ${isBot ? 'justify-start' : 'justify-end'}`}>
      {isBot && (
        <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white font-bold flex-shrink-0">
          ಚಿ
        </div>
      )}
      <div className={`max-w-md lg:max-w-lg rounded-2xl ${isBot ? 'text-gray-800' : 'bg-yellow-500 text-black rounded-br-none p-4'}`}>
        
        {!isBot && <p className="whitespace-pre-wrap">{message.text}</p>}

        {isBot && (
          <>
            {message.text && (
              <div className="bg-gray-100 text-gray-800 rounded-2xl rounded-tl-none p-4">
                <p className="whitespace-pre-wrap">{message.text}</p>
                {message.audioData && (
                  <button 
                    onClick={() => onPlayAudio(message.id)}
                    className="flex items-center gap-2 mt-3 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    {message.isPlaying ? <LoadingSpinner/> : <PlayIcon />}
                    {message.isPlaying ? 'Playing...' : 'Play Audio'}
                  </button>
                )}
              </div>
            )}
            
            {message.startups && message.startups.length > 0 && (
              <div className="flex flex-col gap-3 mt-2">
                {message.startups.map((startup) => (
                  <StartupCard key={startup.name} startup={startup} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
