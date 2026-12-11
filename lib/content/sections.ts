// What the owner can edit in the admin area, section by section. Each section
// has its fields (which draw the editor's form) and its defaults: the site's
// original content, used until the owner saves a change.

import { siteUrl } from "@/lib/site";
import { isRecord, slugify, type Block, type Day, type Field, type FieldErrors, type Option, type Photo } from "./fields";
import { colourProblems, originalColors, type ThemeColors } from "./theme";

export const serviceIcons = [
  { value: "gavel", label: "Gavel" },
  { value: "document", label: "Document" },
  { value: "briefcase", label: "Briefcase" },
  { value: "people", label: "People" },
  { value: "pillars", label: "Courthouse pillars" },
  { value: "building", label: "Office building" },
] as const satisfies readonly Option[];

export type ServiceIcon = (typeof serviceIcons)[number]["value"];

export const socialPlatforms = [
  { value: "facebook", label: "Facebook" },
  { value: "instagram", label: "Instagram" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "x", label: "X (Twitter)" },
  { value: "tiktok", label: "TikTok" },
  { value: "youtube", label: "YouTube" },
  { value: "whatsapp", label: "WhatsApp" },
] as const satisfies readonly Option[];

export type SocialPlatform = (typeof socialPlatforms)[number]["value"];

/** The web addresses each platform's links start with, to catch a link pasted under the wrong platform. */
const socialHosts: Record<SocialPlatform, string[]> = {
  facebook: ["facebook.com", "fb.com", "fb.me"],
  instagram: ["instagram.com", "instagr.am"],
  linkedin: ["linkedin.com", "lnkd.in"],
  x: ["x.com", "twitter.com"],
  tiktok: ["tiktok.com"],
  youtube: ["youtube.com", "youtu.be"],
  whatsapp: ["wa.me", "whatsapp.com"],
};

/** "https://www.facebook.com/page" → "facebook.com". */
function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^(www|m|web|mobile)\./, "");
  } catch {
    return "";
  }
}

/** The parts of the home page below the top section, in their original order. */
export const homeBlocks = [
  { value: "about", label: "About the firm" },
  { value: "team", label: "Team", help: "Shown once you’ve added someone under Team." },
  { value: "services", label: "Services" },
  { value: "commitment", label: "Navy band (“Our Commitment”)" },
  { value: "steps", label: "How it works" },
  { value: "faq", label: "FAQs" },
  {
    value: "contact",
    label: "Contact details and form",
    help: "Always shown, because the booking buttons lead here.",
    alwaysShown: true,
  },
] as const;

export type HomeBlock = (typeof homeBlocks)[number]["value"];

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
  socials: { platform: SocialPlatform; url: string }[];
};

export type Service = { title: string; icon: ServiceIcon; body: string; points: string[] };
export type ServicesSection = { heading: string; intro: string; items: Service[] };
export type FaqsSection = { eyebrow: string; title: string; note: string; items: { question: string; answer: string }[] };
export type StepsSection = { eyebrow: string; title: string; items: { title: string; body: string }[] };
export type TeamMember = { name: string; role: string; qualifications: string; photo: Photo; bio: string };
export type TeamSection = { eyebrow: string; title: string; intro: string; members: TeamMember[] };
export type TextSection = {
  hero: { tagline: string; headline: string; intro: string; cardTitle: string; cardText: string };
  about: { eyebrow: string; title: string; body: string; photo: Photo; badgeTitle: string; badgeText: string };
  values: string[];
  commitment: { title1: string; text1: string; title2: string; text2: string };
  contact: { eyebrow: string; title: string; intro: string; formTitle: string };
  buttons: { book: string; services: string; enquire: string; send: string; whatsapp: string };
  footer: { blurb: string; servicesHeading: string; contactHeading: string };
  seo: { description: string };
};
export type ExtraPage = {
  title: string;
  slug: string;
  eyebrow: string;
  intro: string;
  photo: Photo;
  body: string;
  inMenu: boolean;
  menuLabel: string;
  description: string;
};
export type PagesSection = { items: ExtraPage[] };
export type LayoutSection = { blocks: (Block & { key: HomeBlock })[]; homeLabel: string };
export type ThemeSection = ThemeColors;

export type Sections = {
  contact: ContactSection;
  text: TextSection;
  services: ServicesSection;
  team: TeamSection;
  faqs: FaqsSection;
  steps: StepsSection;
  pages: PagesSection;
  layout: LayoutSection;
  theme: ThemeSection;
};
export type SectionKey = keyof Sections;

