// Six ordinary days, one per kind of business, for the demo at the top of the
// homepage. The names and amounts are made up, and the page says so.
// Every text here is English and translated where it is shown.

export type DayId = "restaurant" | "shop" | "school" | "hotel" | "church" | "clinic";

export type Day = {
  id: DayId;
  label: string;
  headline: string;
  item: string;
  detail: string;
  amount: string;
  weekday: string;
  /** What the owner wrote in the book by hand. */
  scribbles: [string, string, string];
  /** What the system writes instead, with a short note at the end of the line. */
  entries: { text: string; note: string }[];
};

export const days: Day[] = [
  {
    id: "restaurant",
    label: "restaurant",
    headline: "A website that takes the order, the payment and the stress.",
    item: "Jollof rice and chicken",
    detail: "2 plates to Barnawa",
    amount: "₦9,000",
    weekday: "Friday",
    scribbles: ["Amina, 2 plates. Paid??", "Alert not seen yet", "How many left? Ask Musa"],
    entries: [
      { text: "Amina ordered 2 plates", note: "12:04" },
      { text: "₦9,000 is in your account", note: "confirmed" },
      { text: "11 plates left", note: "counted" },
      { text: "Musa is riding to Barnawa", note: "12 min" },
    ],
  },
  {
    id: "shop",
    label: "shop",
    headline: "A website that takes the sale, the stock and the stress.",
    item: "Ankara, 6 yards",
    detail: "Orange circles, 1 piece",
    amount: "₦14,500",
    weekday: "Saturday",
    scribbles: ["Orange ankara, finished?", "Hauwa sent money? Check", "Price again?? Ask madam"],
    entries: [
      { text: "Hauwa bought 6 yards", note: "10:22" },
      { text: "₦14,500 is in your account", note: "confirmed" },
      { text: "3 pieces left", note: "counted" },
      { text: "Hauwa has her receipt", note: "sent" },
    ],
  },
  {
    id: "school",
    label: "school",
    headline: "A website that takes the fees, the forms and the stress.",
    item: "Second term fees",
    detail: "Fatima, JSS 2",
    amount: "₦85,000",
    weekday: "Monday",
    scribbles: ["Fatima JSS2, teller lost", "Who has not paid??", "Print the list again"],
    entries: [
      { text: "Fatima’s fees are paid", note: "08:41" },
      { text: "₦85,000 is in your account", note: "confirmed" },
      { text: "Her mother has the receipt", note: "sent" },
      { text: "14 in JSS 2 still to pay", note: "listed" },
    ],
  },
  {
    id: "hotel",
    label: "hotel",
    headline: "A website that books the room and takes the stress.",
    item: "Room 12, double bed",
    detail: "2 nights from Friday",
    amount: "₦40,000",
    weekday: "Tuesday",
    scribbles: ["Room 12, Yakubu or Obi?", "Deposit? Call him back", "Is 14 clean yet"],
    entries: [
      { text: "Room 12 booked, 2 nights", note: "21:15" },
      { text: "₦40,000 deposit is in", note: "confirmed" },
      { text: "Nobody else can take it", note: "locked" },
      { text: "The guest has directions", note: "sent" },
    ],
  },
  {
    id: "church",
    label: "church",
    headline: "A website that takes the giving, the sign-ups and the stress.",
    item: "Building fund",
    detail: "Given online, any day",
    amount: "₦20,000",
    weekday: "Sunday",
    scribbles: ["Envelope, no name on it", "Convention list missing", "Count again after service"],
    entries: [
      { text: "Grace gave to the building", note: "09:50" },
      { text: "₦20,000 is in your account", note: "confirmed" },
      { text: "Grace has her receipt", note: "sent" },
      { text: "212 signed up for convention", note: "counted" },
    ],
  },
  {
    id: "clinic",
    label: "clinic",
    headline: "A website that takes the queue, the payment and the stress.",
    item: "See the doctor",
    detail: "Wednesday, 10:30",
    amount: "₦7,500",
    weekday: "Wednesday",
    scribbles: ["Her card is missing again", "10:30 taken twice??", "Ask the lab for result"],
    entries: [
      { text: "Mrs Danladi, 10:30", note: "booked" },
      { text: "₦7,500 is in your account", note: "confirmed" },
      { text: "Her file is open", note: "ready" },
      { text: "She has a reminder", note: "sent" },
    ],
  },
];
