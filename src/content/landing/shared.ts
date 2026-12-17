import type { Lawyer, WhyItem } from './types';

/**
 * Firm facts. PROVISIONAL — taken from the existing website bundle.
 * Confirm before launch (see docs/DEV-CHECKLIST.md). Never invent a WhatsApp number:
 * leave `whatsapp` null until the client provides one; the WhatsApp CTA is hidden while null.
 */
export const firm = {
  name: 'Noura Lawyers',
  legalName: 'Noura Almaazmi Advocates & Legal Consultancy',
  tagline: 'Advocates & Legal Consultancy, Dubai',
  phoneE164: '+97142413555',
  phoneDisplay: '+971 4 241 3555',
  email: 'info@nouralawyers.com',
  whatsapp: (import.meta.env.PUBLIC_WHATSAPP_E164 as string | undefined) || null, // e.g. "9715XXXXXXXX" (digits only)
  address: {
    street: '1702, The Oberoi Centre, Al A\u2019amal St',
    area: 'Business Bay',
    poBox: 'P.O. Box 414224',
    city: 'Dubai',
    country: 'United Arab Emirates',
    countryCode: 'AE',
  },
  mainSite: '/',
  mapsUrl: 'https://www.google.com/maps?q=The%20Oberoi%20Centre%20Business%20Bay%20Dubai',
  est: 2014,
  logo: '/media/logo.png',
};

export const siteNav = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Our Experts', href: '/experts' },
  { label: 'Contact Us', href: '/contact' },
];

export const landingNav = [
  { label: 'Real Estate Disputes', href: '/real-estate-lawyers-dubai' },
  { label: 'Family & Divorce', href: '/family-divorce-lawyers-dubai' },
  { label: 'Debt Recovery', href: '/debt-recovery-lawyers-dubai' },
  { label: 'Criminal Defence', href: '/criminal-lawyers-dubai' },
];

/** Default consultation process, shared by all pages. */
export const processSteps = [
  { title: 'Tell us about your matter', body: 'Submit the short form, call us, or message us on WhatsApp. Share only the essentials at this stage; confidential details can wait until we speak.' },
  { title: 'We review and respond', body: 'A member of our team reviews your enquiry and contacts you through your preferred channel to arrange a consultation.' },
  { title: 'Confidential consultation', body: 'You meet a lawyer at our Business Bay office or by phone or video. We listen first, then explain your position under UAE law.' },
  { title: 'A clear plan of action', body: 'You receive practical advice on your options, the likely steps, timelines and costs, so you can decide how to proceed with confidence.' },
];

/** Default "why choose us" items. Only claims already published on the existing website are used. */
export const whyDefaults: WhyItem[] = [
  { title: 'Emirati-founded, Dubai-based', body: 'Founded by Emirati lawyer Ms. Noura Almaazmi and headquartered in Business Bay, we practise in the courts where your matter will be heard.' },
  { title: 'Rights of audience before UAE courts', body: 'Our advocates hold the qualifications and jurisdictional presence required to appear before all courts of the UAE.' },
  { title: 'Litigation and advisory under one roof', body: 'Courtroom advocates and transactional consultants work together, so you receive advice that anticipates both negotiation and litigation.' },
  { title: 'A multicultural, multilingual team', body: 'Our team reflects Dubai itself, serving Emirati nationals, expatriates and international businesses with cultural and linguistic fluency.' },
  { title: 'Clear, straightforward communication', body: 'We handle every case in a friendly, transparent and straightforward manner, explaining your options and the process in plain language.' },
  { title: 'Discretion as standard', body: 'Every enquiry is treated as confidential from the first contact, and personal information is handled securely.' },
];

/**
 * Team members, as published on the existing website's Our Experts page.
 * No photos: the existing site uses placeholder avatars. Headshots and role confirmation pending.
 */
export const lawyers: Lawyer[] = [
  { id: 'noura', name: 'Ms. Noura Almaazmi', role: 'Founder \u00b7 Emirati Lawyer', focus: 'Litigation before the courts of the UAE' },
  { id: 'ibrahim', name: 'Ibrahim Kamal', role: 'Head of Corporate Advisory \u00b7 Senior Counsel', focus: 'Corporate, commercial and financial disputes' },
  { id: 'abdelazim', name: 'Abdelazim Zaher', role: 'Senior Legal Advisor', focus: 'Civil and commercial litigation' },
  { id: 'ayman', name: 'Ayman Fouad', role: 'Senior Legal Advisor', focus: 'Civil, family and property matters' },
  { id: 'nassab', name: 'Nassab Ajib', role: 'Corporate Legal Manager', focus: 'Corporate and transactional matters' },
  { id: 'arianna', name: 'Arianna Barilaro', role: 'Senior Legal Counsel', focus: 'International and expatriate clients' },
  { id: 'elsiddig', name: 'Elsiddig Ebrahim', role: 'Manager of Case Execution Department', focus: 'Judgment enforcement and execution' },
];

export const contactMethods = [
  { value: 'phone', label: 'Phone call' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'email', label: 'Email' },
];

export const countryCodes = [
  ['+971', 'UAE +971'], ['+966', 'Saudi Arabia +966'], ['+974', 'Qatar +974'], ['+965', 'Kuwait +965'], ['+968', 'Oman +968'], ['+973', 'Bahrain +973'],
  ['+44', 'UK +44'], ['+1', 'USA / Canada +1'], ['+91', 'India +91'], ['+92', 'Pakistan +92'], ['+20', 'Egypt +20'], ['+7', 'Russia / Kazakhstan +7'],
  ['+33', 'France +33'], ['+49', 'Germany +49'], ['+34', 'Spain +34'], ['+39', 'Italy +39'], ['+61', 'Australia +61'], ['+86', 'China +86'],
  ['+63', 'Philippines +63'], ['+94', 'Sri Lanka +94'], ['+880', 'Bangladesh +880'], ['+234', 'Nigeria +234'], ['+27', 'South Africa +27'], ['+90', 'Turkey +90'], ['+962', 'Jordan +962'], ['+961', 'Lebanon +961'],
];

export const disclaimer = {
  privacy: 'By submitting this form you agree that Noura Lawyers may store and use the details you provide to respond to your enquiry. Your information is handled confidentially, is not sold or shared with third parties for marketing, and is retained only as long as needed to deal with your enquiry. Please do not include confidential case details in the form; these can be discussed securely once we are in contact.',
  legal: 'The content of this page is provided for general information only and does not constitute legal advice. Submitting an enquiry or contacting Noura Lawyers does not create a lawyer\u2013client relationship until an engagement is formally agreed. Outcomes depend on the facts of each case and the applicable law, and no result can be guaranteed. Noura Almaazmi Advocates & Legal Consultancy is a law firm based in Dubai, United Arab Emirates.',
};
