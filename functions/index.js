const functions = require("firebase-functions/v1");
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineSecret } = require("firebase-functions/params");
const nodemailer = require("nodemailer");
const admin = require("firebase-admin");

admin.initializeApp();

const gmailAddress = defineSecret("GMAIL_ADDRESS");
const gmailAppPassword = defineSecret("GMAIL_APP_PASSWORD");
const OWNER_EMAIL = "mdeyasin855927@gmail.com";

function createTransport(address, password) {
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user: address, pass: password }
  });
}

async function sendMail(address, password, subject, text) {
  const transporter = createTransport(address, password);
  await transporter.sendMail({
    from: `MD Eyasin Digital Identity <${address}>`,
    to: address,
    subject,
    text
  });
}

exports.notifyOwnerOnUserLogin = functions
  .runWith({ secrets: [gmailAddress, gmailAppPassword] })
  .auth.user()
  .onCreate(async user => {
    if (!user) return;
    await sendMail(
      gmailAddress.value(),
      gmailAppPassword.value(),
      "New account signed in — MD Eyasin Digital Identity",
      [
        "A visitor signed in with Google:",
        `Name: ${user.displayName || "Not supplied"}`,
        `Email: ${user.email || "Not supplied"}`,
        `UID: ${user.uid}`,
        `Provider: ${user.providerData?.[0]?.providerId || "google"}`
      ].join("\n")
    );
  });

exports.notifyVisitorsOnUpdate = onDocumentCreated(
  "announcements/{announcementId}",
  { secrets: [gmailAddress, gmailAppPassword] },
  async event => {
    const snapshot = event.data;
    if (!snapshot) return;
    const update = snapshot.data();
    const usersSnapshot = await admin.firestore().collection("users").get();
    const recipients = new Set([OWNER_EMAIL]);
    usersSnapshot.forEach(userSnapshot => {
      const email = userSnapshot.data().email;
      if (typeof email === "string" && email.includes("@")) recipients.add(email);
    });
    const transporter = createTransport(gmailAddress.value(), gmailAppPassword.value());
    await transporter.sendMail({
      from: `MD Eyasin Digital Identity <${gmailAddress.value()}>`,
      bcc: [...recipients],
      subject: `Website update: ${update.title || "New announcement"}`,
      text: [
        `Type: ${update.kind || "announcement"}`,
        `Title: ${update.title || ""}`,
        "",
        update.message || "",
        "",
        "Published by: " + (update.publishedBy || OWNER_EMAIL),
        "",
        "Visit: https://rethertack.github.io/Identity/"
      ].join("\n")
    });
  }
);
