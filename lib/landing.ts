export const features = [
  { title: "Pocket calendar", text: "Pick a date to see what you paid, what is due, and how this month compares.", route: "analytics" },
  { title: "Budgets", text: "Split your monthly pocket money between meals, metro rides and everything else.", route: "budgets" },
  { title: "Recurring expenses", text: "Mark PG rent, Wi-Fi and recharges before deciding what you can spend.", route: "recurring" }
];

export const collection = [
  ["battle", "Battle of Haldighati", "Chokha · 1822", "Chokha,_Battle_of_Haldighati,_painted_1822.jpg"],
  ["mewar", "Maharana Pratap", "Sisodia dynasty · Mewar · c. 1880 miniature", "Miniature_painting_of_Maharana_Pratap_Singh_of_Mewar_State,_after_an_older_work,_ca.1880.jpg"],
  ["dinar", "Samudragupta’s gold dinar", "Gupta dynasty · LACMA", "Dinar_of_Samudragupta_LACMA_M.84.110.1_(2_of_2).jpg"],
  ["sanchi", "Ashoka at Ramagrama", "Sanchi relief · Photo Dharma", "Ashoka%27s_visit_to_the_Ramagrama_stupa_Sanchi_Stupa_1_Southern_gateway.jpg", "by/2.0"],
  ["lion", "Ashoka’s Lion Capital", "Sarnath · c. 250 BCE · Chrisi1964", "Sarnath_capital.jpg", "by-sa/4.0"],
  ["chola", "Brihadisvara Temple", "Chola dynasty · Thanjavur · RMUKU83", "Brihadisvara_Temple,_Thanjavur.jpg", "by-sa/4.0"],
  ["krishna", "Krishna lifting Govardhan", "National Museum · New Delhi", "Krishna_Lifting_Mount_Govardhan_-_Google_Art_Project.jpg"]
];

export const layers = [
    ["Interface","Enter a date and an amount in rupees. Both editions calculate in whole paise."],
    ["Zod","The ledger API checks the shape, amount and calendar date of each change."],
    ["Next.js","The route checks the session and origin before accepting a write."],
    ["Prisma","Database operations use the signed-in account’s ID."],
    ["PostgreSQL","Your transactions, limits and schedules persist across sessions."],
    ["Browser checks","The form checks dates and converts decimal input to integer paise on this device."],
    ["localStorage","The ledger stays in this browser profile. Export transactions before clearing site data."]
  ];
export const editions=["Browser Edition","Full-Stack Edition"];
