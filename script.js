document.addEventListener("DOMContentLoaded", function () {
  // Mendapatkan elemen-elemen yang diperlukan
  const transactionForm = document.getElementById("transaction-form");
  const transactionList = document.getElementById("transaction-list");
  const totalIncomeElement = document.getElementById("total-income");
  const totalExpenseElement = document.getElementById("total-expense");
  const totalBalanceElement = document.getElementById("total-balance");

  // Memuat transaksi dari localStorage
  let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

  // Fungsi untuk menyimpan transaksi ke localStorage
  function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }

  // Fungsi untuk format mata uang
  function formatCurrency(amount) {
    return "Rp " + parseFloat(amount).toLocaleString("id-ID");
  }

  // Fungsi untuk menambah transaksi baru
  function addTransaction(e) {
    e.preventDefault();

    const type = document.getElementById("type").value;
    const description = document.getElementById("description").value;
    const amount = parseFloat(document.getElementById("amount").value);

    if (description.trim() === "" || isNaN(amount)) {
      alert("Mohon isi semua field dengan benar");
      return;
    }

    const transaction = {
      id: Date.now(),
      type,
      description,
      amount,
      date: new Date().toISOString(),
    };

    transactions.push(transaction);
    saveTransactions();

    // Reset form
    transactionForm.reset();

    // Update tampilan
    updateTransactions();
    updateSummary();
  }

  // Fungsi untuk menghapus transaksi
  function deleteTransaction(id) {
    if (confirm("Apakah Anda yakin ingin menghapus transaksi ini?")) {
      transactions = transactions.filter(
        (transaction) => transaction.id !== id
      );
      saveTransactions();
      updateTransactions();
      updateSummary();
    }
  }

  // Fungsi untuk memperbarui daftar transaksi
  function updateTransactions() {
    transactionList.innerHTML = "";

    if (transactions.length === 0) {
      transactionList.innerHTML =
        '<div class="empty-state">Belum ada transaksi</div>';
      return;
    }

    // Urutkan transaksi berdasarkan tanggal (terbaru dulu)
    const sortedTransactions = [...transactions].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    sortedTransactions.forEach((transaction) => {
      const transactionItem = document.createElement("div");
      transactionItem.classList.add("transaction-item");

      const transactionType = document.createElement("div");
      transactionType.classList.add("transaction-type");
      transactionType.textContent = transaction.description;

      const transactionAmount = document.createElement("div");
      transactionAmount.classList.add(
        transaction.type === "income" ? "income-text" : "expense-text"
      );
      transactionAmount.textContent = formatCurrency(transaction.amount);

      const transactionDate = document.createElement("div");
      transactionDate.textContent = new Date(
        transaction.date
      ).toLocaleDateString("id-ID");

      const deleteButton = document.createElement("button");
      deleteButton.classList.add("delete-btn");
      deleteButton.textContent = "Hapus";
      deleteButton.addEventListener("click", () =>
        deleteTransaction(transaction.id)
      );

      transactionItem.appendChild(transactionType);
      transactionItem.appendChild(transactionAmount);
      transactionItem.appendChild(transactionDate);
      transactionItem.appendChild(deleteButton);

      transactionList.appendChild(transactionItem);
    });
  }

  // Fungsi untuk memperbarui ringkasan keuangan
  function updateSummary() {
    const income = transactions
      .filter((transaction) => transaction.type === "income")
      .reduce((total, transaction) => total + transaction.amount, 0);

    const expense = transactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((total, transaction) => total + transaction.amount, 0);

    const balance = income - expense;

    totalIncomeElement.textContent = formatCurrency(income);
    totalExpenseElement.textContent = formatCurrency(expense);
    totalBalanceElement.textContent = formatCurrency(balance);
  }

  // Event listener untuk form submit
  transactionForm.addEventListener("submit", addTransaction);

  // Inisialisasi tampilan
  updateTransactions();
  updateSummary();
});
