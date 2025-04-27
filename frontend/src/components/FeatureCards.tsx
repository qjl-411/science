"use client"

import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Search, ProjectorIcon as ProjectorChart } from "lucide-react";

const FeatureCards: React.FC = () => {
  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <motion.div
            className="h-full"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="bg-background rounded-3xl shadow-lg overflow-hidden h-full border border-border/40 hover:translate-y-[-10px] transition-all duration-300">
              <div className="p-6">
                <div className="w-14 h-14 bg-primary/15 rounded-full flex items-center justify-center mb-4">
                  <Search className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-3">Search Papers</h3>
                <p className="text-muted-foreground">
                  Explore materials science research papers with advanced search capabilities. Find relevant
                  publications, authors, and insights for your research.
                </p>
              </div>
              <div className="relative h-60">
                <img
                  src="/placeholder.svg?height=600&width=800"
                  alt="Research Papers"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                  <Link
                    to="/search"
                    className="m-4 bg-primary hover:bg-primary/90 text-white font-medium py-2 px-6 rounded-full inline-flex items-center transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg"
                  >
                    <Search className="w-4 h-4 mr-2" />
                    Go to Search
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            className="h-full"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="bg-background rounded-3xl shadow-lg overflow-hidden h-full border border-border/40 hover:translate-y-[-10px] transition-all duration-300">
              <div className="p-6">
                <div className="w-14 h-14 bg-purple-700/15 rounded-full flex items-center justify-center mb-4">
                  <ProjectorChart className="w-6 h-6 text-purple-700" />
                </div>
                <h3 className="text-xl font-bold mb-3">Information Extraction</h3>
                <p className="text-muted-foreground">
                  Extract structured data from materials science text using advanced AI. Build knowledge graphs and
                  discover relationships between materials, properties, and methods.
                </p>
              </div>
              <div className="relative h-60">
                <img
                  src="/placeholder.svg?height=600&width=800"
                  alt="Molecule Structure"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
                  <Link
                    to="/extraction"
                    className="m-4 bg-purple-700 hover:bg-purple-800 text-white font-medium py-2 px-6 rounded-full inline-flex items-center transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg"
                  >
                    <ProjectorChart className="w-4 h-4 mr-2" />
                    Go to Extraction
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default FeatureCards; 