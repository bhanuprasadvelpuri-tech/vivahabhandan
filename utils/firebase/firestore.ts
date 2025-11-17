import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../../firebaseConfig';

export interface UserProfile {
  name: string;
  age?: number;
  gender?: string;
  caste?: string;
  location?: {
    state?: string;
    district?: string;
    city?: string;
  };
  language?: string;
  interests?: string[];
  photos?: string[];
  bio?: string;
  preferences?: {
    ageMin?: number;
    ageMax?: number;
    preferredCaste?: string;
    preferredMaritalStatus?: string[];
    radius?: number;
  };
  dateOfBirth?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

export interface Interest {
  fromId: string;
  toId: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

/**
 * Save user profile to Firestore
 */
export async function saveUserProfile(uid: string, data: UserProfile): Promise<void> {
  try {
    const userRef = doc(db, 'users', uid);
    await setDoc(
      userRef,
      {
        ...data,
        updatedAt: new Date().toISOString(),
        createdAt: data.createdAt || new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error: any) {
    throw new Error(error.message || 'Failed to save user profile');
  }
}

/**
 * Get user profile from Firestore
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      return userSnap.data() as UserProfile;
    }
    return null;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to get user profile');
  }
}

/**
 * Update user profile
 */
export async function updateUser(uid: string, data: Partial<UserProfile>): Promise<void> {
  try {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      ...data,
      updatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    throw new Error(error.message || 'Failed to update user');
  }
}

/**
 * Delete user profile
 */
export async function deleteUser(uid: string): Promise<void> {
  try {
    const userRef = doc(db, 'users', uid);
    await deleteDoc(userRef);
  } catch (error: any) {
    throw new Error(error.message || 'Failed to delete user');
  }
}

/**
 * Search users with filters
 */
export async function searchUsers(filters: {
  gender?: string;
  state?: string;
  ageMin?: number;
  ageMax?: number;
  caste?: string;
  excludeUid?: string;
}): Promise<UserProfile[]> {
  try {
    const usersRef = collection(db, 'users');
    let q = query(usersRef);

    // Apply filters
    if (filters.gender) {
      q = query(q, where('gender', '==', filters.gender));
    }
    if (filters.state) {
      q = query(q, where('location.state', '==', filters.state));
    }
    if (filters.caste) {
      q = query(q, where('caste', '==', filters.caste));
    }

    const querySnapshot = await getDocs(q);
    const users: UserProfile[] = [];

    querySnapshot.forEach((doc) => {
      const data = doc.data() as UserProfile;
      // Exclude current user
      if (filters.excludeUid && doc.id === filters.excludeUid) return;

      // Apply age filter if provided
      if (filters.ageMin && data.age && data.age < filters.ageMin) return;
      if (filters.ageMax && data.age && data.age > filters.ageMax) return;

      users.push({ ...data, uid: doc.id });
    });

    return users;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to search users');
  }
}

/**
 * Save interest (like/send interest)
 */
export async function saveInterest(fromId: string, toId: string, status: 'pending' | 'accepted' | 'rejected' = 'pending'): Promise<void> {
  try {
    const interestId = `${fromId}_${toId}`;
    const interestRef = doc(db, 'interests', interestId);
    await setDoc(interestRef, {
      fromId,
      toId,
      status,
      createdAt: new Date().toISOString(),
    });
  } catch (error: any) {
    throw new Error(error.message || 'Failed to save interest');
  }
}

/**
 * Get matches for a user
 */
export async function getMatches(uid: string): Promise<UserProfile[]> {
  try {
    // Get all accepted interests where user is involved
    const interestsRef = collection(db, 'interests');
    const sentQuery = query(interestsRef, where('fromId', '==', uid), where('status', '==', 'accepted'));
    const receivedQuery = query(interestsRef, where('toId', '==', uid), where('status', '==', 'accepted'));

    const [sentSnapshot, receivedSnapshot] = await Promise.all([
      getDocs(sentQuery),
      getDocs(receivedQuery),
    ]);

    const matchedUserIds = new Set<string>();

    sentSnapshot.forEach((doc) => {
      const data = doc.data();
      matchedUserIds.add(data.toId);
    });

    receivedSnapshot.forEach((doc) => {
      const data = doc.data();
      matchedUserIds.add(data.fromId);
    });

    // Fetch matched user profiles
    const matchedUsers: UserProfile[] = [];
    for (const matchedUid of matchedUserIds) {
      const profile = await getUserProfile(matchedUid);
      if (profile) {
        matchedUsers.push({ ...profile, uid: matchedUid });
      }
    }

    return matchedUsers;
  } catch (error: any) {
    throw new Error(error.message || 'Failed to get matches');
  }
}

