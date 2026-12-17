const PAGES = [
  { company: "Amazon", category: "Internship", title: "Amazon: SDE internships in India", url: "https://www.amazon.jobs/en/search?base_query=software+development+intern&loc_query=India" },
  { company: "Amazon", category: "Job", title: "Amazon: SDE jobs in India", url: "https://www.amazon.jobs/en/search?base_query=software+development+engineer&loc_query=India" },
  { company: "Google", category: "Internship", title: "Google: software engineering internships in India", url: "https://www.google.com/about/careers/applications/jobs/results/?q=software%20engineer%20intern&location=India" },
  { company: "Google", category: "Job", title: "Google: software engineering jobs in India", url: "https://www.google.com/about/careers/applications/jobs/results/?q=software%20engineer&location=India" },
  { company: "Microsoft", category: "Internship", title: "Microsoft: software engineering internships in India", url: "https://jobs.careers.microsoft.com/global/en/search?q=software%20engineer%20intern&lc=India" },
  { company: "Microsoft", category: "Job", title: "Microsoft: software engineering jobs in India", url: "https://jobs.careers.microsoft.com/global/en/search?q=software%20engineer&lc=India" },
  { company: "Salesforce", category: "Internship", title: "Salesforce: internships in India", url: "https://careers.salesforce.com/en/jobs/?search=intern&country=India" },
  { company: "Salesforce", category: "Job", title: "Salesforce: engineering jobs in India", url: "https://careers.salesforce.com/en/jobs/?search=software%20engineer&country=India" },
  { company: "Adobe", category: "Internship", title: "Adobe: internships", url: "https://careers.adobe.com/us/en/search-results?keywords=software%20engineer%20intern" },
  { company: "Adobe", category: "Job", title: "Adobe: software engineering jobs", url: "https://careers.adobe.com/us/en/search-results?keywords=software%20engineer" },
  { company: "Atlassian", category: "Internship", title: "Atlassian: student and early careers", url: "https://www.atlassian.com/company/careers/students" },
  { company: "Atlassian", category: "Job", title: "Atlassian: all engineering openings", url: "https://www.atlassian.com/company/careers/all-jobs" },
  { company: "Flipkart", category: "Job", title: "Flipkart: engineering openings", url: "https://www.flipkartcareers.com/" },
  { company: "Swiggy", category: "Job", title: "Swiggy: engineering openings", url: "https://careers.swiggy.com/" },
  { company: "Zomato", category: "Job", title: "Zomato: engineering openings", url: "https://www.zomato.com/careers" },
  { company: "PhonePe", category: "Job", title: "PhonePe: engineering openings", url: "https://www.phonepe.com/careers/" },
  { company: "Razorpay", category: "Job", title: "Razorpay: engineering openings", url: "https://razorpay.com/jobs/" },
  { company: "Uber", category: "Job", title: "Uber: engineering openings in India", url: "https://www.uber.com/in/en/careers/" },
];

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function fetchCompanyPages() {
  return PAGES.map((p) => ({
    externalId: "curated-company-" + slugify(p.title),
    source: "curated",
    title: p.title,
    category: p.category,
    organizer: p.company,
    prize: "See the official page",
    eligibility: "Live search on the company's official careers site. Openings change often.",
    description:
      "This opens " + p.company + "'s own careers search. It is not a single listed opening, so check which roles are open right now.",
    applyLink: p.url,
    registeredCount: 0,
    urgencyScore: 20,
    featured: false,
    perk: "Official careers search",
  }));
}

module.exports = fetchCompanyPages;