const contactForms = document.querySelectorAll("[data-emailjs-contact]");

if (contactForms.length > 0) {
  if (!window.emailjs) {
    console.error("EmailJS could not be loaded.");
    contactForms.forEach((form) => {
      const status = form.querySelector("[data-form-status]");
      if (status) status.textContent = "Không tải được dịch vụ gửi email. Vui lòng thử lại sau.";
    });
  } else {
    window.emailjs.init({
      publicKey: "2R5Fopf3cNtV5ucCQ",
    });

    contactForms.forEach((form) => {
      const honeypot = document.createElement("input");
      honeypot.type = "text";
      honeypot.name = "website";
      honeypot.className = "bdh-contact-honeypot";
      honeypot.autocomplete = "off";
      honeypot.tabIndex = -1;
      honeypot.setAttribute("aria-hidden", "true");
      form.append(honeypot);

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (honeypot.value.trim()) return;

        const button = form.querySelector("[type='submit']");
        const label = button.querySelector("[data-submit-label]");
        const status = form.querySelector("[data-form-status]");
        const originalLabel = label.textContent;

        button.disabled = true;
        label.textContent = "Đang gửi...";
        status.textContent = "";

        try {
          await window.emailjs.sendForm(
            "service_886fs5o",
            "template_3kypr5e",
            form,
          );
          form.reset();
          status.textContent = "Tin nhắn đã được gửi. Cảm ơn bạn!";
        } catch (error) {
          console.error("EmailJS failed to send the contact message.", error);
          status.textContent = "Gửi chưa thành công. Hãy thử lại hoặc gửi email trực tiếp.";
        } finally {
          button.disabled = false;
          label.textContent = originalLabel;
        }
      });
    });
  }
}
