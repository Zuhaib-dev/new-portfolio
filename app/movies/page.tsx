import { portfolioImage } from "@/lib/social-image";
import { Collection } from "@/components/collection";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Movies — Zuhaib Rashid",
  description:
    "Movies and shows that have inspired and entertained me. A curated list of my all-time favourites.",
  keywords: ["Movies", "Films", "Favourites", "Cinema", "Shows", "Zuhaib Rashid"],
  alternates: {
    canonical: "https://www.zuhaibrashid.com/movies",
  },
  openGraph: {
    images: [portfolioImage],
    title: "Movies — Zuhaib Rashid",
    description:
      "Movies and shows that have inspired and entertained me. A curated list of my all-time favourites.",
    url: "https://www.zuhaibrashid.com/movies",
    type: "website",
  },
};

const movies = [
  {
    title: "Ford v Ferrari",
    year: "2019",
    genre: "Drama / Sport",
    rating: 5,
    note: "Pure obsession with craft and winning. Le Mans '66 is one of the greatest final race sequences ever put on screen.",
  },
  {
    title: "Whiplash",
    year: "2014",
    genre: "Drama / Music",
    rating: 5,
    note: "What does it cost to be great? This film answers that brutally. Fletcher's last scene is legendary.",
  },
  {
    title: "The Social Network",
    year: "2010",
    genre: "Drama / Tech",
    rating: 5,
    note: "The best film about ambition, betrayal, and building something from nothing. Sorkin's dialogue is relentless.",
  },
  {
    title: "Rush",
    year: "2013",
    genre: "Drama / Sport",
    rating: 5,
    note: "Hunt vs Lauda — two completely different philosophies of life competing at 200mph. Absolutely gripping.",
  },
  {
    title: "Steve Jobs",
    year: "2015",
    genre: "Drama / Biopic",
    rating: 4,
    note: "Three product launches, one portrait of a hard-to-love genius. Fassbender and Sorkin are an unstoppable duo.",
  },
  {
    title: "The Founder",
    year: "2016",
    genre: "Drama / Biopic",
    rating: 4,
    note: "Ray Kroc stole a dream and built an empire. Uncomfortable, fascinating, and totally honest about ambition.",
  },
  {
    title: "Silicon Valley",
    year: "2014",
    genre: "Comedy / Tech",
    rating: 5,
    note: "The most accurate depiction of startup culture ever made. Erlich Bachman is an icon.",
  },
  {
    title: "Black Swan",
    year: "2010",
    genre: "Psychological Thriller",
    rating: 4,
    note: "The price of perfection told through ballet. Natalie Portman's performance is one for the ages.",
  },
  {
    title: "The Big Short",
    year: "2015",
    genre: "Drama / Finance",
    rating: 5,
    note: "How a handful of outsiders saw the 2008 crash coming. Made complex finance entertaining and terrifying.",
  },
  {
    title: "F1",
    year: "2025",
    genre: "Action / Sport",
    rating: 4,
    note: "Stunning cinematography shot trackside at real races. Loud, visceral, and a love letter to Formula 1.",
  },
];

export default function MoviesPage() {
  return <Collection title="Movies" entries={movies} />;
}
