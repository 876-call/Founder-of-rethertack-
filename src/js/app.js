import { APP_CONFIG } from "./config.js";
import { $, $$, escapeHTML, safeURL, setText, toast } from "./utilities.js";
import { loadProfile } from "./data-loader.js";
import { initNavigation } from "./navigation.js";
import { renderProjects } from "./projects.js";
import { initProposal } from "./proposal.js";
import { initShowcase } from "./showcase.js";
import { createPerformanceProfile, observeVisibility } from "./performance.js";
import { initAnimations } from "./animations.js";

let firebase = null;
let activeProfile = null;

function renderProfile(profile) {
  activeProfile = profile;
  const identity = profile.identity || {};
  const contact = profile.contact || {};

  setText("#status-text", identity.status, "BUILDING · LEARNING · EXPLORING");
  setText("#hero-tagline", identity.tagline);
  setText("#hero-bio", identity.bio);
  setText("#hero-location", identity.location);
  setText("#profile-name", identity.name, "MD Eyasin");
  setText("#brand-statement", profile.statement);
  setText("#contact-details", `${contact.email || ""} · ${contact.location || ""}`);

  const avatar = $("#hero-avatar");
  if (avatar) {
    avatar.src = safeURL(identity.avatar) || "media/images/md-eyasin-profile.png";
    avatar.alt = `Portrait of ${identity.name || "MD Eyasin"}`;
  }

  const about = $("#about-grid");
  if (about) {
    about.innerHTML = (profile.about || []).map(item => `
      <article class="about-card reveal">
        <span class="card-number">${escapeHTML(item.number)}</span>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.text)}</p>
      </article>`).join("");
  }

  const focus = $("#focus-grid");
  if (focus) {
    focus.innerHTML = (profile.focus || []).map((item, index) => `
      <article class="focus-card reveal">
        <span class="focus-index">0${index + 1} / FOCUS</span>
        <h3>${escapeHTML(item.title)}</h3>
        <span class="focus-detail">${escapeHTML(item.detail)}</span>
        <p>${escapeHTML(item.description)}</p>
      </article>`).join("");
  }

  const worked = $("#tech-worked");
  const learning = $("#tech-learning");
  if (worked) worked.innerHTML = (profile.technologies?.worked || []).map(value => `<span>${escapeHTML(value)}</span>`).join("");
  if (learning) learning.innerHTML = (profile.technologies?.learning || []).map(value => `<span>${escapeHTML(value)}</span>`).join("");

  const journey = $("#journey-grid");
  if (journey) {
    journey.innerHTML = (profile.journey || []).map(item => `
      <article class="journey-card reveal">
        <span>${escapeHTML(item.step)}</span>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.text)}</p>
      </article>`).join("");
  }

  const principles = $("#principles-list");
  if (principles) principles.innerHTML = (profile.principles || []).map(value => `<li>${escapeHTML(value)}</li>`).join("");
  const strengths = $("#strengths-list");
  const growth = $("#growth-list");
  if (strengths) strengths.innerHTML = (profile.strengths || []).map(value => `<span>${escapeHTML(value)}</span>`).join("");
  if (growth) growth.innerHTML = (profile.growth || []).map(value => `<span>${escapeHTML(value)}</span>`).join("");
  const goals = $("#goals-list");
  if (goals) goals.innerHTML = (profile.goals || []).map(value => `<li>${escapeHTML(value)}</li>`).join("");

  renderPresence(profile.socials || []);
  renderProjects(profile.projects || []);
  initProposal(contact);
  initVCard(identity, contact);
  setText("#year", new Date().getFullYear());
  initShowcase(profile);
  window.IdentityMotion?.refresh();
}

function renderPresence(socials) {
  const container = $("#presence-groups");
  if (!container) return;
  const groups = [...new Set(socials.map(item => item.group || "Other"))];
  container.innerHTML = groups.map(group => `
    <section class="presence-group reveal">
      <h3>${escapeHTML(group)} presence</h3>
      <div class="presence-cards">
        ${socials.filter(item => (item.group || "Other") === group).map(item => {
          const url = safeURL(item.url);
          const body = `<strong>${escapeHTML(item.name)}</strong><small class="handle">${escapeHTML(item.handle || "")}</small><small>${escapeHTML(item.description || "")}</small>`;
          return url
            ? `<a class="presence-card" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${body}<small>Open profile ↗</small></a>`
            : `<div class="presence-card"><strong>${escapeHTML(item.name)}</strong><small class="handle">${escapeHTML(item.handle || "")}</small><small>${escapeHTML(item.description || "")}</small><small>Public URL not supplied</small></div>`;
        }).join("")}
      </div>
    </section>`).join("");
}

