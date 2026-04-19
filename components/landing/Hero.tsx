"use client";

import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { SignUpButton } from "@clerk/nextjs";

const PLATFORMS = [
  "Instagram", "TikTok", "Threads", "Twitter/X", "Facebook", "LinkedIn", "Pinterest", "Google Maps", "YouTube"
];

export const Hero = () => {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 -left-20 w-96 h-96 bg-primary/20 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-primary/10 rounded-full blur-[120px] -z-10" />

      <div className="container mx-auto px-6 text-center">
        {/* Animated Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 border border-primary/20 text-primary/80 mb-12 shadow-[0_0_20px_rgba(124,58,237,0.1)]"
        >
          <span className="text-sm font-medium tracking-wide">
            ✨ AI-Powered Social Media Management
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-6xl md:text-8xl font-black tracking-tight mb-8 leading-[1.1]"
        >
          Master Your <br />
          <span className="bg-gradient-to-r from-primary via-indigo-400 to-primary bg-clip-text text-transparent">
            Social Platforms
          </span>
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="max-max-3xl mx-auto text-xl text-muted-foreground/80 mb-12 leading-relaxed"
        >
          Schedule, analyze, and engage across all your social accounts from one unified 
          dashboard. Let AI generate your replies and optimize your posting schedule.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-20"
        >
          <SignUpButton mode="modal">
            <Button size="lg" className="h-14 px-10 text-lg rounded-full font-bold bg-primary hover:opacity-90 transition-all shadow-lg shadow-primary/25">
              Start Free Today →
            </Button>
          </SignUpButton>
          <Button variant="ghost" size="lg" className="h-14 px-10 text-lg rounded-full font-semibold border border-white/10 hover:bg-white/5">
            Watch Demo
          </Button>
        </motion.div>

        {/* Platform Pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="flex flex-wrap justify-center gap-3 opacity-60 grayscale hover:grayscale-0 transition-all duration-500"
        >
          {PLATFORMS.map((platform) => (
            <div 
              key={platform} 
              className="px-4 py-2 border border-border rounded-full flex items-center gap-2 bg-card/50 text-sm font-medium"
            >
              • {platform}
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
