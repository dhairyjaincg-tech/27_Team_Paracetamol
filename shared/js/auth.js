/* ============================================================================
   auth.js  -  demo login / signup / saved tickets (localStorage only)
   ----------------------------------------------------------------------------
   WHAT THIS FILE DOES:
   - Saves users in localStorage under the key "tt_users"
   - Saves the logged-in user under "tt_current_user"
   - Saves ticket cards under "tt_tickets" (each ticket knows its owner email)
   - Gives loginUser(), signUpUser(), logoutUser(), getCurrentUser()
   - Gives saveTicket(), getMyTickets(), deleteTicket(), findTicket()
   - Seeds the demo account demo@ticktalk.app / demo123 with 3 sample tickets

   WARNING: this is a DEMO login. Passwords are stored as plain text inside the
   browser, so it must never be used for a real product. There is no server,
   which is also why "0 backend" is one of our product facts.
   ============================================================================ */


/* ---------------------------------------------------------------------------
   1. STORAGE KEYS  (kept in one place so we never misspell them)
   --------------------------------------------------------------------------- */
const KEY_USERS = "tt_users";
const KEY_CURRENT = "tt_current_user";
const KEY_TICKETS = "tt_tickets";
const KEY_SEEDED = "tt_seeded";


/* ---------------------------------------------------------------------------
   2. SMALL READ / WRITE HELPERS  (JSON.parse can fail, so we use try/catch)
   --------------------------------------------------------------------------- */
function readStorage(key, fallback) {
  // Reads a key and turns the text back into a real array/object.
  try {
    const text = localStorage.getItem(key);
    if (!text) return fallback;
    return JSON.parse(text);
  } catch (error) {
    return fallback;                       // broken data? just use the fallback
  }
}

function writeStorage(key, value) {
  // Turns an array/object into text so localStorage can keep it.
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}


/* ---------------------------------------------------------------------------
   3. USERS
   --------------------------------------------------------------------------- */
function getUsers() {
  // All registered users, or an empty list.
  return readStorage(KEY_USERS, []);
}

function findUserByEmail(email) {
  // Finds one user by email (case does not matter).
  const users = getUsers();
  const cleanEmail = String(email).trim().toLowerCase();
  for (let i = 0; i < users.length; i++) {
    if (users[i].email === cleanEmail) {
      return users[i];
    }
  }
  return null;
}

function signUpUser(name, email, password) {
  // Creates a new user. Returns { ok, message }.
  const cleanEmail = String(email).trim().toLowerCase();

  if (findUserByEmail(cleanEmail)) {
    return { ok: false, message: "This email is already registered. Please log in." };
  }

  const users = getUsers();
  const newUser = {
    name: String(name).trim(),
    email: cleanEmail,
    password: password
  };
  users.push(newUser);

  if (!writeStorage(KEY_USERS, users)) {
    return { ok: false, message: "Could not save your account. Browser storage is full." };
  }

  setCurrentUser({ name: newUser.name, email: newUser.email });
  return { ok: true, message: "Account created. Welcome to TickTalk!" };
}

function loginUser(email, password) {
  // Checks email + password. Returns { ok, message }.
  const user = findUserByEmail(email);

  if (!user) {
    return { ok: false, message: "No account found with this email. Please sign up first." };
  }
  if (user.password !== password) {
    return { ok: false, message: "Wrong password. Please try again." };
  }

  setCurrentUser({ name: user.name, email: user.email });
  return { ok: true, message: "Welcome back, " + user.name + "!" };
}


/* ---------------------------------------------------------------------------
   4. WHO IS LOGGED IN
   --------------------------------------------------------------------------- */
function getCurrentUser() {
  // The logged-in user, or null.
  return readStorage(KEY_CURRENT, null);
}

function setCurrentUser(user) {
  // Remembers the logged-in user for the next pages.
  writeStorage(KEY_CURRENT, user);
}

function isLoggedIn() {
  // true when somebody is logged in.
  return getCurrentUser() !== null;
}

function logoutUser() {
  // Forgets the logged-in user. Saved tickets stay in the browser.
  localStorage.removeItem(KEY_CURRENT);
}

function requireLogin() {
  // Sends a visitor to the login page if they are not logged in.
  if (!isLoggedIn()) {
    window.location.href = "../login/login.html";
    return false;
  }
  return true;
}


/* ---------------------------------------------------------------------------
   5. SAVED TICKETS  (one ticket card = one object)
   --------------------------------------------------------------------------- */
