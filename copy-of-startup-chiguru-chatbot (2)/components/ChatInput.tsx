import React, { useState } from 'react';
import IconButton from './IconButton';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isRecording: boolean;
  onToggleRecording: () => void;
  isLoading: boolean;
  inputValue: string;
  setInputValue: React.Dispatch<React.SetStateAction<string>>;
}

const SendIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);

const MicIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-14 0m7 10v-10m0 0a3 3 0 00-3-3m3 3a3 3 0 013-3m-3 9a6.969 6.969 0 00-3-5.582M12 18a6.969 6.969 0 01-3-5.582m-3 0a9 9 0 0012 0" />
    </svg>
);

const StopIcon = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="currentColor" viewBox="0 0 16 16">
        <path d="M5 3.5h6A1.5 1.5 0 0 1 12.5 5v6a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 11V5A1.5 1.5 0 0 1 5 3.5z"/>
    </svg>
);


const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isRecording, onToggleRecording, isLoading, inputValue, setInputValue }) => {

  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="bg-white border-t border-gray-200 p-4">
      <div className="flex items-center gap-2 max-w-4xl mx-auto">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={isRecording ? "Listening..." : "Ask anything about Karnataka startups..."}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
          disabled={isLoading || isRecording}
        />
        <IconButton onClick={onToggleRecording} disabled={isLoading} className={isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}>
          {isRecording ? <StopIcon /> : <MicIcon />}
        </IconButton>
        <IconButton onClick={handleSend} disabled={isLoading || isRecording || !inputValue.trim()} className="bg-yellow-500 text-black hover:bg-yellow-600">
          <SendIcon />
        </IconButton>
      </div>
    </div>
  );
};

export default ChatInput;