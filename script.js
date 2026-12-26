
const transactionForm = document.getElementById("transactionForm");

const totalBalance = document.getElementById("totalBalance");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const transactionList = document.getElementById("transactionList");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

const formatMoney = (amount) => {
    return "Rs. " + amount.toLocaleString("en-PK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};

// Current date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-PK", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

document.getElementById("date").value =
    new Date().toISOString().split("T")[0];

// Add transaction
transactionForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const type = document.getElementById("type").value;
    const title = document.getElementById("title").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;

    if (!title || !Number.isFinite(amount) || amount <= 0 || !date) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {
        id: Date.now() + Math.random(),
        type: type,
        title: title,
        amount: amount,
        category: category,
        date: date
    };

    transactions.unshift(transaction);

    saveTransactions();
    renderDashboard();

    transactionForm.reset();

    document.getElementById("date").value =
        new Date().toISOString().split("T")[0];

    alert("Transaction added successfully!");
});

// Save data
function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

// Delete transaction
function deleteTransaction(id) {
    if (confirm("Are you sure you want to delete this transaction?")) {
        transactions = transactions.filter(item => item.id !== id);
        saveTransactions();
        renderDashboard();
    }
}

// Update dashboard
function renderDashboard() {

    const income = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = income - expense;

    totalBalance.textContent = formatMoney(balance);
    totalIncome.textContent = formatMoney(income);
    totalExpense.textContent = formatMoney(expense);

    // Transaction history
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
        transactionList.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    No transactions yet. Add your first transaction!
                </td>
            </tr>
        `;
    } else {
        const search = document.getElementById("searchInput")
    .value.toLowerCase().trim();

const categoryFilter = document.getElementById("filterCategory").value;
const typeFilter = document.getElementById("filterType").value;

const filteredTransactions = transactions.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(search);
    const matchesCategory = categoryFilter === "all" ||
        item.category === categoryFilter;
    const matchesType = typeFilter === "all" ||
        item.type === typeFilter;

    return matchesSearch && matchesCategory && matchesType;
});

if (filteredTransactions.length === 0) {
    transactionList.innerHTML = `
        <tr>
            <td colspan="5" class="empty-state">
                No matching transactions found.
            </td>
        </tr>
    `;
}

filteredTransactions.forEach(item => {

            const row = document.createElement("tr");

            const titleCell = document.createElement("td");
            titleCell.textContent = item.title;

            const categoryCell = document.createElement("td");
            categoryCell.textContent = item.category;

            const dateCell = document.createElement("td");
            dateCell.textContent = item.date;

            const amountCell = document.createElement("td");
            amountCell.textContent =
                (item.type === "income" ? "+ " : "- ") +
                formatMoney(item.amount);

            amountCell.style.color =
                item.type === "income" ? "#159b70" : "#e15c69";

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.style.cssText = `
                background: #fff0f0;
                color: #df5360;
                border: none;
                padding: 8px 12px;
                border-radius: 6px;
                cursor: pointer;
            `;

            deleteButton.addEventListener("click", () => {
                deleteTransaction(item.id);
            });

            actionCell.appendChild(deleteButton);

            row.append(
                titleCell,
                categoryCell,
                dateCell,
                amountCell,
                actionCell
            );

            transactionList.appendChild(row);
        });
    }

    updateChart(income, expense);
}

// Expense chart
let expenseChart = null;

function updateChart(income, expense) {

    const ctx = document.getElementById("expenseChart");

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(ctx, {
        type: "doughnut",

        data: {
            labels: ["Income", "Expenses"],

            datasets: [{
                data: [income, expense],
                backgroundColor: ["#3977db", "#ed6875"],
                borderWidth: 0,
                hoverOffset: 8
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

// Initial dashboard
renderDashboard();
document.getElementById("searchInput")
    .addEventListener("input", renderDashboard);

document.getElementById("filterCategory")
    .addEventListener("change", renderDashboard);

document.getElementById("filterType")
    .addEventListener("change", renderDashboard);

const reportMonth = document.getElementById("reportMonth");

reportMonth.value = new Date().toISOString().slice(0, 7);

function updateMonthlyReport() {
    const selectedMonth = reportMonth.value;

    const monthlyTransactions = transactions.filter(item =>
        item.date.startsWith(selectedMonth)
    );

    const income = monthlyTransactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = monthlyTransactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    document.getElementById("monthlyIncome").textContent =
        formatMoney(income);

    document.getElementById("monthlyExpense").textContent =
        formatMoney(expense);

    document.getElementById("monthlySavings").textContent =
        formatMoney(income - expense);
}

reportMonth.addEventListener("change", updateMonthlyReport);

const originalRenderDashboard = renderDashboard;

renderDashboard = function() {
    originalRenderDashboard();
    updateMonthlyReport();
};

updateMonthlyReport();

document.getElementById("exportCSV").addEventListener("click", function() {

    if (transactions.length === 0) {
        alert("No transactions available to export!");
        return;
    }

    const headers = ["Title", "Type", "Category", "Amount", "Date"];

    const rows = transactions.map(item => [
        item.title,
        item.type,
        item.category,
        item.amount,
        item.date
    ]);

    const csvContent = [headers, ...rows]
        .map(row => row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(","))
        .join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "expense-transactions.csv";
    link.click();

    URL.revokeObjectURL(url);
});

const themeToggle = document.getElementById("themeToggle");

// Load saved theme
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
}

function updateThemeButton() {
    themeToggle.textContent =
        document.body.classList.contains("dark-mode")
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
}

updateThemeButton();

// Change theme
themeToggle.addEventListener("click", function() {
    document.body.classList.toggle("dark-mode");

    const theme = document.body.classList.contains("dark-mode")
        ? "dark"
        : "light";

    localStorage.setItem("theme", theme);

    updateThemeButton();
});

const budgetInput = document.getElementById("budgetAmount");
const saveBudgetButton = document.getElementById("saveBudget");

let monthlyBudget = Number(localStorage.getItem("monthlyBudget")) || 0;

budgetInput.value = monthlyBudget || "";

function updateBudgetStatus() {
    const selectedMonth = reportMonth.value;

    const spent = transactions
        .filter(item =>
            item.type === "expense" &&
            item.date.startsWith(selectedMonth)
        )
        .reduce((sum, item) => sum + item.amount, 0);

    const remaining = monthlyBudget - spent;

    document.getElementById("budgetLimit").textContent =
        formatMoney(monthlyBudget);

    document.getElementById("budgetSpent").textContent =
        formatMoney(spent);

    document.getElementById("budgetRemaining").textContent =
        formatMoney(remaining);

    const percentage = monthlyBudget > 0
        ? Math.min((spent / monthlyBudget) * 100, 100)
        : 0;

    const progressBar = document.getElementById("budgetProgressBar");

    progressBar.style.width = percentage + "%";
    progressBar.style.background =
        percentage >= 100 ? "#e15c69" :
        percentage >= 80 ? "#e5a33b" : "#3977db";

    const message = document.getElementById("budgetMessage");

    if (monthlyBudget <= 0) {
        message.textContent = "Set your monthly budget to get started.";
    } else if (remaining < 0) {
        message.textContent =
            "You exceeded your budget by " + formatMoney(Math.abs(remaining));
    } else if (percentage >= 80) {
        message.textContent = "Warning: You are close to your budget limit!";
    } else {
        message.textContent =
            "Good job! You have " + formatMoney(remaining) + " remaining.";
    }
}

saveBudgetButton.addEventListener("click", function() {
    const amount = Number(budgetInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid budget amount.");
        return;
    }

    monthlyBudget = amount;

    localStorage.setItem("monthlyBudget", monthlyBudget);

    updateBudgetStatus();

    alert("Monthly budget saved successfully!");
});

reportMonth.addEventListener("change", updateBudgetStatus);

// Refresh budget whenever transactions change
const previousBudgetRender = renderDashboard;

renderDashboard = function() {
    previousBudgetRender();
    updateBudgetStatus();
};

updateBudgetStatus();
