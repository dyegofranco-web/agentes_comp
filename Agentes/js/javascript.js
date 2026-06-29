const STORAGE_KEYS = {
  users: "agentes_users",
  session: "agentes_session",
  families: "agentes_families",
};

const getData = (key, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};

const setData = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const normalizeEmail = (email) => String(email || "").trim().toLowerCase();
const createId = () => (globalThis.crypto && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

const showMessage = (message, type = "success") => {
  const box = document.querySelector("[data-message]");
  if (!box) {
    alert(message);
    return;
  }
  box.textContent = message;
  box.className = "message " + type;
  box.hidden = false;
};

const getCurrentUser = () => getData(STORAGE_KEYS.session, null);

const requireAuth = () => {
  if (!getCurrentUser()) {
    window.location.href = "Login.html?erro=acesso";
  }
};

const logout = () => {
  localStorage.removeItem(STORAGE_KEYS.session);
  window.location.href = "index.html";
};

const bindRegister = () => {
  const form = document.querySelector("#registerForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("nome") || "").trim();
    const email = normalizeEmail(data.get("email"));
    const password = String(data.get("senha") || "");
    const confirmPassword = String(data.get("confirmar_senha") || "");
    const users = getData(STORAGE_KEYS.users);

    if (password.length < 6) {
      showMessage("A senha deve ter pelo menos 6 caracteres.", "error");
      return;
    }
    if (password !== confirmPassword) {
      showMessage("As senhas não conferem.", "error");
      return;
    }
    if (users.some((user) => user.email === email)) {
      showMessage("Este email já está cadastrado. Faça login.", "error");
      return;
    }

    users.push({ id: createId(), name, email, password, createdAt: new Date().toISOString() });
    setData(STORAGE_KEYS.users, users);
    showMessage("Usuário cadastrado com sucesso. Você já pode entrar.");
    form.reset();
    setTimeout(() => { window.location.href = "Login.html"; }, 900);
  });
};

const bindLogin = () => {
  const form = document.querySelector("#loginForm");
  if (!form) return;
  const params = new URLSearchParams(window.location.search);
  if (params.get("erro") === "acesso") {
    showMessage("Faça login para acessar essa área.", "error");
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const email = normalizeEmail(data.get("email"));
    const password = String(data.get("senha") || "");
    const users = getData(STORAGE_KEYS.users);
    const user = users.find((item) => item.email === email && item.password === password);
    if (!user) {
      showMessage("Email ou senha incorretos. Cadastre-se antes de entrar.", "error");
      return;
    }
    setData(STORAGE_KEYS.session, { id: user.id, name: user.name, email: user.email });
    window.location.href = "dashboard.html";
  });
};

const bindResetPassword = () => {
  const form = document.querySelector("#resetForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const email = normalizeEmail(data.get("email"));
    const password = String(data.get("senha") || "");
    const users = getData(STORAGE_KEYS.users);
    const userIndex = users.findIndex((user) => user.email === email);
    if (userIndex === -1) {
      showMessage("Email não encontrado. Cadastre o usuário primeiro.", "error");
      return;
    }
    if (password.length < 6) {
      showMessage("A nova senha deve ter pelo menos 6 caracteres.", "error");
      return;
    }
    users[userIndex].password = password;
    setData(STORAGE_KEYS.users, users);
    showMessage("Senha atualizada com sucesso.");
    setTimeout(() => { window.location.href = "Login.html"; }, 900);
  });
};

const familyFromForm = (form) => {
  const data = new FormData(form);
  return {
    nome_responsavel: String(data.get("nome_responsavel") || "").trim(),
    rua: String(data.get("rua") || "").trim(),
    bairro: String(data.get("bairro") || "").trim(),
    numero_casa: String(data.get("numero_casa") || "").trim(),
    total_residentes: Number(data.get("total_residentes") || 0),
    condicoes_saude: String(data.get("condicoes_saude") || "").trim(),
    focos_doencas: String(data.get("focos_doencas") || "Não"),
    observacoes: String(data.get("observacoes") || "").trim(),
    data_visita: String(data.get("data_visita") || ""),
    contato: String(data.get("contato") || "").trim(),
  };
};

const bindFamilyForm = () => {
  const form = document.querySelector("#familyForm");
  if (!form) return;
  requireAuth();
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const families = getData(STORAGE_KEYS.families);
    families.push({ id: createId(), ...familyFromForm(form), createdAt: new Date().toISOString() });
    setData(STORAGE_KEYS.families, families);
    showMessage("Família cadastrada com sucesso.");
    form.reset();
  });
};

