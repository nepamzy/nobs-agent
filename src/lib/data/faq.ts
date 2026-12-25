// What people ask us. /faq shows all of it, the homepage the first ones, the
// pages for a kind of business the one about the price, and the chat assistant
// answers from the same list.

export type Question = { q: string; a: string };

export const costQuestion: Question = {
  q: "How much does it cost?",
  a: "It depends on what you need, so we don’t print a number that would be wrong for you. After a free call you get one fixed price in writing, and you decide from there.",
};
const time: Question = {
  q: "How long does it take?",
  a: "Most business websites take 1 to 2 weeks from the start of work. Portals and larger systems usually take 2 to 3 weeks. Your own date is in your proposal, and it can move if the work changes along the way.",
};
const mine: Question = {
  q: "Is it really mine?",
  a: "Yes. After the last payment you own the code, the content, the design, the domain and the database. You can take it to another developer at any time.",
};
const updates: Question = {
  q: "Can my staff update it?",
  a: "Yes, when the package comes with an admin side. Portals, shops, booking systems and larger websites do. For a smaller website you send us the change and we make it. The list under each package says which one it is.",
};
const afterLaunch: Question = {
  q: "What happens after launch?",
  a: "Fixes to anything we built are included for 30 days. After that you can keep us on monthly, or call us when you need something.",
};
const account: Question = {
  q: "Do I need an account to talk to you?",
  a: "No. Message us on WhatsApp, use the contact page or leave your number. You only make an account when you book a call, because that is where you follow your project and pay.",
};

export const firstQuestions = [costQuestion, time, mine, updates, afterLaunch, account];

export const faqGroups: { title: string; questions: Question[] }[] = [
  {
    title: "Cost and time",
    questions: [
      costQuestion,
      {
        q: "How do I pay?",
        a: "In three parts: 45% when work starts, 35% when it is built and 20% when you receive it. You pay from your own page on this site, in Naira through Paystack or in other currencies through Flutterwave.",
      },
      time,
    ],
  },
  {
    title: "What you own",
    questions: [
      mine,
      {
        q: "Whose name is the domain in?",
        a: "Yours, from the first day. We register it in your name, so it stays yours whatever happens between us.",
      },
      {
        q: "What happens if NOBS AGENT closes?",
        a: "Your system keeps running. After the last payment you already hold the code, the domain, the database and the passwords, so nothing waits for us.",
      },
    ],
  },
  {
    title: "Running it",
    questions: [
      updates,
      afterLaunch,
      {
        q: "How long do you support an AI assistant?",
        a: "Starter AI comes with 30 days, Growth AI with 60 days and a review call, and Enterprise AI with support every month. After that you can keep us on monthly, or call us when you need something.",
      },
      {
        q: "Which payment services do you connect?",
        a: "Paystack for Naira and Flutterwave for other currencies. Most projects start with one and add the other when they need it.",
      },
    ],
  },
  {
    title: "Getting started",
    questions: [
      account,
      {
        q: "I already have a website. Can you take it over?",
        a: "Yes. We back it up first, then we fix it or rebuild it, whichever makes sense for you.",
      },
      {
        q: "What if I need something that isn’t on the list?",
        a: "Tell us. Most special requests become a custom web application. If it isn’t something we build, we say so straight away instead of taking the wrong job.",
      },
    ],
  },
];

export const allQuestions = faqGroups.flatMap((group) => group.questions);
