import type { Account, Role, Session } from "./types";

const SESSION_KEY = "assignspace.round2.session";
const SESSION_DURATION = 24 * 60 * 60 * 1000;

interface TokenPayload {
  sub: string;
  role: Role;
  exp: number;
}

function encodeTokenPart(value: object): string {
  return btoa(JSON.stringify(value))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function decodeTokenPart(value: string): unknown {
  const base64 = value
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  const padded = base64.padEnd(
    Math.ceil(base64.length / 4) * 4,
    "="
  );

  return JSON.parse(atob(padded));
}

function createDemoToken(session: Session): string {
  const header = {
    alg: "demo",
    typ: "JWT",
  };

  const payload: TokenPayload = {
    sub: session.accountId,
    role: session.role,
    exp: Math.floor(session.expiresAt / 1000),
  };

  return [
    encodeTokenPart(header),
    encodeTokenPart(payload),
    "demo",
  ].join(".");
}

export function login(
  email: string,
  password: string,
  role: Role,
  accounts: Account[]
): Session | null {
  const normalizedEmail = email.trim().toLowerCase();

  const account = accounts.find(
    (item) =>
      item.email.toLowerCase() === normalizedEmail &&
      item.password === password &&
      item.role === role
  );

  if (!account) {
    return null;
  }

  const session: Session = {
    accountId: account.id,
    role: account.role,
    expiresAt: Date.now() + SESSION_DURATION,
  };

  try {
    localStorage.setItem(
      SESSION_KEY,
      createDemoToken(session)
    );

    return session;
  } catch (error) {
    console.error("Could not save the session.", error);
    return null;
  }
}

export function logout(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.error("Could not remove the session.", error);
  }
}

export function getSession(
  accounts: Account[]
): Session | null {
  try {
    const token = localStorage.getItem(SESSION_KEY);

    if (!token) {
      return null;
    }

    const parts = token.split(".");

    if (parts.length !== 3 || parts[2] !== "demo") {
      logout();
      return null;
    }

    const decoded = decodeTokenPart(parts[1]);

    if (
      typeof decoded !== "object" ||
      decoded === null
    ) {
      logout();
      return null;
    }

    const payload = decoded as Partial<TokenPayload>;

    if (
      typeof payload.sub !== "string" ||
      typeof payload.exp !== "number" ||
      !Number.isFinite(payload.exp) ||
      (payload.role !== "student" &&
        payload.role !== "professor")
    ) {
      logout();
      return null;
    }

    const expiresAt = payload.exp * 1000;

    if (Date.now() >= expiresAt) {
      logout();
      return null;
    }

    const account = accounts.find(
      (item) =>
        item.id === payload.sub &&
        item.role === payload.role
    );

    if (!account) {
      logout();
      return null;
    }

    return {
      accountId: account.id,
      role: account.role,
      expiresAt,
    };
  } catch (error) {
    console.error("Could not read the session.", error);
    logout();
    return null;
  }
}

export function getCurrentAccount(
  session: Session | null,
  accounts: Account[]
): Account | null {
  if (!session || Date.now() >= session.expiresAt) {
    return null;
  }

  return (
    accounts.find(
      (account) =>
        account.id === session.accountId &&
        account.role === session.role
    ) ?? null
  );
}