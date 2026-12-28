
import type { Comic } from "./types";

export const mockComics: Comic[] = [
  {
    id: 1,
    title: "Spider-Man",
    author: "Stan Lee",
    publisher: "Marvel",
    category: "Superhero",
    condition: "Good",
    price: 8.50,
    description: "A classic Spider-Man comic book.",
  },
  {
    id: 2,
    title: "Batman: Year One",
    author: "Frank Miller",
    publisher: "DC Comics",
    category: "Superhero",
    condition: "Very Good",
    price: 12.00,
    description: "The origin story of Batman.",
  },
  {
    id: 3,
    title: "One Piece",
    author: "Eiichiro Oda",
    publisher: "Shueisha",
    category: "Adventure",
    condition: "Good",
    price: 6.50,
    description: "A popular Japanese manga series.",
  },
  {
    id: 4,
    title: "Dragon Ball",
    author: "Akira Toriyama",
    publisher: "Shueisha",
    category: "Action",
    condition: "Fair",
    price: 5.00,
    description: "A classic Japanese manga series.",
  },
];
