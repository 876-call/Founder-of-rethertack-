const functions = require("firebase-functions/v1");
const { onDocumentCreated, onDocumentWritten } = require("firebase-functions/v2/firestore");
const { defineSecret } = require("firebase-functions/params");
const { randomUUID } = require("crypto");
const nodemailer = require("nodemailer");
const admin = require("firebase-admin");

admin.initializeApp();

const gmailAddress = defineSecret("GMAIL_ADDRESS");
const gmailAppPassword = defineSecret("GMAIL_APP_PASSWORD");
const OWNER_EMAIL = "mdeyasin855927@gmail.com";
const NOTIFICATION_LEASE_MS = 5 * 60 * 1000;

function normalizeEmail(value) {
  if (typeof value !== "string") return "";
  const email = value.trim();
  return email.length <= 254
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? email
    : "";
}

async function sendMail(subject, text, { to = OWNER_EMAIL, bcc = [] } = {}) {
  const address = normalizeEmail(gmailAddress.value());
  const recipients = [to, ...bcc].map(normalizeEmail);
  if (!address || !gmailAppPassword.value() || recipients.some(email => !email)) {
    throw new Error("Email delivery configuration or recipient is invalid.");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: address, pass: gmailAppPassword.value() }
  });
  await transporter.sendMail({
    from: `MD Eyasin Digital Identity <${address}>`,
    to: recipients[0],
    ...(recipients.length > 1 ? { bcc: recipients.slice(1) } : {}),
    subject: String(subject).replace(/[\r\n]+/g, " ").slice(0, 200),
    text
  });
}

async function sendOnce(reference, eventKey, send, { throttleMs = 0, metadata = {} } = {}) {
  const database = admin.firestore();
  const claimId = randomUUID();
  const claimed = await database.runTransaction(async transaction => {
    const snapshot = await transaction.get(reference);
    const state = snapshot.exists ? snapshot.data() : {};
    const sentAt = state.sentAt?.toMillis();
    const leaseExpiresAt = state.leaseExpiresAt?.toMillis();
    if (state.sentEventId === eventKey) return false;
    if (state.status === "sending" && leaseExpiresAt > Date.now()) return false;
    if (throttleMs && state.status === "sent" && sentAt
      && Date.now() - sentAt < throttleMs) return false;

    transaction.set(reference, {
      status: "sending",
      claimId,
      eventKey,
      leaseExpiresAt: admin.firestore.Timestamp.fromMillis(Date.now() + NOTIFICATION_LEASE_MS),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    return true;
  });
  if (!claimed) return false;

  try {
    await send();
  } catch (error) {
    await database.runTransaction(async transaction => {
      const snapshot = await transaction.get(reference);
      if (snapshot.exists && snapshot.data().claimId === claimId) {
        transaction.set(reference, {
          status: "failed",
          claimId: admin.firestore.FieldValue.delete(),
          leaseExpiresAt: admin.firestore.FieldValue.delete(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      }
    });
    throw error;
  }

  await database.runTransaction(async transaction => {
    const snapshot = await transaction.get(reference);
    if (!snapshot.exists || snapshot.data().claimId !== claimId) return;
    transaction.set(reference, {
      ...metadata,
      status: "sent",
      sentEventId: eventKey,
      sentAt: admin.firestore.FieldValue.serverTimestamp(),
      claimId: admin.firestore.FieldValue.delete(),
      leaseExpiresAt: admin.firestore.FieldValue.delete(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
  });
  return true;
}

exports.notifyOwnerOnAccountCreation = functions
  .runWith({ secrets: [gmailAddress, gmailAppPassword] })
  .auth.user()
  .onCreate(async user => {
    if (!user) return;
    const reference = admin.firestore().collection("accountNotifications").doc(user.uid);
    await sendOnce(reference, user.uid, () => sendMail(
      "New account created — MD Eyasin Digital Identity",
      [
        "A Google account was created for the website:",
        `Name: ${user.displayName || "Not supplied"}`,
        `Email: ${user.email || "Not supplied"}`,
        `UID: ${user.uid}`,
        `Provider: ${user.providerData?.[0]?.providerId || "google"}`
      ].join("\n")
    ));
  });

exports.notifyOwnerOnUserSignIn = onDocumentWritten(
  "users/{uid}",
  { secrets: [gmailAddress, gmailAppPassword], retry: true },
  async event => {
    const before = event.data.before.exists ? event.data.before.data() : null;
    const after = event.data.after.exists ? event.data.after.data() : null;
    if (!after?.email || typeof after.lastLoginAt?.toMillis !== "function") return;

    const beforeLogin = before?.lastLoginAt;
    const afterLogin = after.lastLoginAt;
    if (beforeLogin?.seconds === afterLogin.seconds
      && beforeLogin?.nanoseconds === afterLogin.nanoseconds) return;

    const eventKey = `${afterLogin.seconds}:${afterLogin.nanoseconds}`;
    const reference = admin.firestore()
      .collection("loginNotifications")
      .doc(event.params.uid);
    await sendOnce(reference, eventKey, () => sendMail(
      "Visitor signed in — MD Eyasin Digital Identity",
      [
        "A visitor signed in with Google:",
        `Name: ${after.name || "Not supplied"}`,
        `Email: ${after.email || "Not supplied"}`,
        `UID: ${event.params.uid}`,
        `Provider: ${after.provider || "google"}`
      ].join("\n")
    ), { throttleMs: NOTIFICATION_LEASE_MS });
  }
);

exports.notifyVisitorsOnUpdate = onDocumentCreated(
  "announcements/{announcementId}",
  { secrets: [gmailAddress, gmailAppPassword], retry: true },
  async event => {
    const snapshot = event.data;
    if (!snapshot) return;
    const notificationReference = admin.firestore()
      .collection("emailNotifications")
      .doc(event.params.announcementId);

    const update = snapshot.data();
    const usersSnapshot = await admin.firestore().collection("users").get();
    const recipients = new Map([[OWNER_EMAIL.toLowerCase(), OWNER_EMAIL]]);
    usersSnapshot.forEach(userSnapshot => {
      const user = userSnapshot.data();
      const email = normalizeEmail(user.email);
      if (user.updateEmailsEnabled === true && email) {
        recipients.set(email.toLowerCase(), email);
      }
    });
    const recipientList = [...recipients.values()];
    await sendOnce(
      notificationReference,
      event.params.announcementId,
      () => sendMail(
        `Website update: ${update.title || "New announcement"}`,
        [
          `Type: ${update.kind || "announcement"}`,
          `Title: ${update.title || ""}`,
          "",
          update.message || "",
          "",
          "Published by: " + (update.publishedBy || OWNER_EMAIL),
          "",
          "Visit: https://876-call.github.io/Founder-of-rethertack/",
          "",
          "Manage update email consent by signing in and changing the email preference."
        ].join("\n"),
        { to: recipientList[0], bcc: recipientList.slice(1) }
      ),
      { metadata: { announcementId: event.params.announcementId, recipientCount: recipientList.length } }
    );
  }
);
