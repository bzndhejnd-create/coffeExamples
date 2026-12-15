import { MANAGER_DEFAULT_PIN, SEMEY_BRANCHES } from '../types';
import { buildSupabaseHeaders, getSupabaseConfig } from './baristaApi';

const SYSTEM_PINS_ROW_ID = '__system_pins_v1__';
const LOCAL_PIN_HASHES_KEY = 'monaco_pos_pin_hashes_v1';

export type PinHashMap = Record<string, string>;

export const hashBranchPin = async (
  branchKey: string,
  pin: string
): Promise<string> => {
  const cleanPin = pin.trim();
  const payload = `monaco_pos_v1:${branchKey}:${cleanPin}`;
  const encoded = new TextEncoder().encode(payload);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

const getLocalPinHashes = (): PinHashMap => {
  try {
    const raw = localStorage.getItem(LOCAL_PIN_HASHES_KEY);
    if (raw) return JSON.parse(raw) as PinHashMap;
  } catch {
    // Ignore
  }
  return {};
};

const saveLocalPinHashes = (map: PinHashMap): void => {
  try {
    localStorage.setItem(LOCAL_PIN_HASHES_KEY, JSON.stringify(map));
  } catch {
    // Ignore
  }
};

export const fetchCloudPinHashes = async (): Promise<PinHashMap> => {
  const sb = getSupabaseConfig();
  if (!sb) return getLocalPinHashes();

  try {
    const res = await fetch(
      `${sb.url}/rest/v1/orders?id=eq.${SYSTEM_PINS_ROW_ID}&select=items`,
      {
        headers: buildSupabaseHeaders(sb.anonKey),
      }
    );
    if (res.ok) {
      const rows = (await res.json()) as Array<{ items?: unknown }>;
      if (rows[0] && Array.isArray(rows[0].items) && rows[0].items[0]) {
        const remoteMap = rows[0].items[0] as PinHashMap;
        saveLocalPinHashes(remoteMap);
        return remoteMap;
      }
    }
  } catch {
    // Fallback to local cache
  }

  return getLocalPinHashes();
};

export const saveCloudPinHashes = async (map: PinHashMap): Promise<boolean> => {
  saveLocalPinHashes(map);
  const sb = getSupabaseConfig();
  if (!sb) return true;

  try {
    const rowPayload = {
      id: SYSTEM_PINS_ROW_ID,
      order_number: 'SYS-PINS',
      created_at: new Date().toISOString(),
      status: 'system_config',
      items: [map],
      subtotal: 0,
      discount: 0,
      total: 0,
      customer_name: 'SYSTEM',
      customer_phone: '',
      delivery_method: 'pickup',
      payment_method: 'kaspi',
      branch: 'SYSTEM',
      comment: 'Encrypted SHA-256 POS register PIN hashes',
      telegram_sent: false,
    };

    const res = await fetch(`${sb.url}/rest/v1/orders`, {
      method: 'POST',
      headers: buildSupabaseHeaders(sb.anonKey, {
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify(rowPayload),
    });

    return res.ok;
  } catch {
    return false;
  }
};

export const getDefaultPinForKey = (branchKey: string): string => {
  if (branchKey === 'ALL') return MANAGER_DEFAULT_PIN;
  const found = SEMEY_BRANCHES.find((b) => b.address === branchKey);
  return found?.defaultPin ?? MANAGER_DEFAULT_PIN;
};

export const verifyPosPin = async (
  branchKey: string,
  enteredPin: string
): Promise<boolean> => {
  const customHashes = await fetchCloudPinHashes();
  const enteredHash = await hashBranchPin(branchKey, enteredPin);

  if (customHashes[branchKey]) {
    return customHashes[branchKey] === enteredHash;
  }

  const defaultPin = getDefaultPinForKey(branchKey);
  const defaultHash = await hashBranchPin(branchKey, defaultPin);
  return enteredHash === defaultHash;
};

export const updateBranchPin = async (
  branchKey: string,
  newPin: string
): Promise<boolean> => {
  const current = await fetchCloudPinHashes();
  const nextHash = await hashBranchPin(branchKey, newPin);
  const updated: PinHashMap = {
    ...current,
    [branchKey]: nextHash,
  };
  return saveCloudPinHashes(updated);
};

export const resetBranchPin = async (branchKey: string): Promise<boolean> => {
  const current = await fetchCloudPinHashes();
  const updated: PinHashMap = { ...current };
  delete updated[branchKey];
  return saveCloudPinHashes(updated);
};
