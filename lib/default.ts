import type { PortfolioData } from "./model";

export const initial: PortfolioData = {
  first: "Mahendra",
  last: "Sharma",
  brand: "MS",
  role: "Data Analyst",
  description:
    "I turn raw data into clear insights and interactive dashboards using SQL, Python, and Excel.",
  location: "Jodhpur, India",
  status: "Available for work",
  portrait: "/files/portrait.webp",
  aboutPhoto: "/files/office.webp",
  email: "mahendra94238@gmail.com",
  linkedin: "https://www.linkedin.com/in/mahendra-sharma-421641384",
  github: "https://github.com/mahendra-9928",
  resume: "/files/resume.pdf",
  accent: "Cobalt",
  talk: "Let’s talk",
  workTitle: "Selected projects",
  skillsTitle: "What I do",
  aboutTitle: "About me",
  contact:
    "Have a data analyst role in mind or a project to discuss? I’d love to hear from you.",
  about:
    "I’m Mahendra, a BCA graduate based in Jodhpur. I’m continuing my training in data analytics at WsCube Tech and looking for my first role in analytics or MIS reporting.\n\nI like questions that sound simple until you open the data. How many orders were delivered? A single order can have five items and two sellers. Getting the count right is the part I enjoy most.",
  education: [
    {
      title: "Bachelor of Computer Applications",
      description: "SPSM College, JNVU · Graduated",
    },
    { title: "Data Analytics", description: "WsCube Tech · In progress" },
    {
      title: "AI Automation Workflow for Data & Business Analytics",
      description: "WsCube Tech · Certification",
    },
  ],
  skillStrip: "Excel, SQL, Python, Power BI, Pandas, GitHub",
  showAbout: true,
  showSkills: true,
  skills: [
    {
      title: "SQL & data analysis",
      description:
        "I use MySQL to combine orders, products and payments. I check the level of detail in each table before using joins, aggregations and window functions.",
    },
    {
      title: "Excel & reporting",
      description:
        "I clean recurring exports in Power Query and build Excel dashboards with PivotTables, slicers, Power Pivot and DAX. I’m also learning Power BI.",
    },
    {
      title: "Python & visualization",
      description:
        "I use pandas and NumPy to explore data, check missing values and validate results. I build charts with Matplotlib, Seaborn and Plotly.",
    },
    {
      title: "Machine learning & apps",
      description:
        "I build regression models with scikit-learn, create interfaces in Streamlit and use GitHub to manage and deploy my work.",
    },
  ],
  projects: [
    {
      id: "ev",
      title: "Tata Power EV Network",
      category: "Excel",
      tools: "Excel, Power Pivot, DAX, Python",
      summary: "Charging demand and network capacity across 65 EV stations.",
      cover: "/images/ev.webp",
      question: "Where would more chargers make the biggest difference?",
      process:
        "I linked five tables covering charging activity, locations, customers and expansion proposals. I compared sessions per plug with energy use and revenue, then cross-checked the Excel measures in Python.",
      result:
        "Four interactive dashboards bring together 114,000 charging sessions and 98 investment proposals. The project model projected a shortfall of 677 charging plugs across the network.",
      github: "https://github.com/mahendra-9928/TATA_POWER_PROJECT",
      demo: "",
      gallery: [],
      visible: true,
    },
    {
      id: "house",
      title: "House Price Prediction",
      category: "Python",
      tools: "Python, scikit-learn, Streamlit",
      summary: "A web app that estimates property prices from eight inputs.",
      cover: "/images/house.webp",
      question:
        "How does a price estimate change when a buyer trades floor space for a shorter trip to the metro?",
      process:
        "I trained a regression model on property features, saved it with joblib and built a Streamlit interface. The form accepts area, bedrooms, bathrooms, age, floor, parking and distances to a school and metro station.",
      result:
        "I deployed the app on Streamlit Cloud. A visitor can change one feature at a time and compare the estimates while holding the other inputs constant.",
      github: "https://github.com/mahendra-9928/House-Price-Prediction",
      demo: "",
      gallery: [],
      visible: true,
    },
    {
      id: "commerce",
      title: "Brazilian E-commerce",
      category: "SQL",
      tools: "MySQL, Joins, Aggregations",
      summary:
        "A closer look at seller performance, freight and delivered orders.",
      cover: "/images/commerce.webp",
      question: "Which seller states fulfilled the most distinct orders?",
      process:
        "I joined sellers to order items and orders, filtered for deliveries and grouped the results by seller state. I used distinct order IDs to handle orders with multiple items.",
      result:
        "The analysis separates sales from freight charges and counts delivered items separately from delivered orders. An order with several items can now be compared fairly with a single-item purchase.",
      github: "",
      demo: "",
      gallery: [],
      visible: true,
    },
    {
      id: "medical",
      title: "Apollo Hospital Analytics",
      category: "Python",
      tools: "Python, pandas, Plotly, Streamlit",
      summary:
        "Exploring attendance and service performance across 75,000 appointments.",
      cover: "/images/medical.webp",
      question:
        "How do missed appointments and revenue vary across doctors and services?",
      process:
        "I cleaned 75,000 appointments and joined them with 320 doctor records. I validated the many-to-one relationship to prevent duplicate appointments from inflating the totals.",
      result:
        "A six-page Streamlit dashboard lets users filter and compare attendance, patient engagement, revenue and service activity.",
      github: "",
      demo: "",
      gallery: [],
      visible: true,
    },
    {
      id: "food",
      title: "McDonald’s Menu & Sales",
      category: "Excel",
      tools: "Excel, Power Query, PivotTables",
      summary: "Order patterns by menu item, time of day and day of the week.",
      cover: "/images/food.webp",
      question: "Which items drive revenue and when is demand strongest?",
      process:
        "I cleaned the menu and order files in Power Query, matched item IDs to prices and grouped purchases by category, month and time of day.",
      result:
        "The analysis compares category revenue, item popularity, average basket size and weekday versus weekend demand.",
      github: "",
      demo: "",
      gallery: [],
      visible: true,
    },
    {
      id: "fashion",
      title: "Myntra Apparel Pricing",
      category: "Excel",
      tools: "Excel, XLOOKUP, INDEX & MATCH",
      summary:
        "Comparing discounts, ratings and size availability across clothing categories.",
      cover: "/images/fashion.webp",
      question:
        "How can shoppers compare offers when some are percentages, some are flat amounts and others are missing?",
      process:
        "I standardized offer formats and filled missing sale prices with category averages only when the offer was also missing. I capped those estimates at the original price.",
      result:
        "Product ID lookups bring together brand, price and ratings. Discount flags and size checks make it easier to compare similar products.",
      github: "",
      demo: "",
      gallery: [],
      visible: true,
    },
  ],
};
