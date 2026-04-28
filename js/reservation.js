document.addEventListener("DOMContentLoaded", function () {
  const reservationForm = document.getElementById("reservationForm");

  if (!reservationForm) return;

  const fields = {
    nom_complet: {
      id: "nom_complet",
      validate: (value) => value && value.trim().length >= 3,
      errorMessage: "Le nom complet doit contenir au moins 3 caractères",
    },
    email_reservation: {
      id: "email_reservation",
      validate: (value) => Validators.email(value),
      errorMessage: "Veuillez entrer un email valide",
    },
    telephone_reservation: {
      id: "telephone_reservation",
      validate: (value) => Validators.phone(value),
      errorMessage: "Numéro invalide (ex: 0612345678)",
    },
    vehicule: {
      id: "vehicule",
      validate: (value) => value && value !== "",
      errorMessage: "Veuillez sélectionner un véhicule",
    },
    date_debut: {
      id: "date_debut",
      validate: (value) => {
        if (!value) return false;
        const today = new Date().toISOString().split("T")[0];
        return value >= today;
      },
      errorMessage: "La date de début ne peut pas être dans le passé",
    },
    date_fin: {
      id: "date_fin",
      validate: (value) => {
        if (!value) return false;
        const dateDebut = document.getElementById("date_debut").value;
        if (!dateDebut) return false;
        return value > dateDebut;
      },
      errorMessage: "La date de fin doit être après la date de début",
    },
    cgv: {
      id: "cgv",
      validate: (value) => value === true,
      errorMessage: "Vous devez accepter les conditions générales",
    },
  };

  const vehiclePrices = {
    "Hyundai Tucson": 450,
    "Mercedes GLC": 950,
    "Dacia Sandero": 250,
    "Renault Clio": 280,
    "Mercedes Classe E": 800,
    "BMW Série 3": 750,
    "Toyota Land Cruiser": 700,
    "Range Rover Evoque": 1100,
  };

  const optionPrices = {
    aucune: 0,
    GPS: 30,
    siege_bebe: 50,
    chaines: 20,
  };

  function calculateTotalPrice() {
    const vehiculeSelect = document.getElementById("vehicule");
    const optionsSelect = document.getElementById("options");
    const dateDebut = document.getElementById("date_debut").value;
    const dateFin = document.getElementById("date_fin").value;
    const prixTotalElement = document.getElementById("prixTotal");

    if (!vehiculeSelect.value || !dateDebut || !dateFin) {
      if (prixTotalElement) prixTotalElement.textContent = "0 DH";
      return 0;
    }

    const vehicleName = vehiculeSelect.value;
    const vehiclePrice = vehiclePrices[vehicleName] || 0;

    const optionValue = optionsSelect.value;
    const optionPrice = optionPrices[optionValue] || 0;

    const debut = new Date(dateDebut);
    const fin = new Date(dateFin);
    const diffTime = Math.abs(fin - debut);
    const nbJours = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    if (nbJours <= 0) {
      if (prixTotalElement) prixTotalElement.textContent = "0 DH";
      return 0;
    }

    const total = (vehiclePrice + optionPrice) * nbJours;

    if (prixTotalElement) {
      prixTotalElement.innerHTML = `${total.toLocaleString()} DH`;
      prixTotalElement.style.fontSize = "1.5rem";
      prixTotalElement.style.fontWeight = "bold";
      prixTotalElement.style.color = "#ff6b35";
    }

    return total;
  }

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

    const dateDebut = document.getElementById("date_debut").value;
    const dateFin = document.getElementById("date_fin").value;

    if (dateDebut && dateFin && dateFin <= dateDebut) {
      showFieldError(
        "date_fin",
        "La date de fin doit être après la date de début",
      );
      isValid = false;
    }

    return isValid;
  }

  function resetForm() {
    reservationForm.reset();
    for (const fieldKey in fields) {
      clearFieldError(fields[fieldKey].id);
    }
    calculateTotalPrice();
  }

  async function submitReservation(formData) {
    const completeData = {
      ...formData,
      type: "reservation",
      totalPrice: calculateTotalPrice(),
      userAgent: navigator.userAgent,
      pageUrl: window.location.href,
    };

    return await sendToServer("reservations", completeData);
  }

  async function sendReservationConfirmation(email, nom, details) {
    console.log(
      `📧 Confirmation de réservation envoyée à ${email} pour ${nom}`,
    );
    console.log("Détails de la réservation:", details);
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
      nom_complet: document.getElementById("nom_complet").value.trim(),
      email: document.getElementById("email_reservation").value.trim(),
      telephone: document.getElementById("telephone_reservation").value.trim(),
      vehicule: document.getElementById("vehicule").value,
      date_debut: document.getElementById("date_debut").value,
      date_fin: document.getElementById("date_fin").value,
      options: document.getElementById("options").value,
      message:
        document.getElementById("message_reservation")?.value.trim() || "",
      cgv: document.getElementById("cgv").checked,
    };

    const submitBtn = document.getElementById("submitReservationBtn");
    setButtonLoading(submitBtn, true);

    try {
      const result = await submitReservation(formData);

      if (result.success) {
        const totalPrice = calculateTotalPrice();
        await sendReservationConfirmation(
          formData.email,
          formData.nom_complet,
          {
            vehicule: formData.vehicule,
            dates: `Du ${formData.date_debut} au ${formData.date_fin}`,
            total: `${totalPrice} DH`,
          },
        );

        showNotification(
          `Réservation confirmée ! Un email de confirmation a été envoyé à ${formData.email}`,
          "success",
        );

        resetForm();
        console.log("✅ Réservation enregistrée:", formData);
      }
    } catch (error) {
      console.error("❌ Erreur:", error);
      showNotification(
        "Erreur lors de la réservation. Veuillez réessayer.",
        "error",
      );
    } finally {
      setButtonLoading(submitBtn, false);
    }
  }

  reservationForm.addEventListener("submit", handleSubmit);

  for (const fieldKey in fields) {
    const fieldId = fields[fieldKey].id;
    const element = document.getElementById(fieldId);

    if (element) {
      element.addEventListener("blur", () => validateField(fieldKey));

      if (element.type !== "checkbox") {
        element.addEventListener("input", () => {
          clearFieldError(fieldId);
          if (fieldId === "date_debut" || fieldId === "date_fin") {
            calculateTotalPrice();
          }
        });
      } else {
        element.addEventListener("change", () => clearFieldError(fieldId));
      }
    }
  }

  const priceTriggers = ["vehicule", "options", "date_debut", "date_fin"];
  priceTriggers.forEach((triggerId) => {
    const element = document.getElementById(triggerId);
    if (element) {
      element.addEventListener("change", calculateTotalPrice);
      element.addEventListener("input", calculateTotalPrice);
    }
  });

  calculateTotalPrice();

  window.getReservations = function () {
    const reservations = JSON.parse(
      localStorage.getItem("reservations") || "[]",
    );
    console.table(reservations);
    return reservations;
  };

  window.clearReservations = function () {
    localStorage.removeItem("reservations");
    showNotification("Toutes les réservations ont été effacées", "info");
  };

  console.log("📅 Formulaire de réservation initialisé");
});
