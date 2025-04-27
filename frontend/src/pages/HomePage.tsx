import React, { useState, useRef } from "react";
import Hero from "../components/Hero";
import SearchSection from "../components/SearchSection";
import LiteratureCarousel from "../components/LiteratureCarousel";
import FeatureCards from "../components/FeatureCards";
import CallToAction from "../components/CallToAction";

const HomePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const carouselRef = useRef<HTMLDivElement>(null);
  
  // 处理搜索，将搜索词从SearchSection传递到LiteratureCarousel
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    // 如果需要，滚动到文献轮播区域
    if (carouselRef.current) {
      carouselRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };
  
  return (
    <>
      <Hero />
      <SearchSection onSearch={handleSearch} />
      <div ref={carouselRef}>
        <LiteratureCarousel searchQuery={searchQuery} />
      </div>
      <FeatureCards />
      <CallToAction />
    </>
  );
};

export default HomePage; 