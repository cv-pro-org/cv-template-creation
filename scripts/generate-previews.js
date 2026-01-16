import fs from "fs";
import path from "path";
import Mustache from "mustache";
import { chromium } from "playwright";

const templatesDir = path.join(process.cwd(), "templates");

// Données de démo COMPLÈTES pour des previews attractifs
const sampleData = {
  first_name: "Sophie",
  last_name: "Durand",
  initials: "SD",
  title: "Cheffe de Projet Digital & Marketing",
  email: "sophie.durand@email.com",
  phone: "06 12 34 56 78",
  location: "Paris, France",
  linkedin: "linkedin.com/in/sophiedurand",
  summary:
    "Cheffe de projet digital avec 8 ans d'expérience dans la conduite de projets web et marketing pour des entreprises B2B et B2C. Experte en gestion d'équipes pluridisciplinaires, stratégie digitale et transformation numérique. Certifiée Scrum Master et Google Analytics. Passionnée par l'innovation et l'expérience utilisateur.",
  experiences: [
    {
      company: "TechVision France",
      position: "Cheffe de Projet Digital Senior",
      start_date: "Janvier 2021",
      end_date: "Présent",
      location: "Paris",
      achievements: [
        "Pilotage de 12 projets web majeurs avec budget total de 2M€",
        "Management d'une équipe de 8 personnes (développeurs, designers, marketeurs)",
        "Mise en place d'une méthodologie Agile réduisant les délais de livraison de 35%",
        "Augmentation du taux de conversion client de 45% via optimisation UX",
        "Coordination avec les parties prenantes C-level pour alignement stratégique"
      ]
    },
    {
      company: "Digital Agency Pro",
      position: "Cheffe de Projet Web",
      start_date: "Mars 2018",
      end_date: "Décembre 2020",
      location: "Lyon",
      achievements: [
        "Gestion simultanée de 5-8 projets clients (e-commerce, sites vitrines, applications)",
        "Création et suivi de plannings, budgets et reporting client",
        "Formation de 3 chefs de projet juniors",
        "Satisfaction client de 4.8/5 sur l'ensemble des projets livrés"
      ]
    },
    {
      company: "StartupLab",
      position: "Coordinatrice Marketing Digital",
      start_date: "Septembre 2016",
      end_date: "Février 2018",
      location: "Bordeaux",
      achievements: [
        "Lancement de campagnes digitales multi-canaux (SEA, Social Ads, Email)",
        "Croissance de la base utilisateurs de 0 à 50 000 en 18 mois",
        "Mise en place d'outils d'analytics et tableaux de bord KPI"
      ]
    }
  ],
  education: [
    { school: "HEC Paris", degree: "Master Marketing Digital", year: "2016" },
    { school: "Université Paris-Dauphine", degree: "Licence Économie-Gestion", year: "2014" }
  ],
  skills: [
    "Gestion de Projet Agile",
    "Scrum / Kanban",
    "Google Analytics",
    "SEO / SEA",
    "Figma / Adobe XD",
    "Jira / Asana",
    "CRM HubSpot",
    "Marketing Automation",
    "Analyse de données",
    "Management d'équipe"
  ],
  qualities: [
    "Leadership",
    "Communication",
    "Rigueur",
    "Créativité",
    "Adaptabilité",
    "Esprit d'équipe"
  ],
  languages: [
    { name: "Français", level: "Langue maternelle" },
    { name: "Anglais", level: "Courant (TOEIC 920)" },
    { name: "Espagnol", level: "Intermédiaire (B1)" }
  ],
  certifications: [
    { name: "Professional Scrum Master I (PSM I)", issuer: "Scrum.org", year: "2020" },
    { name: "Google Analytics Individual Qualification", issuer: "Google", year: "2019" }
  ]
};

const viewport = { width: 1240, height: 1754 }; // A4 @ 96dpi approx

async function renderTemplate(templatePath) {
  const templateHtml = fs.readFileSync(path.join(templatePath, "template.html"), "utf8");
  const rendered = Mustache.render(templateHtml, sampleData);

  // Sauvegarder le HTML rendu pour debug
  const htmlOutPath = path.join(templatePath, "preview.html");
  fs.writeFileSync(htmlOutPath, rendered, "utf8");
  console.log(`Saved HTML: ${htmlOutPath}`);

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport });
  await page.setContent(rendered, { waitUntil: "networkidle" });
  
  // Attendre un peu plus pour le chargement des fonts Google
  await page.waitForTimeout(2000);
  
  // Generate PNG
  const pngPath = path.join(templatePath, "preview.png");
  await page.screenshot({ path: pngPath, fullPage: true });
  console.log(`Generated ${pngPath}`);
  
  // Generate PDF
  const pdfPath = path.join(templatePath, "preview.pdf");
  await page.pdf({
    path: pdfPath,
    format: "A4",
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 }
  });
  console.log(`Generated ${pdfPath}`);
  
  await browser.close();
}

async function main() {
  const entries = fs.readdirSync(templatesDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const templatePath = path.join(templatesDir, entry.name);
    if (!fs.existsSync(path.join(templatePath, "template.html"))) continue;
    await renderTemplate(templatePath);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
