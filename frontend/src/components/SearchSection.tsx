"use client"

import React, { useState, KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";

interface SearchSectionProps {
  onSearch: (query: string) => void;
}

const SearchSection: React.FC<SearchSectionProps> = ({ onSearch }) => {
  const [searchQuery, setSearchQuery] = useState<string>("");

  // 处理输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log(e.target.value);
    setSearchQuery(e.target.value);
  };

  // 处理搜索按钮点击
  const handleSearchClick = () => {
    if (searchQuery.trim()) {
      onSearch(searchQuery);
    }
  };

  // 处理键盘回车事件
  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (searchQuery.trim()) {
        onSearch(searchQuery);
      }
    }
  };

  return (
    <section id="search-section" className="py-16 bg-background/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-8"
        >
          <h2 className="text-3xl font-bold text-foreground mb-4">Search Our Knowledge Base</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Find relevant publications, authors, and insights for your materials science research
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-3xl mx-auto"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              type="text"
              placeholder="Search our knowledge base for materials science literature..."
              className="rounded-full py-6 px-5 shadow-md flex-grow"
              value={searchQuery}
              onChange={handleInputChange}
              onKeyPress={handleKeyPress}
            />
            <Button 
              className="rounded-full shadow-md px-6 py-6 sm:py-0"
              onClick={handleSearchClick}
            >
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-2 italic text-center">
            Try searching for "battery materials", "perovskite", "catalysts", etc.
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default SearchSection; 