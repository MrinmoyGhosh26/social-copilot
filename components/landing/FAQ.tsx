"use client";

import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQS = [
  {
    question: "How many social media platforms do you support?",
    answer: "We currently support 9 platforms: Instagram, TikTok, Threads, Twitter (X), Facebook, LinkedIn, Pinterest, Google Maps, and YouTube. More are being added every month!",
  },
  {
    question: "How does the AI caption generator work?",
    answer: "Our AI uses advanced LLMs trained on viral social media trends. You provide a prompt or an image, and it generates multiple caption variants tailored to specific platform styles and hashtags.",
  },
  {
    question: "Is there a free trial?",
    answer: "Yes! You can start with our Free plan which includes 3 social accounts and basic AI features. No credit card is required to get started.",
  },
  {
    question: "Can I schedule posts in advance?",
    answer: "Absolutely. You can schedule posts for any time in the future. Our 'Smart Scheduling' feature can also recommend the best times based on your audience activity.",
  },
  {
    question: "Does SocialCopilot respond to my comments?",
    answer: "With our AI Auto-Reply feature, you can set it to automatically respond to comments and messages using a tone that matches your brand, keeping your engagement rates high while you sleep.",
  },
  {
    question: "Can I cancel my subscription anytime?",
    answer: "Yes, all our plans are month-to-month and can be cancelled at any time from your billing dashboard with no hidden fees.",
  },
];

export const FAQ = () => {
  return (
    <section className="py-24">
      <div className="container mx-auto px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold mb-12 text-center">
            Frequently Asked <span className="text-primary">Questions</span>
          </h2>
          
          <Accordion type="single" collapsible="true" className="w-full">
            {FAQS.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-border/50">
                <AccordionTrigger className="text-left text-lg font-semibold hover:text-primary transition-colors">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-base leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};
