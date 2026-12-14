// Shared rules used by every job and internship source, so the filtering
// lives in one place.

const PRODUCT_COMPANIES = [
  "razorpay", "zomato", "swiggy", "cred", "phonepe", "meesho", "zerodha",
  "flipkart", "ola", "paytm", "freshworks", "postman", "browserstack",
  "inmobi", "urban company", "groww", "unacademy", "upgrad", "slice",
  "sharechat", "dream11", "nykaa", "licious", "chargebee", "zoho",
  "myntra", "cult.fit", "dunzo", "rapido", "spinny", "clevertap", "hasura",
  "juspay", "innovaccer", "khatabook", "vedantu", "physicswallah", "cars24",
  "leadsquared", "darwinbox", "moengage", "whatfix", "mindtickle", "wingify",
  "yellow.ai", "gupshup", "capillary", "druva", "freecharge", "policybazaar",
  "lenskart", "bigbasket", "blinkit", "delhivery", "housing.com", "naukri",
  "info edge", "makemytrip", "cleartrip", "practo", "pharmeasy", "cashfree",
  "instamojo", "pine labs", "mobikwik", "sprinklr", "thoughtspot", "zeotap",
  "google", "microsoft", "amazon", "adobe", "atlassian", "uber", "salesforce",
  "agoda", "booking.com", "airbnb", "stripe", "shopify", "netflix", "spotify",
  "slack", "notion", "figma", "canva", "gitlab", "github", "dropbox", "twilio",
  "datadog", "mongodb", "elastic", "snowflake", "cloudflare", "hubspot",
  "zendesk", "asana", "miro", "linkedin", "meta", "apple", "nvidia", "intel",
  "oracle", "sap", "servicenow", "workday", "paypal", "coinbase", "doordash",
  "instacart", "expedia", "grab", "gojek", "databricks", "okta", "samsara",
  "robinhood", "lyft", "plaid", "brex", "rubrik", "palantir", "pinterest",
  "reddit", "discord",
];

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Whole-word match, so "ola" does not match "Solana" and "cred" does not
// match "incredible".
const PRODUCT_PATTERNS = PRODUCT_COMPANIES.map(
  (name) => new RegExp("(^|[^a-z0-9])" + escapeRegex(name) + "([^a-z0-9]|$)", "i")
);

function isProductCompany(name) {
  const text = String(name || "");
  return PRODUCT_PATTERNS.some((re) => re.test(text));
}

const SDE_INCLUDE = /(engineer|developer|programmer|software|\bswe\b|\bsde\b|\bsdet\b|\bai\b|artificial intelligence|machine learning|\bml\b|\bllm\b|data scien|deep learning|applied scientist|research scientist)/i;
const SDE_EXCLUDE = /(sales|support|solutions?|customer|account|recruit|hardware|mechanical|electrical|civil|chemical|manufactur|field|marketing|manager|director|head of|\bvp\b|designer|analyst|operations|network|facilit|safety|advocate|relations|evangelist|technical writer|trainer|consultant)/i;

// True for software roles (SDE, backend, frontend, full stack, devops...).
function isSdeRole(title) {
  const t = String(title || "");
  return SDE_INCLUDE.test(t) && !SDE_EXCLUDE.test(t);
}

function isInternTitle(title) {
  return /\b(intern|interns|internship|internships|trainee|apprentice)\b/i.test(String(title || ""));
}

const INDIA_HINTS = [
  "india", "bengaluru", "bangalore", "mumbai", "delhi", "gurgaon", "gurugram",
  "noida", "hyderabad", "pune", "chennai", "kolkata", "ahmedabad", "jaipur",
  "chandigarh", "kochi", "indore", "coimbatore", "thiruvananthapuram",
];

function isIndiaLocation(location) {
  const l = String(location || "").toLowerCase();
  return INDIA_HINTS.some((hint) => l.includes(hint));
}

// Remote role that people in India can actually take (not "Remote, US only")
function isRemoteForIndia(location) {
  const l = String(location || "").toLowerCase();
  return l.includes("remote") && /(india|anywhere|worldwide|global|apac|asia)/.test(l);
}
module.exports = { isProductCompany, isSdeRole, isInternTitle, isIndiaLocation, isRemoteForIndia };