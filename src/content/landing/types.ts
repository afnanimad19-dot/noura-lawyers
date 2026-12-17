export interface ImageRef { src: string; alt: string }
export interface ServiceCard { title: string; body: string; icon: IconName; image?: ImageRef }
export interface Audience { title: string; body: string; image?: ImageRef }
export interface WhyItem { title: string; body: string }
export interface Faq { q: string; a: string }
export interface Lawyer { id: string; name: string; role: string; focus: string }

export type IconName =
  | 'building' | 'document' | 'refund' | 'key' | 'contract' | 'gavel'
  | 'family' | 'child' | 'balance' | 'globe' | 'handshake' | 'scroll' | 'inheritance'
  | 'invoice' | 'bank' | 'cheque' | 'enforce' | 'notice' | 'world' | 'shield'
  | 'search' | 'fraud' | 'briefcase' | 'cyber' | 'complaint' | 'court' | 'appeal';

export interface LandingContent {
  slug: string;                 // URL path segment, e.g. "criminal-lawyers-dubai"
  serviceValue: string;         // value submitted with the lead form
  campaign: string;             // short label for analytics (no PII)
  meta: { title: string; description: string; ogImage: string };
  primaryKeyword: string;
  keywords: string[];
  hero: {
    eyebrow: string;
    h1: string;
    sub: string;
    image: ImageRef;
    primaryCta: string;
    formHeading: string;
    formNote: string;
  };
  media?: { heroVideo?: string; heroPoster?: string; statement?: ImageRef; why?: ImageRef; finalCta?: ImageRef };
  trust: string[];
  intro: { heading: string; paras: string[] };
  services: { heading: string; intro: string; cards: ServiceCard[] };
  audiences: { heading: string; intro: string; items: Audience[] };
  why: { heading: string; items: WhyItem[] };
  process: { heading: string; intro: string };
  lawyers: { heading: string; intro: string; ids: string[] };
  faqs: { heading: string; items: Faq[] };
  finalCta: { heading: string; body: string };
  extraFields?: 'debt';
}
