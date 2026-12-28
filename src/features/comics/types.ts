export interface Comic {
  id: number;
  title: string;
  author: string;
  publisher: string;
  category: string;
  condition: string;
  price: number;
  description: string;
  publication_year?: number | null;
  image?: string;
}
