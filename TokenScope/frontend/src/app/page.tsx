"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Scissors, Boxes, Eye, Sparkles, GitCompare } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const features = [
  {
    href: "/tokenizer",
    icon: Scissors,
    title: "Tokenizer",
    description: "See how text becomes tokens with BPE visualization",
  },
  {
    href: "/embeddings",
    icon: Boxes,
    title: "Embeddings",
    description: "Explore semantic space in interactive 3D",
  },
  {
    href: "/attention",
    icon: Eye,
    title: "Attention",
    description: "Watch tokens attend to each other in real-time",
  },
  {
    href: "/generation",
    icon: Sparkles,
    title: "Generation",
    description: "Understand next-token prediction and sampling",
  },
  {
    href: "/compare",
    icon: GitCompare,
    title: "Compare",
    description: "Compare models side by side on the same prompt",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col items-center gap-12 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
          <span className="bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
            TokenScope
          </span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-lg mx-auto">
          Visualize how language models think, one token at a time
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full max-w-4xl">
        {features.map((feature, i) => (
          <motion.div
            key={feature.href}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08 }}
          >
            <Link href={feature.href}>
              <Card className="h-full hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-200 cursor-pointer group">
                <CardHeader>
                  <feature.icon className="h-8 w-8 text-primary mb-2 group-hover:scale-110 transition-transform" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      <footer className="text-center text-sm text-muted-foreground pt-8 border-t border-border w-full max-w-4xl">
        Built by{" "}
        <a
          href="https://github.com/ermiahp"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          ErmiaHp
        </a>
      </footer>
    </div>
  );
}