function initVCard(identity, contact) {
  const button = $("#vcard-button");
  button?.addEventListener("click", () => {
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${identity.name || "MD Eyasin"}`,
      `ORG:${identity.company || "Rethertack"}`,
      `TITLE:${identity.headline || "Technology Entrepreneur"}`,
      `EMAIL:${contact.email || ""}`,
      `TEL;TYPE=CELL:${contact.phone || ""}`,
      `ADR;TYPE=WORK:;;;${contact.location || ""};;;`,
      `URL:${identity.website || "https://rethertack.github.io/Identity/"}`,
      "END:VCARD",
      ""
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([vcard], { type: "text/vcard;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "MD-Eyasin.vcf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, { once: true });
}

function firebaseConfigured() {
  return Object.values(APP_CONFIG.firebase).every(value => typeof value === "string" && value.trim());
}

async function initFirebase() {
  if (!APP_CONFIG.featureFlags.firebaseAuth || !firebaseConfigured()) {
    setText("#login-result", "Authentication setup status: Firebase configuration has not been provided.");
    return;
  }

  try {
    const [{ initializeApp }, authModule, firestoreModule] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
    ]);
    const app = initializeApp(APP_CONFIG.firebase);
    const auth = authModule.getAuth(app);
    const firestore = firestoreModule.getFirestore(app);
    const provider = new authModule.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    firebase = { auth, firestore, authModule, firestoreModule };

    $("#google-signin")?.addEventListener("click", async () => {
      try {
        await authModule.signInWithPopup(auth, provider);
      } catch (error) {
        setText("#login-result", `Sign-in could not complete: ${error.message}`);
      }
    });

    $("#google-signout")?.addEventListener("click", () => authModule.signOut(auth));

    authModule.onAuthStateChanged(auth, async user => {
      const signedIn = Boolean(user);
      $("#google-signin").hidden = signedIn;
      $("#google-signout").hidden = !signedIn;
      if (!signedIn) {
        $("#admin-panel")?.classList.remove("is-active");
        setText("#auth-title", "Sign in to follow updates");
        setText("#login-result", "Signed out.");
        return;
      }

      try {
        await firestoreModule.setDoc(firestoreModule.doc(firestore, "users", user.uid), {
          uid: user.uid,
          name: user.displayName || "",
          email: user.email || "",
          photoURL: user.photoURL || "",
          provider: "google",
          lastLoginAt: firestoreModule.serverTimestamp()
        }, { merge: true });
        setText("#auth-title", `Welcome, ${user.displayName || "visitor"}`);
        setText("#login-result", `Signed in as ${user.email || "Google account"}.`);
      } catch (error) {
        setText("#login-result", `Account record could not be saved: ${error.message}`);
      }

      const owner = user.email?.toLowerCase() === APP_CONFIG.ownerEmail.toLowerCase();
      $("#admin-panel")?.classList.toggle("is-active", owner);
    });

    initAnnouncementStream(firestore, firestoreModule);
    initAdminForm(firestore, firestoreModule);
  } catch (error) {
    console.error("Firebase initialization failed:", error);
    setText("#login-result", "Authentication is temporarily unavailable.");
  }
}

function initAnnouncementStream(firestore, firestoreModule) {
  const announcement = $("#site-announcement");
  if (!announcement) return;
  const reference = firestoreModule.query(
    firestoreModule.collection(firestore, "announcements"),
    firestoreModule.orderBy("publishedAt", "desc"),
    firestoreModule.limit(1)
  );

  firestoreModule.onSnapshot(reference, snapshot => {
    if (snapshot.empty) return;
    const update = snapshot.docs[0].data();
    setText("#announcement-copy", `${update.title || "New update"} — ${update.message || ""}`);
    announcement.hidden = false;
    announcement.classList.add("is-active");
  }, error => console.warn("Announcement stream unavailable:", error.message));

  $("#announcement-close")?.addEventListener("click", () => {
    announcement.classList.remove("is-active");
    announcement.hidden = true;
  });
}

function initAdminForm(firestore, firestoreModule) {
  $("#announcement-form")?.addEventListener("submit", async event => {
    event.preventEvent?.();
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      await firestoreModule.addDoc(firestoreModule.collection(firestore, "announcements"), {
        ...data,
        publishedBy: firebase.auth.currentUser?.email || APP_CONFIG.ownerEmail,
        publishedAt: firestoreModule.serverTimestamp()
      });
      form.reset();
      toast("Update published.");
    } catch (error) {
      toast(`Update could not be published: ${error.message}`);
    }
  });
}

async function init() {
  initNavigation();
  const performance = createPerformanceProfile();
  initAnimations(performance);
  observeVisibility(visible => {
    document.documentElement.dataset.visibility = visible ? "visible" : "hidden";
  });

  const emailLink = $("#email-link");
  const whatsappLink = $("#whatsapp-link");
  if (emailLink) emailLink.href = `mailto:${APP_CONFIG.ownerEmail}`;
  if (whatsappLink) whatsappLink.href = "https://wa.me/8801979767578";

  try {
    const profile = await loadProfile();
    renderProfile(profile);
  } catch (error) {
    console.error("Identity profile could not be loaded:", error);
    toast("Profile data could not load. Run the site through a local HTTP server.");
  }

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register(new URL("../../sw.js", import.meta.url)).catch(error => {
      console.warn("Service worker registration failed:", error);
    });
  }

  await initFirebase();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
