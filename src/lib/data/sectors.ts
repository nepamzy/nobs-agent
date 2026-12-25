import type { DayId } from "@/components/home/days";

// The kinds of business we build for. This one list feeds the homepage, the
// page for each business (/for/schools and so on), the planner (/start), the
// packages page and the sitemap.
//
// Everything a system "does" here is taken from the package contents in
// pricing-detailed.ts or from a project we delivered. No numbers, no client
// names that aren't already public on the portfolio, and no prices.
//
// All copy is English and translated where it is shown.

export type Task = {
  title: string;
  text: string;
  /** Package name, when this one needs another package than the rest. */
  service?: string;
};

export type Sector = {
  slug: string;
  /** "Schools" */
  name: string;
  /** Completes "I run ..." */
  run: string;
  /** One line for lists. */
  job: string;
  /** Page heading and opening paragraph. */
  headline: string;
  lead: string;
  /** Exact package name, as used by the booking form and the packages page. */
  service: string;
  /** What someone like them would write in the short form. */
  example: string;
  timeline: string;
  /** What the system does. The titles are also the planner's choices. */
  tasks: Task[];
  /** What the built-in assistant takes care of. */
  assistant: string[];
  /** Which day in the record book demo fits, if any. */
  day?: DayId;
  /** Slugs of our own projects that show this kind of work. */
  projects: string[];
  questions: { q: string; a: string }[];
  /** For search results. */
  metaTitle: string;
  metaDescription: string;
};

const WEEKS_1_2 = "Usually 1 to 2 weeks";
const WEEKS_2_3 = "Usually 2 to 3 weeks";