type SectionDef<K extends SectionKey> = {
  /** The admin page's heading, and its name in the admin menu unless `short` is given. */
  title: string;
  /** A shorter name for the admin menu. */
  short?: string;
  description: string;
  fields: Field[];
  defaults: Sections[K];
  /** Tidies a checked value before it's saved, such as making page addresses from headings. */
  prepare?: (value: Sections[K]) => Sections[K];
  /** Checks that involve more than one field. */
  check?: (value: Sections[K]) => FieldErrors;
  /** Updates content saved before a field changed shape, so the owner's changes are kept. */
  migrate?: (saved: unknown) => unknown;
  /** Offers a button that puts back the original content (until the owner saves). */
  resetLabel?: string;
};

const contact: SectionDef<"contact"> = {
  title: "Contact details",
  description: "Your phone number, email, address, office hours and social media pages.",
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
      type: "list",
      name: "socials",
      label: "Social media",
      help: "Each page you add shows as an icon in the top bar, the contact section and the footer, in this order. To find a page’s address, open it in your browser and copy the address from the bar at the top.",
      itemLabel: "social media page",
      titleField: "platform",
      compact: true,
      minItems: 0,
      maxItems: 8,
      fields: [
        { type: "select", name: "platform", label: "Platform", options: socialPlatforms },
        { type: "text", name: "url", label: "Web address", max: 300, format: "url" },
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
    socials: [
      { platform: "instagram", url: "https://www.instagram.com/db.tsamaesi.attorneys.inc/" },
      { platform: "facebook", url: "https://www.facebook.com/profile.php?id=61594377833943" },
    ],
  },
  check: (value) => {
    const errors: FieldErrors = {};
    if (value.hours.opens && value.hours.closes && value.hours.closes <= value.hours.opens) {
      errors["hours.closes"] = "The closing time must be after the opening time.";
    }
    value.socials.forEach((s, i) => {
      const host = hostOf(s.url);
      const platform = socialPlatforms.find((p) => p.value === s.platform);
      if (host && platform && !socialHosts[s.platform].some((h) => host === h || host.endsWith(`.${h}`))) {
        errors[`socials.${i}.url`] = `This isn’t a ${platform.label} address. Check you’ve chosen the right platform.`;
      }
    });
    return errors;
  },
  // Before December 2026 there were only Instagram and Facebook fields.
  migrate: (saved) => {
    if (!isRecord(saved) || Array.isArray(saved.socials) || !isRecord(saved.social)) return saved;
    const old = saved.social;
    const socials = (["instagram", "facebook"] as const)
      .filter((platform) => typeof old[platform] === "string" && old[platform])
      .map((platform) => ({ platform, url: old[platform] }));
    return { ...saved, socials };
  },
};

const services: SectionDef<"services"> = {
  title: "Services",
  description: "The areas of law in the “Our Services” section.",
  fields: [
    { type: "text", name: "heading", label: "Heading", max: 40 },
    {
      type: "textarea",
      name: "intro",
      label: "Introduction",
      help: "Shown under the heading. If you add or remove a service, check it still reads correctly.",
      max: 400,
      rows: 3,
    },
    {
      type: "list",
      name: "items",
      label: "Services",
      help: "Each service is also a choice in the contact form’s “What do you need help with?” list.",
      itemLabel: "service",
      titleField: "title",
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
    heading: "Our Services",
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
    { type: "text", name: "eyebrow", label: "Small heading", help: "The gold line above the heading.", max: 40 },
    { type: "text", name: "title", label: "Heading", max: 80 },
    {
      type: "textarea",
      name: "note",
      label: "Text under the heading",
      help: "Write {phone} where your phone number should go: it becomes a link visitors can tap to call you.",
      max: 300,
      rows: 2,
      required: false,
    },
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
    eyebrow: "FAQ",
    title: "Questions clients often ask",
    note: "Don’t see your question here? Call us on {phone} and we will gladly help.",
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
    { type: "text", name: "eyebrow", label: "Small heading", help: "The gold line above the heading.", max: 40 },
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
    eyebrow: "How It Works",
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
  title: "Page text and buttons",
  short: "Text and buttons",
  description: "The headings, wording and buttons on the home page, the About photo, the footer, and what search engines show.",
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
        { type: "text", name: "eyebrow", label: "Small heading", help: "The gold line above the heading.", max: 40 },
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
          shape: "landscape",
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
        { type: "text", name: "eyebrow", label: "Small heading", help: "The gold line above the heading.", max: 40 },
        { type: "text", name: "title", label: "Heading", max: 80 },
        { type: "textarea", name: "intro", label: "Introduction", max: 300, rows: 2 },
        { type: "text", name: "formTitle", label: "Contact form heading", max: 60 },
      ],
    },
    {
      type: "group",
      name: "buttons",
      label: "Buttons",
      help: "Keep button wording short: two to four words works best.",
      fields: [
        {
          type: "text",
          name: "book",
          label: "Booking button",
          help: "In the header and the contact card at the top of the page. It takes visitors to the contact form.",
          max: 30,
        },
        {
          type: "text",
          name: "services",
          label: "Services button",
          help: "At the top of the page, beside your phone number. It takes visitors to your services.",
          max: 30,
        },
        { type: "text", name: "enquire", label: "Link under each service", max: 30 },
        { type: "text", name: "send", label: "Contact form button", max: 30 },
        {
          type: "text",
          name: "whatsapp",
          label: "WhatsApp button",
          help: "In the bottom corner of every page, when you’ve given a WhatsApp number.",
          max: 30,
        },
      ],
    },
    {
      type: "group",
      name: "footer",
      label: "Footer",
      fields: [
        { type: "textarea", name: "blurb", label: "Text under the logo", max: 300, rows: 2 },
        { type: "text", name: "servicesHeading", label: "Services list heading", max: 40 },
        { type: "text", name: "contactHeading", label: "Contact details heading", max: 40 },
      ],
    },
    {
      type: "group",
      name: "seo",
      label: "Search engines",
      fields: [
        {
          type: "textarea",
          name: "description",
          label: "Home page summary",
          help: "One or two sentences that Google and social media may show under your firm’s name. Leave it empty to use a summary made from your top heading, services and phone number.",
          max: 200,
          rows: 2,
          required: false,
        },
      ],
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
      eyebrow: "About the Firm",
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
      eyebrow: "Contact Us",
      title: "Book a consultation",
      intro: "Call us, send an email or fill in the form and we will contact you to arrange a time that suits you.",
      formTitle: "Send us a message",
    },
    buttons: {
      book: "Book a Consultation",
      services: "Our Services",
      enquire: "Enquire about this",
      send: "Send Message",
      whatsapp: "WhatsApp us",
    },
    footer: {
      blurb:
        "Professional. Dedicated. Results driven. Expert legal solutions with integrity and a client-centred approach.",
      servicesHeading: "Our Services",
      contactHeading: "Get in Touch",
    },
    seo: { description: "" },
  },
};

