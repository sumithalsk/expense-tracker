let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentFilter = 'all';

const transactionForm = document.getElementById('transactionForm');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const typeInput = document.getElementById('type');
const transactionList = document.getElementById('transactionList');
const filterType = document.getElementById('filterType');

function saveTransactions() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function generateId() {
    return Date.now() + Math.random();
}

function addTransaction(e) {
    e.preventDefault();

    const transaction = {
        id: generateId(),
        description: descriptionInput.value.trim(),
        amount: parseFloat(amountInput.value),
        category: categoryInput.value,
        type: typeInput.value,
        date: new Date().toISOString()
    };

    transactions.push(transaction);
    saveTransactions();
    updateUI();
    transactionForm.reset();
}

function deleteTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    saveTransactions();
    updateUI();
}

function filterTransactions() {
    if (currentFilter === 'all') return transactions;
    return transactions.filter(transaction => transaction.type === currentFilter);
}

function calculateTotals() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expense;

    return { income, expense, balance };
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

function updateBalance() {
    const { income, expense, balance } = calculateTotals();

    document.getElementById('totalBalance').textContent = formatCurrency(balance);
    document.getElementById('totalIncome').textContent = formatCurrency(income);
    document.getElementById('totalExpense').textContent = formatCurrency(expense);
}

function renderTransactions() {
    const filteredTransactions = filterTransactions();
    transactionList.innerHTML = '';

    if (filteredTransactions.length === 0) {
        transactionList.innerHTML = '<li style="text-align: center; padding: 20px; color: #999;">No transactions to display</li>';
        return;
    }

    filteredTransactions.reverse().forEach(transaction => {
        const li = document.createElement('li');
        li.className = `transaction-item ${transaction.type}`;

        const sign = transaction.type === 'income' ? '+' : '-';

        li.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-description">${transaction.description}</div>
                <div class="transaction-category">${transaction.category}</div>
            </div>
            <span class="transaction-amount ${transaction.type}">
                ${sign}${formatCurrency(Math.abs(transaction.amount))}
            </span>
            <button class="btn-delete">Delete</button>
        `;

        li.querySelector('.btn-delete').addEventListener('click', () => deleteTransaction(transaction.id));
        transactionList.appendChild(li);
    });
}

function renderChart() {
    const chartContainer = document.getElementById('chartContainer');
    chartContainer.innerHTML = '';

    const expensesByCategory = {};
    let totalExpense = 0;

    transactions.filter(t => t.type === 'expense').forEach(transaction => {
        if (!expensesByCategory[transaction.category]) {
            expensesByCategory[transaction.category] = 0;
        }
        expensesByCategory[transaction.category] += transaction.amount;
        totalExpense += transaction.amount;
    });

    if (totalExpense === 0) {
        chartContainer.innerHTML = '<p style="text-align: center; color: #999;">No expenses to display</p>';
        return;
    }

    Object.keys(expensesByCategory).forEach(category => {
        const amount = expensesByCategory[category];
        const percentage = ((amount / totalExpense) * 100).toFixed(1);

        const chartItem = document.createElement('div');
        chartItem.className = 'chart-item';
        chartItem.innerHTML = `
            <div class="chart-category">${category}</div>
            <div class="chart-amount">${formatCurrency(amount)}</div>
            <div class="chart-percentage">${percentage}%</div>
        `;
        chartContainer.appendChild(chartItem);
    });
}

function updateUI() {
    updateBalance();
    renderTransactions();
    renderChart();
}

transactionForm.addEventListener('submit', addTransaction);

filterType.addEventListener('change', (e) => {
    currentFilter = e.target.value;
    renderTransactions();
});

updateUI();
