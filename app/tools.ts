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

const spanish: Record<
  string,
  Pick<(typeof tools)[number], "title" | "description" | "questions">
> = {
  "idea-lab": {
    title: "Laboratorio de ideas",
    description:
      "Convierte tus intereses y problemas cotidianos en ideas de negocio.",
    questions: [
      "¿Para qué suelen pedirte ayuda?",
      "¿Qué dificultades tienen hoy esas personas?",
      "¿Qué solución sencilla podrías probar esta semana?",
    ],
  },
  "business-idea-lab": {
    title: "Laboratorio de negocios",
    description:
      "Define tu clientela, valida la demanda y diseña tu modelo de negocio.",
    questions: [
      "¿Quién estaría más dispuesto a pagar por tu solución?",
      "¿Cuánto cobrarías y cuánto te costaría ofrecerla?",
      "¿Qué te convencería de que hay suficiente demanda?",
    ],
  },
  "sales-academy": {
    title: "Academia de ventas",
    description:
      "Practica tu presentación y aprende a convertir conversaciones en ventas.",
    questions: [
      "Empieza por escuchar. ¿Qué pregunta abierta te ayudaría a entender las necesidades del cliente?",
      "Relaciona tu oferta con un resultado. ¿Cómo explicarías el beneficio en una frase?",
      "Termina con un pequeño compromiso. ¿Qué próximo paso propondrías?",
    ],
  },
  "brand-lab": {
    title: "Laboratorio de marca",
    description:
      "Crea un nombre, una voz y una identidad visual que distingan tu marca.",
    questions: [
      "¿Qué nombres recordarían tus clientes?",
      "Elige tres palabras que describan la personalidad de tu marca.",
      "¿Qué colores e imágenes transmiten esa personalidad?",
    ],
  },
  "marketing-lab": {
    title: "Laboratorio de marketing",
    description:
      "Planifica campañas para llegar a tu público y hacer crecer tu negocio.",
    questions: [
      "¿Dónde pasa el tiempo tu público?",
      "¿Qué mensaje compartirás y qué quieres que hagan quienes lo lean?",
      "¿Cómo medirás el éxito al cabo de una semana?",
    ],
  },
  "commerce-lab": {
    title: "Laboratorio de comercio",
    description:
      "Organiza tu primera oferta y planifica cómo entregarla a tus clientes.",
    questions: [
      "¿Qué incluye tu primera oferta?",
      "¿Dónde encontrarán tus clientes el producto y cómo harán su pedido?",
      "¿Qué pasos seguirás para completar cada pedido?",
    ],
  },
};
export const spanishTools = tools.map((tool) => ({
  ...tool,
  ...spanish[tool.slug],
}));
