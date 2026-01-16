import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Mapping des templates HTML source vers les configurations
const templates = [
  {
    sourceFile: "1-template-minimaliste-scandinave.html",
    id: "scandinavian-minimal",
    name: "Scandinavian Minimal",
    description: "Design minimaliste scandinave avec typographie élégante et mise en page aérée",
    style: "minimal",
    dataMapping: {
      hasCustomFonts: true,
      hasSidebar: false,
      hasQuote: true,
      layoutType: "two-column"
    }
  },
  {
    sourceFile: "2-corporate-executive-direction-finance.html",
    id: "corporate-executive",
    name: "Corporate Executive",
    description: "CV professionnel pour dirigeants et cadres supérieurs - Finance & Direction",
    style: "classic",
    dataMapping: {
      hasCustomFonts: true,
      hasSidebar: false,
      hasQuote: false,
      layoutType: "two-column"
    }
  },
  {
    sourceFile: "3-tech-dark-mode-engineering-development.html",
    id: "tech-dark",
    name: "Tech Dark Mode",
    description: "CV moderne mode sombre pour développeurs et ingénieurs tech",
    style: "modern",
    dataMapping: {
      hasCustomFonts: true,
      hasSidebar: true,
      hasQuote: false,
      layoutType: "sidebar",
      requiresIcons: true
    }
  },
  {
    sourceFile: "4-cv-creatif-pop-design-communication.html",
    id: "creative-pop",
    name: "Creative Pop",
    description: "CV créatif et coloré pour designers, créatifs et communicants",
    style: "creative",
    dataMapping: {
      hasCustomFonts: true,
      hasSidebar: false,
      hasQuote: false,
      layoutType: "freestyle"
    }
  },
  {
    sourceFile: "5-bauhaus-moderne-structure-clarte.html",
    id: "bauhaus-modern",
    name: "Bauhaus Modern",
    description: "Design structuré inspiré du Bauhaus - clarté et modernité",
    style: "modern",
    dataMapping: {
      hasCustomFonts: true,
      hasSidebar: false,
      hasQuote: false,
      layoutType: "structured"
    }
  },
  {
    sourceFile: "6-brutaliste-elegant.html",
    id: "brutalist-elegant",
    name: "Brutalist Elegant",
    description: "Style brutaliste élégant avec typographie forte et mise en page audacieuse",
    style: "creative",
    dataMapping: {
      hasCustomFonts: true,
      hasSidebar: false,
      hasQuote: false,
      layoutType: "bold"
    }
  },
  {
    sourceFile: "7-architecte-suisse.html",
    id: "swiss-architect",
    name: "Swiss Architect",
    description: "Style suisse international - grille typographique et clarté absolue",
    style: "minimal",
    dataMapping: {
      hasCustomFonts: true,
      hasSidebar: false,
      hasQuote: false,
      layoutType: "grid"
    }
  },
  {
    sourceFile: "8-neo-brutaliste.html",
    id: "neo-brutalist",
    name: "Neo Brutalist",
    description: "Néo-brutalisme moderne avec contraste fort et mise en page dynamique",
    style: "creative",
    dataMapping: {
      hasCustomFonts: true,
      hasSidebar: false,
      hasQuote: false,
      layoutType: "dynamic"
    }
  }
];

const rootDir = path.join(__dirname, "..");
const sourceDir = "/home/opc/workspace/cv-pro-org";
const templatesDir = path.join(rootDir, "templates");

function optimizeHtmlForPdf(html) {
  // Remove web-specific styling that creates backgrounds/shadows
  return html
    .replace(/background-color:\s*#f4f4f4/g, 'background: white')
    .replace(/background:\s*#e5e7eb/g, 'background: white')
    .replace(/background:\s*#050505/g, 'background: #0d0d0f')
    .replace(/class="py-10"/g, 'class=""')
    .replace(/class="py-12 px-4"/g, 'class=""')
    .replace(/box-shadow:[^;]+;/g, '')
    .replace(/<body[^>]*>/g, '<body style="margin: 0; padding: 0;">')
    .replace(/class="min-h-screen[^"]*"/g, 'class=""');
}

async function processTemplate(config) {
  console.log(`\n📋 Processing: ${config.name}...`);
  
  const sourceFile = path.join(sourceDir, config.sourceFile);
  if (!fs.existsSync(sourceFile)) {
    console.error(`  ❌ Source file not found: ${sourceFile}`);
    return;
  }
  
  const templateDir = path.join(templatesDir, config.id);
  if (!fs.existsSync(templateDir)) {
    fs.mkdirSync(templateDir, { recursive: true });
  }
  
  // Create meta.json
  const meta = {
    id: config.id,
    name: config.name,
    description: config.description,
    style: config.style,
    pages: 1,
    ats_friendly: true
  };
  fs.writeFileSync(
    path.join(templateDir, "meta.json"),
    JSON.stringify(meta, null, 2)
  );
  
  // Create rules.json
  const rules = {
    supports: {
      summary: true,
      experiences: true,
      education: true,
      skills: true,
      languages: true,
      qualities: config.dataMapping.layoutType === "sidebar",
      social_links: true
    },
    limits: {
      experiences: 4,
      skills: config.dataMapping.layoutType === "sidebar" ? 12 : 10,
      achievements_per_experience: 4,
      education: 3,
      languages: 3
    },
    layout: {
      density: config.dataMapping.layoutType === "spacious" ? "spacious" : "standard"
    }
  };
  fs.writeFileSync(
    path.join(templateDir, "rules.json"),
    JSON.stringify(rules, null, 2)
  );
  
  // Copy and optimize source HTML as preview
  let htmlContent = fs.readFileSync(sourceFile, "utf8");
  htmlContent = optimizeHtmlForPdf(htmlContent);
  fs.writeFileSync(path.join(templateDir, "preview.html"), htmlContent);
  
  console.log(`  ✅ Created meta.json, rules.json, preview.html`);
  console.log(`  ℹ️  Template conversion to Mustache will be done manually`);
}

async function main() {
  console.log("🚀 Starting batch template processing...\n");
  
  for (const config of templates) {
    await processTemplate(config);
  }
  
  console.log("\n✨ Batch processing complete!");
  console.log("📸 Run 'npm run generate:previews' to generate PNG screenshots");
}

main().catch(console.error);
