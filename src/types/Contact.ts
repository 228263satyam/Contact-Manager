export interface Contact {
  id: number;
  name: string;
  email: string;
  contactNumber: string;
  image: string | null;
  createdAt: string;
  updatedAt?: string;
}