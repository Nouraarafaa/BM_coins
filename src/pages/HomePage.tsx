import React from 'react';
import { HeroSection } from '../components/hero/HeroSection';
import { CategoriesSection } from '../components/home/CategoriesSection';
import { FeaturedBullionSection } from '../components/home/FeaturedBullionSection';
import { LiveSpotWidget } from '../components/home/LiveSpotWidget';
import { WhyAndReviewsSection } from '../components/home/WhyAndReviewsSection';

interface HomePageProps {
  activeCategory: string;
  onSelectCategory: (slug: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}) => {
  return (
    <>
      <HeroSection />
      <CategoriesSection
        activeCategory={activeCategory}
        onSelectCategory={onSelectCategory}
      />
      <FeaturedBullionSection
        activeCategory={activeCategory}
        onSelectCategory={onSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      />
      <LiveSpotWidget />
      <WhyAndReviewsSection />
    </>
  );
};