const renderFamilies = () => {
  const tbody = document.querySelector("#familiesTable");
  if (!tbody) return;
  requireAuth();
  const families = getData(STORAGE_KEYS.families);
  const empty = document.querySelector("#emptyState");
  tbody.innerHTML = families.map((family) =>
    '<tr>' +
      '<td>' + family.nome_responsavel + '</td>' +
      '<td>' + family.rua + ', ' + family.numero_casa + '</td>' +
      '<td>' + family.bairro + '</td>' +
      '<td>' + family.total_residentes + '</td>' +
      '<td>' + family.focos_doencas + '</td>' +
      '<td class="table-actions">' +
        '<a class="btn small secondary" href="editar_cadastro.html?id=' + family.id + '">Editar</a>' +
        '<button class="btn small danger" type="button" data-delete="' + family.id + '">Excluir</button>' +
      '</td>' +
    '</tr>'
  ).join("");
  if (empty) empty.hidden = families.length > 0;
  document.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!confirm("Deseja excluir este cadastro?")) return;
      const updated = getData(STORAGE_KEYS.families).filter((family) => family.id !== button.dataset.delete);
      setData(STORAGE_KEYS.families, updated);
      renderFamilies();
    });
  });
};

const bindEditFamily = () => {
  const form = document.querySelector("#editFamilyForm");
  if (!form) return;
  requireAuth();
  const id = new URLSearchParams(window.location.search).get("id");
  const families = getData(STORAGE_KEYS.families);
  const family = families.find((item) => item.id === id);
  if (!family) {
    showMessage("Cadastro não encontrado.", "error");
    form.hidden = true;
    return;
  }
  Object.entries(family).forEach(([key, value]) => {
    const field = form.elements[key];
    if (field) field.value = value;
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const updatedFamilies = getData(STORAGE_KEYS.families).map((item) => (
      item.id === id ? { ...item, ...familyFromForm(form), updatedAt: new Date().toISOString() } : item
    ));
    setData(STORAGE_KEYS.families, updatedFamilies);
    showMessage("Cadastro atualizado com sucesso.");
    setTimeout(() => { window.location.href = "listagem.html"; }, 700);
  });
};

const renderDashboard = () => {
  const dashboard = document.querySelector("#dashboardStats");
  if (!dashboard) return;
  requireAuth();
  const families = getData(STORAGE_KEYS.families);
  const user = getCurrentUser();
  const residents = families.reduce((total, family) => total + Number(family.total_residentes || 0), 0);
  const riskHomes = families.filter((family) => family.focos_doencas === "Sim").length;
  document.querySelector("#userName").textContent = user?.name || "Agente";
  dashboard.innerHTML = '<article><strong>' + families.length + '</strong><span>Famílias cadastradas</span></article>' +
    '<article><strong>' + residents + '</strong><span>Moradores acompanhados</span></article>' +
    '<article><strong>' + riskHomes + '</strong><span>Casas com focos</span></article>';
};

const getFilteredFamilies = () => {
  const families = getData(STORAGE_KEYS.families);
  const bairro = normalizeEmail(document.querySelector("#filterBairro")?.value);
  const foco = document.querySelector("#filterFoco")?.value || "";
  return families.filter((family) => {
    const matchBairro = !bairro || normalizeEmail(family.bairro).includes(bairro);
    const matchFoco = !foco || family.focos_doencas === foco;
    return matchBairro && matchFoco;
  });
};

const renderReports = () => {
  const reportBody = document.querySelector("#reportBody");
  if (!reportBody) return;
  requireAuth();
  const families = getFilteredFamilies();
  const totalResidents = families.reduce((total, family) => total + Number(family.total_residentes || 0), 0);
  const riskHomes = families.filter((family) => family.focos_doencas === "Sim").length;
  document.querySelector("#reportStats").innerHTML = '<article><strong>' + families.length + '</strong><span>Famílias</span></article>' +
    '<article><strong>' + totalResidents + '</strong><span>Moradores</span></article>' +
    '<article><strong>' + riskHomes + '</strong><span>Com focos</span></article>';
  reportBody.innerHTML = families.map((family) =>
    '<tr><td>' + family.nome_responsavel + '</td><td>' + family.bairro + '</td><td>' + family.total_residentes + '</td><td>' + family.focos_doencas + '</td><td>' + (family.data_visita || '-') + '</td></tr>'
  ).join("");
  document.querySelector("#reportEmpty").hidden = families.length > 0;
};

const bindReports = () => {
  if (!document.querySelector("#reportBody")) return;
  renderReports();
  document.querySelector("#filterBairro").addEventListener("input", renderReports);
  document.querySelector("#filterFoco").addEventListener("change", renderReports);
  document.querySelector("#printReport").addEventListener("click", () => window.print());
};

const init = () => {
  document.querySelectorAll("[data-auth-only]").forEach(() => requireAuth());
  document.querySelectorAll("[data-logout]").forEach((button) => button.addEventListener("click", logout));
  bindRegister();
  bindLogin();
  bindResetPassword();
  bindFamilyForm();
  renderFamilies();
  bindEditFamily();
  renderDashboard();
  bindReports();
};

document.addEventListener("DOMContentLoaded", init);
