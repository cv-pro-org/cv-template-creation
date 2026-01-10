import fs from "fs";
import path from "path";
import Mustache from "mustache";
import { chromium } from "playwright";

const templatesDir = path.join(process.cwd(), "templates");

const sampleData = {
  first_name: "Alex",
  last_name: "Martin",
  title: "Développeur Full Stack",
  summary:
    "Développeur full stack avec 5 ans d'expérience sur Next.js, Node.js et MongoDB. Forte orientation produit et livrables rapides.",
  experiences: [
    {
      company: "TechCorp",
      position: "Senior Full Stack",
      start_date: "2021",
      end_date: "Présent",
      achievements: [
        "Pilotage refonte front Next.js 14",
        "Réduction TTFB de 35% via Edge + caching",
        "Mise en place CI/CD GitHub Actions"
      ]
    },
    {
      company: "StartupX",
      position: "Full Stack",
      start_date: "2019",
      end_date: "2021",
      achievements: [
        "Construction MVP en 6 semaines",
        "Intégration Stripe + webhooks",
        "Migration MongoDB Atlas M0 vers M10"
      ]
    }
  ],
  education: [
    { school: "Université Lyon 1", degree: "Master Informatique", year: "2018" }
  ],
  skills: ["Next.js", "Node.js", "TypeScript", "MongoDB", "Docker", "Tailwind"]
};

const viewport = { width: 1240, height: 1754 }; // A4 @ 96dpi approx

async function renderTemplate(templatePath) {
  const templateHtml = fs.readFileSync(path.join(templatePath, "template.html"), "utf8");
  const rendered = Mustache.render(templateHtml, sampleData);

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport });
  await page.setContent(rendered, { waitUntil: "networkidle" });
  const outPath = path.join(templatePath, "preview.png");
  await page.screenshot({ path: outPath, fullPage: true });
  await browser.close();
  console.log(`Generated ${outPath}`);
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
