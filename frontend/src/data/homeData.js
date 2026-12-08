import { Calculator, Atom, Code, Globe } from "lucide-react";

export const categories = [
  {
    name: "Mathematics",
    description: "Improve your mathematical skills",
    tests: "120+ Tests",
    icon: Calculator,
    color: "bg-violet-100 text-violet-700",
  },
  {
    name: "Science",
    description: "Explore scientific concepts",
    tests: "85+ Tests",
    icon: Atom,
    color: "bg-blue-100 text-blue-700",
  },
  {
    name: "Programming",
    description: "Test your coding knowledge",
    tests: "100+ Tests",
    icon: Code,
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    name: "General Knowledge",
    description: "Expand your general awareness",
    tests: "90+ Tests",
    icon: Globe,
    color: "bg-orange-100 text-orange-700",
  },
];

export const featuredTests = [
  {
    id: 1,
    title: "Mathematics Master Test",
    category: "Mathematics",
    questions: 30,
    duration: "30 Minutes",
    difficulty: "Medium",
    price: "Free",
  },
  {
    id: 2,
    title: "Science Practice Test",
    category: "Science",
    questions: 50,
    duration: "45 Minutes",
    difficulty: "Easy",
    price: "Free",
  },
  {
    id: 3,
    title: "Programming Challenge",
    category: "Programming",
    questions: 40,
    duration: "60 Minutes",
    difficulty: "Hard",
    price: "Paid",
  },
];

export const leaderboard = [
  { id: 1, name: "Aman Verma", score: "98%", rank: 1 },
  { id: 2, name: "Priya Sharma", score: "96%", rank: 2 },
  { id: 3, name: "Rahul Kumar", score: "95%", rank: 3 },
  { id: 4, name: "Sneha Patel", score: "93%", rank: 4 },
  { id: 5, name: "Arjun Singh", score: "91%", rank: 5 },
];
