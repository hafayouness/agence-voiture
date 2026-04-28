document.addEventListener("DOMContentLoaded", function () {
  const contactForm = document.getElementById("contactForm");

  if (!contactForm) return;

  const fields = {
    nom: {
      id: "nom",
      validate: (value) => Validators.name(value),
      errorMessage: "Le nom doit contenir au moins 2 caractères",
    },
    prenom: {
      id: "prenom",
      validate: (value) => Validators.name(value),
      errorMessage: "Le prénom doit contenir au moins 2 caractères",
    },
    email: {
      id: "email",
      validate: (value) => Validators.email(value),
      errorMessage: "Veuillez entrer un email valide (ex: nom@domaine.com)",
    },
    telephone: {
      id: "telephone",
      validate: (value) => Validators.phone(value),
      errorMessage:
        "Veuillez entrer un numéro valide (ex: 0612345678 ou +212612345678)",
    },
    sujet: {
      id: "sujet",
      validate: (value) => value && value !== "",
      errorMessage: "Veuillez sélectionner un sujet",
    },
    message: {
      id: "message",
      validate: (value) => Validators.message(value),
      errorMessage: "Le message doit contenir entre 10 et 1000 caractères",
    },
    consentement: {
      id: "consentement",
      validate: (value) => value === true,
      errorMessage: "Vous devez accepter le traitement de vos données",
    },
  };

  function validateField(fieldKey) {
    const field = fields[fieldKey];
    if (!field) return true;

    const element = document.getElementById(field.id);
    if (!element) return true;

    const value =
      element.type === "checkbox" ? element.checked : element.value.trim();
    const isValid = field.validate(value);

    if (!isValid) {
      showFieldError(field.id, field.errorMessage);
    } else {
      clearFieldError(field.id);
    }

    return isValid;
  }

  function validateForm() {
    let isValid = true;
    for (const fieldKey in fields) {
      if (!validateField(fieldKey)) {
        isValid = false;
      }
    }
    return isValid;
  }

  function resetForm() {
    contactForm.reset();
    for (const fieldKey in fields) {
      clearFieldError(fields[fieldKey].id);
    }
  }

  async function submitForm(formData) {
    const completeData = {
      ...formData,
      type: "contact",
      userAgent: navigator.userAgent,
      pageUrl: window.location.href,
    };

    return await sendToServer("contactMessages", completeData);
  }

  async function sendConfirmationEmail(email, prenom, nom) {
    console.log(
      `📧 Email de confirmation envoyé à ${email} pour ${prenom} ${nom}`,
    );
    return true;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!validateForm()) {
      showNotification(
        "Veuillez corriger les erreurs dans le formulaire",
        "error",
      );

      const firstError = document.querySelector(".error");
      if (firstError) {
        firstError.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    const formData = {
      nom: document.getElementById("nom").value.trim(),
      prenom: document.getElementById("prenom").value.trim(),
      email: document.getElementById("email").value.trim(),
      telephone: document.getElementById("telephone").value.trim(),
      sujet: document.getElementById("sujet").value,
      message: document.getElementById("message").value.trim(),
      consentement: document.getElementById("consentement").checked,
    };

    const submitBtn = document.getElementById("submitBtn");
    setButtonLoading(submitBtn, true);

    try {
      const result = await submitForm(formData);

      if (result.success) {
        await sendConfirmationEmail(
          formData.email,
          formData.prenom,
          formData.nom,
        );

        showNotification(
          `Merci ${formData.prenom} ! Votre message a été envoyé avec succès. Nous vous répondrons dans les plus brefs délais.`,
          "success",
        );

        resetForm();

        console.log("✅ Message envoyé:", formData);
      }
    } catch (error) {
      console.error("❌ Erreur:", error);
      showNotification(
        "Une erreur est survenue. Veuillez réessayer plus tard.",
        "error",
      );
    } finally {
      setButtonLoading(submitBtn, false);
    }
  }

  contactForm.addEventListener("submit", handleSubmit);

  for (const fieldKey in fields) {
    const fieldId = fields[fieldKey].id;
    const element = document.getElementById(fieldId);

    if (element) {
      element.addEventListener("blur", () => validateField(fieldKey));

      if (element.type !== "checkbox") {
        element.addEventListener("input", () => clearFieldError(fieldId));
      } else {
        element.addEventListener("change", () => clearFieldError(fieldId));
      }
    }
  }

  window.getContactMessages = function () {
    const messages = JSON.parse(
      localStorage.getItem("contactMessages") || "[]",
    );
    console.table(messages);
    return messages;
  };

  window.clearContactMessages = function () {
    localStorage.removeItem("contactMessages");
    showNotification("Tous les messages ont été effacés", "info");
  };

  console.log("📋 Formulaire de contact initialisé");
});
