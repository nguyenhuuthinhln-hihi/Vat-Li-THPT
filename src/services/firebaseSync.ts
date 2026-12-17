import { deleteApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  doc,
  getDoc,
  getFirestore,
  onSnapshot,
  setDoc,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import type { FirebaseConfig, SharedAppData } from '../types';

const FIREBASE_CONFIG_KEY = 'vatli_thpt_firebase_config_v1';
const COLLECTION_NAME = 'vatli_thpt_shared';
const DOC_ID = 'school_workspace_v1';

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let activeUnsub: Unsubscribe | null = null;

/**
 * Hỗ trợ dán cả JSON thuần lẫn đoạn JS copy trực tiếp từ Firebase Console:
 * const firebaseConfig = { apiKey: "...", projectId: "...", ... };
 */
export function parseFirebaseConfigInput(
  rawText: string,
): { ok: true; config: FirebaseConfig } | { ok: false; error: string } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: 'Vui lòng dán nội dung Firebase Config JSON.' };
  }

  let jsonCandidate = trimmed;
  // Extract object block {...} if user pasted full JS snippet
  const braceStart = trimmed.indexOf('{');
  const braceEnd = trimmed.lastIndexOf('}');
  if (braceStart !== -1 && braceEnd > braceStart) {
    jsonCandidate = trimmed.slice(braceStart, braceEnd + 1);
  }

  // Try strict JSON first, then relax unquoted JS object keys & trailing commas
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonCandidate);
  } catch {
    try {
      const relaxed = jsonCandidate
        .replace(/\/\/[^\n]*/g, '')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/,\s*([}\]])/g, '$1')
        .replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:/g, '$1"$2":')
        .replace(/'([^']*)'/g, '"$1"');
      parsed = JSON.parse(relaxed);
    } catch {
      return {
        ok: false,
        error: 'Cú pháp Firebase Config không hợp lệ. Hãy sao chép đúng đối tượng { apiKey, authDomain, projectId, appId } từ Firebase Console.',
      };
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Cấu hình phải là một đối tượng JSON.' };
  }

  const obj = parsed as Record<string, unknown>;
  const apiKey = typeof obj.apiKey === 'string' ? obj.apiKey.trim() : '';
  const authDomain = typeof obj.authDomain === 'string' ? obj.authDomain.trim() : '';
  const projectId = typeof obj.projectId === 'string' ? obj.projectId.trim() : '';
  const appId = typeof obj.appId === 'string' ? obj.appId.trim() : '';

  if (!apiKey || !projectId || !appId) {
    return {
      ok: false,
      error: 'Thiếu trường bắt buộc trong Firebase Config (cần có ít nhất: apiKey, projectId, appId).',
    };
  }

  return {
    ok: true,
    config: {
      apiKey,
      authDomain: authDomain || `${projectId}.firebaseapp.com`,
      projectId,
      storageBucket: typeof obj.storageBucket === 'string' ? obj.storageBucket.trim() : undefined,
      messagingSenderId:
        typeof obj.messagingSenderId === 'string' ? obj.messagingSenderId.trim() : undefined,
      appId,
    },
  };
}

export const firebaseSyncService = {
  loadSavedConfig(): FirebaseConfig | null {
    try {
      const raw = localStorage.getItem(FIREBASE_CONFIG_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as FirebaseConfig;
      if (parsed && parsed.apiKey && parsed.projectId && parsed.appId) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  },

  saveConfig(config: FirebaseConfig): void {
    localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
  },

  clearConfig(): void {
    localStorage.removeItem(FIREBASE_CONFIG_KEY);
  },

  async disconnect(): Promise<void> {
    if (activeUnsub) {
      activeUnsub();
      activeUnsub = null;
    }
    if (appInstance) {
      try {
        await deleteApp(appInstance);
      } catch {
        // Ignore cleanup errors
      }
      appInstance = null;
      dbInstance = null;
    }
  },

  async connect(
    config: FirebaseConfig,
    callbacks: {
      onRemoteUpdate: (shared: SharedAppData) => void;
      onError: (message: string) => void;
    },
  ): Promise<{ ok: true; hasRemoteData: boolean } | { ok: false; error: string }> {
    try {
      await this.disconnect();
      const existing = getApps().find((a) => a.name === 'vatli-sync');
      if (existing) {
        await deleteApp(existing);
      }

      appInstance = initializeApp(config, 'vatli-sync');
      dbInstance = getFirestore(appInstance);

      const docRef = doc(dbInstance, COLLECTION_NAME, DOC_ID);
      const snap = await getDoc(docRef);
      const hasRemoteData = snap.exists();

      if (hasRemoteData) {
        const remote = snap.data() as SharedAppData;
        if (remote && Array.isArray(remote.accounts)) {
          callbacks.onRemoteUpdate(remote);
        }
      }

      activeUnsub = onSnapshot(
        docRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const remote = snapshot.data() as SharedAppData;
            if (remote && Array.isArray(remote.accounts)) {
              callbacks.onRemoteUpdate(remote);
            }
          }
        },
        (err) => {
          callbacks.onError(err.message || 'Mất kết nối đồng bộ thời gian thực với Firestore.');
        },
      );

      return { ok: true, hasRemoteData };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể kết nối tới Firebase Firestore.';
      return { ok: false, error: msg };
    }
  },

  async pushSharedData(shared: SharedAppData): Promise<{ ok: true } | { ok: false; error: string }> {
    if (!dbInstance) {
      return { ok: false, error: 'Chưa kết nối Firebase Firestore.' };
    }
    try {
      const docRef = doc(dbInstance, COLLECTION_NAME, DOC_ID);
      // Firestore does not accept `undefined` values; strip via JSON roundtrip
      const sanitized = JSON.parse(JSON.stringify(shared)) as SharedAppData;
      await setDoc(docRef, sanitized, { merge: false });
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể đẩy dữ liệu lên Firestore.';
      return { ok: false, error: msg };
    }
  },

  async pullSharedData(): Promise<
    { ok: true; data: SharedAppData | null } | { ok: false; error: string }
  > {
    if (!dbInstance) {
      return { ok: false, error: 'Chưa kết nối Firebase Firestore.' };
    }
    try {
      const docRef = doc(dbInstance, COLLECTION_NAME, DOC_ID);
      const snap = await getDoc(docRef);
      if (!snap.exists()) return { ok: true, data: null };
      return { ok: true, data: snap.data() as SharedAppData };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tải dữ liệu từ Firestore.';
      return { ok: false, error: msg };
    }
  },

  isConnected(): boolean {
    return dbInstance !== null;
  },
};
