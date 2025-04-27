import React from "react";
import LiteratureCarouselJSX from "./LiteratureCarousel.jsx";

interface LiteratureCarouselProps {
  searchQuery?: string;
}

const LiteratureCarousel: React.FC<LiteratureCarouselProps> = ({ searchQuery = "" }) => {
  return <LiteratureCarouselJSX searchQuery={searchQuery} />;
};

export default LiteratureCarousel; 