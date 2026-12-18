'use client';

import React, { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore } from '../../context/storeContextDef';
import { HeroSection } from '../hero/HeroSection';
import { SpotTickerBar } from '../layout/SpotTickerBar';
import { CategoriesSection } from './CategoriesSection';
import { FeaturedBullionSection } from './FeaturedBullionSection';
import { WhyAndReviewsSection } from './WhyAndReviewsSection';

export const HomeView: React.FC = () => {
  const { activeCategory, setActiveCategory, searchQuery, setSearchQuery } =
    useStore();
  const searchParams = useSearchParams();
  const urlCategory = searchParams.get('category');

  useEffect(() => {
    if (urlCategory) {
      setActiveCategory(urlCategory);
      const timer = window.setTimeout(() => {
        document
          .getElementById('featured-bullion')
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [urlCategory, setActiveCategory]);

  return (
    <>
      <HeroSection />
      <SpotTickerBar />
      <CategoriesSection
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />
      <FeaturedBullionSection
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <WhyAndReviewsSection />
    </>
  );
};

