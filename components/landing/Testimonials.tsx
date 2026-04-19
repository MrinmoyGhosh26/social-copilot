"use client";

import React from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Alex Rivers",
    role: "Social Media Manager",
    content: "SocialCopilot has literally doubled my productivity. The AI caption generator is scarily good at matching my brand's voice.",
    avatar: "AR",
  },
  {
    name: "Sarah Chen",
    role: "E-commerce Founder",
    content: "The unified analytics changed how we run our business. Being able to see all 9 platforms in one view is a game changer.",
    avatar: "SC",
  },
  {
    name: "Marcus Thorne",
    role: "Digital Artist",
    content: "I finally have a social media presence that doesn't take 5 hours a day to manage. The smart scheduling is a lifesaver.",
    avatar: "MT",
  },
];

export const Testimonials = () => {
  return (
    <section id="testimonials" className="py-24 bg-card/30">
      <div className="container mx-auto px-6 text-center">
        <h2 className="text-3xl md:text-5xl font-bold mb-16">
          Loved by <span className="text-primary">1,000+ creators</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {TESTIMONIALS.map((testimonial, index) => (
            <motion.div
              key={testimonial.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="h-full border-border/50 bg-background/50 relative">
                <div className="absolute top-6 right-6 text-primary opacity-20">
                  <Quote className="w-10 h-10" />
                </div>
                <CardHeader className="flex flex-row items-center gap-4 text-left">
                  <Avatar className="w-12 h-12 border border-primary/20">
                    <AvatarFallback>{testimonial.avatar}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-bold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </CardHeader>
                <CardContent className="text-left text-lg italic text-muted-foreground">
                  "{testimonial.content}"
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
