# UI components

- Look in `src/components/ui/` first. Add a shadcn/ui component only when nothing fits, then restyle it.
- Use the tokens of `src/app/globals.css` (`bg-panel`, `text-muted`, `text-good`, `rounded-panel`, `text-title`...).
  An exact pixel value is fine when Figma needs it. No new colors, no yellow, no shadows.
- Buttons are black pills (`Button`), choices are `Chips`, numbers are `Stepper`, text boxes are `Field`.
- Never remove the focus outline. Only add `'use client'` where the component needs it.