export const sectors: Sector[] = [
  {
    slug: "schools",
    name: "Schools",
    run: "a school",
    job: "Fees, admissions, attendance and report cards",
    headline: "A school portal that parents pay on",
    lead: "Fees, admissions, attendance and results in one place. Parents, teachers and your office each sign in to their own side.",
    service: "School Portals",
    example: "A primary school in Kaduna. We want parents to pay fees online.",
    timeline: WEEKS_2_3,
    tasks: [
      { title: "Collect school fees online", text: "Parents pay with Paystack and get a receipt. Your office sees who has paid and who has not." },
      { title: "Take admissions online", text: "Parents fill in the form on their phone. You follow every application from first form to enrolment." },
      { title: "Report cards and attendance", text: "Teachers mark attendance and enter results once. Report cards come from the same records." },
      { title: "Separate sign-ins", text: "Parents, teachers and admin each see their own side, and nothing that isn’t theirs." },
      { title: "Classes and timetables", text: "Set up classes and timetables in one place, and change them without calling us." },
    ],
    assistant: [
      "Answers the questions parents and students ask every term",
      "Sends reminders and notices to parents for you",
      "Passes anything sensitive to your staff",
    ],
    day: "school",
    projects: [],
    questions: [
      { q: "Can it handle several branches and many students?", a: "Yes. Tell us how many students and branches you have on the first call, and we plan the system around that." },
      { q: "What if a parent can’t use it?", a: "It works on any phone with a browser, there is nothing to install. We also train your office staff, so they can help anyone who gets stuck." },
      { q: "Who owns the school’s data?", a: "The school does. When the last payment is made, the code, the domain and the database are handed over to you." },
    ],
    metaTitle: "School portals and school websites in Nigeria",
    metaDescription: "School portals with online fees, admissions, attendance and report cards, with separate sign-ins for parents, teachers and admin. Built in Kaduna by NOBS AGENT.",
  },
  {
    slug: "restaurants",
    name: "Restaurants",
    run: "a restaurant",
    job: "Orders, table bookings and replies on WhatsApp",
    headline: "Orders in one place, not in ten chats",
    lead: "Your menu, your orders and your table bookings together, so nobody has to scroll back through WhatsApp to find out who ordered what.",
    service: "Restaurant Websites",
    example: "A restaurant in Kaduna. I want people to order and pay online.",
    timeline: WEEKS_2_3,
    tasks: [
      { title: "Show the menu with prices", text: "One menu, with prices. When a price changes or a dish finishes, it changes for everyone at once." },
      { title: "Take orders on WhatsApp", text: "Customers pick what they want on the site and the order reaches your WhatsApp already written out." },
      { title: "Book tables", text: "Guests choose a day and a time. You see the evening before it starts." },
      { title: "Take payment online", text: "Customers pay when they order, so there is no alert to wait for." },
      { title: "Follow the delivery", text: "Customers see where the rider is. We built this for AFIT Market." },
    ],
    assistant: [
      "Helps customers choose from the menu",
      "Answers opening hours and common questions at once",
      "Hands unusual orders and complaints to your staff",
    ],
    day: "restaurant",
    projects: ["afit-market-campus-marketplace"],
    questions: [
      { q: "My customers already order on WhatsApp. Why a website?", a: "Keep WhatsApp. The website writes the order for the customer, so it reaches you complete: what, how many, where to." },
      { q: "Can I change the menu myself?", a: "Yes, if your plan includes an admin side. Otherwise you send us the change and we do it." },
      { q: "Can it work for two branches?", a: "Yes. Tell us on the first call and each branch gets its own orders and hours." },
    ],
    metaTitle: "Restaurant websites and WhatsApp ordering in Nigeria",
    metaDescription: "Restaurant websites with a live menu, WhatsApp ordering, table bookings and online payment. Built in Kaduna by NOBS AGENT.",
  },
  {
    slug: "shops",
    name: "Shops and online stores",
    run: "a shop",
    job: "Sells, gets paid and counts what is left",
    headline: "A shop that sells while you are asleep",
    lead: "Customers see what you have, pay, and get a receipt. You see the order, the money and what is left on the shelf.",
    service: "eCommerce",
    example: "I sell shoes on Instagram. I want a shop where people can pay.",
    timeline: WEEKS_2_3,
    tasks: [
      { title: "Show products and prices", text: "Collections, photos and sizes, so people stop asking \"how much\" in your comments." },
      { title: "Take payment online", text: "Paystack for Naira, Flutterwave for other currencies. Card, transfer or USSD." },
      { title: "Count the stock", text: "Every sale takes one off the shelf. You are told when something is running low." },
      { title: "Custom orders", text: "Customers describe the piece they want and you agree the details, like Tessa’s Resin does." },
      { title: "Discount codes", text: "Run a sale for a weekend, or give one customer their own code." },
    ],
    assistant: [
      "Tells customers where their order is",
      "Reminds people who left something in the cart",
      "Passes refunds and disputes to you",
    ],
    day: "shop",
    projects: ["tessa-s-resin", "lumine-distribution-management-system"],
    questions: [
      { q: "I sell on Instagram. Is a website worth it?", a: "Instagram brings people in. A website takes the money, writes the receipt and keeps the stock count, without you typing the same reply all day." },
      { q: "How do I get my money?", a: "Payments go through your own Paystack or Flutterwave account, straight to your bank. We never hold it." },
      { q: "Can I add products myself?", a: "Yes. You get an admin side for products, prices, photos and orders." },
    ],
    metaTitle: "Online stores and eCommerce websites in Nigeria",
    metaDescription: "Online stores with Paystack and Flutterwave checkout, stock counting, order management and discount codes. Built in Kaduna by NOBS AGENT.",
  },
  {
    slug: "hotels",
    name: "Hotels and guest houses",
    run: "a hotel",
    job: "Rooms and deposits, with no double booking",
    headline: "Rooms booked and paid before they arrive",
    lead: "Guests see which rooms are free, pay a deposit and get a confirmation. Nobody else can take the same room.",
    service: "Hotel Booking",
    example: "A guest house with 14 rooms. We keep booking the same room twice.",
    timeline: WEEKS_2_3,
    tasks: [
      { title: "Show which rooms are free", text: "A live calendar. When a room is taken, it is taken everywhere." },
      { title: "Collect a deposit", text: "The deposit is paid when the room is booked, so a booking is a real booking." },
      { title: "Send confirmations", text: "The guest gets the dates, the address and what is left to pay by email." },
      { title: "Set rooms and rates", text: "Change the price for a weekend, or close a room for repairs." },
      { title: "One page for reception", text: "Who is arriving, who is leaving and who still owes, on one screen." },
    ],
    assistant: [
      "Answers questions about rooms and dates",
      "Sends a message before arrival",
      "Passes special requests to reception",
    ],
    day: "hotel",
    projects: [],
    questions: [
      { q: "We also get bookings by phone. Will that clash?", a: "No. Reception adds the phone booking on the same calendar, and the room stops showing as free." },
      { q: "What about no-shows?", a: "The deposit is paid at booking, and the system follows up with guests who don’t arrive." },
      { q: "Does it work for a shortlet or a guest house?", a: "Yes. The same system works for three rooms or a hundred." },
    ],
    metaTitle: "Hotel booking websites in Nigeria",
    metaDescription: "Hotel and guest house websites with a live room calendar, deposits at booking and automatic confirmations. Built in Kaduna by NOBS AGENT.",
  },
  {
    slug: "clinics",
    name: "Clinics and hospitals",
    run: "a clinic or hospital",
    job: "Appointments, records, lab and billing",
    headline: "The right file open before the patient sits down",
    lead: "Appointments, patient records, lab, prescriptions and billing joined together. Each member of staff sees only what their job needs.",
    service: "Hospital Systems",
    example: "A clinic in Zaria. Our patient files are still on paper.",
    timeline: WEEKS_2_3,
    tasks: [
      { title: "Book appointments", text: "Patients pick a time that is free. Reminders go out by themselves." },
      { title: "Keep patient records", text: "Records only the right staff can open. A cashier never sees a diagnosis." },
      { title: "Bill from the record", text: "Billing is connected to what was done, so nothing is left out or charged twice." },
      { title: "Track lab and prescriptions", text: "See which results are ready and which medicine was given." },
      { title: "Separate sign-ins for staff", text: "Doctors, nurses, lab, pharmacy and front desk each have their own screen." },
    ],
    assistant: [
      "Answers patients' common questions and shows them where to go",
      "Sends appointment reminders",
      "Leaves every clinical decision to your staff",
    ],
    day: "clinic",
    projects: [],
    questions: [
      { q: "Who can see patient records?", a: "Only the staff you allow. Access is set by role, and clinical or sensitive decisions are always made by your people, never by the assistant." },
      { q: "We have paper files. What happens to them?", a: "Nothing changes overnight. We agree on the first call which records to bring in, and new visits start on the system." },
      { q: "Will our staff manage it?", a: "Yes. A training walkthrough is part of every project, and we support you for 30 days after launch." },
    ],
    metaTitle: "Hospital and clinic management systems in Nigeria",
    metaDescription: "Clinic and hospital systems with appointments, patient records, lab, prescriptions and billing, with access by role. Built in Kaduna by NOBS AGENT.",
  },
  {
    slug: "churches",
    name: "Churches",
    run: "a church",
    job: "Giving, sermons, events and prayer requests",
    headline: "A church website people use on Monday too",
    lead: "Sermons, giving, events and prayer requests, for the people who were there on Sunday and the ones who could not come.",
    service: "Church Websites",
    example: "A church in Abuja. We want giving and sermons in one place.",
    timeline: WEEKS_2_3,
    tasks: [
      { title: "Take giving online", text: "Tithes, offerings and special funds through Paystack, each with a receipt." },
      { title: "Share sermons", text: "A sermon archive people can search, and a place to stream the service." },
      { title: "List events and sign-ups", text: "One calendar for services, conventions and meetings." },
      { title: "Pages for each ministry", text: "Youth, choir, women, men, small groups: who leads it and when it meets." },
      { title: "Receive prayer requests", text: "Requests go privately to your pastoral team, not to a public page." },
    ],
    assistant: [
      "Answers service times and directions",
      "Finds a past sermon by topic",
      "Sends prayer requests to a pastor, who replies in person",
    ],
    day: "church",
    projects: [],
    questions: [
      { q: "Where does the giving go?", a: "To the church’s own Paystack account and then its bank. We never hold it." },
      { q: "Can our media team update it?", a: "Yes. They can add sermons and events themselves, or send them to us, depending on your plan." },
      { q: "Can members abroad give?", a: "Yes. Flutterwave takes other currencies." },
    ],
    metaTitle: "Church websites with online giving in Nigeria",
    metaDescription: "Church websites with online giving, a sermon archive, streaming, events and private prayer requests. Built in Kaduna by NOBS AGENT.",
  },
  {
    slug: "companies",
    name: "Companies and services",
    run: "a company",
    job: "Looks serious, answers questions and brings in enquiries",
    headline: "The website people check before they call you",
    lead: "Clear pages that say what you do and make it easy to reach you, on Google, on Maps and on a phone.",
    service: "Business Websites",
    example: "A cleaning company. People can’t find us on Google.",
    timeline: WEEKS_1_2,
    tasks: [
      { title: "Explain what you do", text: "Up to five clear pages, written so a customer understands them in one read." },
      { title: "Be found on Google", text: "Basic setup for search, and your Google Business Profile so you show on Maps." },
      { title: "Bring in enquiries", text: "A form and a WhatsApp button. Serious enquiries reach you first." },
      { title: "Book appointments", text: "Customers pick a time, if your business runs on appointments." },
      { title: "Fix an old website", text: "We back up what you have, then bring it up to date. We did this for Terraclime.", service: "Website Redesign" },
    ],
    assistant: [
      "Answers visitors' questions about your business",
      "Sorts serious enquiries from casual ones",
      "Replies when you are busy or closed",
    ],
    projects: ["terraclime-integrated-services", "anchorline-project-partners"],
    questions: [
      { q: "I already have a website. Can you take it over?", a: "Yes. We back it up first, then we fix it or rebuild it, whichever makes sense for you." },
      { q: "Do I need more than five pages?", a: "Most small businesses don’t. A larger company with teams, careers and press pages usually does, and we have a package for that." },
      { q: "I don’t have photos or text yet.", a: "Say so on the first call. We agree who writes and who takes pictures before any work starts." },
    ],
    metaTitle: "Business websites in Kaduna and across Nigeria",
    metaDescription: "Business and company websites that explain what you do, show up on Google and Maps, and bring in enquiries. Built in Kaduna by NOBS AGENT.",
  },
  {
    slug: "real-estate",
    name: "Real estate",
    run: "a property business",
    job: "Listings, search and viewings",
    headline: "Buyers find the house and reach the right agent",
    lead: "Listings people can search by place, size and type, with an enquiry form on every property and the right agent on the other end.",
    service: "Real Estate Platforms",
    example: "We sell land and houses in Abuja. Buyers should search by area.",
    timeline: WEEKS_2_3,
    tasks: [
      { title: "List properties", text: "Photos, details and location for every property, and a clear mark when it is gone." },
      { title: "Search and filter", text: "By place, size, type and budget, so buyers find the right one themselves." },
      { title: "Show it on a map", text: "Buyers see the area before they ask you where it is." },
      { title: "Reach the right agent", text: "Every property has its own form and its own agent." },
      { title: "Book viewings", text: "Buyers ask for a viewing and pick a time." },
    ],
    assistant: [
      "Matches buyers and renters to properties",
      "Helps book viewings",
      "Leaves negotiation to your agents",
    ],
    projects: ["anchorline-project-partners"],
    questions: [
      { q: "Can agents add their own listings?", a: "Yes. Each agent can have a sign-in and see their own properties and enquiries." },
      { q: "Can buyers abroad use it?", a: "Yes. Anchorline Project Partners, one of our clients, serves people who build in Nigeria while living abroad." },
    ],
    metaTitle: "Real estate websites and property listings in Nigeria",
    metaDescription: "Real estate websites with searchable listings, maps, agent contacts and viewing requests. Built in Kaduna by NOBS AGENT.",
  },
  {
    slug: "car-dealers",
    name: "Car dealers",
    run: "a car dealership",
    job: "Searchable stock with an enquiry on every car",
    headline: "Every car on the lot, searchable",
    lead: "Buyers filter by make, year and budget, see the pictures and ask about that exact car. You see who is serious.",
    service: "Car Dealership Websites",
    example: "About 40 cars in Lagos. I want buyers to search them.",
    timeline: WEEKS_2_3,
    tasks: [
      { title: "List every car", text: "Photos and details for each car, filtered by make, year and budget." },
      { title: "Mark cars as sold", text: "Sold cars say so, and nobody travels for a car that is gone." },
      { title: "An enquiry on every car", text: "The buyer asks about one car and you know exactly which one." },
      { title: "Take financing requests", text: "A short form collects what you need before you call back." },
    ],
    assistant: [
      "Suggests cars that match what the buyer said",
      "Follows up with buyers who went quiet",
      "Leaves the price talk to your sales team",
    ],
    projects: [],
    questions: [
      { q: "Can I add a car from my phone?", a: "Yes. Take the pictures, add the details, and it is on the site." },
      { q: "Can buyers pay a deposit to hold a car?", a: "Yes, we can add that through Paystack. Tell us on the first call." },
    ],
    metaTitle: "Car dealership websites in Nigeria",
    metaDescription: "Car dealership websites with searchable stock, photo galleries, enquiries per car and financing forms. Built in Kaduna by NOBS AGENT.",
  },
  {
    slug: "distributors",
    name: "Distributors and factories",
    run: "a distribution business",
    job: "Orders, part payments and deliveries on a map",
    headline: "Every order, payment and delivery on one screen",
    lead: "Customers, sales reps and distributors order from their phones. You see what was paid, what is owed and where each delivery is.",
    service: "Custom Web Applications",
    example: "We distribute drinks. Orders come by phone and we lose track of payments.",
    timeline: "Agreed with you once we have mapped how you work",
    tasks: [
      { title: "Take orders from everyone", text: "Customers, sales reps and distributors each order their own way, at their own price." },
      { title: "Accept part payments", text: "Some now, the rest later, tracked through Paystack." },
      { title: "Follow deliveries on a map", text: "Four clear stages from order to delivery, with the driver on a live map." },
      { title: "Watch expiry dates", text: "Each order carries its batch date, and the system warns you in time." },
      { title: "See the whole business", text: "One admin side for orders, payments, deliveries and staff." },
    ],
    assistant: [
      "Answers staff questions from your own documents",
      "Prepares reports without anyone building a spreadsheet",
      "Waits for your approval before anything sensitive",
    ],
    projects: ["lumine-distribution-management-system"],
    questions: [
      { q: "Have you built this before?", a: "Yes. Lumine, a yoghurt maker in Kaduna, runs its ordering, payments and deliveries on the system we built for them." },
      { q: "We work with Excel and phone calls today. Is that a problem?", a: "No. We map how you work first, then build around it." },
      { q: "Can we start small?", a: "Yes. Start with orders and payments, and add deliveries later." },
    ],
    metaTitle: "Distribution and order management systems in Nigeria",
    metaDescription: "Order, part-payment and delivery systems for distributors and manufacturers, like the one we built for Lumine in Kaduna.",
  },
  {
    slug: "ngos",
    name: "NGOs and foundations",
    run: "an NGO or foundation",
    job: "News, volunteers and partners in one place",
    headline: "Show the work, and let people join it",
    lead: "Your programmes, news and photos in one place your own staff can update, with forms for volunteers and partners that alert you at once.",
    service: "Business Websites",
    example: "A foundation in Kaduna. Our own staff should post the news.",
    timeline: WEEKS_1_2,
    tasks: [
      { title: "Post news and events", text: "Your staff write it, add the photos and publish. No developer needed." },
      { title: "Sign up volunteers", text: "A clear form for every state, and an alert to your team when someone fills it." },
      { title: "Hear from partners", text: "Partners and donors reach the right person, not a general inbox." },
      { title: "Show photos and videos", text: "A gallery that proves the work happened." },
      { title: "Several admins", text: "New admins ask for access and the owner approves them." },
    ],
    assistant: [
      "Answers questions about your programmes",
      "Tells volunteers what to do next",
      "Passes partner enquiries to your team",
    ],
    projects: ["ndedf-website"],
    questions: [
      { q: "Have you built one before?", a: "Yes. We built the website and staff area of the New Day Empowerment and Development Foundation." },
      { q: "Can we take donations?", a: "Yes. Paystack for Naira and Flutterwave for other currencies, into the organisation’s own account." },
    ],
    metaTitle: "NGO and foundation websites in Nigeria",
    metaDescription: "NGO and foundation websites your own staff can update, with news, galleries, volunteer and partner forms. Built in Kaduna by NOBS AGENT.",
  },
  {
    slug: "events",
    name: "Weddings and events",
    run: "an event",
    job: "Guest replies, schedule and directions",
    headline: "Know who is coming before the caterer asks",
    lead: "One link for your guests: the story, the schedule, the directions and a private way to reply. You see the list as it fills.",
    service: "Landing Pages",
    example: "My wedding is in April. I want guests to reply online.",
    timeline: WEEKS_1_2,
    tasks: [
      { title: "Collect replies", text: "Guests answer through a private link you can switch off at any time." },
      { title: "Send invitation cards", text: "Each guest gets a card with their own name to save and share." },
      { title: "Schedule and directions", text: "One tap adds it to their calendar or opens the map." },
      { title: "Share the photos", text: "An album you manage yourself from a private page." },
    ],
    assistant: ["Answers guests' questions about time, place and dress", "Reminds people who have not replied"],
    projects: ["ebby-tobi-wedding-website"],
    questions: [
      { q: "Can only invited people reply?", a: "Yes. Replies work only through your private link, and you can change the link whenever you want." },
      { q: "How early should we start?", a: "Two to three weeks before you send the invitations is comfortable. If you have less time, tell us and we will say honestly what fits." },
    ],
    metaTitle: "Wedding and event websites in Nigeria",
    metaDescription: "Wedding and event websites with private guest replies, invitation cards, schedule and directions. Built in Kaduna by NOBS AGENT.",
  },
];

export function getSector(slug: string): Sector | undefined {
  return sectors.find((s) => s.slug === slug);
}

/** The business whose package has this exact name, for links from /pricing. */
export function sectorForService(service: string): Sector | undefined {
  return sectors.find((s) => s.service === service);
}
