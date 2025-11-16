# Vivahabhandan - Compatibility System (PRO)

## Overview

This compatibility system provides a centralized architecture for calculating and displaying compatibility scores across various aspects of relationships in the Vivahabhandan matrimony app.

## Architecture

### Core Files

- **`types/index.ts`** - Shared TypeScript types for compatibility results
- **`utils/compatibilityEngine.ts`** - Central scoring engine that computes compatibility scores
- **`components/Header.tsx`** - Consistent header component used by all compatibility screens
- **`components/ScoreCircle.tsx`** - Circular score visualization component
- **`components/MetricRow.tsx`** - Reusable metric row component for displaying individual metrics

### Screens

- **`screens/compatibility/SharedValues.tsx`** - Example compatibility screen using the engine
- **`screens/compatibility/index.ts`** - Export list for all compatibility screens

## Usage

### Using the Compatibility Engine

```typescript
import { computeCompatibility } from '../utils/compatibilityEngine';

const categories = [
  { key: 'integrity', label: 'నిజాయితీ', weight: 0.22 },
  { key: 'family', label: 'కుటుంబ', weight: 0.28 },
  // ... more categories
];

const userValues = { integrity: 85, family: 80, ... };
const partnerValues = { integrity: 78, family: 85, ... };

const result = computeCompatibility(categories, userValues, partnerValues);
// result.totalScore: 0-100 overall score
// result.items: array of ScoreBreakdownItem with closeness scores
```

### Using Shared Components

```typescript
import Header from '../components/Header';
import ScoreCircle from '../components/ScoreCircle';
import { MetricRow } from '../components/MetricRow';

// In your screen component:
<Header title="Screen Title" onBack={() => navigation.goBack()} />
<ScoreCircle score={result.totalScore} />
<MetricRow 
  label="Metric Name"
  userValue={75}
  partnerValue={80}
  closeness={95}
/>
```

## Benefits

1. **Consistency**: All compatibility screens use the same visual components
2. **Maintainability**: Central engine makes it easy to update scoring logic
3. **Reusability**: Components can be used across multiple screens
4. **Type Safety**: Shared types ensure consistency across the codebase

## Next Steps

- Add additional compatibility screens under `screens/compatibility/` and export them from `index.ts`
- Integrate real user/partner data from API and authentication state
- Add unit tests for `utils/compatibilityEngine.ts` (edge cases: missing keys, non-number inputs)
- Gradually refactor existing compatibility screens to use the shared components and engine
