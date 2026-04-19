"use client";

import React from "react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const FEATURES = [
  {
    title: "Multi-Platform Publishing",
    description: "Publish content to 9+ platforms simultaneously including Instagram, TikTok, and Twitter/X with one click.",
  },
  {
    title: "Smart Scheduling",
    description: "Our AI analyzes when your audience is most active and schedules posts for maximum engagement.",
  },
  {
    title: "AI Auto-Reply",
    description: "Keep your community engaged 24/7 with automated, context-aware AI replies to comments and messages.",
  },
  {
    title: "AI Caption Generator",
    description: "Never suffer from writer's block again. Generate viral-ready captions tailored to each platform's style.",
  },
  {
    title: "Unified Analytics",
    description: "Track performance across all platforms in one dashboard. See exactly what's working and what's not.",
  },
  {
    title: "Media Management",
    description: "Store, edit, and organize all your assets in a central library with built-in basic image editing tools.",
  },
];

export const Features = () => {
  return (
    <section id="features" className="py-24 bg-background relative overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-4xl md:text-6xl font-black tracking-tight mb-6">
            Everything you need for <br />
            <span className="text-primary italic">explosive growth</span>
          </h2>
          <p className="text-xl text-muted-foreground/80">
            Our AI-powered platform gives you the tools that usually require a full studio, 
            automated and at your fingertips.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((feature) => (
            <Card key={feature.title} className="bg-card/50 border-border/50 hover:border-primary/50 transition-all duration-300 group">
              <CardHeader className="p-8">
                <CardTitle className="text-2xl mb-4 flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  {feature.title}
                </CardTitle>
                <CardDescription className="text-lg leading-relaxed text-muted-foreground/80">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