function getAllTickets() {
  // Every saved ticket in this browser, from every account.
  return readStorage(KEY_TICKETS, []);
}

function getMyTickets() {
  // Only the tickets that belong to the logged-in user.
  const user = getCurrentUser();
  if (!user) return [];

  const all = getAllTickets();
  const mine = [];
  for (let i = 0; i < all.length; i++) {
    if (all[i].owner === user.email) {
      mine.push(all[i]);
    }
  }
  return mine;
}

function saveTicket(ticket) {
  // Saves a ticket card for the logged-in user, or returns false if logged out.
  const user = getCurrentUser();
  if (!user) return false;

  const all = getAllTickets();
  const copy = {
    id: "t" + Date.now(),
    owner: user.email,
    pnr: ticket.pnr || "4128956321",
    trainNumber: ticket.trainNumber,
    from: ticket.from,
    to: ticket.to,
    date: ticket.date,
    travelClass: ticket.travelClass,
    category: ticket.category,
    initialWL: ticket.initialWL,
    currentWL: ticket.currentWL,
    savedAt: Date.now()
  };
  all.push(copy);
  return writeStorage(KEY_TICKETS, all);
}

function updateTicket(updatedTicket) {
  // Replaces one saved ticket (used by the "Recheck" button).
  const all = getAllTickets();
  for (let i = 0; i < all.length; i++) {
    if (all[i].id === updatedTicket.id) {
      all[i] = updatedTicket;
    }
  }
  return writeStorage(KEY_TICKETS, all);
}

function deleteTicket(ticketId) {
  // Removes one ticket card by its id.
  const all = getAllTickets();
  const left = [];
  for (let i = 0; i < all.length; i++) {
    if (all[i].id !== ticketId) {
      left.push(all[i]);
    }
  }
  return writeStorage(KEY_TICKETS, left);
}

function findTicket(ticketId) {
  // Finds one ticket by id (the View button uses this).
  const all = getAllTickets();
  for (let i = 0; i < all.length; i++) {
    if (all[i].id === ticketId) {
      return all[i];
    }
  }
  return null;
}


/* ---------------------------------------------------------------------------
   6. DEMO SEED  (runs once, so visitors always have sample data to try)
   --------------------------------------------------------------------------- */
function seedDemoData() {
  // Adds the demo account + 3 sample tickets the first time the site opens,
  // and backfills PNR numbers on pre-existing demo tickets if needed.
  if (localStorage.getItem(KEY_SEEDED)) {
    const existing = getAllTickets();
    let changed = false;
    existing.forEach(function (t) {
      if (!t.pnr) {
        const match = DEMO_TICKETS.find(function (d) { return d.id === t.id; });
        t.pnr = match ? match.pnr : "4128956321";
        changed = true;
      }
    });
    if (changed) writeStorage(KEY_TICKETS, existing);
    return;
  }

  const users = getUsers();
  if (!findUserByEmail(DEMO_USER.email)) {
    users.push({
      name: DEMO_USER.name,
      email: DEMO_USER.email,
      password: DEMO_USER.password
    });
    writeStorage(KEY_USERS, users);
  }

  const tickets = getAllTickets();
  for (let i = 0; i < DEMO_TICKETS.length; i++) {
    const sample = DEMO_TICKETS[i];
    tickets.push({
      id: sample.id,
      owner: DEMO_USER.email,
      pnr: sample.pnr,
      trainNumber: sample.trainNumber,
      from: sample.from,
      to: sample.to,
      date: sample.date,
      travelClass: sample.travelClass,
      category: sample.category,
      initialWL: sample.initialWL,
      currentWL: sample.currentWL,
      savedAt: sample.savedAt
    });
  }
  writeStorage(KEY_TICKETS, tickets);

  localStorage.setItem(KEY_SEEDED, "yes");
}


/* ---------------------------------------------------------------------------
   7. TICKET PASSING BETWEEN PAGES  (Check page -> Result page)
   sessionStorage is used because the ticket is only needed for this visit.
   --------------------------------------------------------------------------- */
function storeTicketForResult(ticket) {
  // Saves the analysed ticket, so result.html can read it.
  sessionStorage.setItem("tt_last_ticket", JSON.stringify(ticket));
}

function getTicketForResult() {
  // Reads the analysed ticket (or null when the user opened result.html directly).
  return readSessionTicket();
}

function readSessionTicket() {
  // Small helper that parses the sessionStorage copy safely.
  try {
    const text = sessionStorage.getItem("tt_last_ticket");
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}
