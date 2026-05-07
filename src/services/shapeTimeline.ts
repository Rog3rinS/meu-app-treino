import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';

export type ShapeTimelineEntry = {
  id: string;
  createdAt: string; // ISO
  imageUri: string; // file://...
};

const STORAGE_KEY = '@neverdrop:shapeTimeline';
const BASE_DIR: string | null =
  (FileSystem as any).documentDirectory ?? (FileSystem as any).Paths?.document?.uri ?? null;

const DIR = BASE_DIR ? `${BASE_DIR.replace(/\/+$/, '')}/shape-timeline` : '';

function safeId() {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

async function ensureDir() {
  if (!DIR) return;
  try {
    await FileSystem.makeDirectoryAsync(DIR, { intermediates: true });
  } catch {
    // ignore
  }
}

export async function loadTimeline(): Promise<ShapeTimelineEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(Boolean);
  } catch {
    return [];
  }
}

async function persistTimeline(entries: ShapeTimelineEntry[]) {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function extFromUri(uri: string) {
  const m = uri.match(/\.(jpg|jpeg|png|webp|heic)(\?.*)?$/i);
  if (!m) return 'jpg';
  return m[1].toLowerCase();
}

export async function addTimelinePhoto(
  pickedUri: string,
  pickedBase64?: string | null,
): Promise<ShapeTimelineEntry> {
  await ensureDir();

  const id = safeId();
  const ext = extFromUri(pickedUri);
  const dest = DIR ? `${DIR}/${id}.${ext}` : '';

  let finalUri = pickedUri;

  // Best-effort copy for privacy + persistence.
  // For some URIs (e.g. ph:// on iOS, content:// on Android), copyAsync may fail.
  // When base64 is available, persist via writeAsStringAsync instead.
  if (dest) {
    let persisted = false;
    if (pickedBase64) {
      try {
        await FileSystem.writeAsStringAsync(dest, pickedBase64, { encoding: 'base64' as any });
        persisted = true;
      } catch {
        // ignore
      }
    }
    if (!persisted) {
      try {
        await FileSystem.copyAsync({ from: pickedUri, to: dest });
        persisted = true;
      } catch {
        // ignore
      }
    }

    if (persisted) finalUri = dest;
  }

  const entry: ShapeTimelineEntry = {
    id,
    createdAt: new Date().toISOString(),
    imageUri: finalUri,
  };

  const current = await loadTimeline();
  const next = [entry, ...current];
  await persistTimeline(next);
  return entry;
}

export async function deleteTimelineEntry(id: string) {
  const current = await loadTimeline();
  const target = current.find((e) => e.id === id);
  const next = current.filter((e) => e.id !== id);
  await persistTimeline(next);

  if (target?.imageUri?.startsWith('file:')) {
    try {
      await FileSystem.deleteAsync(target.imageUri, { idempotent: true });
    } catch {
      // ignore
    }
  }
}
