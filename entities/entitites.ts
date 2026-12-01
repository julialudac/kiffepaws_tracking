// entities designed for view needs 17/06/26

export interface Owner {
  id: number;
  firstname: string;
  dog: Dog;
  surname?: string;
  city?: string;
}

export type CustomerStatus = "active" | "paused" | "finished" | "walks";

export interface Customer extends Owner {
  email?: string;
  status: CustomerStatus;
  customerForfaits?: CustomerForfait[];
  documents?: Upload[];
}

export interface Dog {
  id: number;
  name: string;
  age?: number;
  breed?: string;
  sex?: string;
  summary?: string; // a short summary of the dog's character, training level, etc. (for the dog trainer to have a quick overview of the dog) in markdown format
  summaryUpdatedAt?: string; // ISO date (YYYY-MM-DD) of the last time summary was edited
}

export interface Forfait {
  id: number;
  name: string;
  numberOfSessions: number;
}

export interface CustomerForfait {
  id: number;
  type: string;
  numberOfSessions: number;
  passedSessions: Session[];
  isPassed: boolean;
}

export interface Session {
  id: number;
  date: string;
  theme: string;
  content: string;
}

export interface Upload { // called 'Upload' instead of 'Document' so it won't collide with the inbuilt 'Document' interface
  id: number;
  title: string;
  filename: string; // other alternative: storing the url, or having the field 'extension' instead of 'filename'
}
