# Matchmaking Algorithm Implementation

## Overview

A basic matchmaking algorithm has been implemented in the `MatchesScreen` that filters and orders potential matches based on user preferences.

---

## Features Implemented

### 1. **Gender Filtering**
- Filters matches by opposite gender
- Male → Female
- Female → Male
- Other → Other (or can be configured)

### 2. **Age Range Filtering**
- Filters matches based on user's age preferences (`ageMin` and `ageMax`)
- Calculates age from `dateOfBirth` if `age` field is not available
- Only shows matches within the specified age range

### 3. **Location Filtering**
- Filters by State and District
- Location data is stored in `location.state` and `location.district` fields

### 4. **Location-Based Ordering**
Matches are ordered by proximity:
- **Score 3**: Same District (highest priority)
- **Score 2**: Same State
- **Score 1**: Different State (lowest priority)

Within the same location score, matches are sorted by creation date (newest first).

### 5. **Result Limiting**
- Returns top 20 matches initially
- Can be extended with pagination if needed

---

## Files Created/Modified

### Created:
1. **`utils/firebase/matchmaking.ts`** - Matchmaking algorithm service
   - `getMatches()` - Main function to get matches
   - `getMatchesWithFilters()` - Extended filtering function
   - `getOppositeGender()` - Gender mapping logic
   - `calculateLocationScore()` - Location proximity scoring
   - `calculateAge()` - Age calculation from date of birth

### Modified:
1. **`screens/MatchesScreen.tsx`** - Complete UI implementation
   - Fetches matches on screen load
   - Displays matches in cards
   - Shows loading states
   - Pull-to-refresh functionality
   - Error handling
   - Empty state handling

2. **`utils/firebase/firestore.ts`** - Updated UserProfile interface
   - Added `preferences` field
   - Added `bio` field
   - Added `dateOfBirth` field

---

## Algorithm Flow

```
1. Get current user's profile from Firestore
2. Extract user preferences:
   - Gender
   - Age range (ageMin, ageMax)
   - Location (state, district)
3. Query Firestore for opposite gender users
4. Filter results:
   - Exclude current user
   - Filter by age range
   - Calculate location match score
5. Sort by:
   - Location score (highest first)
   - Creation date (newest first)
6. Return top 20 matches
```

---

## Match Card UI

Each match card displays:
- **Profile Photo** (or placeholder with initial)
- **Location Badge** (Same District/Same State/Other Location)
- **Name**
- **Age & Gender**
- **Location** (District, State)
- **Bio** (truncated to 2 lines)

---

## API Usage

### Basic Usage:
```typescript
import { getMatches } from '../utils/firebase/matchmaking';

const matches = await getMatches();
// Returns top 20 matches sorted by location proximity
```

### With Additional Filters:
```typescript
import { getMatchesWithFilters } from '../utils/firebase/matchmaking';

const matches = await getMatchesWithFilters({
  state: 'Telangana',
  district: 'Hyderabad',
  ageMin: 25,
  ageMax: 35,
});
```

---

## Data Structure

### User Profile in Firestore:
```typescript
{
  name: string;
  age?: number;
  gender?: string;
  location?: {
    state?: string;
    district?: string;
    city?: string;
  };
  preferences?: {
    ageMin?: number;
    ageMax?: number;
    preferredCaste?: string;
    preferredMaritalStatus?: string[];
    radius?: number;
  };
  photos?: string[];
  bio?: string;
  dateOfBirth?: string;
  createdAt?: string;
  updatedAt?: string;
}
```

### Match Profile:
```typescript
{
  ...UserProfile,
  uid: string;
  matchScore?: number; // Location proximity score (1-3)
}
```

---

## Location Scoring System

| Condition | Score | Priority |
|-----------|-------|----------|
| Same District & Same State | 3 | Highest |
| Same State (different district) | 2 | Medium |
| Different State | 1 | Lowest |

---

## Error Handling

The implementation includes:
- Loading states during fetch
- Error messages with retry option
- Empty state when no matches found
- Pull-to-refresh functionality

---

## Performance Considerations

1. **Firestore Query Optimization:**
   - Uses indexed `gender` field for initial filtering
   - Age and location filtering done in-memory (can be optimized with composite indexes)

2. **Result Limiting:**
   - Returns only top 20 matches to reduce data transfer
   - Can be extended with pagination

3. **Caching:**
   - Consider implementing local caching for better UX
   - Refresh on pull-to-refresh

---

## Future Enhancements

1. **Pagination:**
   - Load more matches on scroll
   - Implement infinite scroll

2. **Advanced Filtering:**
   - Caste preferences
   - Education level
   - Marital status
   - Lifestyle choices (diet, smoking, alcohol)

3. **Distance Calculation:**
   - Use geolocation coordinates
   - Calculate actual distance in kilometers
   - Filter by radius preference

4. **Compatibility Scoring:**
   - Add compatibility algorithm based on preferences
   - Weight different factors (location, age, interests)

5. **Firestore Indexes:**
   - Create composite indexes for better query performance
   - Index: `gender` + `location.state` + `age`

---

## Testing

### Test Cases:
1. ✅ Filter by opposite gender
2. ✅ Filter by age range
3. ✅ Order by location proximity
4. ✅ Limit to 20 results
5. ✅ Handle empty results
6. ✅ Handle errors gracefully
7. ✅ Pull-to-refresh functionality

---

## Notes

- The algorithm currently filters in-memory after fetching from Firestore
- For better performance with large datasets, consider using Firestore composite indexes
- Location matching is based on exact string matching (case-sensitive)
- Age calculation handles multiple date formats (DD/MM/YYYY, YYYY-MM-DD)

---

## Usage in MatchesScreen

The `MatchesScreen` automatically:
1. Fetches matches on component mount
2. Displays matches in a scrollable list
3. Shows loading indicator while fetching
4. Handles errors with retry option
5. Supports pull-to-refresh

Users can tap on any match card to view full profile details (navigates to `ProfileDetailsScreen`).