const team: SectionDef<"team"> = {
  title: "Team",
  description: "The “Meet the team” section: a card for each attorney, with their photo, position and a short bio.",
  fields: [
    { type: "text", name: "eyebrow", label: "Small heading", help: "The gold line above the heading.", max: 40 },
    { type: "text", name: "title", label: "Heading", max: 80 },
    { type: "textarea", name: "intro", label: "Introduction", max: 400, rows: 2, required: false },
    {
      type: "list",
      name: "members",
      label: "Team members",
      help: "Only add people who have agreed to appear on the website.",
      itemLabel: "team member",
      titleField: "name",
      minItems: 0,
      maxItems: 12,
      fields: [
        { type: "text", name: "name", label: "Name", max: 80 },
        {
          type: "text",
          name: "role",
          label: "Position",
          help: "For example: Director, Associate Attorney or Candidate Attorney.",
          max: 80,
        },
        {
          type: "text",
          name: "qualifications",
          label: "Qualifications",
          help: "For example: LLB (North-West University).",
          max: 120,
          required: false,
        },
        {
          type: "image",
          name: "photo",
          label: "Photo",
          help: "A head-and-shoulders photo works best. It’s cropped to a portrait shape (4 wide by 5 high). Without a photo, the person’s initials are shown.",
          required: false,
          shape: "portrait",
        },
        { type: "textarea", name: "bio", label: "About them", max: 600, rows: 3, required: false },
      ],
    },
  ],
  defaults: { eyebrow: "Our Team", title: "Meet our attorneys", intro: "", members: [] },
};

const host = new URL(siteUrl).host;

/** Addresses the website already uses, which a page can't have. */
const takenSlugs = ["admin", "privacy", "api", "opengraph-image", "icon", "apple-icon", "sitemap", "robots", "favicon"];

