// 1. Connect to Supabase (copy the same two values from script.js)
 const SUPABASE_URL = "https://vyyunthmzdpzveizboxz.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_k7RCfRLbY5qKUmW33H62iA_L-3UWpHh";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 2. Find the elements we need on the page
const loginSection = document.getElementById("login-section");
const dashboardSection = document.getElementById("dashboard-section");
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const logoutButton = document.getElementById("logout-button");
const statsBody = document.getElementById("stats-body");
async function loadDashboard() {
  const { data: responses, error } = await db
    .from("responses")
    .select("provider_id, rating, providers(name, role)");

  if (error) {
    console.error(error);
    return;
  }

  // Add up ratings for each provider
  const totals = {};

  responses.forEach(function (response) {
    const id = response.provider_id;

    if (!totals[id]) {
      totals[id] = {
        name: response.providers.role + " " + response.providers.name,
        sum: 0,
        count: 0
      };
    }

    totals[id].sum += response.rating;
    totals[id].count += 1;
  });

  // Draw one table row per provider
  statsBody.innerHTML = "";

  Object.values(totals).forEach(function (provider) {
    const row = document.createElement("tr");
    const average = (provider.sum / provider.count).toFixed(1);

    addCell(row, provider.name);
    addCell(row, average);
    addCell(row, provider.count);

    statsBody.appendChild(row);
  });
}

function addCell(row, text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  row.appendChild(cell);
}

// 3. Two helpers that switch which section is visible
function showDashboard() {
  loginSection.hidden = true;
  dashboardSection.hidden = false;
  loadDashboard();
}

function showLogin() {
  loginSection.hidden = false;
  dashboardSection.hidden = true;
}

// 4. On page load, check whether someone is already logged in
async function checkSession() {
  const { data } = await db.auth.getSession();

  if (data.session) {
    showDashboard();
  } else {
    showLogin();
  }
 }

checkSession();

// 5. Log in when the login form is submitted
loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  loginMessage.textContent = "";

  const { error } = await db.auth.signInWithPassword({
    email: loginForm.email.value,
    password: loginForm.password.value
  });

  if (error) {
    console.error(error);
    loginMessage.textContent = "Login failed. Check your email and password.";
    return;
  }

  loginForm.reset();
  showDashboard();
});

// 6. Log out when the logout button is clicked
logoutButton.addEventListener("click", async function () {
  await db.auth.signOut();
  showLogin();
});