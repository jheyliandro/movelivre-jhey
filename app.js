const WEBHOOK_URL = "COLE_A_URL_DE_PRODUCAO_DO_WEBHOOK_AQUI";

const form = document.querySelector("#request-form");
const statusMessage = document.querySelector("#form-status");
const submitButton = form.querySelector("button[type='submit']");

function showStatus(message, state) {
  statusMessage.textContent = message;
  statusMessage.dataset.state = state;
}

function clearInvalidFields() {
  form.querySelectorAll("[aria-invalid='true']").forEach((field) => {
    field.removeAttribute("aria-invalid");
  });
}

function validateForm() {
  clearInvalidFields();
  const fields = [...form.querySelectorAll("[required]")];
  const invalidFields = fields.filter((field) => {
    const invalid = field.type === "checkbox" ? !field.checked : !field.checkValidity();
    if (invalid) field.setAttribute("aria-invalid", "true");
    return invalid;
  });

  if (invalidFields.length) {
    invalidFields[0].focus();
    if (invalidFields.some((field) => field.name === "consentimento")) {
      return "Marque o consentimento para autorizar o contato da clínica.";
    }
    if (invalidFields.some((field) => field.name === "dor")) {
      return "Informe um nível de dor entre 0 e 10.";
    }
    if (invalidFields.some((field) => field.name === "email")) {
      return "Confira o e-mail informado.";
    }
    return "Preencha os campos obrigatórios para continuar.";
  }

  return "";
}

form.addEventListener("input", (event) => {
  event.target.removeAttribute("aria-invalid");
  if (statusMessage.dataset.state === "error") statusMessage.textContent = "";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const validationMessage = validateForm();
  if (validationMessage) {
    showStatus(validationMessage, "error");
    return;
  }

  if (WEBHOOK_URL.includes("COLE_A_URL")) {
    showStatus("O formulário ainda não está conectado ao webhook. Configure a URL de produção no app.js.", "error");
    return;
  }

  const payload = Object.fromEntries(new FormData(form).entries());
  payload.consentimento = form.elements.consentimento.checked;
  payload.dor = String(payload.dor);

  submitButton.disabled = true;
  showStatus("Enviando seu pedido com segurança...", "loading");

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      showStatus(result.message || "Não foi possível registrar seu pedido. Confira os dados e tente novamente.", "error");
      return;
    }

    showStatus(result.message, "success");
    form.reset();
    clearInvalidFields();
  } catch {
    showStatus("Não conseguimos falar com a clínica agora. Tente novamente em instantes.", "error");
  } finally {
    submitButton.disabled = false;
  }
});