const pages: SectionDef<"pages"> = {
  title: "Extra pages",
  description: "Pages of your own, each with its own address: for example, one about a service in more detail.",
  fields: [
    {
      type: "list",
      name: "items",
      label: "Pages",
      help: "Each page has the website’s header and footer, and ends with your phone number and a booking button.",
      itemLabel: "page",
      titleField: "title",
      pageField: "slug",
      minItems: 0,
      maxItems: 20,
      fields: [
        { type: "text", name: "title", label: "Page heading", max: 80 },
        {
          type: "text",
          name: "slug",
          label: "Web address",
          help: "Leave it empty to make one from the heading when you save. If you change it later, links to the old address stop working.",
          max: 60,
          format: "slug",
          required: false,
          prefix: `${host}/`,
        },
        { type: "text", name: "eyebrow", label: "Small heading", help: "The gold line above the heading.", max: 40, required: false },
        { type: "textarea", name: "intro", label: "Introduction", max: 400, rows: 2, required: false },
        {
          type: "image",
          name: "photo",
          label: "Photo",
          help: "Shown at the top of the page, in a wide shape (16 wide by 9 high).",
          required: false,
          shape: "wide",
        },
        {
          type: "textarea",
          name: "body",
          label: "Page text",
          help: "Leave an empty line between paragraphs. Start a line with ## and a space for a subheading, or with - and a space for a bullet point.",
          max: 12000,
          rows: 12,
        },
        { type: "toggle", name: "inMenu", label: "Show a link to this page in the menu at the top of the website" },
        {
          type: "text",
          name: "menuLabel",
          label: "Menu link wording",
          help: "Leave it empty to use the page heading.",
          max: 30,
          required: false,
        },
        {
          type: "textarea",
          name: "description",
          label: "Search engine summary",
          help: "One or two sentences that Google may show under the page’s title. Leave it empty to use the introduction.",
          max: 200,
          rows: 2,
          required: false,
        },
      ],
    },
  ],
  defaults: { items: [] },
  prepare: (value) => ({
    items: value.items.map((page) => ({ ...page, slug: page.slug || slugify(page.title) })),
  }),
  check: (value) => {
    const errors: FieldErrors = {};
    const seen = new Set<string>();
    value.items.forEach((page, i) => {
      if (!page.slug) errors[`items.${i}.slug`] = "Give the page a web address, using letters or numbers.";
      else if (takenSlugs.includes(page.slug)) errors[`items.${i}.slug`] = "The website already uses this address. Choose another.";
      else if (seen.has(page.slug)) errors[`items.${i}.slug`] = "Another page already has this address.";
      seen.add(page.slug);
    });
    const inMenu = value.items.flatMap((page, i) => (page.inMenu ? [i] : []));
    if (inMenu.length > 3) {
      errors[`items.${inMenu[3]}.inMenu`] = "The menu has room for links to 3 pages at most. Untick one of the others first.";
    }
    return errors;
  },
};

const layout: SectionDef<"layout"> = {
  title: "Layout and menu",
  short: "Layout",
  description: "Which sections the home page shows, in what order, and the links in the menu at the top.",
  fields: [
    {
      type: "blocks",
      name: "blocks",
      label: "Home page sections",
      help: "Untick a section to hide it, and use the arrows to move it. The top of the page, with your main heading, always comes first. Add menu wording to put a link to that section in the menu.",
      blocks: homeBlocks,
      menuMax: 30,
    },
    {
      type: "text",
      name: "homeLabel",
      label: "First menu link",
      help: "Takes visitors back to the top of the home page. Leave it empty to leave it out of the menu.",
      max: 30,
      required: false,
    },
  ],
  defaults: {
    blocks: [
      { key: "about", show: true, menu: "About Us" },
      { key: "team", show: false, menu: "Our Team" },
      { key: "services", show: true, menu: "Our Services" },
      { key: "commitment", show: true, menu: "" },
      { key: "steps", show: true, menu: "" },
      { key: "faq", show: true, menu: "FAQ" },
      { key: "contact", show: true, menu: "Contact" },
    ],
    homeLabel: "Home",
  },
  check: (value) => {
    const links = value.blocks.flatMap((b, i) => (b.show && b.menu ? [i] : []));
    return links.length > 6
      ? { [`blocks.${links[6]}.menu`]: "The menu has room for 6 section links at most. Clear the wording of another one first." }
      : {};
  },
};

const theme: SectionDef<"theme"> = {
  title: "Colours",
  description: "The website’s two brand colours. The lighter and darker shades are worked out from them, so text stays easy to read.",
  fields: [
    {
      type: "color",
      name: "main",
      label: "Main colour",
      help: "For headings, buttons, the header and the dark bands. The original is navy. It needs to be dark.",
    },
    {
      type: "color",
      name: "accent",
      label: "Accent colour",
      help: "For lines, icons, small headings and highlights. The original is gold. It needs to stand out against your main colour.",
    },
  ],
  defaults: originalColors,
  check: colourProblems,
  resetLabel: "Use the original colours",
};

export const sections: { [K in SectionKey]: SectionDef<K> } = {
  contact,
  text,
  services,
  team,
  faqs,
  steps,
  pages,
  layout,
  theme,
};

/** Admin menu order. Each section is edited at /admin/<key>. */
export const sectionKeys = Object.keys(sections) as SectionKey[];

export function isSectionKey(value: unknown): value is SectionKey {
  return typeof value === "string" && (sectionKeys as string[]).includes(value);
}
