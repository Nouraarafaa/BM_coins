import type { Metadata } from 'next';
import { FavoritesView } from '../../components/favorites/FavoritesView';

export const metadata: Metadata = {
  title: 'Favourites — BMcoins',
  description:
    'Your saved .999 & .9999 fine silver bullion coins, bars, and rounds priced live.',
};

export default function FavouritesPage() {
  return <FavoritesView />;
}

