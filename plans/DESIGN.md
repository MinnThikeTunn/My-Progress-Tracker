# Design System Document: The Luminous Earth

## 1. Overview & Creative North Star
**Creative North Star: "The Digital Excavation"**

This design system moves away from the flat, sterile nature of traditional productivity tools. Instead, it treats the interface as a dark, tactile landscape—a "digital earth"—where the user’s progress is an act of unearthing light from the fog. We achieve this through a "High-End Editorial" lens: utilizing dramatic typographic scales, intentional asymmetry, and depth created through luminosity rather than structure. 

The layout should feel like a premium gallery or a high-end physical journal. We break the "template" look by overlapping glass elements across deep tonal backgrounds, ensuring that the interface feels grown and discovered, not just built.

---

## 2. Colors & Atmospheric Depth
Our palette represents the journey from the subterranean (`surface-container-lowest`) to the atmospheric (`primary`).

### The "No-Line" Rule
**Strict Mandate:** Designers are prohibited from using 1px solid borders to define sections or cards. Boundaries must be defined solely through:
1.  **Background Color Shifts:** Placing a `surface-container-low` object onto a `surface` background.
2.  **Tonal Transitions:** Using subtle gradients to suggest the end of one zone and the start of another.

### Surface Hierarchy & Nesting
Treat the UI as physical layers of earth and fog.
*   **The Bedrock (`surface` / `#0e1417`):** The foundation of the entire application.
*   **The Strata (`surface-container-low` to `highest`):** Use these tiers to "nest" content. An activity log should not be a bordered box; it should be a `surface-container-high` island floating within a `surface-container-low` section.
*   **The Glow (Accents):** 
    *   **Emerald (`primary`):** Represents high momentum. Use as a "growing" light source.
    *   **Electric Blue (`secondary`):** The "Momentum Flame." Reserved for interactive streaks and kinetic energy.
    *   **Amber (`tertiary`):** Used for effort highlights and "sparks" of manual logging.

### The "Glass & Gradient" Rule
To mimic "the fog," use Glassmorphism for all floating overlays (modals, dropdowns). 
*   **Recipe:** `surface-container-highest` at 60% opacity with a `24px` backdrop-blur. 
*   **Signature Textures:** Main CTAs should never be flat. Use a linear gradient from `primary` (#4edea3) to `primary_container` (#10b981) at a 135-degree angle to give the element "soul."

---

## 3. Typography
The system utilizes a high-contrast pairing to balance "organic excavation" with "digital precision."

*   **Display & Headlines (`Space Grotesk`):** A geometric sans-serif with idiosyncratic apertures. It feels engineered yet slightly "off-grid," echoing the excavation theme. Use `display-lg` for daily momentum scores to create a dramatic editorial focal point.
*   **Body & Labels (`Manrope`):** A modern, highly legible sans-serif. Used for the "log" data. Its slightly rounded terminals complement our UI corner radius.
*   **The Hierarchy:** Use extreme scale differences. A `display-sm` heading should often sit near a `label-md` timestamp to create a sophisticated, non-linear information hierarchy.

---

## 4. Elevation & Depth
In this system, elevation is a product of light, not height.

*   **The Layering Principle:** Stacking is the primary tool for organization. Place a `surface-container-lowest` card on a `surface-container-low` section to create a "recessed" or "carved" look.
*   **Ambient Shadows:** If an element must float (e.g., a "Momentum Flame" FAB), use a shadow with a `40px` blur at 8% opacity. The shadow color should be tinted with `primary` (#4edea3) rather than black, creating a "glow" effect.
*   **The Ghost Border:** If accessibility requires a stroke, use `outline-variant` at **15% opacity**. It should be felt, not seen.
*   **Atmospheric Blurs:** Use large, low-opacity radial gradients of `primary` and `secondary` in the background (underneath the UI layers) to simulate light bleeding through the earth.

---

## 5. Components

### Buttons
*   **Primary:** Gradient (`primary` to `primary-container`), `xl` roundedness (1.5rem). No border. White-hot text (`on-primary`).
*   **Secondary:** `surface-container-highest` background with a `ghost border`. 
*   **Tertiary:** Transparent background, `primary` text, with a subtle underline that appears only on hover.

### Progress Excavators (Cards)
*   **Constraint:** No borders, no dividers.
*   **Styling:** Use `surface-container-low`. For "growth" states, add a 2px-thick inner-glow (inset shadow) using the `primary` color at 20% opacity.

### The Momentum Log (Inputs)
*   **Field Style:** `surface-container-highest` with a `sm` (0.25rem) bottom-only radius to feel like a "slot" in the earth.
*   **Focus State:** The bottom border animates into a `secondary` (Electric Blue) glow.

### Chips
*   **Action Chips:** High-pill (`full` radius). Use `surface-bright` to ensure they pop against the dark "earth" backgrounds.

---

## 6. Do’s and Don’ts

### Do
*   **Do** use asymmetrical margins. Align a heading to the far left (`spacing-8`) but keep the body copy indented further (`spacing-16`) to create editorial "white space."
*   **Do** lean into glassmorphism for any element that sits "above" the data.
*   **Do** use `primary-fixed-dim` for secondary text that needs to feel "alive" but not loud.

### Don't
*   **Don't** use 100% opaque white for text. Use `on-surface-variant` (#bbcabf) for body text to maintain the "foggy" atmosphere.
*   **Don't** use traditional "Card" components with heavy shadows. They break the "Excavation" metaphor.
*   **Don't** use standard 12-column grids for everything. Allow elements to overlap or stagger to create a sense of organic growth.
*   **Don't** use harsh red for errors. Use `error-container` (#93000a) so it feels like "molten heat" rather than a system alert.

---

## 7. Spacing Scale
Utilize the spacing scale to create "breathing rooms" within the dark environment.
*   **Section Padding:** Always `spacing-12` (3rem) or `spacing-16` (4rem).
*   **Internal Grouping:** Use `spacing-4` (1rem).
*   **Micro-adjustments:** Use `spacing-px` (1px) only for intentional optical alignments.