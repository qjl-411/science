"use client"

import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Lightbulb, BookOpen, UserPlus } from "lucide-react";

const CallToAction: React.FC = () => {
  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto">
        <motion.div
          className="rounded-3xl shadow-lg p-8 bg-gradient-to-r from-primary to-purple-700 text-white text-center"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <h3 className="text-2xl font-semibold mb-4 flex items-center justify-center">
            <Lightbulb className="w-6 h-6 mr-2" />
            Accelerate Your Research
          </h3>
          <p className="mb-6 max-w-2xl mx-auto">
            MatSCI combines AI and data science to provide powerful tools for materials research. Start exploring today!
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/learn-more"
              className="bg-white text-primary hover:bg-gray-100 font-medium py-2 px-6 rounded-full inline-flex items-center transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg"
            >
              <BookOpen className="w-4 h-4 mr-2" />
              Learn More
            </Link>
            <Link
              to="/auth"
              className="bg-transparent border-2 border-white text-white hover:bg-white/10 font-medium py-2 px-6 rounded-full inline-flex items-center transition-all duration-300 hover:translate-y-[-2px] hover:shadow-lg"
              onClick={() => localStorage.setItem("authMode", "register")}
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Sign Up
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CallToAction; 