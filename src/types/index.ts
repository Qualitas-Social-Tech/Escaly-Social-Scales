export interface Plan {
  id: number;
  name: string;
  description: string;
  price: number;
  features: string[];
  status: string;
  // ... any other existing fields
}
