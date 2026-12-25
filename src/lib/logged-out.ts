// Every answer of the server writes the login cookie again. An answer that is still on its way during a log out
// can so bring the old login back. Log out leaves the id of that login in a cookie of its own, and it is not accepted again.
export const LOGGED_OUT_COOKIE = 'zleerk.logged-out';

/** How long a login lasts without use, in seconds. The log out mark lasts as long. */
export const LOGIN_MAX_AGE = 12 * 60 * 60;

export const isLoggedOut = (sid: unknown, mark: string | undefined) => typeof sid === 'string' && sid !== '' && sid === mark;
