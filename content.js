/* ═══════════════════════════════════════════════════════════════
   CONTENT.JS — THE ONLY FILE YOU NORMALLY NEED TO EDIT ✏️
   ═══════════════════════════════════════════════════════════════
   Rules of thumb:
   • Text always goes inside "double quotes".
   • Every item in a list ends with a comma, except you may leave
     the last one — a trailing comma is also fine.
   • Don't delete the quotes, colons, brackets [ ], or braces { }.
   • After editing, save/commit — the site updates automatically.
   See EDITING-GUIDE.md for step-by-step instructions.
   ═══════════════════════════════════════════════════════════════ */

const CONFIG = {

  /* ─────────── 1. ABOUT ME ─────────── */
  name: "Elizabeth Alexander",
  tagline: "Providing trauma informed training, mentorship, and child advocacy grounded in lived experiences.",

  // Big headline at the top of the page.
  // Wrap words in *stars* to show them in the pink italic accent.
  headline: "Training, mentorship & advocacy — grounded in *lived experience.*",

  // Small label above the headline.
  eyebrow: "Trainer · Mentor · Child Advocate",

  // Leave "" to show no bio at all (the paragraph disappears from the page).
  // The tagline above is shown as the large "My approach" statement.
  bio: "",

  // \n starts a new line.
  greeting: "Thanks for connecting with me.\nI’d love to stay in touch!",

  // Your headshot. Upload a photo named "photo.jpg" to the project,
  // then change "" to "photo.jpg". Leave "" to show the placeholder.
  photo: "photo.jpg",

  // Email shown in the privacy note for deletion requests.
  // (This is your PUBLIC contact email — it appears on the page.)
  contactEmail: "emilyEcox98@gmail.com",

  /* ─────────── 1.5 WHAT I DO (focus-area cards) ───────────
     One card per item. "icon" can be: training, mentorship,
     advocacy, heart, or star. Delete the whole list to hide
     the section.                                                  */
  focusAreas: [
    {
      title: "Trauma-informed training",
      description: "Practical, compassionate training that helps teams and organizations understand the impact of trauma and respond with care.",
      icon: "training",
    },
    {
      title: "Mentorship",
      description: "One-on-one guidance rooted in empathy and honesty — walking alongside people as they grow, heal, and find their footing.",
      icon: "mentorship",
    },
    {
      title: "Child advocacy",
      description: "Standing up for children and families, and helping the adults around them build safer, more supportive systems.",
      icon: "advocacy",
    },
  ],

  /* ─────────── 2. SOCIAL LINKS ───────────
     Add as many as you like, or delete lines you don't want.
     To add LinkedIn later: { label: "LinkedIn", url: "https://www.linkedin.com/in/..." },  */
  socials: [
    { label: "Email", url: "mailto:emilyEcox98@gmail.com" },
    // "phone" (instead of "url") makes a pop-up with Call + Copy buttons:
    { label: "Phone", phone: "479-262-3472" },
  ],

  /* ─────────── 3. CONTACT FORM ─────────── */
  // Choices for the "Where did we meet?" dropdown:
  meetingPlaces: [
    "Conference",
    "Networking event",
    "Community event",
    "Work meeting",
    "Social gathering",
    "Referral or introduction",
    "Other",
  ],

  // ⚠️ FILL THIS IN DURING PHASE 4 (Google setup).
  // This is the public web address of your Google Apps Script.
  // It is safe to appear here — it contains no passwords.
  formEndpoint: "",

  /* ─────────── 3.5 COMING SOON SWITCHES ───────────
     true  = tab shows a "coming soon!" bar and hides its content
     false = tab works normally
     Flip these to false when you're ready to launch each tab. */
  comingSoon: {
    events: true,
    resources: true,
  },

  /* ─────────── 4. EVENTS ───────────
     Date format must be YYYY-MM-DD (e.g. "2026-08-20").
     Past events hide automatically — you never need to delete them.
     "label" can be: Attending, Speaking, Hosting, Tentative, or "".
     "link" can be "" if there's no event website.               */
  events: [
    {
      name: "[Sample Networking Night]",
      date: "2026-08-20",
      time: "6:00 PM",
      location: "[Venue, City]",
      description: "[One-line description of the event.]",
      link: "",
      label: "Attending",
    },
    {
      name: "[Sample Industry Conference]",
      date: "2026-09-10",
      time: "All day",
      location: "[Convention Center]",
      description: "[One-line description of the event.]",
      link: "",
      label: "Speaking",
    },
  ],

  /* ─────────── 5. RESOURCES ───────────
     "category" groups items — matching categories display together.
     "icon" is any emoji (📄 🧰 📚 🎥 🤝 💼) or "" for a default.  */
  resources: [
    {
      category: "Articles",
      title: "[Sample Article Title]",
      description: "[Why it’s worth reading.]",
      link: "https://example.com",
      icon: "📄",
    },
    {
      category: "Tools",
      title: "[Sample Tool]",
      description: "[What it helps with.]",
      link: "https://example.com",
      icon: "🧰",
    },
    {
      category: "Books",
      title: "[Sample Book]",
      description: "[Why you recommend it.]",
      link: "https://example.com",
      icon: "📚",
    },
  ],

};
