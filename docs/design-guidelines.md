# Ceramica UI guidelines

## Components and hierarchy

Compose with the existing shadcn primitives in `src/components/ui`. Put feature styles on the surrounding composition or in its CSS module. Keep controls, keyboard behavior, focus rings, and semantic states supplied by the primitives.

Use the shadcn surface and text tokens for each theme. Give each view one primary action, a clear heading, and spacing that makes related controls read as a group. Reserve brand color for the product identity or a meaningful state, and use text alongside status colors.

Use the system type stack. Give display headings tighter tracking and generous body line-height. Use relative sizing for typography and spacing. Check narrow screens and browser zoom before increasing desktop density.

## Materials and motion

Use translucent surfaces where they separate a task from its surroundings. Keep inputs opaque enough to be readable and use a solid surface with reduced transparency. Check text, borders, and focus states in both themes and with increased contrast.

Use press feedback on pointer-down and a short, interruptible release. The sign-in appearance control uses 85 ms for press feedback, 190 ms for release, and a 260 ms crossfade on the background glow. Theme labels and foreground contrast update immediately. Keep feedback immediate when motion is reduced.

For surfaces directly manipulated by dragging, track the pointer and use a critically damped spring on release. Carry the release velocity into the spring when momentum matters. Keep decorative motion out of the input path and offer a static equivalent.

## Review

Check desktop and mobile layouts, keyboard focus, rapid reversal, reduced motion, reduced transparency, and increased contrast. The production sign-in at `/` and `/sign-in` is the first reference implementation.

## Workspace component reference

Open `/test/components` to try the shared components in both themes. The App Shell preview at `/test/components/app-shell` covers the desktop sidebar, mobile drawer, and skeletons. The role picker at `/test/workspaces` opens each workflow with sample data.

| Module | Role in the UI |
| --- | --- |
| `src/components/ui` | shadcn primitives, including form inputs, native selects, calendar, dialog, sheet, and table |
| `src/components/app-shell` | Responsive workspace navigation, appearance, overlay portal, and loading skeletons |
| `src/components/workspace/presentation.tsx` | Page headings, panels, metric cards, status tones, empty states, and feedback |
| `src/components/workspace/data-table.tsx` | Search, filters, sortable columns, pagination, and record counts |
| `src/components/workspace/forms.tsx` | Accessible form labels, text areas, themed date selection, reusable dialogs, and submit actions |

Keep workflow state and status-to-tone mappings in the feature that owns them. Pass display values and callbacks to shared components so role rules stay in the feature layer.
