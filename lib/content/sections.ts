// What the owner can edit in the admin area, section by section. Each section
// has its fields (which draw the editor's form) and its defaults: the site's
// original content, used until the owner saves a change.

import type { Day, Field, FieldErrors, Option, Photo } from "./fields";

export const serviceIcons = [
  { value: "gavel", label: "Gavel" },
  { value: "document", label: "Document" },
  { value: "briefcase", label: "Briefcase" },
  { value: "people", label: "People" },
  { value: "pillars", label: "Courthouse pillars" },
  { value: "building", label: "Office building" },
] as const satisfies readonly Option[];

export type ServiceIcon = (typeof serviceIcons)[number]["value"];

const provinces: Option[] = [
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "North West",
  "Northern Cape",
  "Western Cape",
].map((p) => ({ value: p, label: p }));

export type ContactSection = {
  phone: string;
  email: string;
  whatsapp: string;
  address: { street: string; area: string; town: string; postalCode: string; province: string };
  hours: { days: Day[]; opens: string; closes: string };
  social: { instagram: string; facebook: string };
};

export type Service = { title: string; icon: ServiceIcon; body: string; points: string[] };
export type ServicesSection = { intro: string; items: Service[] };
export type FaqsSection = { title: string; items: { question: string; answer: string }[] };
export type StepsSection = { title: string; items: { title: string; body: string }[] };
export type TextSection = {
  hero: { tagline: string; headline: string; intro: string; cardTitle: string; cardText: string };
  about: { title: string; body: string; photo: Photo; badgeTitle: string; badgeText: string };
  values: string[];
  commitment: { title1: string; text1: string; title2: string; text2: string };
  contact: { title: string; intro: string };
  footer: { blurb: string };
};

export type Sections = {
  contact: ContactSection;
  services: ServicesSection;
  faqs: FaqsSection;
  steps: StepsSection;
  text: TextSection;
};
export type SectionKey = keyof Sections;

type SectionDef<K extends SectionKey> = {
  /** Shown in the admin menu and as the page heading. */
  title: string;
  description: string;
  fields: Field[];
  defaults: Sections[K];
  /** Checks that involve more than one field. */
  check?: (value: Sections[K]) => FieldErrors;
};

