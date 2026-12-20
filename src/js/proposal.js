import { $, toast } from "./utilities.js";

export function initProposal(contact) {
  const form = $("#proposal-form");
  const preview = $("#proposal-preview");
  const copyButton = $("#copy-proposal");
  const gmailButton = $("#gmail-proposal");
  const whatsappButton = $("#whatsapp-proposal");
  if (!form || !preview) return;

  let preparedMessage = "";
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    preparedMessage = [
      "COLLABORATION PROPOSAL",
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Phone / WhatsApp: ${data.phone}`,
      `Category: ${data.category}`,
      `Position: ${data.position || "Not supplied"}`,
      `Organization: ${data.company || "Not supplied"}`,
      `Location: ${data.location || "Not supplied"}`,
      "",
      "PROPOSAL DETAILS",
      data.details
    ].join("\n");

    preview.textContent = preparedMessage;
    preview.classList.add("has-content");
    const subject = encodeURIComponent(`Collaboration proposal — ${data.name}`);
    const body = encodeURIComponent(preparedMessage);
    if (gmailButton) {
      const email = String(contact.email || "").trim();
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (validEmail) {
        gmailButton.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${subject}&body=${body}`;
        gmailButton.classList.remove("disabled");
        gmailButton.setAttribute("aria-disabled", "false");
      } else {
        gmailButton.removeAttribute("href");
        gmailButton.classList.add("disabled");
        gmailButton.setAttribute("aria-disabled", "true");
      }
    }
    if (whatsappButton) {
      const phone = String(contact.whatsapp || "").replace(/\D/g, "");
      if (phone) {
        whatsappButton.href = `https://wa.me/${phone}?text=${body}`;
        whatsappButton.classList.remove("disabled");
        whatsappButton.setAttribute("aria-disabled", "false");
      } else {
        whatsappButton.removeAttribute("href");
        whatsappButton.classList.add("disabled");
        whatsappButton.setAttribute("aria-disabled", "true");
      }
    }
    if (copyButton) copyButton.disabled = false;
    toast("Proposal prepared locally. Review it before sending.");
  });

  copyButton?.addEventListener("click", async () => {
    if (!preparedMessage) return;
    try {
      await navigator.clipboard.writeText(preparedMessage);
      toast("Proposal copied.");
    } catch {
      toast("Clipboard access is unavailable in this browser.");
    }
  });
}
