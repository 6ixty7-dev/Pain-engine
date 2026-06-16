// ============================================================
// Pain Engine V1 — Constants
// ============================================================

/**
 * Subreddits to monitor via Apify.
 * Focused on operational industries where pain = workflow,
 * compliance, manual processes. Avoid consumer entertainment.
 */
export const MONITORED_SUBREDDITS = [
  // Business & Entrepreneurship
  "smallbusiness",
  "SaaS",
  "startups",
  "Entrepreneur",
  "freelance",
  "consulting",

  // Finance & Accounting
  "accounting",
  "bookkeeping",
  "tax",

  // Healthcare
  "healthcare",
  "dentistry",
  "veterinary",
  "physicaltherapy",
  "pharmacy",

  // Trades & Construction
  "construction",
  "plumbing",
  "electricians",
  "HVAC",
  "landscaping",
  "AutoMechanic",

  // Operations & Logistics
  "logistics",
  "truckers",
  "supplychain",

  // Property & Real Estate
  "realestate",
  "PropertyManagement",

  // Legal & Compliance
  "legaladvice",

  // Other Industries
  "manufacturing",
  "insurance",
  "restaurateur",
  "farming",
  "nonprofit",
  "sysadmin",
] as const;

/**
 * Pain-signal keywords for Hacker News Algolia search.
 * These phrases indicate someone is experiencing a real problem.
 */
export const PAIN_KEYWORDS = [
  "frustrated with",
  "workaround",
  "manual process",
  "wish there was",
  "hate using",
  "waste of time",
  "broken process",
  "nobody has built",
  "switching from",
  "terrible UX",
  "so painful",
  "hours every week",
  "spreadsheet hell",
  "duct tape solution",
  "falling apart",
  "compliance nightmare",
  "legacy system",
  "still using paper",
  "no good solution",
  "cobbled together",
] as const;

/**
 * Industry taxonomy for AI classification.
 */
export const INDUSTRIES = [
  "Healthcare",
  "Construction",
  "Education",
  "Manufacturing",
  "Accounting & Finance",
  "Logistics & Supply Chain",
  "Legal",
  "Real Estate",
  "Insurance",
  "Retail & E-commerce",
  "Agriculture",
  "Food & Hospitality",
  "Transportation",
  "Energy & Utilities",
  "Government",
  "Nonprofit",
  "Professional Services",
  "Technology & IT",
  "Trades & Home Services",
  "Veterinary & Animal Care",
  "Dental & Oral Health",
  "Pharmacy",
  "Other",
] as const;

/**
 * Pain categories for classification.
 */
export const PAIN_CATEGORIES = [
  "Administrative",
  "Workflow",
  "Financial",
  "Compliance & Regulatory",
  "Communication",
  "Scheduling",
  "Operations",
  "Data Management",
  "Customer Experience",
  "Hiring & HR",
  "Billing & Invoicing",
  "Reporting",
  "Other",
] as const;

/**
 * User types for classification.
 */
export const USER_TYPES = [
  "Consumer",
  "SMB Owner",
  "Enterprise",
  "Freelancer",
  "Professional",
  "Government Employee",
  "Other",
] as const;

/**
 * Opportunity score weights.
 */
export const SCORE_WEIGHTS = {
  severity: 0.25,
  frequency: 0.20,
  willingnessToPay: 0.20,
  startupPotential: 0.20,
  defensibility: 0.15,
} as const;

/**
 * Number of raw posts to process per AI extraction batch.
 */
export const AI_BATCH_SIZE = 10;

/**
 * Minimum opportunity score to surface on dashboard.
 */
export const MIN_DASHBOARD_SCORE = 3.0;
