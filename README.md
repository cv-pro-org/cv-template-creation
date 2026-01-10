# CV Template Creation

Templates de CV compatibles `CVFormData`. Chaque template contient `meta.json`, `rules.json`, `template.html` et une vignette `preview.png`.

## Générer les vignettes

```bash
npm install
npx playwright install chromium
npm run generate:previews
```

Les vignettes sont produites dans `templates/<id>/preview.png` via Playwright et des données mock.
