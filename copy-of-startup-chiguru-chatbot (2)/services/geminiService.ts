import { GoogleGenAI, Chat, Modality, LiveSession } from '@google/genai';
import { SYSTEM_INSTRUCTION } from '../constants';
import { Language } from '../types';
import { encode } from '../utils/audio';

let ai: GoogleGenAI;
const getAi = () => {
  if (!ai) {
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable not set");
    }
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

export const initChat = (language: Language): Chat => {
  const ai = getAi();
  return ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: SYSTEM_INSTRUCTION[language],
    },
  });
};

export const sendMessage = async (chat: Chat, message: string) => {
  try {
    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Error sending message:", error);
    return "Sorry, I encountered an error. Please try again.";
  }
};

export const getTextToSpeech = async (text: string): Promise<string | null> => {
  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: text,
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
            },
        },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("Error generating speech:", error);
    return null;
  }
};

export const startTranscription = async (
  onTranscription: (text: string, isFinal: boolean) => void
): Promise<{ stop: () => void; sessionPromise: Promise<LiveSession> }> => {
  const ai = getAi();
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

  const source = inputAudioContext.createMediaStreamSource(stream);
  const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
  
  let currentTranscription = '';

  const sessionPromise = ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
    callbacks: {
      onopen: () => console.log('Live session opened'),
      onmessage: (message) => {
        if (message.serverContent?.inputTranscription) {
          const { text } = message.serverContent.inputTranscription;
          currentTranscription += text;
          onTranscription(currentTranscription, false);
        }
        if (message.serverContent?.turnComplete) {
            onTranscription(currentTranscription, true);
            currentTranscription = '';
        }
      },
      onerror: (e) => console.error('Live session error:', e),
      onclose: () => console.log('Live session closed'),
    },
    config: {
        inputAudioTranscription: {},
        responseModalities: [Modality.AUDIO],
    },
  });

  scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
    const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
    const l = inputData.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
        int16[i] = inputData[i] * 32768;
    }
    const pcmBlob = {
        data: encode(new Uint8Array(int16.buffer)),
        mimeType: 'audio/pcm;rate=16000',
    };
    sessionPromise.then((session) => {
        session.sendRealtimeInput({ media: pcmBlob });
    });
  };

  source.connect(scriptProcessor);
  scriptProcessor.connect(inputAudioContext.destination);

  const stop = () => {
    scriptProcessor.disconnect();
    source.disconnect();
    inputAudioContext.close();
    stream.getTracks().forEach(track => track.stop());
    sessionPromise.then(session => session.close());
  };

  return { stop, sessionPromise };
};