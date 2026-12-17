// Sends the RSVP without leaving the page.
const rsvpForm = document.getElementById("rsvp-form");
const rsvpStatus = document.getElementById("rsvp-status");
const rsvpButton = rsvpForm.querySelector('button[type="submit"]');

function showRsvpStatus(type, text) {
  rsvpStatus.className = "form-status " + type;
  rsvpStatus.textContent = text;
  translatePage(rsvpStatus);
}

rsvpForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  rsvpButton.disabled = true;
  showRsvpStatus("", "Sending…");

  try {
    const response = await fetch(rsvpForm.action, {
      method: "POST",
      body: new FormData(rsvpForm),
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error("RSVP failed: " + response.status);

    rsvpForm.reset();
    showRsvpStatus(
      "success",
      "Thank you! We got your RSVP and will email you soon."
    );
  } catch (error) {
    console.error(error);
    showRsvpStatus(
      "error",
      "Sorry, your RSVP didn't go through. Please try again in a few minutes."
    );
  } finally {
    rsvpButton.disabled = false;
  }
});
