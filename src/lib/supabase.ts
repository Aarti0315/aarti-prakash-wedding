
// Supabase client — guest name and blessing tracking
// Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env.local file

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
console.log('Supabase config:', {
  urlLoaded: !!SUPABASE_URL,
  keyLoaded: !!SUPABASE_ANON_KEY,
});
export const SUPABASE_CONFIGURED = !!(SUPABASE_URL && SUPABASE_ANON_KEY);
export async function signInAdmin(
  email: string,
  password: string
): Promise<{ success: boolean; token?: string; error?: string }> {
  if (!SUPABASE_CONFIGURED) {
    return { success: false, error: 'Supabase is not configured.' };
  }

  try {
    const response = await fetch(
      `${SUPABASE_URL}/auth/v1/token?grant_type=password`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_ANON_KEY!,
        },
        body: JSON.stringify({ email, password }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.msg || data.message || 'Invalid email or password.',
      };
    }

    return { success: true, token: data.access_token };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}
export interface GuestVisit {
  id?: string;
  guest_name: string;
  guest_message?: string | null;
  created_at?: string;
  invitation_generated: boolean;
  session_id?: string;
}

export async function saveGuestVisit(
  guestName: string,
  guestMessage: string = ''
): Promise<{ success: boolean; error?: string }> {
  if (!SUPABASE_CONFIGURED) {
    console.info('[Demo] Guest visit recorded:', {
      name: guestName,
      message: guestMessage,
      date: new Date().toISOString(),
    });
    return { success: true };
  }

  try {
    const sessionId = sessionStorage.getItem('weddingSessionId') ||
      (() => {
        const id = crypto.randomUUID();
        sessionStorage.setItem('weddingSessionId', id);
        return id;
      })();

    const response = await fetch(`${SUPABASE_URL}/rest/v1/guest_visits`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPABASE_ANON_KEY!,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Prefer': 'return=minimal',
      },
      body: JSON.stringify({
        guest_name: guestName.trim(),
        guest_message: guestMessage.trim(),
        invitation_generated: true,
        session_id: sessionId,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return { success: false, error: err };
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: String(err) };
  }
}

export async function fetchGuestVisits(adminToken: string): Promise<GuestVisit[]> {
  if (!SUPABASE_CONFIGURED) return [];

  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/guest_visits?order=created_at.desc`,
    {
      headers: {
        'apikey': SUPABASE_ANON_KEY!,
        'Authorization': `Bearer ${adminToken}`,
      },
    }
  );

  if (!response.ok) return [];
  return response.json();
}
