# Calculator category discovery

The localized homepage renders the curated quick-start calculators first. Immediately after the divider, `HomeCalculatorCategories` renders the live published calculator categories from the registry.

- Category cards keep their existing visual design and expand on hover. Touch and keyboard users can open the same card using its heading button.
- Each category begins with up to three curated calculators. The expanded area reveals up to seven more calculators and a localized “view more” link to the complete category filter.
- Hovering or focusing a calculator name opens a large preview beside that name on wider screens. The preview is itself a link to the calculator page.
- On touch screens, an eye button beside each calculator name opens the preview below the name at full available width. Tapping the preview opens the calculator page.
- The preview is a lightweight illustrative SVG of the calculator interface, not a screenshot or a live calculation result.
- The searchable, filterable full catalogue lives on its own localized route at `/[locale]/calculators`.
- The header category mega-menu's “view all” links use the same route and category query parameter.
- Homepage instructions are localized in all 12 supported locales.

Source of truth: `src/calculators/registry.ts`. Homepage curation: `src/lib/home-calculator-categories.ts`.
