import {
  Lightbulb,
  BriefcaseBusiness,
  GraduationCap,
  Palette,
  Megaphone,
  ShoppingBag,
} from "lucide-react";
export const tools = [
  {
    slug: "idea-lab",
    title: "Idea Lab",
    icon: Lightbulb,
    color: "#7141ed",
    description:
      "Turn your interests and everyday problems into new business ideas.",
    questions: [
      "What do people often ask you for help with?",
      "What makes this hard for them today?",
      "What simple solution could you test this week?",
    ],
  },
  {
    slug: "business-idea-lab",
    title: "Business Idea Lab",
    icon: BriefcaseBusiness,
    color: "#266ce7",
    description:
      "Define your customers, validate demand and shape your business model.",
    questions: [
      "Who is most likely to pay for your solution?",
      "How much would you charge and what would it cost to deliver?",
      "What would convince you there is enough demand?",
    ],
  },
  {
    slug: "sales-academy",
    title: "Sales Academy",
    icon: GraduationCap,
    color: "#008b74",
    description:
      "Practice your pitch and learn how to turn conversations into sales.",
    questions: [
      "Start with discovery. What open question will help you understand the buyer’s needs?",
      "Connect your offer to a result. How would you explain the benefit in one sentence?",
      "Close with a small commitment. What next step will you suggest?",
    ],
  },
  {
    slug: "brand-lab",
    title: "Brand Lab",
    icon: Palette,
    color: "#ce488c",
    description:
      "Create a distinctive name, voice and visual identity for your brand.",
    questions: [
      "Which names would your customers remember?",
      "Choose three words to describe your brand’s personality.",
      "Which colors and images convey that personality?",
    ],
  },
  {
    slug: "marketing-lab",
    title: "Marketing Lab",
    icon: Megaphone,
    color: "#d96a16",
    description:
      "Plan campaigns that reach your audience and grow your business.",
    questions: [
      "Where does your audience spend time?",
      "What message will you share and what action should readers take?",
      "How will you measure success after one week?",
    ],
  },
  {
    slug: "commerce-lab",
    title: "Commerce Lab",
    icon: ShoppingBag,
    color: "#5248c8",
    description:
      "Organize your first offer and plan how to deliver it to customers.",
    questions: [
      "What is included in your first offer?",
      "Where will customers find your product and place an order?",
      "What steps will you take to fulfill each order?",
    ],
  },
];
