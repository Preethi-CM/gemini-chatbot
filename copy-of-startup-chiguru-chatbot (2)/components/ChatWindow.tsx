import React, { useRef, useEffect } from 'react';
import { Message, QuickReply } from '../types';
import ChatMessage from './ChatMessage';
import LoadingSpinner from './LoadingSpinner';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onPlayAudio: (messageId: string) => void;
  quickReplies: QuickReply[];
  onQuickReply: (value: string) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, onPlayAudio, quickReplies, onQuickReply }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-4">
      {messages.map((msg) => (
        <ChatMessage key={msg.id} message={msg} onPlayAudio={onPlayAudio} />
      ))}
      {isLoading && (
        <div className="flex justify-start">
          <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center text-white font-bold flex-shrink-0 mr-3">
            ಚಿ
          </div>
          <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none">
            <LoadingSpinner />
          </div>
        </div>
      )}
      <div ref={endOfMessagesRef} />
      {quickReplies.length > 0 && !isLoading && (
         <div className="flex flex-wrap gap-2 pt-4">
         {quickReplies.map((reply) => (
           <button
             key={reply.value}
             onClick={() => onQuickReply(reply.value)}
             className="px-4 py-2 text-sm font-bold text-black bg-gradient-to-br from-yellow-400 to-red-500 rounded-full hover:from-yellow-500 hover:to-red-600 transition-all duration-300 shadow-md transform hover:-translate-y-px"
           >
             {reply.label}
           </button>
         ))}
       </div>
      )}
    </div>
  );
};

export default ChatWindow;