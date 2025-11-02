import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Chat, LiveSession } from '@google/genai';
import { Language, Message, Role, QuickReply, Startup } from './types';
import { MAIN_MENU_QUICK_REPLIES, CITY_QUICK_REPLIES } from './constants';
import { initChat, sendMessage, getTextToSpeech, startTranscription } from './services/geminiService';
import { decodeAudioData, decode } from './utils/audio';
import LanguageSelector from './components/LanguageSelector';
import ChatWindow from './components/ChatWindow';
import ChatInput from './components/ChatInput';

const parseBotResponse = (responseText: string): { text: string; startups: Startup[] } => {
  const jsonRegex = /```json\s*([\s\S]*?)\s*```/;
  const match = responseText.match(jsonRegex);

  if (match && match[1]) {
    try {
      const startups = JSON.parse(match[1]);
      const text = responseText.replace(jsonRegex, '').trim();
      return { text, startups };
    } catch (e) {
      console.error("Failed to parse startup JSON:", e);
      return { text: "I found some startup information, but had trouble displaying it.", startups: [] };
    }
  }

  return { text: responseText, startups: [] };
};


const App: React.FC = () => {
  const [language, setLanguage] = useState<Language | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);
  const chatRef = useRef<Chat | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const stopTranscriptionRef = useRef<(() => void) | null>(null);
  const sessionPromiseRef = useRef<Promise<LiveSession> | null>(null);

  useEffect(() => {
    if (language) {
      chatRef.current = initChat(language);
      setIsLoading(true);
      sendMessage(chatRef.current, "Hello").then(handleBotResponse);
      setQuickReplies(MAIN_MENU_QUICK_REPLIES[language]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const playAudio = useCallback(async (audioData: string) => {
    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const audioContext = audioContextRef.current;
    if (audioContext.state === 'suspended') {
        await audioContext.resume();
    }
    const decodedData = await decodeAudioData(
        decode(audioData),
        audioContext,
        24000,
        1
    );
    const source = audioContext.createBufferSource();
    source.buffer = decodedData;
    source.connect(audioContext.destination);
    source.start();
    return new Promise(resolve => source.onended = resolve);
  }, []);

  const handlePlayAudio = useCallback(async (messageId: string) => {
    setMessages(prev => prev.map(m => m.id === messageId ? { ...m, isPlaying: true } : m));
    const message = messages.find(m => m.id === messageId);
    if (message?.audioData) {
      await playAudio(message.audioData);
    }
    setMessages(prev => prev.map(m => m.id === messageId ? { ...m, isPlaying: false } : m));
  }, [messages, playAudio]);

  const handleBotResponse = async (responseText: string) => {
    const { text, startups } = parseBotResponse(responseText);
    const botMessageId = `bot-${Date.now()}`;
    const newBotMessage: Message = { id: botMessageId, role: Role.BOT, text, startups };
    setMessages(prev => [...prev, newBotMessage]);
    
    // Only generate audio for text-only responses
    if (text && startups.length === 0) {
      const audioData = await getTextToSpeech(text);
      if (audioData) {
        setMessages(prev => prev.map(m => m.id === botMessageId ? { ...m, audioData } : m));
        playAudio(audioData);
      }
    }
    
    setIsLoading(false);

    if (language) {
      const lowerCaseText = responseText.toLowerCase();
      if (lowerCaseText.includes("which city are you interested in?") || responseText.includes("ನಿಮಗೆ ಯಾವ ನಗರದಲ್ಲಿ ಆಸಕ್ತಿ ಇದೆ?")) {
        setQuickReplies(CITY_QUICK_REPLIES[language]);
      } else if (startups.length > 0) {
        // After displaying startups, keep showing city options for easy filtering
        setQuickReplies(CITY_QUICK_REPLIES[language]);
      } else if (lowerCaseText.includes("main menu") || lowerCaseText.includes("ಮುಖ್ಯ ಮೆನು")) {
        setQuickReplies(MAIN_MENU_QUICK_REPLIES[language]);
      }
      else {
        setQuickReplies(MAIN_MENU_QUICK_REPLIES[language]);
      }
    }
  };

  const handleSendMessage = async (text: string) => {
    if (isLoading || !chatRef.current) return;
    
    setQuickReplies([]);
    const newUserMessage: Message = { id: `user-${Date.now()}`, role: Role.USER, text };
    setMessages(prev => [...prev, newUserMessage]);
    setIsLoading(true);
    
    if (text.toLowerCase().includes('switch to kannada')) {
      setLanguage(Language.KN);
      setMessages([]);
      setIsLoading(false);
      return;
    }
    if (text.toLowerCase().includes('switch to english')) {
      setLanguage(Language.EN);
      setMessages([]);
      setIsLoading(false);
      return;
    }

    const responseText = await sendMessage(chatRef.current, text);
    handleBotResponse(responseText);
  };
  
  const handleToggleRecording = async () => {
    if (isRecording) {
      setIsRecording(false);
      if (stopTranscriptionRef.current) {
        stopTranscriptionRef.current();
        stopTranscriptionRef.current = null;
      }
      if (inputValue.trim()) {
        handleSendMessage(inputValue);
        setInputValue('');
      }
    } else {
      try {
        const { stop, sessionPromise } = await startTranscription((text, isFinal) => {
          setInputValue(text);
        });
        setIsRecording(true);
        stopTranscriptionRef.current = stop;
        sessionPromiseRef.current = sessionPromise;
      } catch (error) {
        console.error("Failed to start transcription:", error);
        alert("Could not access microphone. Please check permissions.");
      }
    }
  };

  if (!language) {
    return <LanguageSelector onSelectLanguage={setLanguage} />;
  }

  return (
    <div className="h-screen w-screen bg-gray-50 flex flex-col font-sans">
        <header className="bg-white shadow-sm p-4 text-center border-b">
            <h1 className="text-2xl font-bold text-gray-800">
                <span className="text-yellow-500">Startup</span> <span className="text-red-600">Chiguru</span>
            </h1>
            <p className="text-sm text-gray-500">Your Guide to Karnataka's Startup Ecosystem</p>
        </header>
      <main className="flex-1 flex flex-col max-w-4xl w-full mx-auto overflow-hidden">
        <ChatWindow 
            messages={messages} 
            isLoading={isLoading} 
            onPlayAudio={handlePlayAudio}
            quickReplies={quickReplies}
            onQuickReply={(value) => {
                handleSendMessage(value);
            }}
        />
        <ChatInput
            onSendMessage={handleSendMessage}
            isRecording={isRecording}
            onToggleRecording={handleToggleRecording}
            isLoading={isLoading}
            inputValue={inputValue}
            setInputValue={setInputValue}
        />
      </main>
    </div>
  );
};

export default App;
