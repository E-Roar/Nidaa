export type Priority = "low" | "normal" | "urgent";
export type Status = "pending" | "processing" | "validated" | "rejected" | "resolved";
export type Category = "voirie" | "eau" | "electricite" | "assainissement" | "eclairage" | "espaces_verts" | "autre";

export interface Location {
  lat: number;
  lng: number;
  address?: string;
}

export interface SensorData {
  networkType: string;
  batteryLevel: number;
  orientation?: string;
  timestamp: string;
}

export interface Complaint {
  id: string;
  originalText: string;
  translatedText?: string;
  audioUrl?: string;
  imageUrl?: string;
  location: Location;
  category: Category;
  priority: Priority;
  status: Status;
  fraudScore: number;
  relevanceScore: number;
  extractedEntities: string[];
  sensorData: SensorData;
  createdAt: string;
  folderId?: string;
}

export interface Folder {
  id: string;
  name: string;
  color?: string;
}
