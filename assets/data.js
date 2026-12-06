/* ============================================================
   data.js — ALL your personal content. Edit here; no build step.
   ============================================================ */
window.SITE = {
  profile: {
    name: "Jiayi Li",
    nameZh: "李嘉懿",
    handle: "leanoLEE58",
    title: "Ph.D. Student · Mechanical Engineering · HKUST",
    org: "The Hong Kong University of Science and Technology",
    location: "Hong Kong SAR, China",
    email: "jliqm@connect.ust.hk",
    github: "https://github.com/leanoLEE58",
    orcid: "https://orcid.org/0009-0009-9854-9694",
    scholar: "",
    // the line shown big in the hero
    slogan: "Toward organic intelligence — minds that grow by touching the world.",
    tagline: "I model flexible, living-like structures and embodied robots — building intelligence that grows through interaction.",
    tags: ["Flexible Robotics", "Soft-body Simulation", "Embodied Intelligence", "Neuro-electrophysiology"],
  },

  about: [
    "I'm a first-year Ph.D. student in Mechanical Engineering at HKUST, working on the modeling, simulation, and control of flexible robots. My core tool is the Cosserat-rod framework (PyElastica), which I extend with growth and branching so that slender, living-like structures — roots, vines, soft growing robots — can be simulated under real physical units and mechanics.",
    "My background spans microelectronics, embedded robotics, and perception: underwater perception systems, bio-inspired robots, and custom mixed-signal ICs. That hardware-to-algorithm range shapes how I think about embodiment — intelligence lives not only in the controller, but in the body and its coupling to the world.",
    "Long-term, I want to move from embodied intelligence toward organic intelligence: systems that grow, adapt, and learn through rich, continuous interaction — bridging soft mechanics, neuronal recording, and learning.",
  ],

  // short, as requested — interests + hobbies + slogan instead of a long skill list
  researchInterests: [
    "Flexible & soft robotics",
    "Growth & branching mechanics (Cosserat rods)",
    "Embodied / organic intelligence",
    "Neuronal recording (MEA)",
    "Robotic perception & learning",
  ],
  hobbies: ["Running", "Music", "Travel"],

  research: [
    { icon: "rod",    title: "Flexible-rod modeling & simulation", desc: "PyElastica Cosserat-rod models extended with growth and branching. Real SI units, real mechanics — validated against theory and experiment; applied to plant roots in soil and mammary-gland morphogenesis.", accent: "green" },
    { icon: "robot",  title: "Embodied intelligence & soft robots", desc: "Pneumatic inchworm robots, perception-manipulation integration, physical interaction. How body mechanics and environment co-decide behavior.", accent: "cyan" },
    { icon: "neuron", title: "Neuronal recording (MEA)", desc: "Multi-electrode-array electrophysiology of neuronal activity — a step toward coupling living neural dynamics with physical bodies.", accent: "violet" },
    { icon: "eye",    title: "Perception & learning", desc: "Transfer learning, multimodal fusion, scene graphs, underwater vision — robust perception under few-shot and noisy conditions.", accent: "amber" },
  ],

  projects: [
    { name: "Bio-inspired Inchworm Robot", blurb: "Pneumatic inchworm robot for autonomous inspection of offshore wind-turbine internal structures. Embedded control, vision and tactile sensing.", tags: ["Soft robot","Embedded","Inspection"], stars: 5, link: "https://github.com/leanoLEE58", accent: "cyan" },
    { name: "STMN-EQA", blurb: "Spatiotemporal multi-scale network for earthquake-anomaly extraction from borehole strain data. Transfer learning robust to few-shot and noisy conditions. Published in Big Earth Data.", tags: ["Time-series","Transfer learning","Geophysics"], stars: 1, link: "https://github.com/leanoLEE58", accent: "amber" },
    { name: "UWIS", blurb: "Underwater image stitching & enhancement — a large-scale benchmark (28,526 annotated pairs) with a dynamic decision mechanism. Oral at OCEANS 2025.", tags: ["Underwater vision","Benchmark","Enhancement"], stars: 3, link: "https://github.com/leanoLEE58", accent: "cyan" },
    { name: "Coral-Restoration ROV", blurb: "Integrated ROV automating the coral-restoration lifecycle: nursery-grid deployment, growth monitoring, and mature-coral transplantation.", tags: ["ROV","Perception","Manipulation"], stars: 2, link: "https://github.com/leanoLEE58", accent: "green" },
    { name: "YOLOv8-Sonar (Edge)", blurb: "Improved YOLOv8 detection for underwater sonar imaging on resource-constrained edge devices (AUVs, ROVs). FPGA acceleration pipeline.", tags: ["Detection","FPGA","Edge AI"], stars: 2, link: "https://github.com/leanoLEE58", accent: "violet" },
    { name: "Low-power 555-timer IC", blurb: "Full-custom 555-timer IC in 0.18-µm CMOS reaching 52 µW (100× improvement). Third Prize, National IC Competition.", tags: ["Mixed-signal","0.18 µm CMOS","Low power"], stars: 0, link: "https://github.com/leanoLEE58", accent: "amber" },
  ],

  // Publications are linked via ORCID (not listed one-by-one).
  publicationSummary: "Peer-reviewed work across flexible robotics, underwater vision, geophysical sensing, and mixed-signal hardware — including Big Earth Data, IEEE TGRS, IEEE OCEANS, and IEEE GRSL.",

  awards: [
    { year: "2024 · 2025", text: "National Scholarship — twice (top 0.2%)" },
    { year: "—", text: "Special Prize — National Ocean Vehicle Competition" },
    { year: "—", text: "First Prize — China International Underwater Robot Competition" },
    { year: "—", text: "Third Prize — National IC Competition" },
  ],

  education: [
    { degree: "Ph.D., Mechanical Engineering", org: "HKUST", place: "Hong Kong", time: "Sep 2026 – Present" },
    { degree: "B.E., Microelectronics Science & Engineering", org: "Ocean University of China", place: "Qingdao", time: "2022 – 2026" },
  ],

  workspaceDefault: [
    { group: "Research", items: [
      { label: "Google Scholar", url: "https://scholar.google.com" },
      { label: "arXiv", url: "https://arxiv.org" },
      { label: "Connected Papers", url: "https://www.connectedpapers.com" },
      { label: "Semantic Scholar", url: "https://www.semanticscholar.org" },
      { label: "IEEE Xplore", url: "https://ieeexplore.ieee.org" },
      { label: "OpenReview", url: "https://openreview.net" },
    ]},
    { group: "Write & Organize", items: [
      { label: "Overleaf", url: "https://www.overleaf.com" },
      { label: "Notion", url: "https://www.notion.so" },
      { label: "Zotero", url: "https://www.zotero.org/mylibrary" },
    ]},
    { group: "Code & Models", items: [
      { label: "GitHub", url: "https://github.com/leanoLEE58" },
      { label: "Hugging Face", url: "https://huggingface.co" },
      { label: "Papers With Code", url: "https://paperswithcode.com" },
      { label: "Colab", url: "https://colab.research.google.com" },
      { label: "PyElastica", url: "https://docs.cosseratrods.org" },
    ]},
    { group: "AI Assistants", items: [
      { label: "ChatGPT", url: "https://chat.openai.com" },
      { label: "Claude", url: "https://claude.ai" },
      { label: "Gemini", url: "https://gemini.google.com" },
      { label: "Perplexity", url: "https://www.perplexity.ai" },
    ]},
    { group: "HKUST", items: [
      { label: "Canvas", url: "https://canvas.ust.hk" },
      { label: "Library", url: "https://library.hkust.edu.hk" },
      { label: "Outlook", url: "https://outlook.office.com/mail" },
      { label: "SIS", url: "https://sisprod.psft.ust.hk" },
    ]},
  ],
};