const contact: SectionDef<"contact"> = {
  title: "Contact details",
  description: "Your phone number, email, address, office hours and social media links.",
  fields: [
    {
      type: "text",
      name: "phone",
      label: "Phone number",
      help: "Shown across the website. Visitors on a phone can tap it to call you.",
      max: 30,
      format: "phone",
    },
    {
      type: "text",
      name: "email",
      label: "Email address",
      help: "Shown across the website, and the address visitors reply to.",
      max: 120,
      format: "email",
    },
    {
      type: "text",
      name: "whatsapp",
      label: "WhatsApp number",
      help: "Opens a WhatsApp chat from the “WhatsApp us” button. Leave it empty to hide the button.",
      max: 30,
      format: "phone",
      required: false,
    },
    {
      type: "group",
      name: "address",
      label: "Office address",
      fields: [
        { type: "text", name: "street", label: "Street address", max: 100 },
        {
          type: "text",
          name: "area",
          label: "Area or suburb",
          max: 80,
          required: false,
        },
        { type: "text", name: "town", label: "Town or city", max: 60 },
        { type: "text", name: "postalCode", label: "Postal code", max: 4, format: "postcode" },
        {
          type: "select",
          name: "province",
          label: "Province",
          options: provinces,
          help: "Not shown on the page, but search engines use it to show your firm in local results.",
        },
      ],
    },
    {
      type: "group",
      name: "hours",
      label: "Office hours",
      help: "The website shows these as, for example, “Monday to Friday, 08:30 – 16:30”.",
      fields: [
        { type: "days", name: "days", label: "Open on" },
        { type: "text", name: "opens", label: "Opens at", max: 5, format: "time" },
        { type: "text", name: "closes", label: "Closes at", max: 5, format: "time" },
      ],
    },
    {
      type: "group",
      name: "social",
      label: "Social media",
      help: "Copy the address of your page from the browser. Leave a field empty to hide that icon.",
      fields: [
        { type: "text", name: "instagram", label: "Instagram page", max: 300, format: "url", required: false },
        { type: "text", name: "facebook", label: "Facebook page", max: 300, format: "url", required: false },
      ],
    },
  ],
  defaults: {
    phone: "018 384 0642",
    email: "info@tsamaesiinc.co.za",
    whatsapp: "071 965 4906",
    address: {
      street: "15 James Watt Crescent",
      area: "Industrial Site",
      town: "Mahikeng",
      postalCode: "2745",
      province: "North West",
    },
    hours: { days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:30", closes: "16:30" },
    social: {
      instagram: "https://www.instagram.com/db.tsamaesi.attorneys.inc/",
      facebook: "https://www.facebook.com/profile.php?id=61594377833943",
    },
  },
  check: (value): FieldErrors =>
    value.hours.opens && value.hours.closes && value.hours.closes <= value.hours.opens
      ? { "hours.closes": "The closing time must be after the opening time." }
      : {},
};

const services: SectionDef<"services"> = {
  title: "Services",
  description: "The areas of law in the “Our Services” section.",
  fields: [
    {
      type: "textarea",
      name: "intro",
      label: "Introduction",
      help: "Shown under the “Our Services” heading. If you add or remove a service, check it still reads correctly.",
      max: 400,
      rows: 3,
    },
    {
      type: "list",
      name: "items",
      label: "Services",
      help: "Each service is also a choice in the contact form’s “What do you need help with?” list.",
      itemLabel: "service",
      minItems: 1,
      maxItems: 12,
      fields: [
        { type: "text", name: "title", label: "Name", max: 60 },
        { type: "select", name: "icon", label: "Icon", options: serviceIcons },
        { type: "textarea", name: "body", label: "Description", max: 300, rows: 3 },
        {
          type: "strings",
          name: "points",
          label: "Examples",
          help: "Short examples of matters you handle, shown as a list.",
          itemLabel: "example",
          max: 80,
          minItems: 0,
          maxItems: 6,
        },
      ],
    },
  ],
  defaults: {
    intro:
      "We assist individuals, families and businesses across six areas of law. If you are not sure which one your matter falls under, call us and we will advise you.",
    items: [
      {
        title: "Civil and Criminal Litigation",
        body: "Representation in civil disputes and criminal cases, from the first consultation through to court.",
        points: ["Bail applications and criminal trials", "Contract and debt disputes", "Urgent court applications"],
        icon: "gavel",
      },
      {
        title: "Personal Injury Claims",
        body: "Claims for compensation when you have been injured through someone else's negligence.",
        points: ["Road Accident Fund claims", "Medical negligence", "Public liability claims"],
        icon: "document",
      },
      {
        title: "Administration of Estates",
        body: "Helping families with wills and deceased estates, handled with care and in line with the Master's requirements.",
        points: ["Drafting of wills", "Reporting estates to the Master", "Executor services"],
        icon: "briefcase",
      },
      {
        title: "Employment and Labour Law",
        body: "Advice and representation for employees and employers when there is a problem at work.",
        points: ["Unfair dismissal", "CCMA and bargaining council matters", "Disciplinary hearings"],
        icon: "people",
      },
      {
        title: "Administrative Law",
        body: "Challenging decisions by government departments and public bodies that are unlawful or unfair.",
        points: ["Review of administrative decisions", "Licence and permit disputes", "Tender challenges"],
        icon: "pillars",
      },
      {
        title: "Corporate and Commercial Law",
        body: "Practical legal support for businesses, from setting up a company to contracts and disputes.",
        points: ["Company registration", "Commercial contracts", "Shareholder agreements"],
        icon: "building",
      },
    ],
  },
  check: (value) => {
    // The service names are the contact form's choices, so they must differ.
    const errors: FieldErrors = {};
    const seen = new Set<string>();
    value.items.forEach((s, i) => {
      const key = s.title.toLowerCase();
      if (key && seen.has(key)) errors[`items.${i}.title`] = "Another service already has this name.";
      seen.add(key);
    });
    return errors;
  },
};

const faqs: SectionDef<"faqs"> = {
  title: "FAQs",
  description: "The questions and answers in the FAQ section.",
  fields: [
    { type: "text", name: "title", label: "Heading", max: 80 },
    {
      type: "list",
      name: "items",
      label: "Questions",
      itemLabel: "question",
      minItems: 1,
      maxItems: 20,
      fields: [
        { type: "text", name: "question", label: "Question", max: 200 },
        { type: "textarea", name: "answer", label: "Answer", max: 1500, rows: 4 },
      ],
    },
  ],
  defaults: {
    title: "Questions clients often ask",
    items: [
      {
        question: "I was injured in a car accident. Can I claim?",
        answer:
          "You may be able to claim from the Road Accident Fund if another driver was wholly or partly to blame. Strict time limits apply, so speak to us as soon as possible.",
      },
      {
        question: "A family member has passed away. What happens to their estate?",
        answer:
          "The estate must be reported to the Master of the High Court and an executor appointed to pay debts and distribute the assets, according to the will or, if there is none, the law of intestate succession. We can guide you through each step.",
      },
      {
        question: "I was dismissed from work. What can I do?",
        answer:
          "If you believe your dismissal was unfair, you can refer a dispute to the CCMA or the relevant bargaining council, generally within 30 days of the dismissal. Contact us early so we can assess your case.",
      },
    ],
  },
};

const steps: SectionDef<"steps"> = {
  title: "How it works",
  description: "The three numbered steps in the “How It Works” section.",
  fields: [
    { type: "text", name: "title", label: "Heading", max: 80 },
    {
      type: "list",
      name: "items",
      label: "Steps",
      itemLabel: "step",
      minItems: 3,
      maxItems: 3,
      fixed: true,
      fields: [
        { type: "text", name: "title", label: "Title", max: 40 },
        { type: "textarea", name: "body", label: "Text", max: 200, rows: 2 },
      ],
    },
  ],
  defaults: {
    title: "Getting legal help is simple",
    items: [
      { title: "Get in touch", body: "Call, email or send us the form. Tell us briefly what has happened." },
      {
        title: "Consultation",
        body: "We meet with you, look at your documents and explain your legal position and options.",
      },
      {
        title: "We act for you",
        body: "Once you instruct us, we handle your matter and keep you updated until it is resolved.",
      },
    ],
  },
};

const text: SectionDef<"text"> = {
  title: "Page text and photo",
  description: "The headings and wording on the home page, the About photo, and the footer.",
  fields: [
    {
      type: "group",
      name: "hero",
      label: "Top of the page",
      fields: [
        {
          type: "text",
          name: "tagline",
          label: "Small heading",
          help: "The gold line at the very top. Search engines treat it as the page’s main heading, so keep your town in it.",
          max: 80,
        },
        { type: "text", name: "headline", label: "Large heading", max: 80 },
        { type: "textarea", name: "intro", label: "Introduction", max: 400, rows: 3 },
        { type: "text", name: "cardTitle", label: "Contact card heading", max: 60 },
        { type: "textarea", name: "cardText", label: "Contact card text", max: 200, rows: 2 },
      ],
    },
    {
      type: "group",
      name: "about",
      label: "About the firm",
      fields: [
        { type: "text", name: "title", label: "Heading", max: 100 },
        {
          type: "textarea",
          name: "body",
          label: "Text",
          help: "Leave an empty line between paragraphs.",
          max: 1500,
          rows: 7,
        },
        {
          type: "image",
          name: "photo",
          label: "Photo",
          help: "Shown beside the text, cropped to a landscape shape (4 wide by 3 high).",
        },
        { type: "text", name: "badgeTitle", label: "Photo label: small line", max: 40 },
        { type: "text", name: "badgeText", label: "Photo label: large line", max: 60 },
      ],
    },
    {
      type: "strings",
      name: "values",
      label: "Values",
      help: "Shown with ticks in the About section, and in the gold band below “Our Commitment”.",
      itemLabel: "value",
      max: 30,
      minItems: 1,
      maxItems: 4,
    },
    {
      type: "group",
      name: "commitment",
      label: "Navy band",
      help: "The two statements in the navy band below the services.",
      fields: [
        { type: "text", name: "title1", label: "First heading", max: 40 },
        {
          type: "textarea",
          name: "text1",
          label: "First text",
          help: "Line breaks you type here are kept.",
          max: 200,
          rows: 2,
        },
        { type: "text", name: "title2", label: "Second heading", max: 40 },
        { type: "textarea", name: "text2", label: "Second text", max: 200, rows: 2 },
      ],
    },
    {
      type: "group",
      name: "contact",
      label: "Contact section",
      fields: [
        { type: "text", name: "title", label: "Heading", max: 80 },
        { type: "textarea", name: "intro", label: "Introduction", max: 300, rows: 2 },
      ],
    },
    {
      type: "group",
      name: "footer",
      label: "Footer",
      fields: [{ type: "textarea", name: "blurb", label: "Text under the logo", max: 300, rows: 2 }],
    },
  ],
  defaults: {
    hero: {
      tagline: "Attorneys in Mahikeng, North West",
      headline: "Upholding the law. Advancing your rights.",
      intro:
        "We provide expert legal solutions with integrity, professionalism and a client-centred approach. Whether you are in a dispute, claiming for an injury or settling a loved one's estate, we will guide you through it.",
      cardTitle: "Need legal advice?",
      cardText: "Speak to us about your matter. We will tell you where you stand and what your options are.",
    },
    about: {
      title: "Legal help that puts you, the client, first",
      body: [
        "DB Tsamaesi Attorneys Incorporated is a law firm in Mahikeng, North West, committed to providing expert legal solutions with integrity, professionalism and a client-centred approach.",
        "We take the time to understand your situation, explain the law in plain language and give you honest advice about your options. From the first consultation to the final outcome, you will know what is happening with your matter.",
      ].join("\n\n"),
      photo: { src: "/trust-banner.jpg", alt: "Law books and a gavel on a desk" },
      badgeTitle: "Our Commitment",
      badgeText: "Upholding the law.",
    },
    values: ["Experience", "Integrity", "Excellence"],
    commitment: {
      title1: "Our Commitment",
      text1: "Upholding the law.\nAdvancing your rights.",
      title2: "Your Trust. Our Priority.",
      text2: "Let us handle the legal complexities so you can focus on what matters most.",
    },
    contact: {
      title: "Book a consultation",
      intro: "Call us, send an email or fill in the form and we will contact you to arrange a time that suits you.",
    },
    footer: {
      blurb:
        "Professional. Dedicated. Results driven. Expert legal solutions with integrity and a client-centred approach.",
    },
  },
};

export const sections: { [K in SectionKey]: SectionDef<K> } = { contact, services, faqs, steps, text };

/** Admin menu order. Each section is edited at /admin/<key>. */
export const sectionKeys: SectionKey[] = ["contact", "services", "faqs", "steps", "text"];

export function isSectionKey(value: unknown): value is SectionKey {
  return typeof value === "string" && (sectionKeys as string[]).includes(value);
}
