let balance = 0;
const balanceEl = document.getElementById('balance');

let incomes = JSON.parse(localStorage.getItem('incomes')) || [];
let expenses = JSON.parse(localStorage.getItem('expenses')) || [];

const incomeList = document.getElementById('income-list');
const expenseList = document.getElementById('expense-list');

const modal = document.getElementById('custom-modal');
const modalMessage = document.getElementById('modal-message');
const btnOk = document.getElementById('modal-ok');
const btnCancel = document.getElementById('modal-cancel');

let modalCallback = null;
let modalType = "alert";


// Format currency helper
const formatCurrency = (amount) => {
    return `₱${amount.toLocaleString('en-PH', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    })}`;
};


// Show modal
const showModal = (message, callback=null, type="alert") => {
    modalMessage.textContent = message;
    modal.style.display = 'flex';
    modalCallback = callback;
    modalType = type;

    if(type==="alert"){
        btnCancel.style.display="none";
        btnOk.textContent="OK";
    } else {
        btnCancel.style.display="inline-block";
        btnOk.textContent="Yes";
    }
};

btnOk.onclick = () => {
    modal.style.display = 'none';
    if(modalCallback) modalCallback(true);
};

btnCancel.onclick = () => {
    modal.style.display = 'none';
    if(modalCallback) modalCallback(false);
};


// Update Balance
const updateBalance = () => {
    const totalIncome = incomes.reduce((sum,t)=>sum+t.amount,0);
    const totalExpense = expenses.reduce((sum,t)=>sum+t.amount,0);

    balance = totalIncome - totalExpense;

    balanceEl.textContent = formatCurrency(balance);

    balanceEl.style.color = 
        balance > 0 ? '#27ae60' : 
        balance === 0 ? '#e67e22' : 
        '#e74c3c';
};


// Add Income
document.getElementById('add-income').onclick = () => {
    const text = document.getElementById('income-text').value.trim();
    const amount = Number(document.getElementById('income-amount').value);
    const category = document.getElementById('income-category').value;

    if(!text || amount<=0){
        showModal("Please enter a name and amount for your income.");
        return;
    }

    incomes.push({id:Date.now(), text, amount, category});
    localStorage.setItem('incomes', JSON.stringify(incomes));

    document.getElementById('income-text').value='';
    document.getElementById('income-amount').value='';

    showModal(`Income "${text}" added successfully!`);
    render();
};


// Add Expense
document.getElementById('add-expense').onclick = () => {
    const text = document.getElementById('expense-text').value.trim();
    const amount = Number(document.getElementById('expense-amount').value);
    const category = document.getElementById('expense-category').value;

    if(!text || amount<=0){
        showModal("Please enter a name and amount for your expense.");
        return;
    }

    if(amount>balance){
        showModal("You do not have enough balance for this expense.");
        return;
    }

    expenses.push({id:Date.now(), text, amount, category});
    localStorage.setItem('expenses', JSON.stringify(expenses));

    document.getElementById('expense-text').value='';
    document.getElementById('expense-amount').value='';

    showModal(`Expense "${text}" added successfully!`);
    render();
};


// Render lists
const render = () => {
    incomeList.innerHTML = '';
    expenseList.innerHTML = '';

    incomes.forEach(t => {
        const li = document.createElement('li');

        li.innerHTML = `
            <div class="list-content">
                <i class="fa-solid fa-circle-arrow-up" style="color:#27ae60; font-size:20px;"></i>
                <div class="list-text">
                    <span>${t.text}</span>
                    <span>Category: <span class="badge income-badge">${t.category}</span></span>
                </div>
            </div>
            <div>
                <span class="amount">${formatCurrency(t.amount)}</span>
                <button class="delete-btn"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;

        li.querySelector('.delete-btn').onclick = () => {
            showModal(`Delete income "${t.text}"?`, ok=>{
                if(ok){
                    incomes = incomes.filter(i=>i.id!==t.id);
                    localStorage.setItem('incomes', JSON.stringify(incomes));
                    render();
                }
            }, "confirm");
        };

        incomeList.appendChild(li);
    });

    expenses.forEach(t => {
        const li = document.createElement('li');

        li.innerHTML = `
            <div class="list-content">
                <i class="fa-solid fa-circle-arrow-down" style="color:#e74c3c; font-size:20px;"></i>
                <div class="list-text">
                    <span>${t.text}</span>
                    <span>Category: <span class="badge expense-badge">${t.category}</span></span>
                </div>
            </div>
            <div>
                <span class="amount">${formatCurrency(t.amount)}</span>
                <button class="delete-btn"><i class="fa-solid fa-trash"></i></button>
            </div>
        `;

        li.querySelector('.delete-btn').onclick = () => {
            showModal(`Delete expense "${t.text}"?`, ok=>{
                if(ok){
                    expenses = expenses.filter(e=>e.id!==t.id);
                    localStorage.setItem('expenses', JSON.stringify(expenses));
                    render();
                }
            }, "confirm");
        };

        expenseList.appendChild(li);
    });

    updateBalance();
};


render();