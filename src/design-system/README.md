# ForgeAgent design system

The system separates raw values from semantic use. `tokens.css` owns colour, spacing, shape, motion, and layout primitives; `typography.css` owns the editorial/interface/technical type roles; `motion.ts` mirrors timing values for JavaScript interactions.

Use ember for primary actions, source teal for retrieved evidence, green for verified states, and warning amber only for attention. Components should prefer borders and tonal surfaces over shadow. Motion must explain state or sequence and must remain understandable when reduced motion is enabled.

