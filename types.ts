
export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export enum AssistantMode {
  TEXT = 'text',
  VOICE = 'voice'
}

export interface CollegeInfo {
  name: string;
  shortName: string;
  location: string;
  established: string;
  affiliation: string;
  departments: string[];
  features: string[];
}
