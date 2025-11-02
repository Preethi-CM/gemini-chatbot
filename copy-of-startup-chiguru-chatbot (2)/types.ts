export enum Language {
  EN = 'English',
  KN = 'Kannada',
}

export enum Role {
  USER = 'user',
  BOT = 'bot',
}

export interface Startup {
  name: string;
  founded: number;
  founders: string[];
  sector: string;
  city: string;
  status: string;
}

export interface Message {
  id: string;
  role: Role;
  text: string;
  audioData?: string;
  isPlaying?: boolean;
  startups?: Startup[];
}

export interface QuickReply {
  label: string;
  value: string;
}