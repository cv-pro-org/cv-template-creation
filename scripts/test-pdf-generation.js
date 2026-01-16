import fs from "fs";
import path from "path";
import { chromium } from "playwright";

const templatePath = path.join(process.cwd(), "templates/canadian-classic");
const previewHtmlPath = path.join(templatePath, "preview.html");
const pdfOutPath = path.join(templatePath, "preview.pdf");

async function generatePDF() {
  if (!fs.existsSync(previewHtmlPath)) {
    console.error(`Preview HTML not found: ${previewHtmlPath}`);
    process.exit(1);
  }

  let htmlContent = fs.readFileSync(previewHtmlPath, "utf8");
  
  // Optimiser le HTML pour le PDF : enlever les éléments "web"
  htmlContent = htmlContent
    .replace(/class="min-h-screen bg-gray-50 py-8 px-4"/g, 'class=""')
    .replace(/class="max-w-4xl mx-auto bg-white shadow-lg p-12 pt-6"/g, 'class="max-w-4xl mx-auto bg-white p-12 pt-6"')
    .replace(/<body[^>]*>/g, '<body style="margin: 0; padding: 0; background: white;">');

  console.log("Launching browser...");
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  console.log("Loading HTML content...");
  await page.setContent(htmlContent, { waitUntil: "networkidle" });
  
  // Attendre le chargement complet des fonts et styles
  await page.waitForTimeout(2000);
  
  console.log("Generating PDF...");
  await page.pdf({
    path: pdfOutPath,
    format: "A4",
    printBackground: true,
    margin: {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0
    }
  });
  
  await browser.close();
  console.log(`PDF generated successfully: ${pdfOutPath}`);
}

generatePDF().catch((err) => {
  console.error("Error generating PDF:", err);
  process.exit(1);
});
