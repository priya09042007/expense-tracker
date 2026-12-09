
// Get HTML elements
const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");
const transactionList = document.getElementById("transactionList");

let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

let editId = null;

// Set today's date
date.value = new Date().toISOString().split("T")[0];

// Save transactions
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Update summary cards
function updateSummary() {

    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(item => {
        if (item.type === "income") {
            totalIncome += item.amount;
        } else {
            totalExpense += item.amount;
        }
    });

    document.getElementById("totalIncome").innerText =
        "₹" + totalIncome.toFixed(2);

    document.getElementById("totalExpense").innerText =
        "₹" + totalExpense.toFixed(2);

    document.getElementById("balance").innerText =
        "₹" + (totalIncome - totalExpense).toFixed(2);
}

// Display transactions
function displayTransactions() {

    transactionList.innerHTML = "";

    const filter = document.getElementById("filterType").value;
    const categoryFilter =
        document.getElementById("filterCategory").value;

    const filteredTransactions = transactions.filter(item => {
        return (filter === "all" || item.type === filter) &&
            (categoryFilter === "all" ||
             item.category === categoryFilter);
    });

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML =
            '<p class="empty">No transactions found.</p>';
        return;
    }

    filteredTransactions.slice().reverse().forEach(item => {

        const div = document.createElement("div");
        div.className = "transaction-item";

        const info = document.createElement("div");

        const heading = document.createElement("h3");
        heading.textContent = item.description;

        const details = document.createElement("p");
        details.textContent =
            item.category + " | " + item.date;

        info.appendChild(heading);
        info.appendChild(details);

        const money = document.createElement("span");
        money.className = item.type === "income"
            ? "income-text"
            : "expense-text";

        money.textContent =
            (item.type === "income" ? "+" : "-") +
            "₹" + item.amount.toFixed(2);

        const actions = document.createElement("div");
        actions.className = "actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            editTransaction(item.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        div.appendChild(info);
        div.appendChild(money);
        div.appendChild(actions);

        transactionList.appendChild(div);
    });
}

// Add or update transaction
form.addEventListener("submit", function(event) {

    event.preventDefault();

    const descriptionValue = description.value.trim();
    const amountValue = Number(amount.value);
    const errorMessage =
        document.getElementById("errorMessage");

    errorMessage.textContent = "";

    if (descriptionValue === "" ||
        amount.value === "" ||
        date.value === "") {

        errorMessage.textContent =
            "Please fill all the fields.";
        return;
    }

    if (!Number.isFinite(amountValue) || amountValue <= 0) {
        errorMessage.textContent =
            "Amount must be a positive number.";
        return;
    }

    const transaction = {
        id: editId !== null ? editId : Date.now(),
        description: descriptionValue,
        amount: amountValue,
        type: type.value,
        category: category.value,
        date: date.value
    };

    if (editId !== null) {

        transactions = transactions.map(item =>
            item.id === editId ? transaction : item
        );

        editId = null;

    } else {

        transactions.push(transaction);
    }

    saveData();
    updateSummary();
    displayTransactions();

    form.reset();
    date.value = new Date().toISOString().split("T")[0];

    document.getElementById("submitBtn").textContent =
        "Add Transaction";
});

// Edit transaction
function editTransaction(id) {

    const item = transactions.find(
        transaction => transaction.id === id
    );

    if (!item) return;

    description.value = item.description;
    amount.value = item.amount;
    type.value = item.type;
    category.value = item.category;
    date.value = item.date;

    editId = id;

    document.getElementById("submitBtn").textContent =
        "Update Transaction";
}

// Delete transaction
function deleteTransaction(id) {

    if (!confirm("Are you sure you want to delete?")) {
        return;
    }

    transactions = transactions.filter(
        item => item.id !== id
    );

    if (editId === id) {
        editId = null;
        form.reset();
        date.value = new Date().toISOString().split("T")[0];
        document.getElementById("submitBtn").textContent =
            "Add Transaction";
    }

    saveData();
    updateSummary();
    displayTransactions();
}

// Filter transactions
document.getElementById("filterType")
    .addEventListener("change", displayTransactions);

document.getElementById("filterCategory")
    .addEventListener("change", displayTransactions);

// Initial display
updateSummary();
displayTransactions();
