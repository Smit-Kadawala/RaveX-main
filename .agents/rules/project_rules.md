# Project Coding & Architectural Rules

## 1. Zero Assumption & Consultation on Ambiguity

- **STRICT MANDATE**: Whenever there is any confusion, ambiguity, or doubt regarding project structure, folder organization, naming conventions, or architectural decisions, **ALWAYS ask the user for clarification first before making any changes or creating new files**.
- **NEVER** assume, guess, or make direct structural changes without explicit user approval.

## 2. Mandatory Codebase-First Search & Reuse (No Generic APIs)

- **STRICT MANDATE**: Before proposing, answering, or writing any code, **ALWAYS search the codebase (`$helper`, `$hooks`, `$components`, `$constants`, `$zustand`)** to verify if a project-specific utility, hook, or component already exists.
- **NEVER** propose or use raw generic framework APIs (e.g., raw `Dimensions.get`, raw `AsyncStorage`, raw `fetch`, raw components) when the project already has dedicated utilities like `useDeviceDimensions()`, `storage` (MMKV), or custom hooks.
- **ALWAYS** reuse and extend existing project helpers instead of introducing generic solutions.

## 3. Dynamic Structure & Path Alias Adaptation Protocol

- **Live Inspection**: Before creating, moving, or importing any files, inspect this project's `tsconfig.json`, `package.json`, and the active folder tree.
- **Strict Path Aliases**: Always use the project's configured path aliases (e.g. `$screens/*`, `$components/*`, `$constants`, `$api/*`). NEVER use relative imports (`../../`) when an alias is available.
- **Pattern Matching**: Inspect existing sibling files in the target directory and strictly follow the established architectural conventions of that module.

## 4. Strict Centralized Styles & Theming

- All styles must reside in the feature's dedicated `styles.ts` file and be consumed via `const styles = useStyles();`.
- **NEVER** define inline `StyleSheet.create` in `.tsx` files.
- **NEVER** hardcode hex colors; always use dynamic `currentTheme.colors.*` from `useTheme()`.

## 5. Custom Component Standards

- **NEVER** use React Native raw `View` ➔ Always use `UStack`.
- **NEVER** use React Native raw `TouchableOpacity` / `Pressable` ➔ Always use custom `Button`.
- **NEVER** use React Native raw `Text` ➔ Always use custom `Text`.
- **NEVER** use React Native raw `TextInput` ➔ Always use custom `TextInput`.

## 6. Design Tokens & Spacing Rules

- Spacing tokens (`spacing.*`) are strictly for spacing (`gap`, `padding`, `margin`).
- `borderRadius` must use numeric values (e.g., `8`, `16`, `20`), never spacing tokens.
- Use container `gap={spacing.xs}` for uniform vertical/horizontal spacing.

## 7. Performance & Optimization Guidelines

- Use atomic Zustand state selectors (e.g., `useSearchFilterStore(s => s.selectedColors)`).
- Use `useCallback` for event handlers and `useMemo` for heavy computations.
- Wrap list/grid items in `React.memo`.

## 8. Strict TypeScript Typing (Zero `any` by Default)

- **Zero `any` Standard**: By default, NEVER use `any`. Always use explicit types and interfaces.
- **Rare Exception Clause**: If `any` is genuinely unavoidable, the Agent MUST ask the user for permission first with reasons.

## 9. Code Hygiene & Intentional Comments

- **Zero Dead Code**: Never leave unused variables, calculations, props, or imports.
- **Intentional Comments Only**: Do NOT add trivial, obvious, or boilerplate comments (e.g., `// render button`, `{/* header */}`). Add concise, meaningful comments **ONLY where the code logic is genuinely complex, non-obvious, or handles critical edge cases**.
- **Strict Verification**: Always run typecheck (`tsc --noEmit`) and lint before completing any task.
