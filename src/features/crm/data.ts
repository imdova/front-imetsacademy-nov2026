/* Admin → CRM mock data (UI preview; replaced by the backend). Client-safe. */

export type LeadStatus = "new" | "contacted" | "qualified" | "followup" | "enrolled" | "archived";
export type LeadSource = "meta" | "website" | "whatsapp" | "referral" | "email" | "google";

export type Lead = {
  id: string;
  name: string;
  role: string;
  initials: string;
  phone: string;
  email: string;
  interestedIn: string;
  source: LeadSource;
  score: number;
  status: LeadStatus;
  owner: string;
  updated: string;
  location: string;
};

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  followup: "Follow-up",
  enrolled: "Enrolled",
  archived: "Archived",
};

function initials(n: string) {
  return n.split(" ").slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}

type Seed = [name: string, role: string, phone: string, email: string, course: string, source: LeadSource, score: number, status: LeadStatus, owner: string, updated: string];
const SEED: Seed[] = [
  ["Sara Ahmed", "Marketing Manager", "+20 100 123 4567", "sara.ahmed@mail.com", "Strategic Management Dip.", "meta", 92, "qualified", "Ahmed Saleh", "10 min ago"],
  ["Mohamed Ali", "Operations Lead", "+20 106 789 0123", "m.ali@mail.com", "Business Analytics", "website", 88, "contacted", "Mona Nabil", "25 min ago"],
  ["Nourhan Adel", "Product Manager", "+966 55 987 6543", "nourhan@mail.com", "Leadership Dip.", "whatsapp", 85, "followup", "Ahmed Saleh", "40 min ago"],
  ["Khaled Omar", "Finance Analyst", "+20 109 321 4567", "khaled@mail.com", "Project Management", "referral", 78, "new", "Sara Fouad", "1 hour ago"],
  ["Hany Mostafa", "Sales Director", "+966 50 123 9876", "hany@mail.com", "Strategic Management Dip.", "email", 76, "qualified", "Mona Nabil", "2 hours ago"],
  ["Rania Salem", "HR Specialist", "+20 101 456 7890", "rania@mail.com", "HR Management Dip.", "meta", 73, "contacted", "Ahmed Saleh", "2 hours ago"],
  ["Mona Hussein", "Business Consultant", "+20 101 457 6543", "mona@mail.com", "Business Analytics", "google", 71, "followup", "Sara Fouad", "3 hours ago"],
  ["Yasmine Ali", "Operations Manager", "+966 56 654 3210", "yasmine@mail.com", "Leadership Dip.", "whatsapp", 69, "new", "Mona Nabil", "4 hours ago"],
  ["Amr Gamal", "Project Lead", "+20 102 111 2233", "amr@mail.com", "Project Management", "website", 66, "contacted", "Ahmed Saleh", "5 hours ago"],
  ["Dina Adel", "Finance Manager", "+20 103 444 5566", "dina@mail.com", "Business Analytics", "referral", 64, "qualified", "Sara Fouad", "6 hours ago"],
];

export const LEADS: Lead[] = SEED.map(([name, role, phone, email, course, source, score, status, owner, updated], i) => ({
  id: `LEAD-${4001 + i}`,
  name,
  role,
  initials: initials(name),
  phone,
  email,
  interestedIn: course,
  source,
  score,
  status,
  owner,
  updated,
  location: "Cairo, Egypt",
}));

// Aggregate CRM KPIs, pipeline counts, revenue trend and payment summaries were
// previously hardcoded here. They are now DERIVED from the real LEADS array (in
// crm-overview) and from the real payments transactions (getCrmPayments), so the
// CRM figures reconcile with the Leads table, Payments page, and Reports.
