// Scholarships. No free public API covers these, so this is a hand-checked
// list of real, long-running programmes with their official pages. No
// deadline is stored, because deadlines change every year. The site shows
// "See official page" instead of a made-up date. Add a programme by
// copying one block.

const SCHOLARSHIPS = [
  { title: "Fulbright-Nehru Fellowships (USA)", organizer: "USIEF", prize: "Funded study or research in the USA", link: "https://www.usief.org.in/", description: "Fulbright programmes run by the United States-India Educational Foundation for Indian students and professionals to study or research in the USA.", eligibility: "Indian citizens. Check the official page for the current cycle." },
  { title: "Chevening Scholarships (UK)", organizer: "UK Foreign, Commonwealth and Development Office", prize: "Fully funded one-year master's in the UK", link: "https://www.chevening.org/", description: "The UK government's global scholarship programme for future leaders to do a one-year master's degree in the UK.", eligibility: "Check the official page for the current cycle and requirements." },
  { title: "Commonwealth Scholarships (UK)", organizer: "Commonwealth Scholarship Commission in the UK", prize: "Funded master's and PhD study in the UK", link: "https://cscuk.fcdo.gov.uk/", description: "Scholarships for students from Commonwealth countries, which includes India, to study in the UK.", eligibility: "Check the official page for the current cycle." },
  { title: "MEXT Scholarship (Japan)", organizer: "Government of Japan (MEXT)", prize: "Tuition-free study in Japan with a monthly allowance", link: "https://www.studyinjapan.go.jp/en/", description: "Japanese government scholarships for international students at undergraduate, master's and doctoral level.", eligibility: "Applications usually go through the Embassy of Japan. Check the official page." },
  { title: "DAAD Scholarships (Germany)", organizer: "DAAD, German Academic Exchange Service", prize: "Funded study and research in Germany", link: "https://www.daad.in/en/", description: "Germany's largest scholarship organisation, funding Indian students for master's, PhD and research stays.", eligibility: "Different programmes have different rules. Check the official page." },
  { title: "Erasmus Mundus Joint Masters (Europe)", organizer: "European Union", prize: "Funded joint master's across European universities", link: "https://erasmus-plus.ec.europa.eu/", description: "Joint master's degrees taught in two or more European countries, with scholarships for international students.", eligibility: "You apply to each programme separately. Check the official page." },
  { title: "Gates Cambridge Scholarship (UK)", organizer: "University of Cambridge", prize: "Fully funded postgraduate study at Cambridge", link: "https://www.gatescambridge.org/", description: "Full-cost scholarships for outstanding applicants from outside the UK to study at the University of Cambridge.", eligibility: "Check the official page for the current cycle." },
  { title: "Rhodes Scholarship (UK)", organizer: "Rhodes Trust, University of Oxford", prize: "Fully funded postgraduate study at Oxford", link: "https://www.rhodeshouse.ox.ac.uk/", description: "One of the oldest international scholarships, covering postgraduate study at the University of Oxford.", eligibility: "Check the official page for India's current application process." },
  { title: "Knight-Hennessy Scholars (USA)", organizer: "Stanford University", prize: "Fully funded graduate study at Stanford", link: "https://knight-hennessy.stanford.edu/", description: "A graduate scholarship at Stanford with a leadership programme alongside your degree.", eligibility: "Check the official page for the current cycle." },
  { title: "Clarendon Scholarships (UK)", organizer: "University of Oxford", prize: "Funded graduate study at Oxford", link: "https://www.ox.ac.uk/clarendon", description: "Oxford's main graduate scholarship, awarded to applicants who are admitted to a graduate course.", eligibility: "Awarded on admission. Check the official page." },
  { title: "Schwarzman Scholars (China)", organizer: "Schwarzman Scholars, Tsinghua University", prize: "Fully funded one-year master's in Beijing", link: "https://www.schwarzmanscholars.org/", description: "A one-year master's in global affairs at Tsinghua University, Beijing.", eligibility: "Check the official page for the current cycle." },
  { title: "Global Korea Scholarship (South Korea)", organizer: "Government of South Korea", prize: "Funded study in Korea with a monthly allowance", link: "https://www.studyinkorea.go.kr/", description: "Korean government scholarship for international students at undergraduate and graduate level.", eligibility: "Check the official page and the Korean embassy in India." },
  { title: "Swedish Institute Scholarships (Sweden)", organizer: "Swedish Institute", prize: "Funded master's studies in Sweden", link: "https://si.se/en/apply/scholarships/", description: "Scholarships for master's studies in Sweden for students from selected countries.", eligibility: "Eligible countries change by programme. Check the official page." },
  { title: "Eiffel Excellence Scholarship (France)", organizer: "Campus France", prize: "Funded master's or PhD study in France", link: "https://www.campusfrance.org/en", description: "French government scholarship for international students in master's and PhD programmes.", eligibility: "Your university in France nominates you. Check the official page." },
  { title: "A*STAR Graduate Scholarships (Singapore)", organizer: "A*STAR Singapore", prize: "Funded PhD study in Singapore", link: "https://www.a-star.edu.sg/", description: "Graduate scholarships for research degrees in science and engineering in Singapore.", eligibility: "Check the official page for the current cycle." },
  { title: "Australia Awards (Australia)", organizer: "Australian Government", prize: "Funded study in Australia", link: "https://www.australiaawards.gov.au/", description: "Scholarships for students from partner countries to study in Australia.", eligibility: "Eligibility depends on your country and year. Check if India is open in the current round." },
  { title: "Google Scholarships for Students in Tech", organizer: "Google", prize: "Financial award and mentoring", link: "https://buildyourfuture.withgoogle.com/scholarships", description: "Google runs several scholarships for students studying computer science and related fields.", eligibility: "Each programme has its own country list. Check the official page." },
  { title: "Inlaks Shivdasani Scholarships (study abroad)", organizer: "Inlaks Shivdasani Foundation", prize: "Funding for postgraduate study abroad", link: "https://www.inlaksfoundation.org/", description: "Scholarships for outstanding Indian students pursuing postgraduate study at leading universities abroad.", eligibility: "Indian citizens. Check the official page for the current cycle." },
  { title: "National Scholarship Portal (India)", organizer: "Government of India", prize: "Central and state government scholarships", link: "https://scholarships.gov.in/", description: "The official one-stop portal for scholarships offered by central and state governments.", eligibility: "Depends on the scheme. Check the official page." },
  { title: "Aditya Birla Scholarship (India)", organizer: "Aditya Birla Group", prize: "Scholarship for students at top Indian institutions", link: "https://www.adityabirlascholars.net/", description: "A merit scholarship for students at selected leading institutions in India.", eligibility: "Check the official page for the current cycle." },
  { title: "Reliance Foundation Scholarships (India)", organizer: "Reliance Foundation", prize: "Scholarships for undergraduate and postgraduate students", link: "https://www.scholarships.reliancefoundation.org/", description: "Merit-based scholarships for Indian students at undergraduate and postgraduate level.", eligibility: "Check the official page for the current cycle." },
  { title: "Buddy4Study (all Indian scholarships)", organizer: "Buddy4Study", prize: "Hundreds of scholarships with live deadlines", link: "https://www.buddy4study.com/", description: "An aggregator that lists active scholarships in India with current deadlines, so you can find the ones you qualify for.", eligibility: "Depends on each scholarship." },
];

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

async function fetchScholarships() {
  return SCHOLARSHIPS.map((s) => ({
    externalId: "curated-" + slugify(s.title),
    source: "curated",
    title: s.title,
    category: "Scholarship",
    organizer: s.organizer,
    prize: s.prize,
    mode: "Online",
    eligibility: s.eligibility,
    description: s.description,
    applyLink: s.link,
    registeredCount: 0,
    urgencyScore: 10,
  }));
}

module.exports = fetchScholarships;