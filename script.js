document.addEventListener("DOMContentLoaded", function () {
  // Mendapatkan elemen-elemen yang diperlukan
  const transactionForm = document.getElementById("transaction-form");
  const transactionList = document.getElementById("transaction-list");
  const totalIncomeElement = document.getElementById("total-income");
  const totalExpenseElement = document.getElementById("total-expense");
  const totalBalanceElement = document.getElementById("total-balance");
  const submitButton = document.getElementById("submit-btn");
  const cancelButton = document.getElementById("cancel-btn");
  const formCard = document.getElementById("form-card");
  const formTitle = document.getElementById("form-title");

  // Memuat transaksi dari localStorage
  let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
  let editingId = null; // ID transaksi yang sedang diedit

  // Fungsi untuk menyimpan transaksi ke localStorage
  function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }

  // Fungsi untuk format mata uang
  function formatCurrency(amount) {
    return "Rp " + parseFloat(amount).toLocaleString("id-ID");
  }

  // Fungsi untuk menambah atau mengupdate transaksi
  function addOrUpdateTransaction(e) {
    e.preventDefault();

    const type = document.getElementById("type").value;
    const description = document.getElementById("description").value;
    const amount = parseFloat(document.getElementById("amount").value);

    if (description.trim() === "" || isNaN(amount)) {
      alert("Mohon isi semua field dengan benar");
      return;
    }

    if (editingId) {
      // Mode edit: update transaksi yang ada
      const index = transactions.findIndex((t) => t.id === editingId);
      if (index !== -1) {
        transactions[index] = {
          ...transactions[index],
          type,
          description,
          amount,
        };
      }
      resetForm();
    } else {
      // Mode tambah: tambah transaksi baru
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
    }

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

  // Fungsi untuk mengedit transaksi
  function editTransaction(id) {
    const transaction = transactions.find((t) => t.id === id);
    if (transaction) {
      // Isi form dengan data transaksi
      document.getElementById("type").value = transaction.type;
      document.getElementById("description").value = transaction.description;
      document.getElementById("amount").value = transaction.amount;

      // Set mode edit
      editingId = id;
      submitButton.textContent = "Update Transaksi";
      formTitle.textContent = "Edit Transaksi";
      formCard.classList.add("edit-mode");
      cancelButton.style.display = "inline-block";

      // Scroll ke form
      formCard.scrollIntoView({ behavior: "smooth" });
    }
  }

  // Fungsi untuk membatalkan edit
  function cancelEdit() {
    resetForm();
  }

  // Fungsi untuk mereset form ke mode tambah
  function resetForm() {
    editingId = null;
    submitButton.textContent = "Tambah Transaksi";
    formTitle.textContent = "Tambah Transaksi";
    formCard.classList.remove("edit-mode");
    cancelButton.style.display = "none";
    transactionForm.reset();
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

      const transactionInfo = document.createElement("div");
      transactionInfo.classList.add("transaction-info");

      const transactionType = document.createElement("div");
      transactionType.classList.add("transaction-type");
      transactionType.textContent = transaction.description;

      const transactionDate = document.createElement("div");
      transactionDate.classList.add("transaction-date");
      transactionDate.textContent = new Date(
        transaction.date
      ).toLocaleDateString("id-ID");

      transactionInfo.appendChild(transactionType);
      transactionInfo.appendChild(transactionDate);

      const transactionAmount = document.createElement("div");
      transactionAmount.classList.add("transaction-amount");
      transactionAmount.classList.add(
        transaction.type === "income" ? "income-text" : "expense-text"
      );
      transactionAmount.textContent = formatCurrency(transaction.amount);

      const transactionActions = document.createElement("div");
      transactionActions.classList.add("transaction-actions");

      const editButton = document.createElement("button");
      editButton.classList.add("edit-btn");
      editButton.textContent = "Edit";
      editButton.addEventListener("click", () =>
        editTransaction(transaction.id)
      );

      const deleteButton = document.createElement("button");
      deleteButton.classList.add("delete-btn");
      deleteButton.textContent = "Hapus";
      deleteButton.addEventListener("click", () =>
        deleteTransaction(transaction.id)
      );

      transactionActions.appendChild(editButton);
      transactionActions.appendChild(deleteButton);

      transactionItem.appendChild(transactionInfo);
      transactionItem.appendChild(transactionAmount);
      transactionItem.appendChild(transactionActions);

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
  transactionForm.addEventListener("submit", addOrUpdateTransaction);

  // Event listener untuk tombol batal
  cancelButton.addEventListener("click", cancelEdit);

  // Inisialisasi tampilan
  updateTransactions();
  updateSummary();
});
