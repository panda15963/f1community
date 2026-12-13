export interface Driver {
  id: string;
  number: number;
  code: string;
  name: string;
  nationality: string;
  teamId: string;
  teamName: string;
  points: number;
  imageUrl?: string;
}
