"use client";

import React from "react";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { SignUpButton } from "@clerk/nextjs";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for testing the waters",
    features: [
      "3 Social Accounts",
      "10 AI Captions / month",
      "Basic Analytics",
      "Standard Support",
    ],
    cta: "Start for Free",
    popular: false,
    planId: "free_plan",
  },
  {
    name: "Pro",
    price: "$19",
    period: "/mo",
    description: "For serious content creators",
    features: [
      "10 Social Accounts",
      "Unlimited AI Captions",
      "AI Auto-Replies (100/mo)",
      "Detailed Analytics",
      "Priority Support",
      "Smart Scheduling",
    ],
    cta: "Get Started",
    popular: true,
    planId: "pro_plan",
  },
  {
    name: "Business",
    price: "$49",
    period: "/mo",
    description: "For agencies and large teams",
    features: [
      "Unlimited Accounts",
      "Unlimited everything",
      "Team Collaboration",
      "White-label Analytics",
      "Dedicate Account Manager",
      "Custom AI Training",
    ],
    cta: "Contact Sales",
    popular: false,
    planId: "business_plan",
  },
];

export const Pricing = () => {
  return (
    <section id="pricing" className="py-24">
      <div className="container mx-auto px-6 text-center">
        <div className="max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Simple, transparent <br />
            <span className="text-primary">pricing for everyone</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Choose the perfect plan for your needs. No hidden fees, cancel anytime.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {PLANS.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="h-full"
            >
              <Card 
                className={cn(
                  "h-full flex flex-col border-border/50 relative overflow-hidden",
                  plan.popular && "border-primary shadow-lg shadow-primary/20 scale-105 z-10"
                )}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-0 bg-primary text-primary-foreground px-4 py-1 text-sm font-bold rounded-bl-xl">
                    Most Popular
                  </div>
                )}
                
                <CardHeader className="text-left">
                  <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                  <p className="text-muted-foreground">{plan.description}</p>
                  <div className="mt-4 flex items-baseline">
                    <span className="text-4xl font-extrabold">{plan.price}</span>
                    <span className="text-muted-foreground ml-1">{plan.period}</span>
                  </div>
                </CardHeader>

                <CardContent className="flex-1 text-left">
                  <ul className="space-y-4">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  <SignUpButton mode="modal" forceRedirectUrl={`/dashboard?plan=${plan.planId}`}>
                    <Button 
                      className={cn("w-full h-12 rounded-full", !plan.popular && "variant-outline")}
                      variant={plan.popular ? "default" : "outline"}
                    >
                      {plan.cta}
                    </Button>
                  </SignUpButton>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
